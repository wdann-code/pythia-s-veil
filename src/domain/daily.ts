import { profiles, type ContentVersion } from './emotion';
import { arcana, originalProfiles } from '@/content/arcana';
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
const prompts: Record<Theme, [string, string, string, string]> = {
  open: ['Notice where this image meets your day.', '留意这个意象与今天的哪一刻相遇。', 'You might keep a single word from this card close today.', '不妨从牌中挑一个词，让它陪伴今天的你。'],
  general: ['Look at a small decision in this light.', '试着借这束光，看看今天的一个小决定。', 'Consider writing down one thing that matters before making plans.', '安排行程前，可以先写下一件对你重要的事。'],
  love: ['Consider the space between listening and answering.', '把这份觉察带到一段关系里，看看倾听与回应之间的空间。', 'You might ask someone how they feel and leave room for the answer.', '或许可以问问对方的感受，给回答留一点时间。'],
  career: ['Bring this perspective to a project still in progress.', '从这个角度，重新看一件尚在进行的工作或学习计划。', 'Try setting aside ten minutes for one manageable step.', '可以留出十分钟，只尝试一个能做到的小步骤。'],
  inner: ['Let this image mirror a feeling you have yet to name.', '让这个意象映照内心一种尚未命名的感受。', 'You might take a quiet breath and write without editing.', '不妨安静地呼吸一次，写下最初浮现的话。'],
};

const numerals = '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ');
export const deck = arcana.map(([number, profile, en, zh, words, keywords, meaning, symbolism, question, reflection]) => ({
  number, numeral: numerals[number], profile, id: 'major-'+String(number).padStart(2,'0'),
  en: {name: en, keywords: words, symbolism: meaning, reflection: question},
  'zh-CN': {name: zh, keywords, symbolism, reflection},
}));
export type Card = typeof deck[number];
export function storedProfile(card:Card, version:ContentVersion) {
  return version==='draft-1' ? originalProfiles[card.number] : card.profile;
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
  schemaVersion: 1; contentVersion: ContentVersion; id: string; date: string; instant: string; zone: string;
  theme: Theme; cardId: string; profile: Card['profile']; reading: Record<Locale, Reading>;
};
export function compose(card: Card, theme: Theme): Day['reading'] {
  const [en, zh, suggestion, action] = prompts[theme];
  return {
    en: {...card.en, interpretation: card.en.name + ' invites you to explore ' +
      card.en.keywords.toLowerCase().replace(' · ', ' and ') + '. ' + en, suggestion},
    'zh-CN': {...card['zh-CN'], interpretation: '「'+card['zh-CN'].name+'」邀请你感受'+
      card['zh-CN'].keywords.replace(' · ', '与')+'。'+zh, suggestion: action},
  };
}
export function collection(records: Day[]) {
  return deck.map(card => ({card, history: records.filter(day => day.cardId === card.id)}));
}
