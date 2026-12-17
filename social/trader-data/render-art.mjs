// Daily 18:30 trader data post, v4 (metaphor collages; Alex Dec 17: v3 'too simple in meaning') "editorial art" look.
// Alex, Dec 17: ForkLog art is the reference (their objects on blue, ours on green, every day). v2 feedback: no
// repeated background furniture, real film grain, readable objects, a chart when the story is a trend, no grey
// subline, titles an 8th grader gets at a glance. So: each type has its own composition, one grainy B&W cutout,
// a film-grain pass over the whole frame, one plain sentence. No italics, no em dashes.
// Objects: Unsplash photos cut out with rembg (cutout.py), credited in hotcoin-tradfi/FOOTAGE_CREDITS.md.
// Coin logos: CoinGecko only (logos/). Numbers come from data/<date>-<type>.json (fetch.py); sources go in the caption.
// Run: node social/trader-data/render-art.mjs data/2026-12-17-fear.json
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(DIR, '../..');
const LOGO = `file://${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`;
const FIELD = '#14532D', FIELD2 = '#0D3B20', LIME = '#B8F26A', INK = '#0B0E11', PAPER = '#F2EFE6', LOSS = '#E5484D';

const d = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8'));
const B = (v) => `$${(v / 1e9).toFixed(1)}B`;
const art = (n) => `file://${DIR}/art/${n}.png`;
const logo = (id) => `file://${DIR}/logos/${id}.png`;

// jagged paper edge along a rectangle, seeded so a type always tears the same way
function tornRect(x, y, w, h, seed, edges = 'tb') {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const j = (a) => (r() - .5) * a;
  let p = `M${x} ${y}`;
  for (let i = 0; i <= w; i += 16) p += ` L${x + i} ${y + (edges.includes('t') ? j(18) : 0)}`;
  for (let i = 0; i <= h; i += 16) p += ` L${x + w + (edges.includes('r') ? j(14) : 0)} ${y + i}`;
  for (let i = w; i >= 0; i -= 16) p += ` L${x + i} ${y + h + (edges.includes('b') ? j(18) : 0)}`;
  for (let i = h; i >= 0; i -= 16) p += ` L${x + (edges.includes('l') ? j(14) : 0)} ${y + i}`;
  return p + ' Z';
}
const badge = (id, x, y, s) => `<img src="${logo(id)}" style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:99px;border:${Math.round(s / 18)}px solid #fff;background:#fff;box-shadow:0 20px 34px rgba(0,0,0,.38)">`;
const head = (txt, top = 150, size = 112) => `<div style="position:absolute;left:72px;right:64px;top:${top}px;font-weight:800;font-size:${size}px;line-height:.98;letter-spacing:-4px;color:#fff">${txt}</div>`;

