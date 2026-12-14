import { supportedVersion, type ContentVersion } from '@/domain/emotion';
import { storedProfile, deck, themes, type Theme } from '@/domain/daily';
import { combineProfile, createThreefold, validThreefoldSlots, type Threefold, type ThreefoldCard } from '@/domain/threefold';

export interface ThreefoldPort {
  now(): string;
  uuid(): string;
  uint(): number;
  get(key: string): string | null;
  put(key: string, value: string): void;
}

export const sessionKey = 'pv:session:v1';
const locales = ['en', 'zh-CN'] as const;
const fields = ['keywords', 'symbolism', 'interpretation', 'reflection', 'suggestion'] as const;
const maxBytes = 128 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validText(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 2048 && value.trim().length > 0;
}

function validInstant(value: unknown): boolean {
  if (typeof value !== 'string' || value.length !== 24) return false;
  const instant = new Date(value);
  return Number.isFinite(instant.getTime()) && instant.toISOString() === value;
}

function validCard(value: unknown, version:ContentVersion): value is ThreefoldCard {
  if (!isRecord(value)) return false;
  const card = deck.find(card => card.id === value.cardId);
  const reading = value.reading;
  if (!card || value.profile !== storedProfile(card,version) || !isRecord(reading)) return false;
  return locales.every(locale => {
    const text = reading[locale];
    return isRecord(text) && text.name === card[locale].name && fields.every(field => validText(text[field]));
  });
}

function parse(raw: string): Threefold | null {
  if (raw.length > maxBytes || new TextEncoder().encode(raw).byteLength > maxBytes) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || data.schemaVersion !== 1 || !supportedVersion(data.contentVersion) ||
      typeof data.id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(data.id) || !validInstant(data.instant) ||
      typeof data.theme !== 'string' || !Object.hasOwn(themes, data.theme) || !validThreefoldSlots(data.slots)) return null;

    const { cards, summary, revealed, contentVersion } = data;
    if (!Array.isArray(cards) || cards.length !== data.slots.length || !cards.every(card=>validCard(card,contentVersion)) ||
      new Set(cards.map(card => card.cardId)).size !== cards.length) return null;
    const [past, present, future] = cards;
    if (data.profile !== combineProfile(past.profile, present.profile, future.profile) ||
      !isRecord(summary) || !locales.every(locale => validText(summary[locale])) ||
      typeof revealed !== 'number' || !Number.isInteger(revealed) || revealed < 0 || revealed > cards.length) return null;
    return data as Threefold;
  } catch {
    return null;
  }
}

export function createThreefoldRepository(port: ThreefoldPort) {
  function load(): Threefold | 'invalid' | 'unavailable' | null {
    try {
      const raw = port.get(sessionKey);
      return raw === null ? null : parse(raw) ?? 'invalid';
    } catch {
      return 'unavailable';
    }
  }

  function save(result: Threefold): boolean {
    try {
      const raw = JSON.stringify(result);
      if (!parse(raw)) return false;
      const previous = port.get(sessionKey);
      if (previous !== null && !parse(previous)) return false;
      port.put(sessionKey, raw);
      return port.get(sessionKey) === raw;
    } catch {
      return false;
    }
  }

  return {
    create: (theme: Theme, slots: number[]): Threefold => ({
      ...createThreefold(theme, slots, () => port.uint()),
      id: port.uuid(),
      instant: port.now(),
    }),
    save,
    load,
  };
}

export const threefoldRepository = createThreefoldRepository({
  now: () => new Date().toISOString(),
  // getRandomValues also works when the origin lacks secure-context APIs such as Web Locks.
  uuid: () => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''),
  uint: () => crypto.getRandomValues(new Uint32Array(1))[0],
  get: key => sessionStorage.getItem(key),
  put: (key, value) => sessionStorage.setItem(key, value),
});
