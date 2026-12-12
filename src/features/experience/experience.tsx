'use client';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useReducer, useRef, type Dispatch, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { initialState, transition, deriveExperience, type ExperienceEvent, type ExperienceState } from '@/domain/experience';
import { browserNavigation, type NavigationPort } from '@/adapters/platform/navigation';
import { useSystemReducedMotion } from '@/adapters/platform/reduced-motion';
import { copy } from '@/content/copy';
import { Button } from '@/components/button';
import { EmbroideredTitle } from '@/components/embroidered-title';
import { EntranceArt, Orb } from '@/components/artwork';

const StateContext = createContext(initialState);
const DispatchContext = createContext<Dispatch<ExperienceEvent>>(() => {});

function Scene({ children, animate, name }: { children: ReactNode; animate: boolean; name: string }) {
  const present = useIsPresent();
  return <motion.section className={`scene scene-${name}`} aria-hidden={!present} inert={!present}
    initial={{ opacity: 0, scale: animate ? .98 : 1, filter: animate ? 'blur(5px)' : 'none' }}
    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
    exit={{ opacity: 0, scale: animate ? 1.12 : 1, filter: animate ? 'blur(8px)' : 'none' }}
    transition={{ duration: animate ? .85 : 0, ease: [.22, 1, .36, 1] }}
    style={!present ? { position: 'absolute', inset: 0, pointerEvents: 'none' } : undefined}>
    {children}
  </motion.section>;
}

function Entrance({ hasEntered, animate }: { animate: boolean; hasEntered: RefObject<boolean> }) {
  const { locale } = useContext(StateContext), send = useContext(DispatchContext), t = copy[locale];
  const enter = useRef<HTMLButtonElement>(null);
  const present = useIsPresent();
  useLayoutEffect(() => { if (present && hasEntered.current) enter.current?.focus({ preventScroll: true }); }, [hasEntered, present]);
  return <>
    <div className="entrance-heading">
      <p className="eyebrow">{locale === 'en' ? 'A MOMENT BETWEEN WORLDS' : '在此刻，停留片刻'}</p>
      <h1 className="brand"><EmbroideredTitle animate={animate}>Pythia’s Veil</EmbroideredTitle></h1>
      <p className="tagline">{t.tagline}</p>
    </div>
    <EntranceArt animate={animate} />
    <div className="entrance-action">
      <Button ref={enter} onClick={() => send({ type: 'ENTER' })}>{t.enter}<span className="button-arrow" aria-hidden="true">↗</span></Button>
      <p>{t.invitation}</p>
    </div>
  </>;
}

function Selection({ animate }: { animate: boolean }) {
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
      <label className="ritual-option is-unavailable">
        <input type="radio" name="mode" value="threefold" disabled />
        <div className="option-art" aria-hidden="true"><Orb miniature triple /></div>
        <span className="option-title">{t.threefold}</span><span className="option-description">{t.threefoldDescription}</span>
        <span className="option-status">{t.unavailable}</span>
      </label>
    </fieldset>
    <div className="selection-action"><Button disabled aria-describedby="scope-note">{t.begin}</Button>
      <p id="scope-note">{t.boundary}</p>
    </div>
  </div>;
}

export function Experience({ navigation = browserNavigation }: { navigation?: NavigationPort }) {
  const [state, dispatch] = useReducer(transition, initialState);
  const current = useRef<ExperienceState>(initialState);
  const hasEntered = useRef(false);
  const reduced = useSystemReducedMotion();
  const config = deriveExperience(state, reduced);
  const send = useCallback((event: ExperienceEvent) => {
    const next = transition(current.current, event);
    if (next === current.current) return;
    if (event.type === 'ENTER') {
      hasEntered.current = true;
      navigation.push(next.view);
    }
    current.current = next; // synchronous guard, including multiple events in one React batch
    dispatch(event);
  }, [navigation]);
  useEffect(() => {
    const restore = (view: ExperienceState['view']) => {
      if (view === 'selection') hasEntered.current = true;
      send({ type: 'RESTORE_VIEW', view });
    };
    restore(navigation.current());
    return navigation.subscribe(restore);
  }, [navigation, send]);
  useEffect(() => { document.documentElement.lang = state.locale; }, [state.locale]);
  const t = copy[state.locale];
  function returnToEntrance() {
    navigation.push('entrance'); send({ type: 'RESTORE_VIEW', view: 'entrance' });
  }
  return <StateContext value={state}><DispatchContext value={send}>
    <div className="experience" data-motion={config.animate ? 'flow' : 'still'} data-profile={config.profile} data-view={state.view}>
      <div className="environment" aria-hidden="true"><div className="window-light" /><div className="floor-shadow" /><div className="atmosphere-grain" /></div>
      <header className="toolbar">
        <div>{state.view === 'selection' && <button className="text-control back-control" onClick={returnToEntrance}><span aria-hidden="true">←</span> {t.back}</button>}</div>
        <nav aria-label={state.locale === 'en' ? 'Experience settings' : '体验设置'}>
          <button className="text-control language-control" aria-label="English" aria-pressed={state.locale === 'en'} onClick={() => send({ type: 'SET_LOCALE', locale: 'en' })}>EN</button>
          <span className="control-divider" aria-hidden="true" />
          <button className="text-control language-control" aria-label="简体中文" aria-pressed={state.locale === 'zh-CN'} onClick={() => send({ type: 'SET_LOCALE', locale: 'zh-CN' })}>中</button>
          <button className="text-control motion-control" disabled={reduced} aria-label={reduced ? t.systemMotion : state.ambientPaused ? t.resume : t.pause} aria-pressed={reduced || state.ambientPaused} title={reduced ? t.systemMotion : undefined} onClick={() => send({ type: 'TOGGLE_MOTION' })}>
            <span aria-hidden="true">{state.ambientPaused ? '▷' : 'Ⅱ'}</span><span>{config.animate ? t.movement : t.still}</span>
          </button>
          <span className="sound-unavailable" role="img" aria-label={t.sound} title={t.sound}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M10 5 5 9H2v6h3l5 4V5ZM16 9l6 6m0-6-6 6" /></svg></span>
        </nav>
      </header>
      <main id="main" className="stage">
        <AnimatePresence initial={false}>
          {state.view === 'entrance' ? <Scene key="entrance" name="entrance" animate={config.animate}><Entrance animate={config.animate} hasEntered={hasEntered} /></Scene>
            : <Scene key="selection" name="selection" animate={config.animate}><Selection animate={config.animate} /></Scene>}
        </AnimatePresence>
      </main>
      <footer className="page-footer"><span>{t.footer}</span><span>{t.prototype}<span aria-hidden="true"> · </span>M1-A</span></footer>
    </div>
  </DispatchContext></StateContext>;
}
