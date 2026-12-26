// Make two private listening proofs from the browser test's raw stereo loops.
// From the project root: node scripts/review-music.mjs <MUSIC_REVIEW_DIR>
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { chromium } from '@playwright/test';
import { arcana, draft2And3Profiles } from '../src/content/arcana.ts';
import { profiles } from '../src/domain/emotion.ts';

if (!process.argv[2]) throw Error('Pass the directory containing the seven .f32le files');
const dir = resolve(process.argv[2]);
const cards = arcana.map(([number, profile, en, zh, , keywords]) => ({
  id: String(number).padStart(2, '0'), profile, en, zh, keywords,
}));
const groups = Object.keys(profiles).map(profile => {
  const members = cards.filter(card => card.profile === profile);
  return { profile, members, seconds: members.length === 1 ? 10 : 5 };
});
if (groups.some(group => !group.members.length) || groups.flatMap(group => group.members).length !== 22)
  throw Error('Expected 22 cards across all seven profiles');

// Preserve the A/B order heard by the reviewer, even after adopting a B track.
const alternatives = { '19': 'wonder', '12': 'mystery', '15': 'transformation' };
const comparisons = ['19', '12', '15'].flatMap(id => {
  const card = cards.find(item => item.id === id);
  const pair = [draft2And3Profiles[Number(id)], alternatives[id]];
  if (!pair.includes(card.profile)) throw Error('Update the comparison for ' + id);
  return pair.map((profile, i) => ({
    profile, members: [card], seconds: 8,
    label: (i ? 'B' : 'A') + (profile === card.profile ? '  ·  已选' : '  ·  对照'),
  }));
});

const rate = 22050;
function excerpt(profile, seconds) {
  const raw = readFileSync(join(dir, profile + '.f32le'));
  const frames = rate * seconds;
  const output = Buffer.alloc(frames * 8);
  // Use the same +10 dB monitoring trim for both videos. Never normalise
  // a track in isolation or write this trim back to the website.
  const gain = 0.35 * profiles[profile].audio.energy * 10 ** (10 / 20);
  if (raw.length % 8 || raw.length < rate * 8) throw Error('Invalid loop for ' + profile);
  for (let i = 0; i < frames; i++) {
    const fade = Math.min(1, i / (rate * .4), (frames - i - 1) / (rate * .5));
    for (const offset of [0, 4]) {
      const value = raw.readFloatLE((8 * i) % raw.length + offset);
      if (!Number.isFinite(value) || Math.abs(value * gain) >= 1) throw Error('Check headroom for ' + profile);
      output.writeFloatLE(value * gain * fade, 8 * i + offset);
    }
  }
  return output;
}

const template = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
body{margin:0;overflow:hidden;background:#19132e;color:#fff2df;text-align:center;
  font-family:"Liberation Serif","Noto Serif CJK SC",serif}
