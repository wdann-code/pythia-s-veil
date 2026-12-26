import test from 'node:test';
import assert from 'node:assert/strict';
import { check } from './check.mjs';

const a = { id: 'one', file: 'one.png', approval: 'pending', sha256: 'a'.repeat(64) };
const b = { id: 'two', file: 'two.png', approval: 'approved', sha256: 'b'.repeat(64) };
const read = file => file === a.file ? a.sha256 : b.sha256;
const verify = items => check(['one', 'two'], items, read);

test('counts artwork approval separately from file integrity', () => {
  assert.deepEqual(verify([b, a]), { total: 2, approved: 1, pending: 1 });
});
test('rejects missing, duplicate or foreign IDs and unknown decisions', () => {
  assert.throws(() => verify([a]), /missing/i);
  assert.throws(() => verify([a, a]), /duplicate id/i);
  assert.throws(() => verify([a, { ...b, id: 'alien' }]), /unknown id/i);
  assert.throws(() => verify([a, { ...b, approval: 'ok' }]), /approval/i);
});
test('rejects a replacement under the same name and aliases of one original', () => {
  assert.throws(() => verify([a, { ...b, sha256: 'c'.repeat(64) }]), /digest/i);
  assert.throws(() => check(['one', 'two'], [a, { ...b, sha256: a.sha256 }], () => a.sha256), /duplicate art/i);
});
