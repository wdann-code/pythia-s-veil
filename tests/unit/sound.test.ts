import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSound } from '@/features/experience/sound';

class Source {
  loop = false;
  onended: (() => void) | null = null;
  connect = vi.fn();
  disconnect = vi.fn();
  start = vi.fn();
  stop = vi.fn();
}

class AudioFixture {
  static current: AudioFixture;
  sources: Source[] = [];
  state = 'suspended';
  currentTime = 0;
  destination = {};
  constructor() { AudioFixture.current = this; }
  createBuffer(channels: number, length: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { length, getChannelData: (channel: number) => data[channel] };
  }
  createGain() {
    return { gain: { value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} };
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
  const loops = audio.sources.filter(source => source.loop);
  const chimes = audio.sources.filter(source => !source.loop);
  expect(loops).toHaveLength(2);
  expect(chimes).toHaveLength(2);

  async function setHidden(hidden: boolean) {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
  }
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
  expect(audio.sources).toHaveLength(4);
  act(() => result.current.cue('third'));
  expect(audio.sources.filter(source => !source.loop)).toHaveLength(3);
});
