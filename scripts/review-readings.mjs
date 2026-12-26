// Offline editorial proof from the same content as the application. Run from the repo root.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

// Node strips types but does not resolve the project's TS aliases and extensionless imports.
const domain = new URL('../src/domain/daily.ts', import.meta.url);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL === domain.href) {
      if (specifier.startsWith('@/content/'))
        return next(new URL('../src/' + specifier.slice(2) + '.ts', import.meta.url).href, context);
      if (specifier === './emotion') return next('./emotion.ts', context);
    }
    return next(specifier, context);
  },
});
const { deck, compose, themeIds, themes } = await import(domain.href);
hooks.deregister();
const { profiles, currentVersion } = await import('../src/domain/emotion.ts');
const output = process.argv[2];
if (!output || !output.endsWith('.pdf')) throw Error('Usage: node scripts/review-readings.mjs <output.pdf>');

const doc = deck.map((card, i) => {
  const z = card['zh-CN'], e = card.en;
  const url = 'data:image/webp;base64,'+readFileSync('public/assets/prototype/arcana/'+card.id+'-240.webp','base64');
  return `<article><header>PYTHIA’S VEIL &ensp; ✧ &ensp; MAJOR ARCANA <span>每日指引 &ensp; / &ensp; ${currentVersion.toUpperCase()}</span></header>
<div class="head">
<div><small>${card.numeral} &ensp; · &ensp; ${z.keywords} &ensp; / &ensp; ${e.keywords}</small>
<h1>${z.name} <em>${e.name}</em></h1>
<p>${z.symbolism}</p><p class="en">${e.symbolism}</p>
<p class="reflection">${z.reflection}</p><p class="en">${e.reflection}</p></div>
<img src="${url}"></div>
${themeIds.map(theme => {
    const pair = compose(card, theme), zh = pair['zh-CN'], en = pair.en;
    return `<section><aside>${themes[theme]['zh-CN']}<br><i>${themes[theme].en}</i></aside><div><p>${zh.interpretation}</p><p class="action">${zh.suggestion}</p><p class="en">${en.interpretation} ${en.suggestion}</p></div></section>`;
  }).join('')}
<footer>情绪配乐 &ensp; · &ensp; ${profiles[card.profile].label['zh-CN']} &ensp; / &ensp; ${profiles[card.profile].label.en}<span>${String(i+1).padStart(2,'0')} &ensp; / &ensp; 22</span></footer></article>`;
}).join('');
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
try {
  const page = await browser.newPage({javaScriptEnabled: false});
  await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Pythia’s Veil · 每日指引双语审阅稿</title><style>
@page{size:794px 1123px;margin:0}
*{box-sizing:border-box}body{margin:0;font-family:"Liberation Serif","Noto Serif CJK SC",serif;background:#fbf8f2;color:#292037}
article{width:794px; height:1122px;padding:40px 46px 34px;display:grid;grid-template-rows:35px 294px repeat(5,1fr) 38px;break-after:page}
article:last-child{break-after:auto}
header,footer,small{font:12px "Noto Sans CJK SC";color:#75546b;letter-spacing:1.3px}
header{border-bottom:1px solid #b7a89b}span{float:right}footer{border-top:1px solid #b7a89b;padding-top:14px}
.head,section{display:grid;align-items:center;grid-template-columns:1fr 135px;gap:25px}
img{width:135px;max-height:252px;object-fit:contain}
h1{font-weight:500;font-size:37px;margin:6px 0 12px}em{font-size:27px;color:#704968;margin-left:9px}
p{font-size:15.6px;line-height:1.48;margin:0 0 4px}p.en{font-size:16px;color:#51485b;line-height:1.2;margin:6px 0 0}
.reflection{margin-top:12px;color:#854c57}
section{grid-template-columns:120px 1fr;gap:15px;border-top:1px solid #ded4cb;align-content:center}
aside{font-weight:700;font-size:15px;color:#674261;align-self:start;line-height:1.55}i{font-weight:400;font-size:14px}
.action{color:#824951}
</style><body>${doc}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => Array.from(document.querySelectorAll('article')).flatMap((sheet, i) => {
    const rows = Array.from(sheet.querySelectorAll('.head, section'));
    const crowded = rows.some(row => Array.from(row.children).some(item =>
      item.offsetHeight > row.offsetHeight - 6 || item.scrollWidth > item.clientWidth + 1));
    return crowded || sheet.scrollHeight > sheet.clientHeight ? [i] : [];
  }));
  if (overflow.length) throw Error('Check page layout for card numbers ' + overflow.join(', '));
  await page.pdf({path: output, printBackground: true, preferCSSPageSize: true});
  console.log(deck.length, 'cards exported to', output);
} finally {
  await browser.close();
}
