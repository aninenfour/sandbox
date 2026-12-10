// "Dream come true" meme: the user's Hotcoin app BTC/USDT 2h screenshot (Dec 10, 2026, last price 48,314.8) edited to read 200,000.
// Every number is scaled by the same factor k = 200,000 / 48,314.8 so axis labels, EMAs, 24h high/low and the chart stay consistent.
// This is a joke image, not real data: the caption must make that clear (e.g. "one day", "dream", "POV").
// Run: PW_PATH=$(npm root -g)/playwright node social/btc-200k/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const F = 'file://' + DIR + '../../hotcoin-tradfi/node_modules/@fontsource/roboto/files/';
const BG = '#0F0F0F', GREY = '#8A898B', GREEN = '#5ABD8E';

// [text, left|null, right|null, top, fontSize, weight, color, patch [x,y,w,h]]
const T = [
  ['200,000.0', 50, null, 58, 76, 700, '#fff', [44, 55, 300, 80]],
  ['≈ ¥1,334,897.40', 50, null, 157, 36, 500, '#fff', [44, 152, 410, 48]],
  ['+2.92%', 398, null, 157, 36, 500, GREEN, null],
  ['200,002.1', 273, null, 207, 35, 500, '#9a999b', [266, 205, 160, 46]],
  ['211,480.5', null, 1170 - 1117, 25, 33, 500, '#fff', [960, 22, 165, 46]],
  ['196,553.9', null, 1170 - 1117, 84, 33, 500, '#fff', [960, 82, 165, 46]],
  ['12.79B', null, 1170 - 1117, 142, 33, 500, '#fff', [990, 140, 135, 46]],
  ['12.79B', null, 1170 - 1117, 200, 33, 500, '#fff', [990, 198, 135, 46]],
  ['<span style="color:#D3C262">EMA(5):200,301.4</span>&nbsp;&nbsp;<span style="color:#82D4B2">EMA(10):201,311.4</span>&nbsp;&nbsp;<span style="color:#D78277">EMA(20):201,070.1</span>', 50, null, 387, 26.5, 500, '#fff', [44, 386, 760, 38]],
  ['211,480.5 —', null, 1170 - 627, 488, 31, 500, '#fff', [455, 485, 175, 42]],
  ['212,375.5', null, 1170 - 1150, 488, 30, 400, GREY, [1000, 485, 160, 42]],
  ['202,494.5', null, 1170 - 1150, 720, 30, 400, GREY, [1000, 717, 160, 42]],
  ['192,613.4', null, 1170 - 1150, 988, 30, 400, GREY, [1000, 985, 160, 42]],
  ['182,732.8', null, 1170 - 1150, 1255, 30, 400, GREY, [1000, 1252, 160, 42]],
  ['172,851.8', null, 1170 - 1150, 1523, 30, 400, GREY, [1000, 1520, 160, 42]],
  ['— 173,747.2', 0, null, 1523, 31, 500, '#fff', [0, 1520, 168, 42]],
  ['200,000.0', null, 1170 - 1147, 788, 25.5, 500, '#fff', [1024, 784, 126, 38]],
];

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:R;font-weight:400;src:url(${F}roboto-latin-400-normal.woff2)}
@font-face{font-family:R;font-weight:500;src:url(${F}roboto-latin-500-normal.woff2)}
@font-face{font-family:R;font-weight:700;src:url(${F}roboto-latin-700-normal.woff2)}
*{margin:0;padding:0}
body{width:1170px;height:1573px;position:relative;overflow:hidden;background:url(src.jpg) 0 0/1170px 1573px}
.p{position:absolute;background:${BG}}
.t{position:absolute;font-family:R;white-space:nowrap;line-height:1.2}
.btn{position:absolute;left:952px;top:398px;width:130px;height:128px;background:url(src.jpg) -952px -398px/1170px 1573px}
</style></head><body>
${T.filter((r) => r[7]).map((r) => `<div class="p" style="left:${r[7][0]}px;top:${r[7][1]}px;width:${r[7][2]}px;height:${r[7][3]}px"></div>`).join('')}
${T.map(([s, l, r, t, fs, w, c]) => `<div class="t" style="${l !== null ? `left:${l}px` : `right:${r}px`};top:${t}px;font-size:${fs}px;font-weight:${w};color:${c}">${s}</div>`).join('')}
<div class="btn"></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.copyFileSync(DIR + 'src.jpg', DIR + 'out/src.jpg');
fs.writeFileSync(DIR + 'out/edit.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1170, height: 1573}, deviceScaleFactor: 1});
await p.goto('file://' + DIR + 'out/edit.html', {waitUntil: 'networkidle'});
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(200);
await p.screenshot({path: DIR + 'btc-200k.png'});
await b.close();
console.log('ok');
