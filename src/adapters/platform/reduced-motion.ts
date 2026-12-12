'use client';
import { useSyncExternalStore } from 'react';
const query = '(prefers-reduced-motion: reduce)';
function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}
function getSnapshot() { return window.matchMedia(query).matches; }
function getServerSnapshot() { return false; }
// CSS also enforces reduce before hydration. This subscription covers changes mid-transition.
export function useSystemReducedMotion() { return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot); }
