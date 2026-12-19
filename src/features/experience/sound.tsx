import { useCallback, useEffect, useRef, useState } from 'react';
import { createSound, defaults, readPreferences, savePreferences, type Mix, type Profile } from '@/adapters/sound';
import type { Locale } from '@/domain/experience';

function audible({music,effects}:Mix) {
  return (music.enabled && music.volume>0) || (effects.enabled && effects.volume>0);
}

export function useSound(profile: Profile, restoreLocale: (locale: Locale) => void) {
  const player = useRef<ReturnType<typeof createSound> | null>(null);
  const [mix, setMix] = useState<Mix>(defaults);
  const [failed, setFailed] = useState(false);
  const [trackFailed,setTrackFailed] = useState(false);
  const [unsaved,setUnsaved] = useState(false);
  const [playing, setPlaying] = useState(false);
  const request = useRef(0);
  const cancelPending = useCallback(() => ++request.current,[]);
  useEffect(() => {
    function restore() {
      const prefs = readPreferences();
      if (!prefs) setUnsaved(true);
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
      const enabled = audible(settings) && !document.hidden;
      if (enabled) {
        player.current ??= createSound({
          onFailure:setTrackFailed,
          onInterruption:()=>{
            cancelPending();
            setPlaying(false);
            setFailed(true);
          },
        });
        await player.current.start(settings,profile);
      } else await player.current?.suspend();
      if (token === request.current) {
        setPlaying(enabled);
        setFailed(false);
      }
    } catch {
      if (token === request.current) {
        // A stalled context can keep every subsequent retry waiting on the
        // same suspension. Retire it muted and retry with a fresh gesture.
        void player.current?.close().catch(()=>{});
        player.current=null;
        setTrackFailed(false);
        setPlaying(false);
        setFailed(true);
      }
    }
  },[mix,profile,cancelPending]);

  // A direct link can skip both entry buttons. Start in the gesture itself,
  // once per player, including when a drag ends without a click.
  function unlock() {
    if (!player.current && !failed && audible(mix) && !document.hidden) void start();
  }

  useEffect(() => { player.current?.target(profile); },[profile]);
  useEffect(() => {
    function visibility() {
      if (!player.current) return;
      if (document.hidden) {
        const token = cancelPending();
        setPlaying(false);
        void player.current.suspend().catch(()=>{
          if (token === request.current) setFailed(true);
        });
      } else if (!failed) void start();
    }
    document.addEventListener('visibilitychange',visibility);
    return ()=>document.removeEventListener('visibilitychange',visibility);
  },[start,failed,cancelPending]);

  const heard = useRef(new Set<string>());
  const cue = useCallback((id: string) => {
    if (heard.current.has(id)) return;
    heard.current.add(id);
    if (mix.effects.enabled && playing && !document.hidden) {
      try { player.current?.reveal(); } catch { setFailed(true); }
    }
  },[mix.effects.enabled,playing]);

  function update(bus: keyof Mix, change: Partial<Mix['music']>) {
    const channel = {...mix[bus], ...change};
    const next = {...mix,[bus]:channel};
    setMix(next);
    setUnsaved(!savePreferences({[bus]:channel}));
    void start(next);
  }
  function language(locale: Locale) {
    setUnsaved(!savePreferences({locale}));
  }
  return {mix, update, language, unsaved, failed:failed||trackFailed, playing, start, unlock, cue};
}

const labels = {
  en: {unsaved:'Preferences only apply to this session.',title:'Sound settings', note:'Test audio', music:'Music', effects:'Sound effects', start:'Start audio', retry:'Audio unavailable. Retry'},
  'zh-CN': {unsaved:'偏好无法保存，仅在本次使用中生效。',title:'声音设置', note:'测试音频', music:'背景音乐', effects:'音效', start:'开启声音', retry:'声音不可用，点击重试'},
};

export function SoundControls({sound,locale}: {sound:ReturnType<typeof useSound>;locale:Locale}) {
  const t=labels[locale];
  const muted=!audible(sound.mix);
  return <>
    <button type="button" className="text-control sound-control" popoverTarget="sound" aria-label={t.title} title={t.title}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M10 5 5 9H2v6h3l5 4V5Z"/>
        {sound.playing ? <path d="M15 8Q19 12 15 16 M18 5Q25 12 18 19"/> :
          (muted || sound.failed) && <path d="M16 9l6 6m0-6-6 6"/>}
      </svg>
    </button>
    <section popover="auto" id="sound" aria-label={t.title}>
      <p>{t.note}</p>
      {sound.unsaved && <p role="status">{t.unsaved}</p>}
      {(['music','effects'] as const).map(bus=>{
        const channel=sound.mix[bus];
        const volume=Math.round(channel.volume*100);
        return <div key={bus}>
          <label><input type="checkbox" checked={channel.enabled}
            onChange={e=>sound.update(bus,{enabled:e.target.checked})} /> {t[bus]}</label>
          <span>{volume}%</span>
          <input type="range" aria-label={t[bus]} aria-valuetext={volume+'%'} value={volume} min={0} max={100}
            onChange={e=>sound.update(bus,{volume:e.target.valueAsNumber/100})}/>
        </div>;
      })}
      {(!sound.playing || sound.failed) && !muted &&
        <button className="text-control" onClick={()=>sound.start()}>{sound.failed ? t.retry : t.start}</button>}
    </section>
  </>;
}
