import { expect, it, vi } from 'vitest';
import { createThreefoldRepository, sessionKey, type ThreefoldPort } from '@/adapters/threefold';
import { deck, themeIds } from '@/domain/daily';
import { toggleSlot, type Threefold } from '@/domain/threefold';

function fixture() {
  const data = new Map<string, string>([['pv:daily:v1:2026-12-12', 'synthetic Daily record']]);
  let sessionNumber = 0;
  let lastIndex = deck.length - 1;
  const port: ThreefoldPort = {
    now: vi.fn(() => '2026-12-12T12:00:00.000Z'),
    uuid: vi.fn(() => `session-${++sessionNumber}`),
    uint: vi.fn(() => {
      const value = lastIndex--;
      if (lastIndex < 1) lastIndex = deck.length - 1;
      return value;
    }),
    get: key => data.get(key) ?? null,
    put: (key, value) => { data.set(key, value); },
  };
  return { data, port, repo: createThreefoldRepository(port) };
}

it('keeps the order of the chosen slots when removing and selecting cards', () => {
  const slots = [10, 1, 21];
  expect(toggleSlot(slots, 0)).toEqual(slots);
  expect(toggleSlot(toggleSlot(slots, 1), 4)).toEqual([10, 21, 4]);
  expect(toggleSlot(toggleSlot(slots, 1), 1)).toEqual([10, 21, 1]);
  expect(toggleSlot([1], deck.length)).toEqual([1]);
  expect(toggleSlot([1], 0.5)).toEqual([1]);
  expect(slots).toEqual([10, 1, 21]);
});

it('rejects invalid selections before drawing or touching storage', () => {
  const { repo, data, port } = fixture();
  for (const slots of [[0, 1], [0, 0, 1], [0, 1, 22], [0, -1, 1], [1, 2.5, 3], Array<number>(3)]) {
    expect(() => repo.create('open', slots)).toThrow(RangeError);
  }
  expect(port.uint).not.toHaveBeenCalled();
  expect(port.uuid).not.toHaveBeenCalled();
  expect(port.now).not.toHaveBeenCalled();
  expect(data.get(sessionKey)).toBeUndefined();
});

it('maps ordered slots after an unbiased shuffle without assuming adjacent cards', () => {
  const { repo, port, data } = fixture();
  vi.mocked(port.uint).mockReturnValueOnce(0xffffffff).mockReturnValueOnce(0);
  // Only the first swap moves cards, exchanging slot 21 with slot 0.
  let slot = 20;
  vi.mocked(port.uint).mockImplementation(() => slot--);
  const selected = [0, 1, 21];
  const result = repo.create('open', selected);
  expect(result.cards.map(card => card.cardId)).toEqual([deck[21].id, deck[1].id, deck[0].id]);
  expect(new Set(result.cards.map(card => card.cardId)).size).toBe(3);
  expect(port.uint).toHaveBeenCalledTimes(22);
  selected.reverse();
  expect(result.slots).toEqual([0, 1, 21]);
  expect(result).toMatchObject({ schemaVersion: 1, contentVersion: 'draft-4', revealed: 0 });
  expect(data.get(sessionKey)).toBeUndefined();
});

it('applies the same draw rules across rounds and uses the majority profile', () => {
  const { repo } = fixture();
  const wonder = repo.create('open', [19, 2, 0]);
  const mystery = repo.create('open', [12, 0, 15]);
  expect(wonder.profile).toBe('wonder');
  expect(mystery.profile).toBe('mystery');
  expect(wonder.id).not.toBe(mystery.id);
  for (let slot = 0; slot < deck.length; slot++) {
    const ordered = [slot, (slot + 4) % deck.length, (slot + 8) % deck.length];
    expect(repo.create('open', ordered).cards.map(card => card.cardId)).toEqual(ordered.map(index => deck[index].id));
  }
});

it('composes deterministic readings for all five themes and all three positions in both languages', () => {
  const { repo } = fixture();
  const spreads = [[0, 1, 2], [1, 0, 2], [1, 2, 0]];
  const results = spreads.flatMap(slots => themeIds.map(theme => repo.create(theme, slots)));
  for (const locale of ['en', 'zh-CN'] as const) {
    const texts = results.map(result => result.cards.find(card => card.cardId === deck[0].id)!.reading[locale]);
    expect(new Set(texts.map(text => text.interpretation)).size).toBe(15);
    expect(new Set(texts.map(text => text.suggestion)).size).toBe(15);
    for (const text of texts) {
      expect(text).toMatchObject({ name: deck[0][locale].name, keywords: deck[0][locale].keywords, symbolism: deck[0][locale].symbolism });
      expect(text.interpretation).toContain(deck[0][locale].name);
      expect(text.reflection.trim()).not.toBe('');
    }
    expect(new Set(results.map(result => result.summary[locale])).size).toBe(15);
    for (const result of results) {
      for (const card of result.cards) expect(result.summary[locale]).toContain(card.reading[locale].name);
    }
  }
  const previous = repo.create('inner', [0, 2, 1]);
  const next = repo.create('inner', [0, 2, 1]);
  expect(next.cards).toEqual(previous.cards);
  expect(next.summary).toEqual(previous.summary);
});

