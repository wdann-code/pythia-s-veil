import type { View } from '@/domain/experience';
export interface NavigationPort {
  current(): View;
  push(view: View, replace?: boolean): void;
  subscribe(listener: (view: View) => void): () => void;
}
export const browserNavigation: NavigationPort = {
  current() {
    const hash = window.location.hash.slice(1);
    if (hash === 'ritual') return 'selection';
    if (hash === 'threefold' || /^threefold\/[\w-]{1,128}$/.test(hash)) return hash as View;
    if (hash === 'draw' || hash === 'archive') return hash;
    if (/^(reading|archive)\/\d{4}-\d{2}-\d{2}$/.test(hash)) return hash as View;
    return 'entrance';
  },
  push(view, replace = false) {
    const url = view === 'entrance' ? location.pathname + location.search : '#' + (view === 'selection' ? 'ritual' : view);
    window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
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
