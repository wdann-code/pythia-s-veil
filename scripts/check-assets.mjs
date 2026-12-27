// Verify the reviewed prototype export. Publication rights are a separate review.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { verifyManifest } from '../.agents/skills/art-batch-review/scripts/check.mjs';
import { arcana } from '../src/content/arcana.ts';

export function verifyFiles(expected, actual) {
  const errors = [];
  for (const [file, hash] of expected) {
    if (!actual.has(file)) errors.push('Missing ' + file);
    else if (actual.get(file) !== hash) errors.push('Changed ' + file);
  }
  for (const file of actual.keys()) {
    if (!expected.has(file)) errors.push('Unexpected ' + file);
  }
  if (errors.length) throw Error(errors.join('\n'));
}

function inventory(root, directory = '', files = new Map()) {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    const file = directory + entry.name;
    if (entry.isDirectory()) inventory(root, file + '/', files);
    else if (entry.isFile()) {
      files.set(file, createHash('sha256').update(readFileSync(join(root, file))).digest('hex'));
    } else throw Error('Unexpected file type: ' + file);
  }
  return files;
}

async function checkAssets() {
  const refs = 'docs/design/references/';
  const ids = arcana.map(([n]) => 'major-' + String(n).padStart(2, '0'));
  const { items, summary } = verifyManifest(refs + 'm5-review.json', ids);
  if (summary.total !== 22 || summary.pending) throw Error('Expected 22 reviewed originals');

  const { files, status } = JSON.parse(readFileSync(refs + 'm5-web.json', 'utf8'));
  const expected = new Map(Object.entries(files).map(([file, hash]) => ['assets/prototype/' + file, hash]));
  verifyFiles(expected, inventory('public'));
  // Next generates its own HTML, JS and routing files outside out/assets.
  verifyFiles(expected, inventory('out', 'assets/'));

  let largeMasters = 0;
  for (const { id, file } of items) {
    const source = await sharp(refs + file).metadata();
    if (source.width >= 1440 && source.height >= 2400) largeMasters++;
    for (const width of [240, 720]) {
      const asset = 'public/assets/prototype/arcana/' + id + '-' + width + '.webp';
      const image = await sharp(asset).metadata();
      if (image.format !== 'webp' || image.width !== width || Math.abs(image.height - width * 5 / 3) > 1)
        throw Error('Unexpected card format or size: ' + asset);
    }
  }
  console.log(summary.approved + ' reviewed cards, ' + expected.size + ' verified web assets (' + status + ').');
  console.log(largeMasters + '/22 masters meet the suggested 1440×2400 size. Publication rights are checked separately.');
}

if (import.meta.main) await checkAssets();
