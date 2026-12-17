// Dec 17 GM: user-supplied 4-panel frog meme ("every day i fail / but every day i try again").
// Old captions removed with fal google/nano-banana-3/edit + mask (social/gm/inbox/dec17-pepe/clean.png); frog cutouts for
// panels 2 and 4 via rembg isnet-general-use (cut-p2.png, cut-p4.png) so the charts sit behind the frogs.
// Charts are illustrative shapes only (no price data, no numbers). Captions re-set in brand fonts.
// Run: PW_PATH=$(npm root -g)/playwright node social/gm/custom/dec17-pepe.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const IN = path.join(ROOT, 'inbox/dec17-pepe');
const BRAND = path.resolve(ROOT, '../../hotcoin-tradfi/public/brand');
const OUT = path.join(ROOT, 'out/dec17');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const base = b64(path.join(IN, 'clean2x.png'));
const cut2 = b64(path.join(IN, 'cut-p2.png'));
const cut4 = b64(path.join(IN, 'cut-p4.png'));
const sym = b64(path.join(BRAND, 'symbol-official-white.png'));
const LIME = '#B8F26A', RED = '#F6465D';

// all coordinates in the source's 1056 px space; the stage is scaled to 1080
const line = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p.join(',')).join(' ');
// panel 2: choppy chop, one spike, then a crash that dives behind the sleeping frog
const red = [[676, 22], [690, 38], [700, 28], [712, 56], [724, 42], [736, 74], [748, 58], [760, 92], [772, 80], [784, 116], [796, 104], [812, 150], [830, 210]];
// panel 4: climbs out of the horizon behind the frog, past the sun, up to the top right
const green = [[620, 806], [700, 790], [790, 782], [822, 772], [844, 778], [866, 752], [884, 760], [904, 728],
  [920, 736], [942, 700], [958, 708], [978, 668], [994, 676], [1014, 636], [1028, 642], [1046, 604]];
const lastG = green[green.length - 1];
const area = (pts, floor) => line(pts) + ` L${pts[pts.length - 1][0]},${floor} L${pts[0][0]},${floor} Z`;

const charts = `<svg width="1056" height="1056" viewBox="0 0 1056 1056" style="position:absolute;inset:0">
 <defs>
  <clipPath id="c2"><rect x="528" y="0" width="528" height="518"/></clipPath>
  <clipPath id="c4"><rect x="528" y="528" width="528" height="528"/></clipPath>
  <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${RED}" stop-opacity=".28"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></linearGradient>
  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIME}" stop-opacity=".30"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></linearGradient>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 </defs>
 <g clip-path="url(#c2)">
  <path d="${line(red)}" fill="none" stroke="${RED}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)"/>
 </g>
 <g clip-path="url(#c4)">
  <path d="${area(green, 800)}" fill="url(#gg)"/>
  <path d="${line(green)}" fill="none" stroke="${LIME}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" filter="url(#glow)"/>
  <circle cx="${lastG[0] - 4}" cy="${lastG[1] + 2}" r="6.5" fill="${LIME}"/>
  <circle cx="${lastG[0] - 4}" cy="${lastG[1] + 2}" r="14" fill="none" stroke="${LIME}" stroke-opacity=".55" stroke-width="2"/>
 </g>
</svg>`;

// captions: same spot in every panel (top-left, 26 px inset)
const caps = [
  [0, 0, 'every day...'],
  [528, 0, `i <em style="color:${RED}">fail.</em>`],
  [0, 528, 'but every day...'],
  [528, 528, `i <em style="color:${LIME}">try again</em> :)`],
];
const styles = {
  a: `.cap{position:absolute;font:700 40px/1 'Inter Tight';letter-spacing:-.8px;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.6)}
      .cap em{font:italic 400 50px/1 'Instrument Serif';letter-spacing:0}`,
  b: `.cap{position:absolute;font:700 34px/1 'Inter Tight';letter-spacing:-.5px;color:#fff;background:#0B0E11;padding:12px 16px 13px;border-radius:2px}
      .cap em{font:italic 400 42px/1 'Instrument Serif';letter-spacing:0}`,
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
for (const [v, css] of Object.entries(styles)) {
  const inset = v === 'a' ? [26, 22] : [22, 22];
  const capHtml = caps.map(([x, y, t]) => `<div class="cap" style="left:${x + inset[0]}px;top:${y + inset[1]}px">${t}</div>`).join('');
  await page.setContent(`<!doctype html><html><head><style>
    @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700&family=Instrument+Serif:ital@1&display=block');
    *{margin:0;padding:0}body{width:1080px;height:1080px;overflow:hidden;background:#000}
    .stage{position:absolute;left:0;top:0;width:1056px;height:1056px;transform:scale(${1080 / 1056});transform-origin:0 0}
    .stage img{position:absolute}${css}</style></head><body><div class="stage">
    <img src="${base}" style="left:0;top:0;width:1056px;height:1056px">
    ${charts}
    <img src="${cut2}" style="left:528px;top:0;width:528px;height:520px">
    <img src="${cut4}" style="left:528px;top:526px;width:528px;height:530px">
    ${v === 'a' ? '<div style="position:absolute;left:528px;top:528px;width:528px;height:150px;background:linear-gradient(rgba(11,14,17,.45),rgba(11,14,17,0))"></div>' : ''}
    ${capHtml}
    <img src="${sym}" style="left:22px;top:1002px;height:32px;opacity:.95;filter:drop-shadow(0 2px 8px rgba(0,0,0,.5))">
  </div></body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `pepe-${v}.jpg`), type: 'jpeg', quality: 93 });
  console.log('ok', v);
}
await browser.close();
