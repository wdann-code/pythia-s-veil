import { expect, it } from 'vitest';
import { compose, deck, themeIds } from '@/domain/daily';
import { createThreefold } from '@/domain/threefold';

for (const locale of ['en', 'zh-CN'] as const) {
  it(`offers a distinct interpretation and action per card and theme in ${locale}`, () => {
    const readings = deck.flatMap(card => themeIds.map(theme => compose(card, theme)[locale]));
    expect(readings).toHaveLength(110);
    for (const field of ['interpretation', 'suggestion'] as const) {
      const lines = readings.map(reading => reading[field].trim());
      expect(new Set(lines).size).toBe(readings.length);
      for (const line of lines) {
        expect(line).toMatch(locale === 'en' ? /[a-z]/i : /[\u4e00-\u9fff]/);
        expect(line).not.toMatch(/undefined|null|一定会|注定|guaranteed|you must/i);
        expect(line.length).toBeLessThan(210);
      }
    }
  });
  it(`uses the same thematic insight in a spread and preserves each position in ${locale}`, () => {
    for (const theme of themeIds) {
      for (const card of deck) {
        const daily = compose(card, theme)[locale];
        const texts = [0,1,2].map(position => {
          let top = deck.length - 1;
          const slots = [0,1,2].map(i => (card.number + i - position + deck.length) % deck.length);
          const spread = createThreefold(theme, slots, () => top--);
          const text = spread.cards[position].reading[locale];
          expect(text.interpretation).toContain(daily.interpretation);
          return text.interpretation;
        });
        expect(new Set(texts).size).toBe(3);
      }
    }
  });
}
