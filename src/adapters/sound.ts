import { rate, texture } from './texture';
import type { Locale } from '@/domain/experience';
import { profiles, type Profile } from '@/domain/emotion';

export type { Profile };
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
    try { localStorage.setItem(key, JSON.stringify({...previous, ...change})); return true; }
    catch { /* Preferences remain usable for this session. */ }
  }
  return false;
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

// Five variations share the original tuning and timbre. Keep rendering
// interruptible between bars, especially while cards are flipping.
const order:Record<Profile,number[]> = {
  serenity:[0,1,2,3,4,5,6,7], hope:[0,1,2,3,4,5,6,7],
  wonder:[4,2,1,6,0,5,3,7], harmony:[0,5,2,4,1,6,3,7],
  power:[1,3,2,0,1,3,6,7], transformation:[2,5,6,3,0,4,7,1], mystery:[6,2,3,5,6,0,2,3],
};
function* motif(ctx: AudioContext, part: Profile | 'chime'):Generator<void,AudioBuffer> {
  const loop = part !== 'chime';
  const seconds=part==='wonder' ? 20 : part==='power' ? 18 : 24;
  const buffer = ctx.createBuffer(2, rate * (loop ? seconds : 1.6), rate);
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
    const layer=texture(buffer);
    const beat=seconds/32;
    const notes=phrases[part==='hope' || part==='wonder' ? 'hope' : 'serenity'];
    for(const [bar,index] of order[part].entries()){
      const [root,fifth,third,answer,high]=notes[index];
      const at=bar*4*beat, side=bar%2 ? 1 : -1;
      if(part==='mystery'){
        pluck(at,root,.074,-.12,2.1);
        pluck(at+beat,fifth,.091,.28*side,1.92);
        yield;
        pluck(at+2.5*beat,answer,.072,-.31*side,1.68);
        yield;
        continue;
      }
      pluck(at,root,.105,-.12,part==='power' ? .46 : .77);
      if(part==='wonder' || part==='power') layer.percussion(at,beat,bar,part==='power');
      if(part==='wonder'){
        pluck(at+.56*beat,fifth,.091,-.24*side,.29);
        pluck(at+beat,third,.13,.25*side,.48);
        pluck(at+1.56*beat,answer,.085,.31*side,.31);
        pluck(at+2.5*beat,high+12,.076,-.25*side,.34);
        pluck(at+3*beat,high,.089,-.08,.38);
        if(bar%2) pluck(at+3.54*beat,answer,.07,.13,.25);
        yield;
        continue;
      }
      if(part==='serenity') yield* layer.hearth(at);
      if(part==='power') pluck(at+2*beat,root,.1,.08,.44);
      if(part==='harmony') pluck(at+beat+.01,fifth,.08,.2*side,.7);
      if(part==='transformation') pluck(at+2*beat,bar<4 ? fifth : answer,.09,.14,.9);
      pluck(at+.5*beat,fifth,.105,.27*side,.52);
      pluck(at+beat,third,.15,-.24*side,.58);
      if (part==='hope' || bar%2===0) pluck(at+1.5*beat,answer,.10,.35*side,.44);
      pluck(at+2.5*beat,high,.115,.21*side,.46);
      if (bar%3!==1) pluck(at+3*beat,answer,.075,-.35*side,.47);
      if (part==='hope') pluck(at+3.5*beat,third,.073,.13,.32);
      yield;
      if(part==='transformation' || part==='hope') yield* layer.ensemble(at,bar,part==='hope');
    }
    if(part==='harmony') yield* layer.gathering();
    if(part==='wonder'){
      // Shorter, syncopated notes need a small lift next to sustained parts.
      for(let i=0;i<buffer.length;i++){
        left[i]*=1.2;
        right[i]*=1.2;
      }
    }
    // Feed a little of each channel into the other. Wrap echoes over the loop seam.
    const dryLeft=left.slice(), dryRight=right.slice();
    const echo=part==='power' ? .1 : .21;
    const first=Math.round(rate*beat*.5), second=Math.round(rate*beat*.75);
    for (let i=0;i<buffer.length;i++) {
      left[(i+first)%buffer.length]+=dryRight[i]*echo;
      right[(i+second)%buffer.length]+=dryLeft[i]*echo*.9;
    }
    if(part==='mystery' || part==='hope' || part==='transformation' || part==='harmony'){
      const space=part==='mystery' ? .21 : .11;
      // Cascaded reflections spread the room response across both channels.
      for(const [n,delay] of [31,59,97,149,223,347,533,809,1249].entries()){
        const tap=Math.round(rate*delay/1000);
        const gain=space*(1-n*.07);
        dryLeft.set(left);
        dryRight.set(right);
        for(let i=0;i<buffer.length;i++){
          left[(i+tap)%buffer.length]+=dryRight[i]*gain;
          right[(i+tap+151)%buffer.length]-=dryLeft[i]*gain;
        }
        if(n%3===2) yield;
      }
    }
  }
  return buffer;
}

