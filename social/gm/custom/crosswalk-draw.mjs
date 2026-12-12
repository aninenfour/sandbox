// GM Dec 12: film crosswalk (Canva AI base, design DAHdefced6M, film finish by filmify.py) with drawn overlay elements.
// Crowd rushing = noise (FOMO, panic sell); the calm figure = you. No logos faked; no emoji on the graphic.
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/crosswalk-draw.mjs [variant]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const SRC = `${DIR}/../inbox/spare/film-crosswalk-chill.jpg`;
const OUT = `${DIR}/../out/dec12/crosswalk-drawn.jpg`;
const b64 = f => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
const LIME = '#B8F26A', INK = '#0B0E11', W = '#F2F0E8';
// hand-drawn wobble: sample a path and jitter it a little
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
const wob = (pts, a = 1.6) => 'M' + pts.map(([x, y]) => `${(x + rnd() * a).toFixed(1)},${(y + rnd() * a).toFixed(1)}`).join(' L');
const ellipse = (cx, cy, rx, ry, turns = 1.08, n = 64, rot = -.3) => wob(Array.from({length: Math.round(n * turns) + 1}, (_, i) => {
  const t = rot + i / n * Math.PI * 2, k = 1 + .04 * Math.sin(i / 7); return [cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)]; }), 1.2);
const line = (x1, y1, x2, y2, n = 14, bend = 10) => wob(Array.from({length: n + 1}, (_, i) => {
  const t = i / n, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny), b = Math.sin(t * Math.PI) * bend;
  return [x1 + (x2 - x1) * t + nx / L * b, y1 + (y2 - y1) * t + ny / L * b]; }), 1.4);
const head = (x1, y1, x2, y2, s = 16) => { const a = Math.atan2(y2 - y1, x2 - x1);
  return `M${x2 - s * Math.cos(a - .5)},${y2 - s * Math.sin(a - .5)} L${x2},${y2} L${x2 - s * Math.cos(a + .5)},${y2 - s * Math.sin(a + .5)}`; };
// figure box (CSS px on the 1080x1350 canvas)
const BX = 398, BY = 214, BW = 280, BH = 890, C = 46;
const corners = [[BX, BY + C, BX, BY, BX + C, BY], [BX + BW - C, BY, BX + BW, BY, BX + BW, BY + C],
  [BX, BY + BH - C, BX, BY + BH, BX + C, BY + BH], [BX + BW - C, BY + BH, BX + BW, BY + BH, BX + BW, BY + BH - C]]
  .map(([a, b, c, d, e, f]) => `<path d="M${a},${b} L${c},${d} L${e},${f}" fill="none" stroke="${LIME}" stroke-width="5" stroke-linecap="square"/>`).join('');
const tag = (x, y, t, rot) => `<div class="m" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);padding:8px 14px 7px;border:2.5px solid ${W};border-radius:6px;background:rgba(11,14,17,.55);color:${W};font-size:24px;font-weight:700;letter-spacing:2px">${t}</div>`;
const svg = `<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0">
 ${corners}
 <path d="${ellipse(513, 506, 40, 30)}" fill="none" stroke="${LIME}" stroke-width="4" stroke-linecap="round"/>
 <path d="${line(560, 486, 700, 420, 12, -14)}" fill="none" stroke="${LIME}" stroke-width="3.5" stroke-linecap="round"/>
 <path d="${line(205, 640, 250, 555, 10, 8)}" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>
 <path d="${head(205, 640, 250, 555)}" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="${line(905, 600, 905, 690, 10, -8)}" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>
 <path d="${head(905, 600, 905, 690)}" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden;background:${INK}}.m{font-family:'JetBrains Mono'}</style></head><body>
<img src="${b64(SRC)}" style="position:absolute;inset:0;width:1080px;height:1350px">
${svg}
<div class="m" style="position:absolute;left:${BX + BW - 2}px;top:${BY - 2}px;transform:translateX(-100%) translateY(-100%);background:${LIME};color:${INK};font-size:24px;font-weight:700;letter-spacing:3px;padding:8px 14px 6px">YOU</div>
<div style="position:absolute;left:706px;top:356px;font-family:'Instrument Serif';font-style:italic;font-size:76px;line-height:1;color:${LIME};text-shadow:0 2px 18px rgba(0,0,0,.55)">gm</div>
${tag(120, 500, 'FOMO', -4)}
${tag(820, 550, 'PANIC SELL', 3)}
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(path.dirname(OUT), {recursive: true});
await p.screenshot({path: OUT, type: 'jpeg', quality: 92}); await br.close(); console.log(OUT);
