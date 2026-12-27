import { deck, type Day } from '@/domain/daily';
import type { Threefold } from '@/domain/threefold';
import { localDay, parseDay } from './daily';

export const starPrefix = 'pv:star:v1:';
export type Favorite = Day & { fromSpread?: true };
export type Favorites = { records: Favorite[]; damaged: boolean };
type Store = Pick<Storage, 'getItem' | 'setItem'>;

// Daily history remains the source of truth for dates. A spread only lives in
// the tab, so save the single revealed card's bilingual reading independently.
function decode(raw: string | null, id: string) {
  if (raw === null || raw === 'off' || raw === 'daily') return raw;
  const entry = parseDay(raw);
  return entry?.cardId === id ? entry : 'invalid';
}

export function readFavorites(days: Day[], store: Store): Favorites {
  const records: Favorite[] = [];
  let damaged = false;
  for (const {id} of deck) {
    const mark = decode(store.getItem(starPrefix + id), id);
    if (mark === 'invalid') { damaged = true; continue; }
    const history = days.filter(d => d.cardId === id);
    if (mark === 'off' || (mark === null && !history.some(d => !d.manualCollection))) continue;
    if (mark && mark !== 'daily') records.push({...mark, fromSpread: true});
    records.push(...history);
  }
  records.sort((a,b) => b.date.localeCompare(a.date) || b.instant.localeCompare(a.instant));
  return {records,damaged};
}

export function updateFavorite(store: Store, id: string, active: boolean, spread?: Threefold) {
  const key = starPrefix + id;
  if (!deck.some(card => card.id === id) || decode(store.getItem(key), id) === 'invalid') return false;
  let value = active ? 'daily' : 'off';
  if (active && spread) {
    const entry = spread.cards.slice(0,spread.revealed).find(c => c.cardId === id);
    if (!entry) return false;
    const {theme, instant, contentVersion} = spread;
    const snapshot: Day = {
      schemaVersion:1, contentVersion, theme, instant, date:localDay(new Date(instant)),
      zone:Intl.DateTimeFormat().resolvedOptions().timeZone, id:spread.id,
      cardId:id, profile:entry.profile, reading:entry.reading,
    };
    value = JSON.stringify(snapshot);
    if (decode(value,id) === 'invalid') return false;
  }
  store.setItem(key,value);
  return store.getItem(key) === value;
}

export const favorites = {
  list(days: Day[]) {
    try { return readFavorites(days,localStorage); }
    catch { return { records: [], damaged:true }; }
  },
  save(id: string, active: boolean, spread?: Threefold) {
    try { return updateFavorite(localStorage,id,active,spread); }
    catch { return false; }
  },
};
