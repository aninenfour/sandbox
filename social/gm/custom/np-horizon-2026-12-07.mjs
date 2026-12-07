// GM Dec 7: North Pole morning. Canva-generated bases (owner approved Canva for this GM; aurora left as generated,
// dotgreen.py turned the sunrise neon), then a candlestick "skyline" standing on the horizon: a falling run of red candles, a base right where the
// person / polar bear is looking, and a green breakout climbing to the right. The subject is cut out (np-subject.py) and laid
// back on top so the chart passes BEHIND them. Illustrative pattern only, no real data. No text on the image.
// Usage (from social/gm): PW_PATH=... node custom/np-horizon-2026-12-07.mjs <n 1-4>
import fs from 'fs'; import {createRequire} from 'module'; import {execFileSync} from 'child_process';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = new URL('..', import.meta.url).pathname, IN = DIR + 'inbox/dec7-np', OUT = DIR + 'out/dec7';
fs.mkdirSync(OUT, {recursive: true});
const n = process.argv[2] || '1';
// per image (1080x1350 coords): horizon y, x where the bottom of the pattern sits, chart band height, end-x of breakout
const CFG = {
  '1': {hz: 884, low: 410, band: 400, from: 0, to: 1080},
  '2': {hz: 904, low: 210, band: 400, from: 0, to: 1080},
  '3': {hz: 1012, low: 380, band: 440, from: 0, to: 1080},
  '4': {hz: 648, low: 540, band: 300, from: 0, to: 1080},
}[n];
const g = `${IN}/base${n}.png`;
const b64 = (f, t) => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
// price path: falls into a base at x=low, then rallies to the right edge
let seed = 7 + +n; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const N = 24, step = (CFG.to - CFG.from) / N, cw = step * .58;
const target = x => { const t = (x - CFG.from) / (CFG.to - CFG.from), tl = (CFG.low - CFG.from) / (CFG.to - CFG.from);
  return t < tl ? .62 * (1 - t / tl) + .08 : .08 + 1.0 * Math.pow((t - tl) / (1 - tl), 1.35); };
let prev = target(CFG.from);
const candles = [];
for (let i = 0; i < N; i++) {
  const x = CFG.from + step * (i + .5), aim = target(x) + (rnd() - .5) * .1;
  const o = prev, c = Math.max(.03, aim), hi = Math.max(o, c) + rnd() * .07, lo = Math.max(0, Math.min(o, c) - rnd() * .06);
  candles.push({x, o, c, hi, lo}); prev = c;
}
const Y = v => CFG.hz - 14 - v * CFG.band;
const UP = '#B8F26A', DN = '#F6465D';
const svgC = candles.map(k => { const up = k.c >= k.o, col = up ? UP : DN, y1 = Y(Math.max(k.o, k.c)), y2 = Y(Math.min(k.o, k.c));
  return `<line x1="${k.x}" x2="${k.x}" y1="${Y(k.hi)}" y2="${Y(k.lo)}" stroke="${col}" stroke-width="3.5"/>
  <rect x="${k.x - cw / 2}" y="${y1}" width="${cw}" height="${Math.max(3, y2 - y1)}" rx="1.5" fill="${col}"/>`; }).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden}
img,svg{position:absolute;left:0;top:0;width:1080px;height:1350px}</style></head><body>
<img src="${b64(g, 'png')}">
<svg viewBox="0 0 1080 1350" style="mix-blend-mode:screen;filter:blur(9px);opacity:.75">${svgC}</svg>
<svg viewBox="0 0 1080 1350" style="opacity:.92">${svgC}</svg>
<img src="${b64(`${IN}/base${n}-subj.png`, 'png')}">
<img src="${b64(DIR + '../../hotcoin-tradfi/public/brand/logo-official-white.png', 'png')}" style="left:auto;top:auto;right:56px;bottom:52px;width:auto;height:30px;opacity:.9">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(300);
await p.screenshot({path: `${OUT}/np${n}.png`}); await br.close(); console.log('ok', n);
