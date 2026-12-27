import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyFiles } from '../scripts/check-assets.mjs';

const web = new Map([['assets/a.webp', 'a'.repeat(64)], ['assets/b.webp', 'b'.repeat(64)]]);

test('the same reviewed assets may be exported in a different order', () => {
  assert.doesNotThrow(() => verifyFiles(web, new Map([...web].reverse())));
});

test('blocks originals and notes even if the app never requests them', () => {
  const extra = new Map(web).set('assets/candidates/prompt.txt', 'a'.repeat(64));
  assert.throws(() => verifyFiles(web, extra), /unexpected.*prompt.txt/i);
});

test('blocks missing artwork and a swap under otherwise valid filenames', () => {
  const missing = new Map(web);
  missing.delete('assets/b.webp');
  assert.throws(() => verifyFiles(web, missing), /missing.*b.webp/i);
  const swapped = new Map([['assets/a.webp', web.get('assets/b.webp')], ['assets/b.webp', web.get('assets/a.webp')]]);
  assert.throws(() => verifyFiles(web, swapped), /changed.*a.webp/i);
});
