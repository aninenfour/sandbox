// Hotcoin account avatar set (profile pictures), 1000x1000 PNG, black square that platforms crop to a circle.
// Mark: official Hotcoin symbol paths from hotcoin-tradfi/public/brand/logo-v3.svg (white mark + green dot #7EC25A).
// Level 1: plain mark (all official brand accounts) plus optional language-tag versions.
// Level 2: functional accounts with a label under the mark (Academy, Research, Analytics, Labs, Support).
// Text fixes vs the old set: the mark and label are centred as one group, and the label is sized to stay inside
// the circle crop (old labels sat on the bottom edge and got clipped by the circle).
// Fonts: Inter Tight 800 for Latin labels; Noto Sans SC / TC / JP (Google Fonts) for 华语 / 繁體中文 / 日本語.
// Run: PW_PATH=$(npm root -g)/playwright node social/brand-avatars/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const FONTS = 'file://' + DIR + '../../hotcoin-tradfi/public/fonts/';
const BG = '#000000', DOT = '#7EC25A';

const MARK = (size) => `<svg width="${size}" height="${size}" viewBox="1.2 1.2 23.8 23.8" xmlns="http://www.w3.org/2000/svg">
<path d="M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z" fill="#FFFFFF"/>
<path d="M23.6 19.7892C23.6 22.0094 21.8001 23.8093 19.5798 23.8093C17.3595 23.8093 15.5597 22.0094 15.5597 19.7892C15.5597 17.5689 17.3595 15.769 19.5798 15.769C21.8001 15.769 23.6 17.5689 23.6 19.7892Z" fill="${DOT}"/></svg>`;

// [file, label, font family, group]
const SET = [
  ['hotcoin-global', '', '', 'Level 1 · brand'],
  ['hotcoin-zh-cn', '华语', 'NotoSC', 'Level 1 · language'],
  ['hotcoin-zh-tw', '繁體中文', 'NotoTC', 'Level 1 · language'],
  ['hotcoin-ja', '日本語', 'NotoJP', 'Level 1 · language'],
  ['hotcoin-pt', 'PORTUGUÊS', 'Inter Tight', 'Level 1 · language'],
  ['hotcoin-vi', 'TIẾNG VIỆT', 'Inter Tight', 'Level 1 · language'],
  ['hotcoin-academy', 'ACADEMY', 'Inter Tight', 'Level 2 · functional'],
  ['hotcoin-research', 'RESEARCH', 'Inter Tight', 'Level 2 · functional'],
  ['hotcoin-analytics', 'ANALYTICS', 'Inter Tight', 'Level 2 · functional'],
  ['hotcoin-labs', 'LABS', 'Inter Tight', 'Level 2 · functional'],
  ['hotcoin-support', 'SUPPORT', 'Inter Tight', 'Level 2 · functional'],
];

const faces = `
@font-face{font-family:NotoSC;font-weight:100 900;src:url(${FONTS}NotoSansSC-VF.ttf)}
@font-face{font-family:NotoTC;font-weight:100 900;src:url(${FONTS}NotoSansTC-VF.ttf)}
@font-face{font-family:NotoJP;font-weight:100 900;src:url(${FONTS}NotoSansJP-VF.ttf)}`;

const avatar = (label, font) => {
  const cjk = font.startsWith('Noto');
  // Plain mark: 54% of the canvas, optically centred. With a label: mark 44%, label below, group centred.
  const body = !label ? `<div class="m" style="width:540px;height:540px">${MARK(540)}</div>` : `
    <div class="grp">
      <div class="m" style="width:430px;height:430px">${MARK(430)}</div>
      <div class="lb" style="font-family:'${font}';font-weight:${cjk ? 800 : 800};letter-spacing:${cjk ? '0.08em' : '0.07em'};font-size:${cjk ? 92 : 78}px">${label}</div>
    </div>`;
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&display=block">
<style>${faces}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1000px;height:1000px;background:${BG};display:flex;align-items:center;justify-content:center;overflow:hidden}
.m svg{display:block}
.grp{display:flex;flex-direction:column;align-items:center;gap:54px;margin-top:10px}
.lb{color:#fff;line-height:1;white-space:nowrap;text-align:center;padding-left:0.07em}
</style></head><body>${body}</body></html>`;
};

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.mkdirSync(DIR + 'png', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1000, height: 1000}, deviceScaleFactor: 1});
for (const [file, label, font] of SET) {
  fs.writeFileSync(DIR + `out/${file}.html`, avatar(label, font));
  await p.goto('file://' + DIR + `out/${file}.html`, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  // keep the label inside the circle crop: shrink until it fits a 640px chord
  await p.evaluate(() => {
    const lb = document.querySelector('.lb');
    if (!lb) return;
    let fs = parseFloat(getComputedStyle(lb).fontSize);
    while (lb.getBoundingClientRect().width > 640 && fs > 40) { fs -= 2; lb.style.fontSize = fs + 'px'; }
  });
  await p.waitForTimeout(150);
  await p.screenshot({path: DIR + `png/${file}.png`});
}

// contact sheet: circles as the platforms show them
const cells = SET.map(([file, label, , group]) => `<div class="c"><img src="../png/${file}.png"><b>${file.replace('hotcoin-', '')}</b><span>${group}</span></div>`).join('');
fs.writeFileSync(DIR + 'out/sheet.html', `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;800&family=JetBrains+Mono:wght@700&display=block">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;background:#F4F5F2;font-family:'Inter Tight';padding:56px}
h1{font:800 44px 'Inter Tight';letter-spacing:-1px}
p{font:600 20px 'Inter Tight';color:#555;margin-top:8px}
.g{display:grid;grid-template-columns:repeat(6,1fr);gap:34px 20px;margin-top:44px}
.c{display:flex;flex-direction:column;align-items:center}
.c img{width:200px;height:200px;border-radius:50%;box-shadow:0 10px 24px rgba(0,0,0,.18)}
.c b{margin-top:16px;font:800 20px 'Inter Tight'}
.c span{margin-top:4px;font:700 13px 'JetBrains Mono';letter-spacing:1px;color:#777;text-transform:uppercase}
</style></head><body><h1>Hotcoin account avatars</h1><p>Black, white mark, green dot. Level 1 brand + language tags, Level 2 functional accounts. 1000×1000 PNG, circle-safe.</p><div class="g">${cells}</div></body></html>`);
const s = await b.newPage({viewport: {width: 1600, height: 900}, deviceScaleFactor: 1});
await s.goto('file://' + DIR + 'out/sheet.html', {waitUntil: 'networkidle'});
await s.evaluate(() => document.fonts.ready);
await s.waitForTimeout(300);
await s.screenshot({path: DIR + 'hotcoin-avatars-sheet.png', fullPage: true});
await b.close();
console.log('ok');
