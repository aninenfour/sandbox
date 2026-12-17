// Daily 18:30 trader data post, v5 "meme hero" look.
// Alex, Dec 17 on v4: "very noisy, elements too small, try gradient, more viral stuff like a bear head with laser eyes".
// So: no film grain, a smooth green gradient field, ONE oversized colour photo hero per post that bleeds off the frame,
// one plain sentence on top, the Hotcoin logo. No italics, no em dashes, no tiny footer text.
// Heroes: Unsplash photos cut out with rembg (art/bearhead, art/cat, art/balloon), credited in hotcoin-tradfi/FOOTAGE_CREDITS.md.
// Coin logos: CoinGecko only (logos/). Numbers come from data/<date>-<type>.json (fetch.py); sources go in the caption.
// Run: node social/trader-data/render-meme.mjs social/trader-data/data/2026-12-17-funding.json
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(DIR, '../..');
const LOGO = `file://${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`;
const LIME = '#B8F26A', INK = '#0B0E11', LOSS = '#E5484D', GAIN = '#17A86B', LASER = '#FF2D2D';

const d = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8'));
const B = (v) => `$${(v / 1e9).toFixed(1)}B`;
const art = (n) => `file://${DIR}/art/${n}.png`;
const logo = (id) => `file://${DIR}/logos/${id}.png`;
const head = (txt, top = 140, size = 104) => `<div style="position:absolute;left:72px;right:60px;top:${top}px;font-weight:800;font-size:${size}px;line-height:1;letter-spacing:-4px;color:#fff;text-shadow:0 6px 30px rgba(0,0,0,.25)">${txt}</div>`;
const pill = (txt, x, y, rot, bg = LIME, fg = INK, size = 44) => `<div class="m" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);background:${bg};color:${fg};font-weight:700;font-size:${size}px;letter-spacing:1px;padding:14px 24px;border-radius:14px;box-shadow:0 18px 30px rgba(0,0,0,.35)">${txt}</div>`;
const badge = (id, x, y, s) => `<img src="${logo(id)}" style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;border:${Math.round(s / 16)}px solid #fff;background:#fff;box-shadow:0 20px 34px rgba(0,0,0,.38)">`;
// field: smooth vertical gradient + a soft lime glow where the hero sits
const field = (gx, gy, glow = .55) => `background:
  radial-gradient(60% 45% at ${gx}% ${gy}%, rgba(184,242,106,${glow}) 0%, rgba(184,242,106,0) 100%),
  linear-gradient(180deg, #0E3D21 0%, #17693A 55%, #1E8A47 100%)`;

