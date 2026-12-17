// Daily 18:30 trader data post, v3 "editorial art" look.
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

// ---------- FEAR: one huge face on a big lime circle, nothing else ----------
function fear() {
  const s = d.extreme_fear_streak_days;
  return `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="610" cy="930" r="400" fill="${LIME}"/></svg>
<img src="${art('mask')}" style="position:absolute;left:300px;top:520px;width:560px;filter:drop-shadow(0 34px 44px rgba(0,0,0,.45))">
${head(s > 1 ? `${s} days of<br>extreme fear.` : 'Extreme fear<br>today.')}`;
}

// ---------- FUNDING: a roaring bear on a lime half-sun, coin logo beside it ----------
function funding() {
  const rows = [...d.longs, ...d.shorts].sort((a, b) => Math.abs(b.apr) - Math.abs(a.apr));
  const t = rows[0];
  const txt = t.apr < 0 ? `Betting against<br>$${t.sym} costs<br>${Math.abs(t.apr).toFixed(0)}% a year.` : `Betting on<br>$${t.sym} costs<br>${t.apr.toFixed(0)}% a year.`;
  return `
<svg width="1080" height="1350" style="position:absolute;inset:0">
  <circle cx="540" cy="1250" r="470" fill="${LIME}"/>
  <path d="${tornRect(-20, 1170, 1120, 220, 11, 't')}" fill="${PAPER}"/>
</svg>
<img src="${art('bear')}" style="position:absolute;left:150px;top:700px;width:700px;filter:drop-shadow(0 30px 40px rgba(0,0,0,.4))">
${badge(t.coin_id, 790, 560, 200)}
${head(txt, 150, 100)}`;
}

// ---------- STABLES: a torn newspaper clipping with the 90-day line, logos stuck on like stickers ----------
function stables() {
  const s = d.series.slice(-90), W = 820, H = 420;
  const v = s.map((q) => q[1]), lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * .12;
  const x = (i) => i * W / (s.length - 1), y = (val) => H - (val - (lo - pad)) / ((hi + pad) - (lo - pad)) * H;
  const i30 = s.length - 31;
  const pts = (a, b) => s.slice(a, b).map((q, k) => `${x(a + k).toFixed(1)},${y(q[1]).toFixed(1)}`).join(' ');
  const out = d.d30 < 0;
  const txt = out ? `Stablecoin supply fell<br>${B(-d.d30)} in a month.` : `Stablecoin supply grew<br>${B(d.d30)} in a month.`;
  const mn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const months = s.map((q, i) => [q[0], i]).filter(([dd]) => dd.endsWith('-01'));
  return `
<div style="position:absolute;left:70px;top:470px;width:940px;height:720px;transform:rotate(-2deg)">
  <svg width="940" height="720" style="position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 26px 36px rgba(0,0,0,.4))"><path d="${tornRect(0, 0, 940, 720, 5, 'tblr')}" fill="${PAPER}"/></svg>
  <div class="m" style="position:absolute;left:60px;top:54px;font-size:24px;letter-spacing:3px;color:${INK}">ALL USD STABLECOINS · 90 DAYS</div>
  <div style="position:absolute;left:60px;top:92px;font-weight:800;font-size:64px;letter-spacing:-2px;color:${INK}">${B(d.now)}</div>
  <svg width="${W}" height="${H + 50}" style="position:absolute;left:60px;top:200px;overflow:visible">
    <line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="${INK}" stroke-width="3"/>
    <polyline points="${pts(0, i30 + 1)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
    <polyline points="${pts(i30, s.length)}" fill="none" stroke="${out ? LOSS : '#17A86B'}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(s.length - 1)}" cy="${y(d.now)}" r="14" fill="${out ? LOSS : '#17A86B'}" stroke="${PAPER}" stroke-width="5"/>
    ${months.map(([dd, i]) => `<text x="${x(i)}" y="${H + 40}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="${INK}">${mn[+dd.slice(5, 7) - 1]}</text>`).join('')}
  </svg>
</div>
${badge('tether', 790, 400, 170)}
${badge('usd-coin', 880, 530, 130)}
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
