// GM "follow for follow" set (Dec 13): unused film GM photos + a generic phone notification "Hotcoin followed you"
// drawn in code (official Hotcoin mark as avatar; no platform logo or copied app UI), plus a hand-drawn lime accent.
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/f4f-notify.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const b64 = (f, t = 'jpeg') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const SYM = b64(`${DIR}/../../../hotcoin-tradfi/public/brand/symbol-official-white.png`, 'png');
const LIME = '#B8F26A', INK = '#0B0E11';
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
const wob = (pts, a = 1.4) => 'M' + pts.map(([x, y]) => `${(x + rnd() * a).toFixed(1)},${(y + rnd() * a).toFixed(1)}`).join(' L');
const curve = (x1, y1, x2, y2, bend, n = 16) => wob(Array.from({length: n + 1}, (_, i) => { const t = i / n, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny), b = Math.sin(t * Math.PI) * bend; return [x1 + (x2 - x1) * t + nx / L * b, y1 + (y2 - y1) * t + ny / L * b]; }));
const head = (x1, y1, x2, y2, s = 18) => { const a = Math.atan2(y2 - y1, x2 - x1); return `M${x2 - s * Math.cos(a - .5)},${y2 - s * Math.sin(a - .5)} L${x2},${y2} L${x2 - s * Math.cos(a + .5)},${y2 - s * Math.sin(a + .5)}`; };
// one notification card
const CHECK = `<svg width="40" height="40" viewBox="0 0 40 40"><path d="M9 21 L17 29 L32 12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const card = ({top, left, w = 640, title = 'Hotcoin', body = 'followed you', time = 'now', fade = 1, scale = 1, you = false}) => `
<div style="position:absolute;top:${top}px;left:${left}px;width:${w}px;transform:scale(${scale});transform-origin:top left;opacity:${fade};
 border-radius:30px;background:rgba(245,245,240,.78);backdrop-filter:blur(22px) saturate(1.3);-webkit-backdrop-filter:blur(22px);
 box-shadow:0 18px 50px rgba(0,0,0,.35);padding:22px 26px;display:flex;align-items:center;gap:20px;font-family:'Inter Tight';color:${INK}">
 <div style="flex:0 0 76px;height:76px;border-radius:18px;background:${you ? LIME : INK};display:flex;align-items:center;justify-content:center">
  ${you ? CHECK : `<img src="${SYM}" style="width:44px">`}</div>
 <div style="flex:1;min-width:0">
  <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-weight:800;font-size:30px;letter-spacing:-.4px">${title}</span>
   <span style="font-size:22px;color:rgba(11,14,17,.5);font-weight:600">${time}</span></div>
  <div style="font-size:28px;font-weight:600;margin-top:4px;color:rgba(11,14,17,.82)">${body}</div></div></div>`;
const JOBS = [
  {name: 'neon-rain', src: 'film-neon-rain', cards: [{top: 96, left: 60}],
   draw: {arrow: [432, 318, 364, 264, 16], gm: [420, 300], pill: [60, 236]}},
  {name: 'cabin-mug', src: 'film-cabin-mug', cards: [{top: 92, left: 220}, {top: 232, left: 250, body: 'followed Hotcoin back', title: 'You', time: 'now', fade: .95, scale: .9, you: true}],
   draw: {arrow: [120, 296, 210, 168, 22], gm: [60, 300]}},
  {name: 'bw-platform', src: 'film-bw-platform', cards: [{top: 110, left: 380}],
   draw: {arrow: [330, 348, 492, 282, -22], gm: [230, 330], pill: [380, 250]}},
];
const br = await chromium.launch();
fs.mkdirSync(`${DIR}/../out/dec13`, {recursive: true});
for (const j of JOBS) {
  const d = j.draw; let svg = '', extra = '';
  if (d.arrow) { const [x1, y1, x2, y2, b] = d.arrow;
    svg += `<path d="${curve(x1, y1, x2, y2, b)}" fill="none" stroke="${LIME}" stroke-width="4" stroke-linecap="round"/><path d="${head(x1, y1, x2, y2)}" fill="none" stroke="${LIME}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (d.gm) extra += `<div style="position:absolute;left:${d.gm[0]}px;top:${d.gm[1]}px;font-family:'Instrument Serif';font-style:italic;font-size:84px;line-height:1;color:${LIME};text-shadow:0 2px 18px rgba(0,0,0,.6)">gm</div>`;
  if (d.pill) extra += `<div style="position:absolute;left:${d.pill[0] + 122}px;top:${d.pill[1]}px;background:${LIME};color:${INK};font-family:'Inter Tight';font-weight:800;font-size:24px;padding:10px 22px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.3)">Follow back</div>`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=Instrument+Serif:ital@1&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden;background:${INK}}</style></head><body>
<img src="${b64(`${DIR}/../inbox/spare/${j.src}.branded.jpg`)}" style="position:absolute;inset:0;width:1080px;height:1350px">
${j.cards.map(card).reverse().join('')}
<svg width="1080" height="1350" style="position:absolute;inset:0">${svg}</svg>${extra}
<div style="position:absolute;inset:0;pointer-events:none;opacity:.10;mix-blend-mode:overlay;background-image:url(&quot;data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>&quot;)"></div>
</body></html>`;
  const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
  await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
  const out = `${DIR}/../out/dec13/f4f-${j.name}.jpg`; await p.screenshot({path: out, type: 'jpeg', quality: 92}); await p.close(); console.log(out);
}
await br.close();