// ---------- FEAR: terrified face + tear-off calendar stuck on DAY N + a gauge sticker pinned on fear ----------
function calendar(n, x, y, rot) {
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:250px;transform:rotate(${rot}deg);filter:drop-shadow(0 22px 26px rgba(0,0,0,.4))">
    <div style="height:30px;background:#2a2a2a;border-radius:8px 8px 0 0;display:flex;justify-content:space-around;align-items:center">${'<i style="width:14px;height:14px;border-radius:99px;background:#999;display:block"></i>'.repeat(4)}</div>
    <div class="m" style="background:${LOSS};color:#fff;font-weight:700;font-size:24px;letter-spacing:4px;text-align:center;padding:8px 0">DAY</div>
    <div style="background:${PAPER};text-align:center;font-weight:800;font-size:150px;line-height:1;letter-spacing:-6px;color:${INK};padding:10px 0 18px">${n}</div>
    <div style="height:8px;background:#ddd9cf"></div><div style="height:6px;background:#cfcabd;margin:0 4px"></div></div>`;
}
function gauge(v, x, y, size, rot) {
  const a = Math.PI * (1 - v / 100), cx = size / 2, cy = size / 2, r = size * .38;
  const nx = cx + Math.cos(a) * r * .92, ny = cy - Math.sin(a) * r * .92;
  const arc = (from, to, col) => { const a1 = Math.PI * (1 - from / 100), a2 = Math.PI * (1 - to / 100);
    return `<path d="M${cx + Math.cos(a1) * r} ${cy - Math.sin(a1) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a2) * r} ${cy - Math.sin(a2) * r}" stroke="${col}" stroke-width="${size * .09}" fill="none"/>`; };
  return `<svg width="${size}" height="${size * .68}" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);overflow:visible;filter:drop-shadow(0 18px 22px rgba(0,0,0,.4))">
    <path d="M${size * .02} ${cy + size * .1} A${size * .48} ${size * .48} 0 0 1 ${size * .98} ${cy + size * .1} Z" fill="#fff"/>
    ${arc(0, 25, LOSS)}${arc(25, 45, '#F0A04B')}${arc(45, 55, '#D9D9D9')}${arc(55, 75, '#9BD66B')}${arc(75, 100, '#17A86B')}
    <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${INK}" stroke-width="${size * .035}" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="${size * .05}" fill="${INK}"/></svg>`;
}
function fear() {
  const s = d.extreme_fear_streak_days;
  return `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="470" cy="900" r="360" fill="${LIME}"/></svg>
<img src="${art('mask')}" style="position:absolute;left:170px;top:520px;width:520px;filter:drop-shadow(0 34px 44px rgba(0,0,0,.45))">
<svg width="1080" height="1350" style="position:absolute;inset:0"><g stroke="${LIME}" stroke-width="9" stroke-linecap="round">
  <path d="M120 600 l-50 -40"/><path d="M100 680 l-64 -6"/><path d="M150 530 l-26 -56"/></g></svg>
${calendar(s, 700, 470, 7)}
${gauge(d.now, 640, 990, 330, -8)}
${head(s > 1 ? `${s} days of<br>extreme fear.` : 'Extreme fear<br>today.')}`;
}

// ---------- FUNDING: the bear feeds a parking meter; the coin going in is the project's real logo ----------
function funding() {
  const rows = [...d.longs, ...d.shorts].sort((a, b) => Math.abs(b.apr) - Math.abs(a.apr));
  const t = rows[0];
  const txt = t.apr < 0 ? `Betting against<br>$${t.sym} costs<br>${Math.abs(t.apr).toFixed(0)}% a year.` : `Betting on<br>$${t.sym} costs<br>${t.apr.toFixed(0)}% a year.`;
  const mW = 330, mH = Math.round(mW * 3200 / 1191), mX = 640, mY = 1350 - mH + 150;
  return `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="790" cy="840" r="300" fill="${LIME}"/></svg>
<img src="${art('meter')}" style="position:absolute;left:${mX}px;top:${mY}px;width:${mW}px;filter:drop-shadow(0 34px 44px rgba(0,0,0,.5))">
<div class="m" style="position:absolute;left:${mX + 70}px;top:${mY + 300}px;transform:rotate(-4deg);background:${LOSS};color:#fff;font-weight:700;font-size:30px;padding:8px 14px;box-shadow:0 10px 18px rgba(0,0,0,.35)">${Math.abs(t.apr).toFixed(0)}%/YR</div>
<img src="${art('bear')}" style="position:absolute;left:40px;top:910px;width:560px;transform:scaleX(-1);filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))">
${badge(t.coin_id, mX + 40, mY + 455, 120)}
<svg width="1080" height="1350" style="position:absolute;inset:0"><g stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9">
  <path d="M${mX + 20} ${mY + 470} l-46 -30"/><path d="M${mX + 10} ${mY + 520} l-56 0"/><path d="M${mX + 20} ${mY + 570} l-46 30"/></g></svg>
${head(txt, 150, 100)}`;
}

