// Monday "back to the grind" GM options (Dec 14). Overlays drawn in code on existing branded GM photos (no AI cost).
//  desk: aura-desk + settings-style card: "Weekend mode" off, "Grind mode" on.
//  cat:  cat-laptop + same card reversed (cat keeps weekend mode on).
//  platform: film BW platform + hand-drawn lime notes around the cup.
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/monday.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const b64 = (f, t = 'jpeg') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const LIME = '#B8F26A', INK = '#0B0E11';
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
const wob = (pts, a = 1.4) => 'M' + pts.map(([x, y]) => `${(x + rnd() * a).toFixed(1)},${(y + rnd() * a).toFixed(1)}`).join(' L');
const curve = (x1, y1, x2, y2, bend, n = 16) => wob(Array.from({length: n + 1}, (_, i) => { const t = i / n, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny), b = Math.sin(t * Math.PI) * bend; return [x1 + (x2 - x1) * t + nx / L * b, y1 + (y2 - y1) * t + ny / L * b]; }));
const head = (x1, y1, x2, y2, s = 20) => { const a = Math.atan2(y2 - y1, x2 - x1); return `M${x2 - s * Math.cos(a - .5)},${y2 - s * Math.sin(a - .5)} L${x2},${y2} L${x2 - s * Math.cos(a + .5)},${y2 - s * Math.sin(a + .5)}`; };
const loop = (cx, cy, rx, ry) => wob(Array.from({length: 44}, (_, i) => { const t = i / 40 * 2 * Math.PI - .4; return [cx + rx * Math.cos(t) * (1 + i * .002), cy + ry * Math.sin(t)]; }), 2.2);
const sw = on => `<div style="width:92px;height:54px;border-radius:27px;background:${on ? LIME : 'rgba(120,120,128,.32)'};position:relative;flex:0 0 auto">
  <div style="position:absolute;top:4px;${on ? 'right' : 'left'}:4px;width:46px;height:46px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.25)"></div></div>`;
const row = (label, on, last) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:22px 30px;${last ? '' : 'border-bottom:1px solid rgba(11,14,17,.1)'}">
  <span style="font-weight:700;font-size:36px;letter-spacing:-.4px;color:${INK}">${label}</span>${sw(on)}</div>`;
const card = ({top, left, w, weekend}) => `<div style="position:absolute;top:${top}px;left:${left}px;width:${w}px">
 <div class="m" style="font-size:20px;letter-spacing:3px;color:rgba(255,255,255,.85);margin:0 0 12px 30px;text-shadow:0 1px 8px rgba(0,0,0,.5)">MONDAY · SETTINGS</div>
 <div style="border-radius:30px;background:rgba(246,246,242,.86);backdrop-filter:blur(22px) saturate(1.3);box-shadow:0 0 50px rgba(184,242,106,.22),0 20px 50px rgba(0,0,0,.4);overflow:hidden">
  ${row('Weekend mode', weekend)}${row('Grind mode', !weekend, true)}</div></div>`;
const JOBS = [
  {name: 'desk', src: 'out/dec10/aura-desk.jpg', html: card({top: 64, left: 160, w: 760, weekend: false})},
  {name: 'cat', src: 'inbox/spare/cat-laptop.branded.jpg', html: card({top: 56, left: 56, w: 640, weekend: true})},
  {name: 'platform', src: 'inbox/spare/film-bw-platform.branded.jpg', draw: true},
];
const br = await chromium.launch();
fs.mkdirSync(`${DIR}/../out/dec14`, {recursive: true});
for (const j of JOBS) {
  let over = j.html || '';
  if (j.draw) {
    const s = `<path d="${loop(486, 1028, 112, 170)}"/><path d="${curve(606, 960, 742, 830, -30)}"/><path d="${head(700, 862, 742, 830)}"/>`;
    over = `<svg width="1080" height="1350" style="position:absolute;inset:0" fill="none" stroke="${LIME}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>
<div class="s" style="position:absolute;left:700px;top:740px;font-size:92px;color:${LIME};transform:rotate(-6deg)">fuel</div>
<div style="position:absolute;left:64px;top:70px;width:560px">
 <div class="s" style="font-size:118px;line-height:.92;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.5)">back to<br>the <span style="color:${LIME}">grind.</span></div></div>`;
  }
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden;background:#000;font-family:'Inter Tight'}.m{font-family:'JetBrains Mono'}.s{font-family:'Instrument Serif';font-style:italic}</style></head><body>
<div style="position:absolute;inset:0;background:url(${b64(`${DIR}/../${j.src}`)}) center/cover"></div>${over}</body></html>`;
  const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
  await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
  const out = `${DIR}/../out/dec14/monday-${j.name}.jpg`; await p.screenshot({path: out, type: 'jpeg', quality: 92}); await p.close(); console.log(out);
}
await br.close();
