import type { Locale } from '@/domain/experience';
import type { Day } from '@/domain/daily';

export type Profile = Day['profile'];
export type Channel = { enabled: boolean; volume: number };
export type Mix = { music: Channel; effects: Channel };
const key = 'pv:prefs:v1';
type Preferences = Mix & { schemaVersion: 1; locale: Locale };
export const defaults: Preferences = {
  schemaVersion: 1, locale: 'en',
  music: { enabled: true, volume: .35 }, effects: { enabled: true, volume: .45 },
};

export function readPreferences(): Preferences | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaults;
    if (raw.length > 8192) return null;
    const data = JSON.parse(raw);
    if (data.schemaVersion !== 1 || !['en','zh-CN'].includes(data.locale)) return null;
    for (const bus of [data.music, data.effects]) {
      if (typeof bus.enabled !== 'boolean' || !Number.isFinite(bus.volume) ||
        bus.volume < 0 || bus.volume > 1) return null;
    }
    return data;
  } catch { return null; }
}

export function savePreferences(change: Partial<Preferences>) {
  const previous = readPreferences();
  if (previous) {
    try { localStorage.setItem(key, JSON.stringify({...previous, ...change})); }
    catch { /* Preferences remain usable for this session. */ }
  }
}

// Two original eight-bar phrases in D major. Each row is a broken chord,
// with a short answering voice above it and a breath before the next bar.
const phrases = {
  serenity: [
    [55,62,69,71,74], [62,69,73,76,78], [59,66,71,74,78], [57,64,71,73,76],
    [55,62,71,74,81], [54,62,69,73,78], [52,59,67,71,76], [57,64,69,74,73],
  ],
  hope: [
    [62,69,74,78,81], [57,64,73,76,83], [59,66,74,78,81], [55,62,71,74,79],
    [62,69,73,78,85], [59,66,71,78,83], [55,62,69,74,81], [57,64,73,76,78],
  ],
};

function motif(ctx: AudioContext, part: Profile | 'chime') {
  const rate = 22050;
  const loop = part !== 'chime';
  const buffer = ctx.createBuffer(2, rate * (loop ? 24 : 1.6), rate);
  const left = buffer.getChannelData(0), right = buffer.getChannelData(1);

  function pluck(at:number, midi:number, level:number, pan:number, decay:number) {
    const first = Math.round(at*rate);
    const length = Math.min(Math.round(4.5*decay*rate), loop ? buffer.length : buffer.length-first);
    const pitch = 2*Math.PI*440*2**((midi-69)/12)/rate;
    for (let i=0;i<length;i++) {
      const t = i/rate, angle = pitch*i;
      const env = Math.exp(-t/decay);
      const envelope = level * Math.min(1,t/.018,(length-i)/1200) * env;
      const sample = envelope*(Math.sin(angle)+env*(.33*Math.sin(angle*2.002)+.14*Math.sin(angle*3.01)));
      const index = (first+i)%buffer.length;
      left[index] += sample*(1-pan);
      right[index] += sample*(1+pan);
    }
  }

  if (part==='chime') {
    [74,81,88,90].forEach((note,i)=>pluck(i*.092,note,.14-i*.015,(i-1.5)*.17,.32));
  } else {
    phrases[part].forEach(([root,fifth,third,answer,high],bar)=>{
      const at=bar*3, side=bar%2 ? 1 : -1;
      pluck(at,root,.105,-.12, .77);
      pluck(at+.375,fifth,.105,.27*side,.52);
      pluck(at+.75,third,.15,-.24*side,.58);
      if (part==='hope' || bar%2===0) pluck(at+1.125,answer,.10,.35*side,.44);
      pluck(at+1.875,high,.115,.21*side,.46);
      if (bar%3!==1) pluck(at+2.25,answer,.075,-.35*side,.47);
      if (part==='hope') pluck(at+2.625,third,.073,.13,.32);
    });
    // Feed a little of each channel into the other. Wrap echoes over the loop seam.
    const dryLeft=left.slice(), dryRight=right.slice();
    for (let i=0;i<buffer.length;i++) {
      left[(i+8270)%buffer.length]+=dryRight[i]*.22;
      right[(i+12403)%buffer.length]+=dryLeft[i]*.19;
    }
  }
  return buffer;
}

function fade(ctx: AudioContext, gain: AudioParam, target: number, duration: number) {
  const now = ctx.currentTime;
  const value = gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(value, now);
  gain.linearRampToValueAtTime(target, now + duration);
}

export function createSound() {
  const ctx = new AudioContext();
  const music = ctx.createGain();
  const effects = ctx.createGain();
  music.gain.value = effects.gain.value = 0;
  music.connect(ctx.destination);
  effects.connect(ctx.destination);
  const bell = motif(ctx,'chime');
  function voice(profile: Profile) {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(music);
    const source = ctx.createBufferSource();
    source.buffer = motif(ctx,profile);
    source.loop = true;
    source.connect(gain);
    source.start();
    return gain.gain;
  }
  const voices = {
    serenity: voice('serenity'),
    hope: voice('hope'),
  };
  const chimes = new Set<AudioBufferSourceNode>();
  let effectsEnabled = false;
  function stopChimes() {
    for (const source of chimes) {
      source.onended = null;
      source.stop();
      source.disconnect();
    }
    chimes.clear();
  }

  let active: Profile | undefined;
  function target(profile: Profile) {
    if (profile === active) return;
    const duration = active ? 1.5 : .4;
    active = profile;
    fade(ctx, voices.serenity, profile==='serenity' ? 1 : 0, duration);
    fade(ctx, voices.hope, profile==='hope' ? 1 : 0, duration);
  }
  return {
    target,
    async start(mix: Mix, profile: Profile) {
      effectsEnabled = mix.effects.enabled;
      if (!effectsEnabled) stopChimes();
      target(profile);
      fade(ctx, music.gain, mix.music.enabled ? mix.music.volume : 0, .12);
      fade(ctx, effects.gain, mix.effects.enabled ? mix.effects.volume : 0, .04);
      if (ctx.state !== 'running') await ctx.resume();
    },
    reveal() {
      if (!effectsEnabled || ctx.state !== 'running') return;
      const source = ctx.createBufferSource();
      source.buffer = bell;
      source.connect(effects);
      source.start();
      chimes.add(source);
      source.onended = () => {
        chimes.delete(source);
        source.disconnect();
      };
    },
    suspend() {
      effectsEnabled = false;
      stopChimes();
      return ctx.suspend();
    },
    close() {
      effectsEnabled = false;
      stopChimes();
      return ctx.close();
    },
  };
}
