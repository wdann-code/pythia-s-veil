'use client';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties, type Dispatch, type ReactNode } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { initialState, transition, deriveExperience, type ExperienceEvent, type ExperienceState } from '@/domain/experience';
import { browserNavigation, type NavigationPort } from '@/adapters/platform/navigation';
import { useSystemReducedMotion } from '@/adapters/platform/reduced-motion';
import { copy } from '@/content/copy';
import { Button } from '@/components/button';
import { EmbroideredTitle } from '@/components/embroidered-title';
import { EntranceArt, Orb } from '@/components/artwork';
import { dailyCopy } from '@/content/daily-copy';
import { useDaily, type Daily } from './use-daily';
import { DailyAction, DailyScene, Intentions } from './daily-scene';
import { threefoldCopy } from '@/content/threefold-copy';
import { ThreefoldScene } from './threefold-scene';
import { useThreefold } from './use-threefold';
import { SoundControls, useSound } from './sound';
import type { Profile } from '@/domain/emotion';

const StateContext = createContext(initialState);
const DispatchContext = createContext<Dispatch<ExperienceEvent>>(() => {});

function Scene({ children, animate, name }: { children: ReactNode; animate: boolean; name: string }) {
  const present = useIsPresent();
  return <motion.section className={`scene scene-${name}`} aria-hidden={!present} inert={!present}
    initial={{ opacity: 0, scale: animate && name !== 'selection' ? .98 : 1, filter: animate ? 'blur(5px)' : 'none' }}
    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
    exit={{ opacity: 0, scale: animate && name !== 'draw' ? 1.12 : 1, filter: animate ? 'blur(8px)' : 'none' }}
    transition={{ duration: animate ? .85 : 0, ease: [.22, 1, .36, 1] }}
    style={!present ? { position: 'absolute', inset: 0, pointerEvents: 'none' } : undefined}>
    {children}
  </motion.section>;
}

function Entrance({ hasEntered, animate }: { animate: boolean; hasEntered: boolean }) {
  const { locale } = useContext(StateContext), send = useContext(DispatchContext), t = copy[locale];
  const enter = useRef<HTMLButtonElement>(null);
  const present = useIsPresent();
  useLayoutEffect(() => { if (present && hasEntered) enter.current?.focus({ preventScroll: true }); }, [hasEntered, present]);
  return <>
    <div className="entrance-heading">
      <p className="eyebrow">{locale === 'en' ? 'A MOMENT BETWEEN WORLDS' : '在此刻，停留片刻'}</p>
      <h1 className="brand"><EmbroideredTitle animate={animate && !hasEntered}>Pythia’s Veil</EmbroideredTitle></h1>
      <p className="tagline">{t.tagline}</p>
    </div>
    <EntranceArt animate={animate} />
    <div className="entrance-action">
      <Button ref={enter} onClick={() => send({ type: 'ENTER' })}>{t.enter}<span className="button-arrow" aria-hidden="true">↗</span></Button>
      <p>{t.invitation}</p>
    </div>
  </>;
}

function Selection({ animate, daily }: { animate: boolean; daily: Daily }) {
  const state = useContext(StateContext), send = useContext(DispatchContext), t = copy[state.locale];
  const heading = useRef<HTMLHeadingElement>(null);
  const present = useIsPresent();
  useLayoutEffect(() => { if (present) heading.current?.focus({ preventScroll: true }); }, [present]);
  return <div className="selection-content">
    <p className="selection-brand">Pythia’s Veil</p>
    <h1 ref={heading} tabIndex={-1} className="selection-heading">
      <EmbroideredTitle animate={animate} locale={state.locale}>{t.heading}</EmbroideredTitle>
    </h1>
    <p className="selection-intro">{t.selectionIntro}</p>
    <fieldset className="ritual-options"><legend className="sr-only">{t.modeLegend}</legend>
      <label className={`ritual-option ${state.mode === 'daily' ? 'is-selected' : ''}`}>
        <input type="radio" name="mode" value="daily" checked={state.mode === 'daily'} onChange={() => send({ type: 'SELECT_DAILY' })} />
        <div className="option-art" aria-hidden="true"><Orb miniature /></div>
        <span className="option-title">{t.daily}</span><span className="option-description">{t.dailyDescription}</span>
        <span className="option-status">{state.mode === 'daily' ? `✓ ${t.selected}` : t.select}</span>
      </label>
      <label className={`ritual-option ${state.mode === 'threefold' ? 'is-selected' : ''}`}>
        <input type="radio" name="mode" value="threefold" checked={state.mode==='threefold'} onChange={()=>send({type:'SELECT_THREEFOLD'})} />
        <div className="option-art" aria-hidden="true"><Orb miniature triple /></div>
        <span className="option-title">{t.threefold}</span><span className="option-description">{t.threefoldDescription}</span>
        <span className="option-status">{state.mode==='threefold' ? '✓ '+t.selected : t.selectThree}</span>
      </label>
    </fieldset>
    {state.mode==='threefold' ? <div className="selection-action">
      <Intentions daily={daily} locale={state.locale}/>
      <Button onClick={()=>daily.go('threefold')}>{t.begin}</Button>
      <p>{threefoldCopy[state.locale].hint}</p>
    </div> : <DailyAction daily={daily} locale={state.locale} selected={state.mode==='daily'} />}
  </div>;
}

