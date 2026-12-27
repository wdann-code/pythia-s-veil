import { guidance } from '@/content/guidance';
import { profiles, type ContentVersion } from './emotion';
import { arcana, draft2And3Profiles, originalProfiles } from '@/content/arcana';
import type { Locale } from './experience';

export const themes = {
  open: { en: 'Keep it open', 'zh-CN': '保持开放' },
  general: { en: 'General guidance', 'zh-CN': '一般指引' },
  love: { en: 'Love & connection', 'zh-CN': '爱与关系' },
  career: { en: 'Career & growth', 'zh-CN': '学业与事业' },
  inner: { en: 'Inner self', 'zh-CN': '内在探索' },
};
export type Theme = keyof typeof themes;
export const themeIds = Object.keys(themes) as Theme[];

const numerals = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ');
export const deck = arcana.map(([number, profile, en, zh, words, keywords, meaning, symbolism, question, reflection]) => ({
  number, numeral: numerals[number], profile, id: 'major-'+String(number).padStart(2,'0'),
  en: {name: en, keywords: words, symbolism: meaning, reflection: question},
  'zh-CN': {name: zh, keywords, symbolism, reflection},
}));
export type Card = typeof deck[number];
export function storedProfile(card:Card, version:ContentVersion) {
  if (version === 'draft-1') return originalProfiles[card.number];
  if (version === 'draft-2' || version === 'draft-3') return draft2And3Profiles[card.number];
  return card.profile;
}
export function validateDeck(cards: Card[]) {
  if (cards.length !== 22 || cards.some((c,i) => c.number !== i || c.id !== 'major-'+String(i).padStart(2,'0')
    || !Object.hasOwn(profiles,c.profile) || !c.en.name || !c['zh-CN'].name)) throw new Error('Invalid major arcana');
}
validateDeck(deck);

// Cut the deck uniformly inside the write lock. The slot is an offset from
// that cut, so all 22 positions are distinct and none is favoured.
export function sample(uint: () => number, slot = 0): Card {
  if (!Number.isInteger(slot) || slot < 0 || slot >= deck.length) throw new RangeError('Invalid slot');
  const limit = Math.floor(2**32 / deck.length) * deck.length;
  for (;;) {
    const n = uint();
    if (!Number.isInteger(n) || n < 0 || n >= 2**32) throw new RangeError('Expected uint32');
    if (n < limit) return deck[(n + slot) % deck.length];
  }
}

type Reading = Card['en'] & { interpretation: string; suggestion: string };
export type Day = {
  // Pre-star daily entries were already collected at the time of the draw.
  manualCollection?: true;
  schemaVersion: 1; contentVersion: ContentVersion; id: string; date: string; instant: string; zone: string;
  theme: Theme; cardId: string; profile: Card['profile']; reading: Record<Locale, Reading>;
};
export function compose(card: Card, theme: Theme): Day['reading'] {
  const insight = guidance[card.id][theme];
  return {
    en: { ...card.en, ...insight.en },
    'zh-CN': { ...card['zh-CN'], ...insight['zh-CN'] },
  };
}
export function collection(records: Day[]) {
  return deck.map(card => ({card, history: records.filter(day => day.cardId === card.id)}));
}