// ---------- STABLES: the 90-day line runs off a torn chart and down a drain; USDT and USDC swirl in ----------
function stables() {
  const s = d.series.slice(-90), W = 540, H = 270;
  const v = s.map((q) => q[1]), lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * .1;
  const x = (i) => i * W / (s.length - 1), y = (val) => H - (val - (lo - pad)) / ((hi + pad) - (lo - pad)) * H;
  const pts = s.map((q, i) => `${x(i).toFixed(1)},${y(q[1]).toFixed(1)}`).join(' ');
  const out = d.d30 < 0;
  const txt = out ? `Stablecoin supply fell<br>${B(-d.d30)} in a month.` : `Stablecoin supply grew<br>${B(d.d30)} in a month.`;
  const dX = 540, dY = 800, dS = 470, dc = [dX + dS / 2, dY + dS / 2];
  return `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="${dc[0]}" cy="${dc[1]}" r="${dS / 2 + 70}" fill="${LIME}"/></svg>
<img src="${art('drain')}" style="position:absolute;left:${dX}px;top:${dY}px;width:${dS}px;border-radius:50%;box-shadow:0 30px 50px rgba(0,0,0,.5)">
<div style="position:absolute;left:40px;top:430px;width:620px;height:400px;transform:rotate(-5deg)">
  <svg width="620" height="400" style="position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 24px 30px rgba(0,0,0,.45))"><path d="${tornRect(0, 0, 620, 400, 5, 'tblr')}" fill="${PAPER}"/></svg>
  <svg width="${W}" height="${H}" style="position:absolute;left:40px;top:70px;overflow:visible">
    <polyline points="${pts}" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></svg>
  <div class="m" style="position:absolute;left:40px;top:28px;font-size:22px;font-weight:700;letter-spacing:3px;color:${INK}">USD STABLECOINS · 90 DAYS</div>
</div>
<svg width="1080" height="1350" style="position:absolute;inset:0"><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85">
  <path d="M${dc[0] - 150} ${dc[1] - 40} A160 160 0 0 1 ${dc[0] + 60} ${dc[1] - 160}"/>
  <path d="M${dc[0] + 170} ${dc[1] + 30} A170 170 0 0 1 ${dc[0] - 10} ${dc[1] + 180}"/></g>
  <path d="M620 ${745} C 700 790, ${dc[0] - 40} ${dc[1] - 90}, ${dc[0]} ${dc[1]}" fill="none" stroke="${out ? LOSS : '#17A86B'}" stroke-width="10" stroke-linecap="round"/></svg>
${badge('tether', dc[0] + 60, dc[1] - 200, 150)}
${badge('usd-coin', dc[0] - 210, dc[1] + 60, 120)}
${head(txt, 150, 100)}`;
}

const body = {fear, funding, stables}[d.type]();
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif;
  background:radial-gradient(110% 85% at 55% 65%, ${FIELD} 0%, ${FIELD2} 100%)}
.m{font-family:'JetBrains Mono',monospace}
#grain{position:absolute;inset:0;width:1080px;height:1350px;mix-blend-mode:overlay;opacity:.55;pointer-events:none}
</style></head><body>
${body}
<img src="${LOGO}" style="position:absolute;left:72px;top:64px;height:40px">
<canvas id="grain" width="1080" height="1350"></canvas>
<script>
// film grain over the whole frame: clumpy luminance noise (drawn at half size, scaled up), like scanned film
const c = document.getElementById('grain'), g = c.getContext('2d');
const t = document.createElement('canvas'); t.width = 540; t.height = 675;
const tg = t.getContext('2d'), im = tg.createImageData(540, 675);
let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < im.data.length; i += 4) { const n = 128 + (r() + r() + r() - 1.5) * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255; }
tg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(t, 0, 0, 1080, 1350);
</script>
</body></html>`;

const out = `${DIR}/out/${d.date}-${d.type}-art.png`;
fs.mkdirSync(`${DIR}/out`, {recursive: true});
const browser = await chromium.launch();
const pg = await (await browser.newContext({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2})).newPage();
const f = `${DIR}/_p.html`; fs.writeFileSync(f, html);
await pg.goto('file://' + f, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({path: out}); fs.unlinkSync(f);
await browser.close(); console.log(out);
