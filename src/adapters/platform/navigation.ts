import {archiveLocation} from '@/domain/archive';
import type { View } from '@/domain/experience';
export interface NavigationPort {
  current(): View;
  push(view: View, replace?: boolean): void;
  backLayer?():boolean;
  subscribe(listener: (view: View) => void): () => void;
}
export const browserNavigation: NavigationPort = {
  current() {
    const hash = window.location.hash.slice(1);
    if (archiveLocation(hash)) return hash as View;
    if (hash === 'ritual') return 'selection';
    if (hash === 'threefold' || /^threefold\/[\w-]{1,128}$/.test(hash)) return hash as View;
    if (hash === 'draw' || hash === 'archive') return hash;
    if (/^(reading|archive)\/\d{4}-\d{2}-\d{2}$/.test(hash)) return hash as View;
    return 'entrance';
  },
  push(view, replace = false) {
    const url = view === 'entrance' ? location.pathname + location.search : '#' + (view === 'selection' ? 'ritual' : view);
    const layer=archiveLocation(view)?.layer;
    const from=archiveLocation(browserNavigation.current())?.layer;
    const nested=replace ? !!layer && history.state?.archiveLayer===layer :
      (layer==='detail' && from==='overview') ||
      (layer==='solo' && (from==='hall' || browserNavigation.current()==='archive'));
    window.history[replace ? 'replaceState' : 'pushState'](nested ? {archiveLayer:layer} : null, '', url);
    // A short viewport may have scrolled down to the previous scene's CTA.
    window.scrollTo({ top: 0, behavior: 'instant' });
  },
  backLayer() {
    const layer=archiveLocation(browserNavigation.current())?.layer;
    if (!layer || history.state?.archiveLayer!==layer) return false;
    window.history.back();
    return true;
  },
  subscribe(listener) {
    // A same-document traversal can dispatch both events for one URL.
    let lastPop:string|undefined;
    const update = (event:Event) => {
      if(event.type==='hashchange' && location.href===lastPop) {lastPop=undefined;return;}
      lastPop=event.type==='popstate' ? location.href : undefined;
      listener(browserNavigation.current());
    };
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('hashchange', update); };
  },
};