// ---------- FUNDING: bear head with laser eyes (bears = shorts, and shorts are paying) ----------
function funding() {
  const rows = [...d.longs, ...d.shorts].sort((a, b) => Math.abs(b.apr) - Math.abs(a.apr));
  const t = rows[0], apr = Math.abs(t.apr).toFixed(0);
  const txt = t.apr < 0 ? `Betting against<br>$${t.sym} costs<br>${apr}% a year.` : `Betting on<br>$${t.sym} costs<br>${apr}% a year.`;
  // bearhead.png is 2400x2299, eyes at (898,1029) and (1646,994)
  const W = 1120, k = W / 2400, X = -20, Y = 500;
  const e1 = [X + 898 * k, Y + 1029 * k], e2 = [X + 1646 * k, Y + 994 * k];
  const beam = (e, tx, ty, w) => {
    const dx = tx - e[0], dy = ty - e[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const p = (s, f) => `${e[0] + dx * f + nx * s},${e[1] + dy * f + ny * s}`;
    return `<polygon points="${p(-w * .25, 0)} ${p(-w, 1)} ${p(w, 1)} ${p(w * .25, 0)}" fill="${LASER}" filter="url(#glow)"/>
      <polygon points="${p(-w * .08, 0)} ${p(-w * .3, 1)} ${p(w * .3, 1)} ${p(w * .08, 0)}" fill="#FFE3E3"/>`;
  };
  const flare = (e) => `<circle cx="${e[0]}" cy="${e[1]}" r="95" fill="url(#flare)"/>
    <path d="M${e[0] - 120} ${e[1]} L${e[0]} ${e[1] - 9} L${e[0] + 120} ${e[1]} L${e[0]} ${e[1] + 9} Z M${e[0]} ${e[1] - 80} L${e[0] + 7} ${e[1]} L${e[0]} ${e[1] + 80} L${e[0] - 7} ${e[1]} Z" fill="#fff" opacity=".95"/>
    <circle cx="${e[0]}" cy="${e[1]}" r="16" fill="#fff"/>`;
  return {
    bg: field(50, 72, .5),
    html: `
<img src="${art('bearhead')}" style="position:absolute;left:${X}px;top:${Y}px;width:${W}px;-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 16%);mask-image:linear-gradient(180deg,transparent 0%,#000 16%)">
<svg width="1080" height="1350" style="position:absolute;inset:0;overflow:visible">
  <defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    <radialGradient id="flare"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".25" stop-color="${LASER}" stop-opacity=".95"/><stop offset="1" stop-color="${LASER}" stop-opacity="0"/></radialGradient></defs>
  ${beam(e1, -200, e1[1] + 260, 46)}${beam(e2, 1280, e2[1] + 230, 46)}
  ${flare(e1)}${flare(e2)}
</svg>
${badge(t.coin_id, 800, 1150, 150)}
${head(txt)}`
  };
}

// ---------- FEAR: the wide-eyed cat under a giant day counter ----------
function fear() {
  const s = d.extreme_fear_streak_days;
  // cat.png is 1926x1509; bottom edge is a straight crop, so it sits on the frame bottom
  const W = 1000, H = Math.round(1509 * W / 1926);
  return {
    bg: field(50, 80, .6),
    html: `
<div style="position:absolute;left:62px;top:110px;font-weight:800;font-size:${s > 1 ? 400 : 200}px;line-height:.82;letter-spacing:-22px;color:${LIME}">${s > 1 ? s : 'TODAY'}</div>
<div style="position:absolute;left:${s > 99 ? 72 : 560}px;top:150px;font-weight:800;font-size:96px;line-height:1;letter-spacing:-4px;color:#fff">${s > 1 ? 'days of<br>extreme<br>fear.' : 'extreme<br>fear.'}</div>
<img src="${art('cat')}" style="position:absolute;left:${(1080 - W) / 2}px;top:${1350 - H}px;width:${W}px">
${pill(`FEAR INDEX ${d.now}/100`, 620, 1180, -5, '#fff', LOSS, 40)}`
  };
}

// ---------- STABLES: the 90-day supply line falls and ends at a deflated smiley balloon ----------
function stables() {
  const out = d.d30 < 0;
  const txt = out ? `Stablecoin supply fell<br>${B(-d.d30)} in a month.` : `Stablecoin supply grew<br>${B(d.d30)} in a month.`;
  // balloon.png is 470x625; the knot sits at about (136, 488)
  const W = 640, k = W / 470, X = 400, Y = 470, knot = [X + 136 * k, Y + 488 * k];
  const s = d.series.slice(-90), v = s.map((q) => q[1]), lo = Math.min(...v), hi = Math.max(...v);
  const x0 = 72, x1 = knot[0] - 20, y0 = 560, y1 = knot[1] - 10;
  const pts = s.map((q, i) => `${(x0 + i * (x1 - x0) / (s.length - 1)).toFixed(1)},${(y0 + (hi - q[1]) / (hi - lo) * (y1 - y0)).toFixed(1)}`).join(' ');
  return {
    bg: field(62, 66, .55),
    html: `
<svg width="1080" height="1350" style="position:absolute;inset:0"><polyline points="${pts}" fill="none" stroke="${LIME}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M${knot[0]} ${knot[1]} C ${knot[0] - 40} ${knot[1] + 90}, ${knot[0] + 60} ${knot[1] + 120}, ${knot[0] - 30} 1380" fill="none" stroke="#fff" stroke-width="4" opacity=".9"/></svg>
<img src="${art('balloon')}" style="position:absolute;left:${X}px;top:${Y}px;width:${W}px;filter:drop-shadow(0 40px 50px rgba(0,0,0,.35))">
<div class="m" style="position:absolute;left:${x0}px;top:${y0 - 66}px;font-size:28px;font-weight:700;letter-spacing:2px;color:${LIME}">90 DAYS</div>
${badge('tether', 96, 1120, 130)}${badge('usd-coin', 200, 1160, 110)}
${head(txt, 140, 96)}`
  };
}

const {bg, html: body} = {fear, funding, stables}[d.type]();
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif;${bg}}
.m{font-family:'JetBrains Mono',monospace}
</style></head><body>
${body}
<img src="${LOGO}" style="position:absolute;left:72px;top:60px;height:40px">
</body></html>`;

const out = `${DIR}/out/${d.date}-${d.type}-meme.png`;
fs.mkdirSync(`${DIR}/out`, {recursive: true});
const browser = await chromium.launch();
const pg = await (await browser.newContext({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2})).newPage();
const f = `${DIR}/_p.html`; fs.writeFileSync(f, html);
await pg.goto('file://' + f, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({path: out}); fs.unlinkSync(f);
await browser.close(); console.log(out);
