// Offline derivatives only: never generates art or changes source PNGs.
import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const source = 'docs/design/references/candidates/m1-a-art-01';
const output = 'public/assets/prototype/art-01';
await mkdir(output, { recursive: true });
const records = [];
async function inspect(path) {
  const bytes = await readFile(path), meta = await sharp(bytes).metadata();
  const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let zero = 0, partial = 0, opaque = 0, edge = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const a = data[(y * info.width + x) * 4 + 3];
    if (!a) zero++; else if (a === 255) opaque++; else partial++;
    if (a && (!x || !y || x === info.width - 1 || y === info.height - 1)) edge++;
  }
  return { path, format: meta.format, width: meta.width, height: meta.height, hasAlpha: meta.hasAlpha,
    bytes: bytes.length, transparentPixels: zero, partialAlphaPixels: partial, opaquePixels: opaque,
    edgeNonzero: edge, sha256: createHash('sha256').update(bytes).digest('hex') };
}
async function object(name, path, width, padding, crop = false) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const original = Buffer.from(data); let removed = 0;
  // Remove ONLY weak alpha (<32) farther than 3 pixels from the visible silhouette.
  // Keep all stronger pixels and the original alpha of connected soft edges.
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const index = (y * info.width + x) * 4 + 3;
    if (!original[index] || original[index] >= 32) continue;
    let near = false;
    for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < info.width && yy < info.height && original[(yy * info.width + xx) * 4 + 3] >= 32) { near = true; break; }
    }
    if (!near) { data[index] = 0; removed++; }
  }
  let pipeline = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  if (crop) pipeline = pipeline.trim({ background: '#00000000', threshold: 1 });
  const cleaned = await pipeline.png().toBuffer();
  await sharp(cleaned).extend({ top: padding, bottom: padding, left: padding, right: padding, background: '#00000000' })
    .resize({ width, withoutEnlargement: true }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(`${output}/${name}.webp`);
  records.push({ assetId: name, status: 'prototype', original: await inspect(path), web: await inspect(`${output}/${name}.webp`),
    processing: { weakAlphaRemoved: removed, threshold: 32, preserveRadius: 3, transparentPaddingBeforeResize: padding, crop } });
}
await object('flower', 'docs/design/references/candidates/flower-pilot-01/flower-original.png', 620, 110);
await object('sphere', `${source}/sphere-original.png`, 960, 0);
await object('pearl', `${source}/pearl-original.png`, 180, 45, true);
for (const width of [768, 1536]) {
  const path = `${output}/environment-${width}.webp`;
  await sharp(`${source}/environment-original.png`).resize({ width, withoutEnlargement: true }).webp({ quality: 82, effort: 6 }).toFile(path);
  records.push({ assetId: `environment-${width}`, status: 'prototype', original: await inspect(`${source}/environment-original.png`), web: await inspect(path) });
}
await writeFile(`${source}/validation.json`, JSON.stringify(records, null, 2) + '\n');
console.log(JSON.stringify(records.map(r => ({ id: r.assetId, ...r.web, processing: r.processing })), null, 2));
