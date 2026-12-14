import { baseline, profiles, type Profile } from './emotion';
export type View = 'entrance' | 'selection' | 'draw' | 'threefold' | `threefold/${string}` | 'archive' | `reading/${string}` | `archive/${string}`;
export type Locale = 'en' | 'zh-CN';
export type ExperienceState = {
  view: View; locale: Locale; ambientPaused: boolean; mode: 'daily' | 'threefold' | null;
};
export type ExperienceEvent =
  | { type: 'ENTER' }
  | { type: 'RESTORE_VIEW'; view: View }
  | { type: 'SET_LOCALE'; locale: Locale }
  | { type: 'TOGGLE_MOTION' }
  | { type: 'SELECT_THREEFOLD' }
  | { type: 'SELECT_DAILY' };
export const initialState: ExperienceState = { view: 'entrance', locale: 'en', ambientPaused: false, mode: null };
export function transition(state: ExperienceState, event: ExperienceEvent): ExperienceState {
  switch (event.type) {
    case 'ENTER': return state.view === 'entrance' ? { ...state, view: 'selection' } : state;
    case 'RESTORE_VIEW': return state.view === event.view ? state : { ...state, view: event.view };
    case 'SET_LOCALE': return { ...state, locale: event.locale };
    case 'TOGGLE_MOTION': return { ...state, ambientPaused: !state.ambientPaused };
    case 'SELECT_THREEFOLD': return state.view === 'selection' ? { ...state, mode: 'threefold' } : state;
    case 'SELECT_DAILY': return state.view === 'selection' ? { ...state, mode: 'daily' } : state;
  }
}
export function deriveExperience(state: ExperienceState, reducedMotion: boolean, profile: Profile = baseline) {
  const id = Object.hasOwn(profiles,profile) ? profile : baseline;
  return { profile:id, emotion:profiles[id], animate: !reducedMotion && !state.ambientPaused };
}
