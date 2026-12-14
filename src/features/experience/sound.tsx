import { useCallback, useEffect, useRef, useState } from 'react';
import { createSound, defaults, readPreferences, savePreferences, type Mix, type Profile } from '@/adapters/sound';
import type { Locale } from '@/domain/experience';

export function useSound(profile: Profile, restoreLocale: (locale: Locale) => void) {
  const player = useRef<ReturnType<typeof createSound> | null>(null);
  const [mix, setMix] = useState<Mix>(defaults);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const request = useRef(0);
  const cancelPending = useCallback(() => { request.current++; },[]);
  useEffect(() => {
    function restore() {
      const prefs = readPreferences();
      if (prefs) {
        restoreLocale(prefs.locale);
        setMix({music:prefs.music,effects:prefs.effects});
      }
    }
    restore();
    return () => {
      cancelPending();
      void player.current?.close().catch(()=>{});
      player.current = null;
    };
  },[restoreLocale,cancelPending]);

  const start = useCallback(async (settings: Mix = mix) => {
    const token = ++request.current;
    try {
      const audible = settings.music.enabled || settings.effects.enabled;
      if (audible) {
        player.current ??= createSound();
        await player.current.start(settings,profile);
      } else await player.current?.suspend();
      if (token === request.current) {
        setPlaying(audible);
        setFailed(false);
      }
    } catch {
      if (token === request.current) {
        setPlaying(false);
        setFailed(true);
      }
    }
  },[mix,profile]);

  useEffect(() => { player.current?.target(profile); },[profile]);
  useEffect(() => {
    function visibility() {
      if (!player.current) return;
      if (document.hidden) void player.current.suspend().catch(()=>setFailed(true));
      else if (playing) void start();
    }
    document.addEventListener('visibilitychange',visibility);
    return ()=>document.removeEventListener('visibilitychange',visibility);
  },[playing,start]);

  const lastReveal = useRef<string | null>(null);
  const cue = useCallback((id: string) => {
    if (lastReveal.current===id) return;
    lastReveal.current=id;
    if (mix.effects.enabled && playing && !document.hidden) {
      try { player.current?.reveal(); } catch { setFailed(true); }
    }
  },[mix.effects.enabled,playing]);

  function update(bus: keyof Mix, change: Partial<Mix['music']>) {
    const channel = {...mix[bus], ...change};
    const next = {...mix,[bus]:channel};
    setMix(next);
    savePreferences({[bus]:channel});
    void start(next);
  }
  return {mix, update, failed, playing, start, cue};
}

const labels = {
  en: {title:'Sound settings', note:'Test audio', music:'Music', effects:'Sound effects', start:'Start audio', retry:'Audio unavailable. Retry'},
  'zh-CN': {title:'声音设置', note:'测试音频', music:'背景音乐', effects:'音效', start:'开启声音', retry:'声音不可用，点击重试'},
};

export function SoundControls({sound,locale}: {sound:ReturnType<typeof useSound>;locale:Locale}) {
  const t=labels[locale];
  return <>
    <button type="button" className="text-control sound-control" popoverTarget="sound" aria-label={t.title} title={t.title}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M10 5 5 9H2v6h3l5 4V5Z"/>
        <path d={sound.playing ? "M15 8Q19 12 15 16 M18 5Q25 12 18 19" : "M16 9l6 6m0-6-6 6"}/>
      </svg>
    </button>
    <section popover="auto" id="sound" aria-label={t.title}>
      <p>{t.note}</p>
      {(['music','effects'] as const).map(bus=>{
        const channel=sound.mix[bus];
        const volume=Math.round(channel.volume*100);
        return <div key={bus}>
          <label><input type="checkbox" checked={channel.enabled}
            onChange={e=>sound.update(bus,{enabled:e.target.checked})} /> {t[bus]}</label>
          <span>{volume}%</span>
          <input type="range" aria-label={t[bus]} value={volume} min={0} max={100}
            onChange={e=>sound.update(bus,{volume:e.target.valueAsNumber/100})}/>
        </div>;
      })}
      {!sound.playing && (sound.mix.music.enabled || sound.mix.effects.enabled) &&
        <button className="text-control" onClick={()=>sound.start()}>{sound.failed ? t.retry : t.start}</button>}
    </section>
  </>;
}