export function Experience({ navigation = browserNavigation }: { navigation?: NavigationPort }) {
  const [state, dispatch] = useReducer(transition, initialState);
  const current = useRef<ExperienceState>(initialState);
  const [hasEntered, setHasEntered] = useState(false);
  const reduced = useSystemReducedMotion();
  const send = useCallback((event: ExperienceEvent) => {
    const next = transition(current.current, event);
    if (next === current.current) return;
    if (event.type === 'ENTER') {
      setHasEntered(true);
      navigation.push(next.view);
    }
    current.current = next; // synchronous guard, including multiple events in one React batch
    dispatch(event);
  }, [navigation]);
  const oracle=useThreefold();
  const {restoreSession}=oracle;
  const restore = useCallback((view: ExperienceState['view']) => {
    if (view !== 'entrance') setHasEntered(true);
    restoreSession(view);
    send({ type: 'RESTORE_VIEW', view });
  }, [send,restoreSession]);
  const daily = useDaily(state.view, navigation, restore);
  const spread=state.view.startsWith('threefold/') ? oracle.session?.result : undefined;
  const [gallery,setGallery]=useState<Profile>();
  const visibleProfile=state.view==='archive' || daily.archive ? gallery : spread?.revealed===3 ? spread.profile : undefined;
  const config = deriveExperience(state, reduced, visibleProfile ?? (daily.archive || daily.covered || state.view.startsWith('threefold') ? undefined : daily.record?.profile));
  const restoreLocale = useCallback((locale: ExperienceState['locale']) => send({type:'SET_LOCALE',locale}), [send]);
  const sound = useSound(config.profile, restoreLocale);
  function changeLocale(locale: ExperienceState['locale']) {
    restoreLocale(locale);
    sound.language(locale);
  }
  useEffect(() => { document.documentElement.lang = state.locale; }, [state.locale]);
  const t = copy[state.locale];
  const labels = dailyCopy[state.locale];
  const selection = state.view === 'selection';
  const detail = daily.archive?.detail ?? state.view.startsWith('archive/');
  const readingLink=state.view.startsWith('archive') ? oracle.returnTo : null;
  const scene = daily.covered ? 'draw' : state.view.split('/')[0];
  return <StateContext value={state}><DispatchContext value={send}>
    <div className="experience" data-motion={config.animate ? 'flow' : 'still'}
      onPointerUpCapture={e=>{if(e.isTrusted && e.isPrimary && e.button===0) sound.unlock();}}
      onClickCapture={e=>{if(e.isTrusted) sound.unlock();}}
      onKeyDownCapture={e=>{
        if(e.isTrusted && !e.repeat && !e.altKey && !e.metaKey && !e.ctrlKey &&
          ['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) sound.unlock();
      }}
      style={{
        '--light':config.emotion.atmosphere.color,
        '--intensity':config.emotion.atmosphere.intensity,
        '--pace':config.emotion.motion.tempo,
        '--drift-limit':config.emotion.motion.floatPx+'px',
      } as CSSProperties}
      data-profile={config.profile} data-view={scene}>
      <div className="environment" aria-hidden="true"><div className="window-light" /><div className="floor-shadow" /><div className="atmosphere-grain" /></div>
      <header className="toolbar">
        <div>{state.view !== 'entrance' && <button className="text-control back-control" disabled={daily.busy}
          onClick={() => detail ? daily.collapse() : daily.go(selection ? 'entrance' : readingLink ?? 'selection')}>
          <span aria-hidden="true">←</span> {selection ? t.back : daily.archive?.layer==='detail' ? labels.toGrid : detail ? labels.toArchive : readingLink ? threefoldCopy[state.locale].back : labels.back}</button>}
          {selection && <button className="text-control archive-link" onClick={() => daily.go('archive')}>{labels.archive}</button>}
        </div>
        <nav aria-label={state.locale === 'en' ? 'Experience settings' : '体验设置'}>
          <button className="text-control language-control" lang="en" aria-label="EN · English" aria-pressed={state.locale === 'en'} onClick={() => changeLocale('en')}>EN</button>
          <span className="control-divider" aria-hidden="true" />
          <button className="text-control language-control" lang="zh-CN" aria-label="中 · 简体中文" aria-pressed={state.locale === 'zh-CN'} onClick={() => changeLocale('zh-CN')}>中</button>
          <button className="text-control motion-control" disabled={reduced} aria-pressed={reduced || state.ambientPaused} title={reduced ? t.systemMotion : undefined} onClick={() => send({ type: 'TOGGLE_MOTION' })}>
            <span aria-hidden="true">{state.ambientPaused ? '▷' : 'Ⅱ'}</span><span>{config.animate ? t.movement : t.still}</span>{' '}
            <span className="sr-only"> · {reduced ? t.systemMotion : state.ambientPaused ? t.resume : t.pause}</span>
          </button>
          <SoundControls sound={sound} locale={state.locale} />
        </nav>
      </header>
      <main id="main" className="stage">
        <AnimatePresence initial={false}>
          {state.view === 'entrance' ? <Scene key="entrance" name="entrance" animate={config.animate}><Entrance animate={config.animate} hasEntered={hasEntered} /></Scene>
            : selection ? <Scene key="selection" name="selection" animate={config.animate}>
              <Selection animate={config.animate} daily={daily} />
            </Scene> : <Scene key={scene==='archive' ? scene : daily.covered ? 'draw' : state.view} name={scene} animate={config.animate}>
              {scene==='threefold' ?
                <ThreefoldScene daily={daily} oracle={oracle} view={state.view} locale={state.locale} animate={config.animate} cue={sound.cue}/> :
                <DailyScene onGallery={setGallery} daily={daily} view={state.view} locale={state.locale} animate={config.animate} cue={sound.cue} />}
            </Scene>}
        </AnimatePresence>
      </main>
      <footer className="page-footer"><span>{t.footer}</span><span>{t.prototype}<span aria-hidden="true"> · </span>M5</span></footer>
    </div>
  </DispatchContext></StateContext>;
}
