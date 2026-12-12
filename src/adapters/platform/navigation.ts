import type { View } from '@/domain/experience';
export interface NavigationPort {
  current(): View;
  push(view: View): void;
  subscribe(listener: (view: View) => void): () => void;
}
// No readings, user history or persistence are created in M1-A.
export const browserNavigation: NavigationPort = {
  current: () => window.location.hash === '#ritual' ? 'selection' : 'entrance',
  push(view) {
    window.history.pushState(null, '', view === 'selection' ? '#ritual' : window.location.pathname + window.location.search);
    // A short viewport may have scrolled down to the previous scene's CTA.
    window.scrollTo({ top: 0, behavior: 'instant' });
  },
  subscribe(listener) {
    const update = () => listener(browserNavigation.current());
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('hashchange', update); };
  },
};
