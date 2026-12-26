// Offline proof sheets. Never put preview originals under public/ or in the app bundle.
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import { arcana } from '../src/content/arcana.ts';
import { verifyManifest } from '../.agents/skills/art-batch-review/scripts/check.mjs';

const root = 'docs/design/references/';
const output = 'docs/verification/m5/';
const ids = arcana.map(([n]) => 'major-' + String(n).padStart(2, '0'));
const {items, summary} = verifyManifest(root + 'm5-review.json', ids);
console.log(summary);
const cards = await Promise.all(arcana.map(async ([n, , en, zh], i) => {
  const item = items.find(x => x.id === ids[i]);
  const path = root + item.file;
  const slug = en.toLowerCase().replace(/^the /, '').replaceAll(' ', '-');
  if (!item.file.match(new RegExp('^' + slug + '-pilot-[0-9]{2}/original[.]png$')))
    throw Error('Title and directory mismatch ' + item.id);
  if (!(await readFile(path.replace(/original.png$/, 'prompt.txt'), 'utf8')).trim())
    throw Error('Empty prompt ' + item.id);
  return {n, zh, url:'http://127.0.0.1/proof/' + ids[i], ok:item.approval === 'approved'};
}));
await mkdir(output, {recursive:true});
if (process.argv.includes('--web')) {
  if (summary.pending) throw Error('Only export after the complete artwork selection is approved');
  const folder = 'public/assets/prototype/arcana';
  await mkdir(folder, {recursive:true});
  for (const item of items) {
    for (const width of [240,720]) {
      const info = await sharp(root + item.file)
        .resize({width, withoutEnlargement:true})
        .webp({quality:width === 240 ? 82 : 88, effort:5})
        .toFile(folder + '/' + item.id + '-' + width + '.webp');
      if (info.width !== width || Math.abs(info.height - width*5/3) > 1)
        throw Error('Unexpected output dimensions for ' + item.id);
    }
  }
}
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
try {
  const page = await browser.newPage();
  await page.route('**/*', route => {
    const item = items.find(x => route.request().url() === 'http://127.0.0.1/proof/' + x.id);
    return item ? route.fulfill({path:root + item.file, contentType:'image/png'}) : route.abort();
  });
  async function sheet(group, w, cols, name) {
    const gap = Math.round(w*.1);
    const width = (w + gap)*cols + gap;
    await page.setViewportSize({width, height: 480});
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>
      *{box-sizing:border-box;margin:0}
      body{background:#f7f3ed;color:#31273c;font: ${Math.round(w*.087)}px Georgia,'Noto Serif CJK SC',serif}
      header{padding:${gap*1.35}px ${gap}px;display:flex;align-items:center;justify-content:space-between}
      i{font-size:1.45em} small{letter-spacing:.09em}main{display:flex;flex-wrap:wrap;
      justify-content:center;gap:${gap}px;padding:0 ${gap}px ${gap}px}
      figure{width:${w}px;text-align:center}img{display:block;width:100%;height:auto}
      figcaption{line-height:2.2;letter-spacing:.06em}b{color:#477364}
    </style><header><i>Pythia&#39;s Veil</i><small>M5　 /　牌面样稿　　<b>✓ 已验收</b>　 ${summary.pending ? "无标记待确认" : "· 全套通过艺术验收"}</small></header><main></main>`);
    const dims = await page.evaluate(async group => Promise.all(group.map(async ({n, zh, url, ok}) => {
      const figure = document.createElement('figure');
      const img = new Image();
      const caption = document.createElement('figcaption');
      caption.textContent = String(n).padStart(2,'0') + '　' + zh;
      if (ok) caption.append(Object.assign(document.createElement('b'),{textContent:'　✓'}));
      img.src = url;
      figure.append(img, caption);
      document.querySelector('main').append(figure);
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    })),group);
    if (dims.some(([w,h]) => Math.abs(w/h - .6) > .002)) throw Error('Check art aspect ratio');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path: output + name + '.jpg', quality:94, fullPage:true});
    console.log(name, dims.length, [...new Set(dims.map(x=>x.join('×')))]);
  }
  await sheet(cards, 210, 6, 'deck-22');
  await sheet(cards, 110, 6, 'deck-110');
  await sheet(cards.filter(x=>[5,7,10,11,12,13,14,15,19,20,21].includes(x.n)), 340, 4, 'batch-04');
} finally {
  await browser.close();
}