main{height:1200px;background:radial-gradient(ellipse at 50% 42%,#775276 0%,#443452 42%,#201735 74%,#151127)}
canvas{position:absolute;inset:0}
header,footer{position:absolute;left:56px;right:56px;display:flex;justify-content:space-between;
  align-items:center;font-size:22px;color:#e3c8be;letter-spacing:3px}
header{top:38px}footer{bottom:35px;font-size:21px}
h1{font-size:42px;letter-spacing:6px;font-weight:400;margin:0;padding:80px 0 30px;line-height:62px}
img{position:relative;display:block;width:492px;height:820px;object-fit:contain;margin:auto;box-shadow:0 22px 56px #100b2d99;
  outline:1px solid #ebc69e;outline-offset:7px}
h2{display:flex;justify-content:center;align-items:center;font-size:46px;letter-spacing:3px;font-weight:400;margin:34px 0 0;line-height:66px}
i{font-size:33px;letter-spacing:1px;color:#efd5c9;font-weight:400;margin-left:20px}
p{font-size:26px;color:#edddda;letter-spacing:5px;margin:8px 0}
</style><main><canvas width="960" height="1200"></canvas>
<header><span>PYTHIA’S VEIL</span><span id="mode"></span></header>
<h1></h1><img alt=""><h2></h2><p></p>
<footer><span id="number"></span><span id="position"></span></footer></main></html>`;

async function render(page, name, chapters) {
  const audio = [], frames = [], metadata = [';FFMETADATA1'];
  let time = 0;
  for (const { profile, members, seconds, label } of chapters) {
    const title = profiles[profile].label['zh-CN'];
    const duration = seconds * members.length;
    const heading = label ? members[0].zh + ' ' + label + ' ' + title : title;
    console.log(name, time, heading, members.map(card => card.zh).join('、'));
    metadata.push('[CHAPTER]', 'TIMEBASE=1/1000', 'START=' + time * 1000,
      'END=' + (time + duration) * 1000, 'title=' + heading);
    audio.push(excerpt(profile, duration));
    for (const card of members) {
      const src = 'data:image/webp;base64,' + readFileSync('public/assets/prototype/arcana/major-' + card.id + '-720.webp', 'base64');
      await page.evaluate(async ({ card, src, title, label, position }) => {
        const el = selector => document.querySelector(selector);
        el('#mode').textContent = label || '已确认配乐';
        el('h1').textContent = title;
        el('h2').textContent = card.zh;
        const en = document.createElement('i');
        en.textContent = card.en;
        el('h2').append(en);
        el('p').textContent = card.keywords;
        el('#number').textContent = 'NO. ' + card.id;
        el('#position').textContent = position;
        el('img').src = src;
        await el('img').decode();
        await document.fonts.ready;
        if (el('h2').scrollWidth > 960 || el('h2').offsetHeight > 70) throw Error('Title wraps for ' + card.zh);
      }, { card, src, title, label, position: label ? '配乐对照' : String(frames.length / 2 + 1).padStart(2, '0') + ' / 22' });
      const file = name + '-' + card.id + '-' + profile + '.png';
      await page.screenshot({ path: join(dir, file) });
      frames.push("file '" + file + "'", 'duration ' + seconds);
      time += seconds;
    }
  }
  frames.push(frames.at(-2)); // End marker for the final frame's duration.
  writeFileSync(join(dir, name + '.txt'), frames.join('\n') + '\n');
  writeFileSync(join(dir, name + '.chapters'), metadata.join('\n') + '\n');
  writeFileSync(join(dir, name + '.f32le'), Buffer.concat(audio));
  execFileSync('ffmpeg', ['-v','error','-y','-f','concat','-safe','1','-i',name + '.txt',
    '-f','f32le','-ar',String(rate),'-ac','2','-i',name + '.f32le','-i',name + '.chapters',
    '-map','0:v','-map','1:a','-map_chapters','2','-t',String(time),'-vf','fps=10,format=yuv420p',
    '-c:v','libx264','-tune','stillimage','-crf','17','-preset','veryfast','-threads','3',
    '-c:a','aac','-ar','44100','-b:a','192k','-movflags','+faststart',name + '.mp4'], { cwd: dir });
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 1200 } });
  await page.setContent(template);
  await page.evaluate(() => {
    const pen = document.querySelector('canvas').getContext('2d');
    pen.strokeStyle = '#e0bda67a';
    pen.fillStyle = '#f7dfb8';
    let seed = 22;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 350; i++) {
      pen.globalAlpha = random() * .65;
      pen.beginPath();
      pen.arc(random() * 960, 100 + random() * 950, random() * 1.9, 0, 2 * Math.PI);
      pen.fill();
    }
    pen.globalAlpha = 1;
    for (const radius of [391, 410]) {
      pen.beginPath();
      pen.arc(480, 582, radius, 0, 2 * Math.PI);
      pen.stroke();
    }
    for (const [x,y,size] of [[70,582,26],[890,582,26],[150,256,12],[810,908,12],[125,820,7],[835,344,7]]) {
      pen.beginPath();
      pen.moveTo(x, y - size);
      for (const [dx,dy] of [[.6,0],[0,1],[-.6,0],[0,-1]]) pen.quadraticCurveTo(x,y,x+dx*size,y+dy*size);
      pen.fill();
    }
  });
  await render(page, 'Music-AB', comparisons);
  await render(page, 'Music-22', groups);
} finally {
  await browser.close();
}
