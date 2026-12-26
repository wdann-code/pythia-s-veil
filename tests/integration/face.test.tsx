import { fireEvent, render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Face } from '@/features/experience/face';
import { deck } from '@/domain/daily';

test('a failed image does not follow a new card, and retry keeps the same drawing', () => {
  const show = (index:number) => <Face locale="en" card={deck[index]} name={deck[index].en.name} retry="Retry"/>;
  const view = render(show(8));
  const art = () => view.container.querySelector('img')!;
  expect(new URL(art().src).pathname).toBe('/assets/prototype/arcana/major-08-720.webp');
  fireEvent.error(art());
  expect(view.getByText('Artwork unavailable')).toBeVisible();
  fireEvent.click(view.getByText('Retry'));
  expect(new URL(art().src).pathname).toBe('/assets/prototype/arcana/major-08-720.webp');
  fireEvent.error(art());
  view.rerender(show(11));
  expect(new URL(art().src).pathname).toBe('/assets/prototype/arcana/major-11-720.webp');
});

test('every card has a distinct description in each language, independent of the image URL', () => {
  const view = render(<></>);
  const en = new Set<string>(), zh = new Set<string>();
  for (const card of deck) {
    view.rerender(<Face locale="en" name={card.en.name} card={card}/>);
    const image = view.container.querySelector('img')!;
    const url = image.src;
    expect(image.alt).toMatch(/[a-z]/);
    en.add(image.alt);
    view.rerender(<Face locale="zh-CN" name={card['zh-CN'].name} card={card}/>);
    const translated = view.container.querySelector('img')!;
    expect(translated.src).toBe(url);
    expect(translated.alt).toMatch(/[\u4e00-\u9fff]/);
    zh.add(translated.alt);
  }
  expect(en.size).toBe(deck.length);
  expect(zh.size).toBe(deck.length);
});
