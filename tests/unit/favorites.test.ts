import { expect, it } from 'vitest';
import { readFavorites, starPrefix, updateFavorite } from '@/adapters/favorites';
import { compose, deck, type Day } from '@/domain/daily';
import { currentVersion } from '@/domain/emotion';
import { createThreefold, type Threefold } from '@/domain/threefold';

function fixture() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
}

const card = deck[0];
const legacy: Day = {
  schemaVersion: 1, contentVersion: currentVersion, theme: 'open', zone: 'UTC',
  date: '2026-01-01', instant: '2026-01-01T12:00:00.000Z', id: 'old',
  cardId: card.id, profile: card.profile, reading: compose(card, 'open'),
};
const recent: Day = {
  ...legacy, manualCollection: true, id: 'new',
  date: '2026-01-02', instant: '2026-01-02T12:00:00.000Z',
};

it('preserves existing favorites and all their dates across removal and re-starring', () => {
  const store = fixture();
  const days = [legacy, recent];
  const original = JSON.stringify(days);
  expect(readFavorites([recent], store).records).toEqual([]);
  expect(readFavorites(days, store).records).toEqual([recent, legacy]);
  expect(updateFavorite(store, card.id, false)).toBe(true);
  expect(readFavorites(days, store).records).toEqual([]);
  expect(updateFavorite(store, card.id, true)).toBe(true);
  expect(readFavorites(days, store).records).toEqual([recent, legacy]);
  expect(JSON.stringify(days)).toBe(original);
});

it('persists only the revealed card without storing the rest of the spread', () => {
  const store = fixture();
  const spread: Threefold = {
    ...createThreefold('open', [0,1,2], () => 0),
    id: 'spread', instant: recent.instant, revealed: 1,
  };
  const [first, second] = spread.cards;
  expect(updateFavorite(store, second.cardId, true, spread)).toBe(false);
  expect(store.getItem(starPrefix + second.cardId)).toBeNull();
  expect(updateFavorite(store, first.cardId, true, spread)).toBe(true);
  const saved = readFavorites([], store).records;
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({...first, fromSpread: true});
  expect(saved[0]).not.toHaveProperty('cards');
  expect(saved[0]).not.toHaveProperty('summary');
  expect(updateFavorite(store, first.cardId, false)).toBe(true);
  expect(readFavorites([], store).records).toEqual([]);
});

it.each(['{', JSON.stringify(legacy), JSON.stringify({...legacy, cardId:deck[1].id, schemaVersion:2})])(
  'leaves damaged, mismatched and unsupported star entries untouched (%#)', raw => {
    const store = fixture();
    const id = deck[1].id;
    store.setItem(starPrefix + id, raw);
    expect(readFavorites([legacy], store)).toEqual({records:[legacy], damaged:true});
    expect(updateFavorite(store, id, true)).toBe(false);
    expect(store.getItem(starPrefix + id)).toBe(raw);
  },
);
