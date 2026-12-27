import { currentVersion, supportedVersion } from '@/domain/emotion';
import { compose, storedProfile, deck, sample, themes, type Day, type Theme } from '@/domain/daily';

type Clock = Pick<Day, 'date' | 'instant' | 'zone'>;
export type Resolution = {status: 'existing' | 'saved' | 'unsaved'; record: Day} |
  {status: 'dateChanged' | 'noLock' | 'corrupt' | 'unavailable'; record?: never};
export interface DailyPort {
  now(): Clock;
  uint(): number;
  uuid(): string;
  get(key: string): string | null;
  put(key: string, value: string): void;
  keys(): string[];
  lock?: (action: () => Resolution) => Promise<Resolution>;
}
const prefix = 'pv:daily:v1:';
export const key = (date: string) => prefix + date;
export function validDate(value: string) {
  const d = new Date(value+'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(d.getTime()) && d.toISOString().slice(0,10) === value;
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 2048;
}
export function parseDay(raw: string, date?: string): Day | null {
  if (raw.length > 131072 || new TextEncoder().encode(raw).byteLength > 131072) return null;
  try {
    const d = JSON.parse(raw);
    const card = deck.find(c => c.id === d.cardId);
    if (d.schemaVersion !== 1 || !supportedVersion(d.contentVersion) ||
        !text(d.date) || !validDate(d.date) || (date !== undefined && d.date !== date) ||
        d.fromSpread !== undefined || (d.manualCollection !== undefined && d.manualCollection !== true) ||
        !text(d.id) || !text(d.zone) || !text(d.instant) || new Date(d.instant).toISOString() !== d.instant ||
        !text(d.theme) || !Object.hasOwn(themes,d.theme) || !card || d.profile !== storedProfile(card,d.contentVersion)) return null;
    for (const locale of ['en','zh-CN'] as const) {
      const reading = d.reading[locale];
      if (reading.name !== card[locale].name) return null;
      if (!['name','keywords','symbolism','interpretation','reflection','suggestion'].every(k => text(reading[k]))) return null;
    }
    return d;
  } catch { return null; }
}
export type Library = {records: Day[]; invalid: string[]; unavailable: boolean};
export function createRepository(port: DailyPort) {
  function list(): Library {
    const records: Day[] = [], invalid: string[] = [];
    try {
      for (const k of port.keys().filter(k => k.startsWith(prefix)).sort().reverse()) {
        const raw = port.get(k);
        if (raw === null) continue;
        const date = k.slice(prefix.length);
        const record = parseDay(raw,date);
        if (record) records.push(record);
        else invalid.push(date);
      }
      return {records, invalid, unavailable: false};
    } catch { return {records: [], invalid: [], unavailable: true}; }
  }

  async function resolve(date: string, theme: Theme, retry?: Day, slot = 0): Promise<Resolution> {
    try {
      if (!port.lock) return {status:'noLock'};
      return await port.lock(() => {
        const now = port.now();
        if (!validDate(date) || (retry && retry.date !== date)) return {status:'dateChanged'};
        if (now.date !== date && !retry) return {status:'dateChanged'};
        const k = key(date);
        const raw = port.get(k);
        if (raw !== null) {
          const record = parseDay(raw,date);
          return record ? {status:'existing',record} : {status:'corrupt'};
        }
        if (now.date !== date) return {status:'dateChanged'};
        let record = retry;
        if (!record) {
          const card = sample(port.uint, slot);
          record = {...now, manualCollection: true, id: port.uuid(), schemaVersion: 1, contentVersion: currentVersion,
            theme, cardId: card.id, profile: card.profile, reading: compose(card,theme)};
        }
        try {
          const json = JSON.stringify(record);
          port.put(k,json);
          if (port.get(k) === json) return {status:'saved',record};
        } catch { /* Retain the exact candidate for a user-initiated retry. */ }
        return {status:'unsaved',record};
      });
    } catch { return {status:'unavailable'}; }
  }
  function unreadable() {
    // Recheck each value at export time in case another tab has recovered it.
    const entries = new Map<string,string>();
    for (const date of list().invalid) {
      const raw = port.get(key(date));
      if (raw !== null && !parseDay(raw,date)) entries.set(key(date),raw);
    }
    return entries.size ? JSON.stringify(Object.fromEntries(entries)) : null;
  }
  return {list, resolve, unreadable, today: () => port.now().date};
}

export function exportUnreadable() {
  try {
    const json = dailyRepository.unreadable();
    if (!json) return false;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([json],{type:'application/json'}));
    link.download = 'pythia-unreadable.json';
    link.click();
    window.setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    return true;
  } catch { return false; }
}

export function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export const dailyRepository = createRepository({
  now() {
    const d = new Date();
    return {date: localDay(d), instant: d.toISOString(), zone: Intl.DateTimeFormat().resolvedOptions().timeZone};
  },
  uint: () => crypto.getRandomValues(new Uint32Array(1))[0],
  uuid: () => crypto.randomUUID(),
  get: k => localStorage.getItem(k),
  put: (k,value) => localStorage.setItem(k,value),
  keys: () => Object.keys(localStorage),
  get lock() {
    return typeof navigator !== 'undefined' && navigator.locks
      ? (action: () => Resolution) => navigator.locks.request('pv:daily-write', action)
      : undefined;
  },
});
