import { profiles, currentVersion } from './emotion';
import { compose, deck, themes, type Card, type Day, type Theme } from './daily';
import type { Locale } from './experience';

export type ThreefoldCard = Pick<Day, 'cardId' | 'profile' | 'reading'>;
export type Threefold = {
  schemaVersion: 1;
  contentVersion: Day['contentVersion'];
  id: string;
  instant: string;
  theme: Theme;
  slots: number[];
  cards: ThreefoldCard[];
  profile: Card['profile'];
  summary: Record<Locale, string>;
  revealed: number;
};

const positions = ['past', 'present', 'future'] as const;
type SpreadSuggestions = Record<Theme, Record<(typeof positions)[number], Record<Locale, string>>>;

const suggestions: SpreadSuggestions = {
  open: {
    past: {
      en: 'You might write down a small memory this image brings up, keeping the details as you remember them.',
      'zh-CN': '若这幅画让你想起某个小片段，可以把它按记忆中的样子写下来。',
    },
    present: {
      en: 'You might choose a detail in the image and give it a moment of your attention.',
      'zh-CN': '可以挑一个画里的细节，静静看一会儿。',
    },
    future: {
      en: 'Consider keeping one word from the card close and seeing when it comes back to you.',
      'zh-CN': '不妨记住牌里的一个词，看看它会在什么时候再次浮现。',
    },
  },
  general: {
    past: {
      en: 'If a recent decision comes to mind, you could note what made sense about it at the time.',
      'zh-CN': '如果想起最近做过的一个决定，可以记下它在当时为什么说得通。',
    },
    present: {
      en: 'Before finalizing a plan, you might ask yourself what you most want to make time for today.',
      'zh-CN': '敲定安排前，可以问问自己今天最想给哪件事留出时间。',
    },
    future: {
      en: 'You could try one small change tomorrow and note what it does for your day.',
      'zh-CN': '明天可以试着改动一件小事，看看它给你的一天带来什么变化。',
    },
  },
  love: {
    past: {
      en: 'You might recall a time you felt heard and put into words what helped.',
      'zh-CN': '不妨回想一次被认真倾听的经历，试着说清当时什么给了你帮助。',
    },
    present: {
      en: 'If you feel comfortable, you could ask how they see the situation and share one thing that matters to you.',
      'zh-CN': '如果你觉得自在，可以问问对方怎么看这件事，也说一件自己在意的事。',
    },
    future: {
      en: 'You might offer one small gesture of care and leave room for the other person to respond in their own time.',
      'zh-CN': '可以试着表达一点关心，再给对方留出按自己节奏回应的时间。',
    },
  },
  career: {
    past: {
      en: 'You might revisit an old piece of work and name one skill you gained in making it.',
      'zh-CN': '不妨翻看一件旧作品，写下完成它的过程中习得的一项本领。',
    },
    present: {
      en: 'You might set aside ten minutes for one concrete part of a project or assignment.',
      'zh-CN': '可以留出十分钟，只处理一个项目或一项作业里具体的一小部分。',
    },
    future: {
      en: 'Consider sketching a first attempt or asking someone for feedback on a single decision.',
      'zh-CN': '可以先画一份草图，或找人只就一个决定给些反馈。',
    },
  },
  inner: {
    past: {
      en: 'You might write a sentence about when that response first felt useful to you.',
      'zh-CN': '可以写一句话，回想这个反应最早是在什么时候帮到了你。',
    },
    present: {
      en: 'You could take a quiet breath and name what you feel in a few words, leaving them unedited.',
      'zh-CN': '可以安静地呼吸一次，用几个词写下此刻的感受，先不必修改。',
    },
    future: {
      en: 'If that feeling returns, consider taking a moment to ask what you need before answering it.',
      'zh-CN': '如果那种感受再次出现，可以先停一会儿，问问自己此刻需要什么。',
    },
  },
};

const summaryActions: Record<Theme, Record<Locale, string>> = {
  open: { en: 'follow whichever detail still holds your attention.', 'zh-CN': '从那个仍让你想多看一眼的细节出发。' },
  general: { en: 'use that direction to revisit one decision in your day.', 'zh-CN': '借这个方向，重新看看日常中的一个决定。' },
  love: { en: 'consider how it could inform one conversation or gesture of care.', 'zh-CN': '想想它能给一次交谈或一个关心对方的小举动带来什么启发。' },
  career: { en: 'apply it to one small part of a project you can try out this week.', 'zh-CN': '把它用在计划的一小部分上，看看本周能试些什么。' },
  inner: { en: 'write about how it could change the way you meet a familiar feeling.', 'zh-CN': '写写它可能怎样改变你面对某种熟悉感受的方式。' },
};


function validSlot(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < deck.length;
}

