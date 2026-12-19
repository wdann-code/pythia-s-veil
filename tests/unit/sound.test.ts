import { createSound, defaults, type Profile } from '@/adapters/sound';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSound } from '@/features/experience/sound';

class Source {
  buffer!:AudioBuffer;
  loop = false;
  onended: (() => void) | null = null;
  connect = vi.fn();
  disconnect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
}

class Gain {
  value = 1;
  cancelScheduledValues = vi.fn();
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
}

class AudioFixture {
  static current: AudioFixture;
  sources: Source[] = [];
  gains: Gain[] = [];
  state = 'suspended';
  onstatechange:(()=>void)|null=null;
  currentTime = 0;
  destination = {};
  constructor() { AudioFixture.current = this; }
  createBuffer(channels: number, length: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { length, getChannelData: (channel: number) => data[channel] };
  }
  createGain() {
    const gain = new Gain();
    this.gains.push(gain);
    return { gain, connect() {}, disconnect() {} };
  }
  createBufferSource() {
    const source = new Source();
    this.sources.push(source);
    return source;
  }
  async suspend() { this.state = 'suspended'; }
  async resume() { this.state = 'running'; }
  async close() { this.state = 'closed'; }
}

async function setHidden(hidden: boolean) {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('AudioContext', AudioFixture);
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(['backgrounding', 'disabling effects'] as const)('discards playing reveal effects when %s', async interruption => {
  const restoreLocale = vi.fn();
  const { result } = renderHook(() => useSound('serenity', restoreLocale));
  await act(() => result.current.start());
  act(() => {
    result.current.cue('first');
    result.current.cue('second');
  });
  const audio = AudioFixture.current;
  // Wait for the real synthesized loop before testing interruption, as in the score tests.
  await vi.waitFor(()=>expect(audio.sources.some(source=>source.loop)).toBe(true),{timeout:5000});
  const loops = audio.sources.filter(source => source.loop);
  const chimes = audio.sources.filter(source => !source.loop);
  expect(loops).toHaveLength(1);
  expect(chimes).toHaveLength(2);

  if (interruption === 'backgrounding') {
    await setHidden(true);
    expect(audio.state).toBe('suspended');
  } else {
    await act(async () => result.current.update('effects', {enabled:false}));
    expect(audio.state).toBe('running');
  }
  for (const chime of chimes) expect(chime.stop).toHaveBeenCalledTimes(1);
  for (const loop of loops) expect(loop.stop).not.toHaveBeenCalled();

  if (interruption === 'backgrounding') await setHidden(false);
  else await act(async () => result.current.update('effects', {enabled:true}));
  expect(audio.state).toBe('running');
  act(() => result.current.cue('second'));
  expect(audio.sources).toHaveLength(3);
  act(() => result.current.cue('third'));
  expect(audio.sources.filter(source => !source.loop)).toHaveLength(3);
});

it('waits for an unfinished background suspension before resuming the current track',async()=>{
  const interrupted=vi.fn();
  const load=vi.fn(async()=>({} as AudioBuffer));
  const player=createSound({load,onInterruption:interrupted});
  const audio=AudioFixture.current;
  await player.start(defaults,'hope');
  let finish!:()=>void;
  vi.spyOn(audio,'suspend').mockImplementation(()=>new Promise<void>(resolve=>{
    finish=()=>{audio.state='suspended';audio.onstatechange?.();resolve();};
  }));
  const hiding=player.suspend();
  const showing=player.start(defaults,'hope');
  player.target('power');
  finish();
  await Promise.all([hiding,showing]);
  expect(audio.state).toBe('running');
  expect(interrupted).not.toHaveBeenCalled();
  expect(load).toHaveBeenLastCalledWith(audio,'power',expect.any(AbortSignal));
  await player.close();
});

it.each(['muting music', 'suspending audio'] as const)('starts only the latest track after %s', async interruption => {
  vi.useFakeTimers();
  const failed = vi.fn();
  const buffer = {} as AudioBuffer;
  let complete!: (buffer: AudioBuffer) => void;
  let fail!: (error: Error) => void;
  const player = createSound({
    load: (_, id) => id === 'serenity' ? Promise.resolve(buffer) : new Promise((resolve, reject) => {
      complete = resolve;
      fail = reject;
    }),
    onFailure: failed,
  });
  try {
    await player.start(defaults, 'serenity');
    await vi.advanceTimersByTimeAsync(0);
    const { sources, gains: [music] } = AudioFixture.current;
    const first = sources[0];
    expect(first.loop).toBe(true);

    if (interruption === 'muting music') {
      await player.start({ ...defaults, music: { ...defaults.music, enabled: false } }, 'serenity');
    } else await player.suspend();
    player.target('hope');
    music.linearRampToValueAtTime.mockClear();
    await player.start(defaults, 'hope');
    expect(music.linearRampToValueAtTime).not.toHaveBeenCalledWith(defaults.music.volume, expect.any(Number));
    expect(first.stop).toHaveBeenCalledOnce();

    fail(new Error('track unavailable'));
    await vi.advanceTimersByTimeAsync(0);
    expect(failed).toHaveBeenLastCalledWith(true);
    expect(sources).toEqual([first]);
    expect(music.linearRampToValueAtTime).not.toHaveBeenCalledWith(defaults.music.volume, expect.any(Number));

    await player.start(defaults, 'hope');
    complete(buffer);
    await vi.advanceTimersByTimeAsync(0);
    expect(sources).toHaveLength(2);
    expect(sources[1].start).toHaveBeenCalledOnce();
    expect(music.linearRampToValueAtTime).toHaveBeenLastCalledWith(defaults.music.volume, .4);
    expect(failed).toHaveBeenLastCalledWith(false);
  } finally {
    await player.close();
    vi.useRealTimers();
  }
});

it.each(['resume','suspend'] as const)('offers a gesture retry when audio %s stays pending', async operation => {
  vi.useFakeTimers();
  const restoreLocale = vi.fn();
  const { result, unmount } = renderHook(() => useSound('serenity', restoreLocale));
  try {
    await act(() => result.current.start());
    const audio = AudioFixture.current;
    act(() => result.current.cue('before'));
    const bell = audio.sources.find(source => !source.loop)!;
    let complete!: () => void;
    const pending = vi.spyOn(audio, operation).mockImplementationOnce(() => new Promise(resolve => {
      complete = () => {
        audio.state = operation==='resume' ? 'running' : 'suspended';
        audio.onstatechange?.();
        resolve();
      };
    }));

    await setHidden(true);
    expect(bell.stop).toHaveBeenCalledOnce();
    await setHidden(false);
    expect(pending).toHaveBeenCalledOnce();
    expect(result.current.playing).toBe(false);
    act(() => result.current.cue('pending'));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(result.current.failed).toBe(true);
    expect(result.current.playing).toBe(false);

    await act(async()=>{
      const retry=result.current.start();
      await vi.advanceTimersByTimeAsync(2100);
      await retry;
    });
    const current=AudioFixture.current;
    expect(result.current.playing).toBe(true);
    expect(result.current.failed).toBe(false);
    expect(current.state).toBe('running');
    act(() => {
      result.current.cue('before');
      result.current.cue('pending');
      result.current.cue('after');
    });
    expect(current).not.toBe(audio);
    const bells=()=>[...audio.sources,...current.sources].filter(source=>!source.loop).length;
    expect(bells()).toBe(2);

    await setHidden(true);
    const [music, effects] = audio.gains;
    music.linearRampToValueAtTime.mockClear();
    effects.linearRampToValueAtTime.mockClear();
    await act(async () => complete());
    expect(result.current.playing).toBe(false);
    expect(result.current.failed).toBe(false);
    expect(music.linearRampToValueAtTime).not.toHaveBeenCalled();
    expect(effects.linearRampToValueAtTime).not.toHaveBeenCalled();
    expect(bells()).toBe(2);
  } finally {
    unmount();
    vi.useRealTimers();
  }
});

it('ignores stale and timed out music, keeps the old loop and retries the newest request', async ()=>{
  vi.useFakeTimers();
  try {
    const pending = new Map<Profile,(value:AudioBuffer)=>void>();
    const failed=vi.fn();
    const player=createSound({load:(_,id)=>new Promise(resolve=>pending.set(id,resolve)),onFailure:failed});
    const live=()=>AudioFixture.current.sources.filter(s=>s.loop && !s.stop.mock.calls.length);
    await player.start(defaults,'serenity');
    pending.get('serenity')!({} as AudioBuffer);
    await vi.advanceTimersByTimeAsync(0);
    expect(live()).toHaveLength(1);
    const first=live()[0];
    player.target('wonder');
    player.target('power');
    pending.get('wonder')!({} as AudioBuffer);
    await vi.advanceTimersByTimeAsync(8001);
    expect(failed).toHaveBeenLastCalledWith(true);
    expect(live()).toEqual([first]);
    pending.get('power')!({} as AudioBuffer);
    await vi.advanceTimersByTimeAsync(1);
    expect(live()).toEqual([first]);
    const sequence:Profile[]=['power','mystery','hope','power','wonder','hope','harmony','power','hope','transformation'];
    for(const id of sequence){
      player.target(id);
      pending.get(id)!({} as AudioBuffer);
      await vi.advanceTimersByTimeAsync(10);
      expect(live().length).toBeLessThanOrEqual(2);
    }
    const last=live().at(-1);
    expect(last).not.toBe(first);
    await vi.advanceTimersByTimeAsync(1600);
    player.target('transformation');
    expect(live()).toEqual([last]);
    expect(failed).toHaveBeenLastCalledWith(false);
    await player.close();
    expect(live()).toHaveLength(0);
  } finally { vi.useRealTimers(); }
});

it('can still play future effects when the music cannot be prepared',async ()=>{
  const failed=vi.fn();
  const player=createSound({load:async()=>{throw Error('broken track');},onFailure:failed});
  await player.start(defaults,'hope');
  await vi.waitFor(()=>expect(failed).toHaveBeenCalledWith(true));
  player.reveal();
  expect(AudioFixture.current.sources.filter(s=>!s.loop)).toHaveLength(1);
  await player.close();
});

it('cancels ringing on a device interruption and never replays missed or older reveals',async ()=>{
  const restore=vi.fn();
  const {result}=renderHook(()=>useSound('hope',restore));
  await act(()=>result.current.start());
  const audio=AudioFixture.current;
  act(()=>result.current.cue('past'));
  const bell=audio.sources.find(source=>!source.loop)!;
  act(()=>{ audio.state='interrupted'; audio.onstatechange?.(); });
  expect(bell.stop).toHaveBeenCalledOnce();
  expect(result.current.failed).toBe(true);
  act(()=>result.current.cue('present'));
  await act(()=>result.current.start());
  act(()=>{
    result.current.cue('past');
    result.current.cue('present');
    result.current.cue('future');
  });
  expect(audio.sources.filter(source=>!source.loop)).toHaveLength(2);
});

it('keeps the two percussion scores faster than the reflective loops, with stereo headroom and clean joins',async ()=>{
  const player=createSound();
  const lengths={wonder:20,power:18,mystery:24,hope:24,serenity:24,harmony:24,transformation:24};
  try {
    for (const [id,seconds] of Object.entries(lengths)) {
      const audio=AudioFixture.current;
      const start=audio.sources.length;
      await player.start(defaults,id as Profile);
      await vi.waitFor(()=>expect(audio.sources.length).toBe(start+1),{timeout:5000});
      const buffer=audio.sources[start].buffer;
      expect(buffer.length).toBe(seconds*22050);
      const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
      let peak=0, energy=0, stereo=0;
      for(let i=0;i<buffer.length;i++){
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
        energy+=l[i]*l[i]+r[i]*r[i];
        stereo+=(l[i]-r[i])**2;
      }
      expect(peak).toBeLessThan(.85);
      expect(energy/buffer.length).toBeGreaterThan(.0002);
      expect(stereo/energy).toBeGreaterThan(.005);
      // A high, ringing note can cross zero at the join. Check for an
      // abnormal jump relative to the surrounding 10 ms on each side.
      for(const channel of [l,r]){
        const last=channel.length-1;
        let localStep=0;
        for(let i=1;i<=220;i++){
          localStep=Math.max(localStep, Math.abs(channel[i]-channel[i-1]),
            Math.abs(channel[last-i]-channel[last-i+1]));
        }
        expect(Math.abs(channel[0]-channel[last])).toBeLessThan(localStep*1.1);
      }
    }
  } finally { await player.close(); }
},25000);