it('restores stored text and reveal progress with no random draws or Daily writes', () => {
  const { data, port, repo } = fixture();
  expect(repo.load()).toBeNull();
  const result = repo.create('career', [21, 5, 17]);
  result.cards[0].reading.en.interpretation = 'A previously saved sentence.';
  result.summary['zh-CN'] = '已保存的总结草稿。';
  expect(repo.save({ ...result, revealed: 2 })).toBe(true);
  const restored = createThreefoldRepository(port).load();
  expect(restored).toEqual({ ...result, revealed: 2 });
  expect(repo.save({ ...result, revealed: 3 })).toBe(true);
  expect(repo.load()).toEqual({ ...result, revealed: 3 });
  expect(port.uint).toHaveBeenCalledTimes(21);
  expect(data.get('pv:daily:v1:2026-12-12')).toBe('synthetic Daily record');
  expect([...data.keys()].sort()).toEqual(['pv:daily:v1:2026-12-12', sessionKey]);
});

it('preserves corrupt and unsupported stored data, including on save attempts', () => {
  const { data, repo } = fixture();
  const result = repo.create('love', [0, 2, 17]);
  const [first, second, third] = result.cards;
  const changes: Partial<Threefold>[] = [
    { schemaVersion: 999 as 1 },
    { contentVersion: 'unknown' as 'draft-1' },
    { id: 'invalid/id' },
    { instant: '2026-02-30T12:00:00.000Z' },
    { theme: 'toString' as 'love' },
    { slots: [0, 2, 2] },
    { slots: [0, 2, 22] },
    { cards: [first, second] },
    { cards: [first, first, third] },
    { cards: [{ ...first, cardId: 'unknown' }, second, third] },
    { cards: [{ ...first, profile: 'serenity' }, second, third] },
    { cards: [{ ...first, reading: { ...first.reading, 'zh-CN': { ...first.reading['zh-CN'], name: '世界' } } }, second, third] },
    { cards: [{ ...first, reading: { ...first.reading, en: { ...first.reading.en, reflection: ' ' } } }, second, third] },
    { profile: 'serenity' },
    { summary: { ...result.summary, en: 'a'.repeat(2049) } },
    { revealed: 3.5 },
    { revealed: -1 },
  ];
  const values = ['{', 'null', 'false', JSON.stringify({ ...result, padding: '字'.repeat(50000) }),
    ...changes.map(change => JSON.stringify({ ...result, ...change }))];
  for (const value of values) {
    data.set(sessionKey, value);
    expect(repo.load()).toBe('invalid');
    expect(repo.save(result)).toBe(false);
    expect(data.get(sessionKey)).toBe(value);
  }
});

it('can restart a valid session and retry failed writes without changing the in-memory result', () => {
  const { repo, port } = fixture();
  const first = repo.create('general', [19, 21, 7]);
  const second = repo.create('inner', [3, 8, 17]);
  expect(repo.save(first)).toBe(true);
  expect(repo.save({ ...second, revealed: 4 })).toBe(false);
  const put = port.put;
  port.put = () => { throw new Error('quota'); };
  expect(repo.save(second)).toBe(false);
  expect(repo.load()).toEqual(first);
  port.put = put;
  expect(repo.save(second)).toBe(true);
  expect(repo.load()).toEqual(second);
  port.get = () => { throw new Error('denied'); };
  expect(repo.load()).toBe('unavailable');
  expect(repo.save(second)).toBe(false);
  expect(port.uint).toHaveBeenCalledTimes(42);
});

it('uses the present for a three-way tie and validates old spreads against their original profiles',()=>{
  const {repo,data}=fixture();
  const result=repo.create('open',[0,2,17]);
  expect(result.profile).toBe('mystery');
  const old={...result,contentVersion:'draft-1',profile:'hope',revealed:2,
    cards:result.cards.map((c,i)=>({...c,profile:i===1?'serenity':'hope'}))};
  data.set(sessionKey,JSON.stringify(old));
  expect(repo.load()).toEqual(old);
  data.set(sessionKey,JSON.stringify({...old,contentVersion:'draft-2'}));
  expect(repo.load()).toBe('invalid');
});

it('resumes a partially revealed draft-2 spread with the original writing', () => {
  const {data,repo,port}=fixture();
  const old={...repo.create('career',[7,8,9]),contentVersion:'draft-2',revealed:1};
  old.cards[2].reading.en.interpretation='The original third card.';
  old.summary['zh-CN']='旧版牌阵总结。';
  const raw=JSON.stringify(old);
  data.set(sessionKey,raw);
  expect(repo.load()).toEqual(old);
  expect(data.get(sessionKey)).toBe(raw);
  expect(port.uint).toHaveBeenCalledTimes(21);
});

it.each(['draft-2', 'draft-3'] as const)('keeps %s card profiles, summary and progress across the music change', contentVersion => {
  const { data, repo, port } = fixture();
  const spread = repo.create('open', [12, 19, 15]);
  expect(spread.profile).toBe('mystery');
  const old: Threefold = {
    ...spread, contentVersion, profile: 'hope', revealed: 1,
    cards: spread.cards.map((card, i) => ({ ...card, profile: (['serenity', 'hope', 'mystery'] as const)[i] })),
    summary: { en: 'Saved reading.', 'zh-CN': '保留的旧解读。' },
  };
  data.set(sessionKey, JSON.stringify(old));
  expect(repo.load()).toEqual(old);
  expect(repo.save({ ...old, revealed: 2 })).toBe(true);
  expect(repo.load()).toEqual({ ...old, revealed: 2 });
  expect(port.uint).toHaveBeenCalledTimes(21);
});