async function renderLoop(ctx:AudioContext,id:Profile,signal:AbortSignal) {
  const loop=motif(ctx,id);
  while(true) {
    signal.throwIfAborted();
    const step=loop.next();
    if(step.done) return step.value;
    await new Promise(resolve=>window.setTimeout(resolve,0));
  }
}

function fade(ctx: AudioContext, gain: AudioParam, target: number, duration: number, from = gain.value) {
  const now = ctx.currentTime;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(from, now);
  gain.linearRampToValueAtTime(target, now + duration);
}

function setGain(ctx: AudioContext, gain: AudioParam, value: number) {
  const now = ctx.currentTime;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(value, now);
}

type Voice = {id:Profile; source:AudioBufferSourceNode; node:GainNode};
type Options = {
  load?:(ctx:AudioContext,id:Profile,signal:AbortSignal)=>Promise<AudioBuffer>;
  onInterruption?:()=>void;
  onFailure?:(failed:boolean)=>void;
};

export function createSound({load=renderLoop,onFailure,onInterruption}:Options={}) {
  const ctx = new AudioContext();
  const music = ctx.createGain();
  const effects = ctx.createGain();
  music.gain.value = effects.gain.value = 0;
  music.connect(ctx.destination);
  effects.connect(ctx.destination);
  const voices = new Map<Profile,Voice>();
  const chimes = new Set<AudioBufferSourceNode>();
  let bell:AudioBuffer | undefined;
  let effectsEnabled=false, musicVolume=0;
  let requestedProfile:Profile | undefined;
  let resumeAttempt:AbortController | undefined;
  let suspension:Promise<void> | undefined;
  let controller:AbortController | undefined;
  let pending:Profile | undefined;
  let active:Profile | undefined;
  let timeout:number | undefined;
  let retire:number | undefined;

  function stopChimes() {
    for (const source of chimes) {
      source.onended = null;
      source.stop();
      source.disconnect();
    }
    chimes.clear();
  }
  function stop(voice:Voice) {
    voice.source.stop();
    voice.source.disconnect();
    voice.node.disconnect();
    voices.delete(voice.id);
  }
  function cancelLoad() {
    controller?.abort();
    controller=undefined;
    window.clearTimeout(timeout);
    pending=undefined;
  }
  function quiet() {
    resumeAttempt?.abort();
    musicVolume=0;
    effectsEnabled=false;
    cancelLoad();
    stopChimes();
    setGain(ctx,music.gain,0);
    setGain(ctx,effects.gain,0);
  }
  ctx.onstatechange=()=>{
    // Safari can interrupt output without a visibility change.
    if (ctx.state==='running' || !(musicVolume || effectsEnabled)) return;
    quiet();
    onInterruption?.();
  };
  async function resume(signal:AbortSignal) {
    let timeout:number | undefined;
    let cancel:(()=>void) | undefined;
    try {
      const deadline=new Promise<void>((resolve,reject)=>{
        cancel=()=>resolve();
        signal.addEventListener('abort',cancel,{once:true});
        timeout=window.setTimeout(()=>reject(new Error('Audio resume timed out')),2000);
      });
      // On a quick return the context can still report running while a
      // previous suspend is in flight. Both waits share one deadline.
      if (suspension) await Promise.race([suspension,deadline]);
      if (signal.aborted) return;
      await Promise.race([ctx.resume(),deadline]);
      if (!signal.aborted && ctx.state!=='running') throw new Error('Audio context did not resume');
    } finally {
      window.clearTimeout(timeout);
      if (cancel) signal.removeEventListener('abort',cancel);
    }
  }
  function crossfade(id:Profile, buffer?:AudioBuffer) {
    let next=voices.get(id);
    if (!next && buffer) {
      const node=ctx.createGain();
      const source=ctx.createBufferSource();
      node.gain.value=0;
      source.buffer=buffer;
      source.loop=true;
      source.connect(node);
      node.connect(music);
      if (voices.size===2) {
        const [a,b]=voices.values();
        const quieter=a.node.gain.value<b.node.gain.value ? a : b;
        window.clearTimeout(retire);
        stop(quieter);
        active=quieter===a ? b.id : a.id;
      }
      try { source.start(); }
      catch (error) {
        source.disconnect();
        node.disconnect();
        for (const voice of voices.values()) fade(ctx,voice.node.gain,1,.08);
        throw error;
      }
      next={id,node,source};
      voices.set(id,next);
    }
    if (!next) return;
    window.clearTimeout(retire);
    const { energy, crossfade:duration } = profiles[id].audio;
    if (!active) {
      active=id;
      setGain(ctx,next.node.gain,energy);
      fade(ctx,music.gain,musicVolume,.4,0);
      return;
    }
    active=id;
    for(const voice of voices.values()) {
      fade(ctx,voice.node.gain,voice===next ? energy : 0,duration);
      if (voice!==next) retire=window.setTimeout(()=>stop(voice),duration*1000+20);
    }
  }
  function target(id:Profile) {
    requestedProfile=id;
    if (!musicVolume || pending===id) return;
    cancelLoad();
    if (id===active) { onFailure?.(false); return; }
    if (voices.has(id)) {
      crossfade(id);
      onFailure?.(false);
      return;
    }
    pending=id;
    controller=new AbortController();
    const {signal}=controller;
    function fail() {
      if (signal.aborted) return;
      cancelLoad();
      onFailure?.(true);
    }
    timeout=window.setTimeout(fail,8000);
    void load(ctx,id,signal).then(buffer=>{
      if (signal.aborted) return;
      crossfade(id,buffer);
      cancelLoad();
      onFailure?.(false);
    }).catch(fail);
  }
  return {
    target,
    async start(mix: Mix, profile: Profile) {
      resumeAttempt?.abort();
      requestedProfile=profile;
      if (suspension || ctx.state!=='running') {
        quiet();
        const attempt=new AbortController();
        resumeAttempt=attempt;
        try {
          await resume(attempt.signal);
          if (attempt.signal.aborted) return;
        } finally {
          if (resumeAttempt===attempt) resumeAttempt=undefined;
        }
      }
      const id=requestedProfile;
      const wasMuted=musicVolume===0;
      effectsEnabled=mix.effects.enabled && mix.effects.volume>0;
      musicVolume=mix.music.enabled ? mix.music.volume : 0;
      if (!effectsEnabled) stopChimes();
      if (musicVolume && wasMuted) {
        setGain(ctx,music.gain,0);
        window.clearTimeout(retire);
        for (const voice of voices.values()) {
          if (voice.id===id) setGain(ctx,voice.node.gain,profiles[id].audio.energy);
          else stop(voice);
        }
        active=voices.has(id) ? id : undefined;
        if (active) music.gain.linearRampToValueAtTime(musicVolume,ctx.currentTime+.4);
      } else fade(ctx,music.gain,active ? musicVolume : 0,.05);
      fade(ctx,effects.gain,effectsEnabled ? mix.effects.volume : 0,.04);
      if (musicVolume) target(id);
      else { cancelLoad(); onFailure?.(false); }
    },
    reveal() {
      if (!effectsEnabled || ctx.state !== 'running') return;
      const chime=bell ?? motif(ctx,'chime').next().value;
      if (!chime) return;
      bell=chime;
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
      quiet();
      return suspension ??= ctx.suspend().finally(()=>{suspension=undefined;});
    },
    close() {
      ctx.onstatechange=null;
      quiet();
      window.clearTimeout(retire);
      for(const voice of voices.values()) stop(voice);
      return ctx.close();
    },
  };
}
