import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';

export function check(expected, items, digest) {
  const remaining = new Set(expected);
  if (!remaining.size || remaining.size !== expected.length) throw Error('Invalid expected IDs');
  const hashes = new Set();
  let approved = 0;
  for (const { id, file, approval, sha256 } of items) {
    if (!expected.includes(id)) throw Error('Unknown ID ' + id);
    if (!remaining.delete(id)) throw Error('Duplicate ID ' + id);
    if (!['approved', 'pending'].includes(approval)) throw Error('Unknown approval for ' + id);
    if (!/^[a-f0-9]{64}$/.test(sha256) || digest(file) !== sha256) throw Error('Digest mismatch for ' + id);
    if (hashes.has(sha256)) throw Error('Duplicate art for ' + id);
    hashes.add(sha256);
    if (approval === 'approved') approved++;
  }
  if (remaining.size) throw Error('Missing ' + [...remaining].join(', '));
  return { total: items.length, approved, pending: items.length - approved };
}

export function verifyManifest(path, expected) {
  const root = dirname(realpathSync(path));
  const items = JSON.parse(readFileSync(path, 'utf8'));
  const summary = check(expected, items, file => {
    const full = realpathSync(resolve(root, file));
    if (!full.startsWith(root + sep)) throw Error('File outside manifest directory');
    return createHash('sha256').update(readFileSync(full)).digest('hex');
  });
  return { items, summary };
}