export function validThreefoldSlots(value: unknown): value is number[] {
  return Array.isArray(value) && value.length === positions.length &&
    Array.from(value).every(validSlot) && new Set(value).size === positions.length;
}

export function toggleSlot(slots: number[], index: number): number[] {
  if (!validSlot(index)) return slots;
  if (slots.includes(index)) return slots.filter(slot => slot !== index);
  return slots.length < positions.length ? [...slots, index] : slots;
}

export function combineProfile(past: Card['profile'], present: Card['profile'], future: Card['profile']) {
  return past === future ? past : present;
}

function uniformIndex(uint: () => number, count: number) {
  const range = 2 ** 32;
  const limit = Math.floor(range / count) * count;
  for (;;) {
    const value = uint();
    if (!Number.isInteger(value) || value < 0 || value >= range) throw new RangeError('Expected uint32');
    if (value < limit) return value % count;
  }
}

function shuffledDeck(uint: () => number) {
  const cards = [...deck];
  for (let tail = cards.length - 1; tail > 0; tail--) {
    const index = uniformIndex(uint, tail + 1);
    [cards[tail], cards[index]] = [cards[index], cards[tail]];
  }
  return cards;
}

function composeReading(card: Card, theme: Theme, position: (typeof positions)[number]): Day['reading'] {
  const insight = compose(card, theme);
  const suggestion = suggestions[theme][position];
  const en = card.en.keywords.toLowerCase().replace(' · ', ' and ');
  const zh = card['zh-CN'].keywords.replace(' · ', '与');
  const introductions = {
    past: { en: `${card.en.name} brings ${en} into view as you look back.`, 'zh-CN': `回望过去，「${card['zh-CN'].name}」让你留意曾经的${zh}。` },
    present: { en: `In the present, ${card.en.name} asks you to make room for ${en}.`, 'zh-CN': `此时此刻，「${card['zh-CN'].name}」请你为${zh}留出一点空间。` },
    future: { en: `${card.en.name} invites you to take ${en} into whatever you try next.`, 'zh-CN': `展望未来，「${card['zh-CN'].name}」邀请你带着${zh}尝试下一步。` },
  }[position];
  return {
    en: { ...card.en, interpretation: `${introductions.en} ${insight.en.interpretation}`, suggestion: suggestion.en },
    'zh-CN': { ...card['zh-CN'], interpretation: introductions['zh-CN'] + insight['zh-CN'].interpretation, suggestion: suggestion['zh-CN'] },
  };
}

function composeSummary(past: Card, present: Card, future: Card, theme: Theme, profile: Card['profile']): Threefold['summary'] {
  const pastEn = past.en.keywords.toLowerCase().replace(' · ', ' and ');
  const presentEn = present.en.keywords.toLowerCase().replace(' · ', ' and ');
  const futureEn = future.en.keywords.toLowerCase().replace(' · ', ' and ');
  const pastZh = past['zh-CN'].keywords.replace(' · ', '与');
  const presentZh = present['zh-CN'].keywords.replace(' · ', '与');
  const futureZh = future['zh-CN'].keywords.replace(' · ', '与');
  return {
    en: `${past.en.name} brings an earlier experience of ${pastEn} to mind. In light of ${presentEn} in ${present.en.name}, consider which part of that experience still matters to you. ${future.en.name} offers ${futureEn} as a way to carry it forward. ${profiles[profile].copyTone.en}${summaryActions[theme].en}`,
    'zh-CN': `「${past['zh-CN'].name}」让你想起过去与${pastZh}有关的一段经历。借「${present['zh-CN'].name}」里的${presentZh}回看，当时的什么对现在仍有分量？「${future['zh-CN'].name}」里的${futureZh}，也许能帮你把它带进接下来的一步。${profiles[profile].copyTone['zh-CN']}${summaryActions[theme]['zh-CN']}`,
  };
}

export function createThreefold(theme: Theme, slots: number[], uint: () => number): Omit<Threefold, 'id' | 'instant'> {
  if (!validThreefoldSlots(slots)) throw new RangeError('Expected three distinct in-range slots');
  if (!Object.hasOwn(themes, theme)) throw new RangeError('Invalid theme');
  const ordered = [...slots];
  const shuffled = shuffledDeck(uint);
  const [past, present, future] = ordered.map(index => shuffled[index]);
  const profile = combineProfile(past.profile, present.profile, future.profile);
  const cards = [past, present, future].map((card, index) => ({
    cardId: card.id,
    profile: card.profile,
    reading: composeReading(card, theme, positions[index]),
  }));
  return {
    schemaVersion: 1, contentVersion: currentVersion, theme, slots: ordered, cards, profile,
    summary: composeSummary(past, present, future, theme, profile), revealed: 0,
  };
}
