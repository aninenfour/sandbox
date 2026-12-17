// Daily 18:30 trader data post, v2 "editorial art" look (Alex, Dec 17: ForkLog art is the reference; their blue,
// our green, every day, so the series reads as Hotcoin). One grainy black-and-white cutout object on a flat lime
// circle, deep Hotcoin green field, torn paper edge, one plain fact as the headline. No italics, no em dashes.
// Objects: Unsplash photos cut out with rembg (cutout.py), credited in hotcoin-tradfi/FOOTAGE_CREDITS.md.
// Coin logos: CoinGecko only (logos/). Numbers come from data/<date>-<type>.json (fetch.py), sources in the caption.
// Run: node social/trader-data/render-art.mjs data/2026-12-17-fear.json
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(DIR, '../..');
const LOGO = `file://${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`;
const FIELD = '#14532D', FIELD2 = '#0F4024', LIME = '#B8F26A', INK = '#0B0E11', PAPER = '#F4F2EC';

const d = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8'));
const B = (v) => `$${(v / 1e9).toFixed(1)}B`;

// torn paper edge: a jagged band, seeded so the same day renders the same
function torn(y, seed = 3) {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let p = `M0 ${y}`;
  for (let x = 0; x <= 1080; x += 18) p += ` L${x} ${y + (r() - .5) * 22}`;
  return `${p} L1080 1350 L0 1350 Z`;
}

function stories() {
  if (d.type === 'fear') {
    const s = d.extreme_fear_streak_days;
    return {
      head: s > 1 ? `${s} days of<br>extreme fear.` : `Extreme fear.`,
      sub: `FEAR &amp; GREED INDEX TODAY: ${d.now} / 100`,
      art: 'mask', artW: 500, artX: 290, artY: 470, circle: [540, 860, 330],
      badges: [],
    };
  }
  if (d.type === 'funding') {
    const rows = [...d.longs, ...d.shorts].sort((a, b) => Math.abs(b.apr) - Math.abs(a.apr));
    const t = rows[0], side = t.apr < 0 ? 'Shorts' : 'Longs';
    return {
      head: `$${t.sym} ${side.toLowerCase()} pay<br>${Math.abs(t.apr).toFixed(0)}% a year.`,
      sub: `FUNDING RATE, PER YEAR · ${d.n_negative} OF ${d.markets_checked} BIG MARKETS BELOW ZERO`,
      art: 'bear', artW: 440, artX: 340, artY: 560, circle: [560, 880, 320], crop: .78,
      badges: [{img: `logos/${t.coin_id}.png`, x: 720, y: 640, s: 170}],
    };
  }
  if (d.type === 'stables') {
    const out = d.d30 < 0;
    return {
      head: out ? `Stablecoins shrank<br>by ${B(-d.d30)} in 30 days.` : `Stablecoins grew<br>by ${B(d.d30)} in 30 days.`,
      sub: `TOTAL USD STABLECOIN SUPPLY NOW: ${B(d.now)}`,
      art: 'coins', artW: 820, artX: 130, artY: 880, circle: [540, 900, 320],
      badges: [{img: 'logos/tether.png', x: 300, y: 650, s: 170}, {img: 'logos/usd-coin.png', x: 620, y: 600, s: 150}],
    };
  }
}

const st = stories();
const [cx, cy, cr] = st.circle;
const artImg = `file://${DIR}/art/${st.art}.png`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif;
  background:radial-gradient(120% 90% at 50% 60%, ${FIELD} 0%, ${FIELD2} 100%)}
.m{font-family:'JetBrains Mono',monospace}
</style></head><body>
<svg width="1080" height="1350" style="position:absolute;inset:0">
  <defs>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter>
    <pattern id="dg" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="4.5" fill="${LIME}"/></pattern>
  </defs>
  <rect width="1080" height="1350" filter="url(#grain)" opacity=".10"/>
  <circle cx="${cx}" cy="${cy}" r="${cr}" fill="${LIME}"/>
  <g fill="${LIME}">${[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => `<circle cx="${cx + cr - 30 + i * 34}" cy="${cy - cr + j * 34}" r="4.5"/>`).join('')).join('')}</g>
  <g stroke="${LIME}" stroke-width="5" stroke-linecap="round" opacity=".9">
    ${[0, 1, 2].map((i) => [0, 1, 2].map((j) => { const x = 90 + i * 40, y = cy + 120 + j * 40; return `<path d="M${x - 9} ${y} H${x + 9} M${x} ${y - 9} V${y + 9}"/>`; }).join('')).join('')}
  </g>
</svg>
<div style="position:absolute;left:${st.artX}px;top:${st.artY}px;width:${st.artW}px;${st.crop ? `height:${Math.round(st.artW * 1433 / 666 * st.crop)}px;overflow:hidden` : ''}">
  <img src="${artImg}" style="width:100%;display:block;filter:drop-shadow(0 30px 40px rgba(0,0,0,.35))">
</div>
${st.badges.map((b) => `<img src="file://${DIR}/${b.img}" style="position:absolute;left:${b.x}px;top:${b.y}px;width:${b.s}px;height:${b.s}px;border-radius:99px;border:8px solid #fff;box-shadow:0 18px 30px rgba(0,0,0,.35);background:#fff">`).join('')}
<svg width="1080" height="1350" style="position:absolute;inset:0"><path d="${torn(1205)}" fill="${PAPER}"/></svg>
<div style="position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center">
  <img src="${LOGO}" style="height:40px">
  <div class="m" style="font-size:18px;letter-spacing:2.5px;color:${LIME};border:1.5px solid ${LIME};border-radius:999px;padding:9px 18px">DATA · 18:30</div>
</div>
<div style="position:absolute;left:72px;right:60px;top:160px">
  <div style="font-weight:800;font-size:104px;line-height:.98;letter-spacing:-4px;color:#fff">${st.head}</div>
  <div class="m" style="margin-top:28px;font-size:22px;letter-spacing:2px;color:${LIME};line-height:1.4">${st.sub}</div>
</div>
<div style="position:absolute;left:72px;right:72px;bottom:44px;display:flex;justify-content:space-between;align-items:center">
  <div class="m" style="font-size:19px;letter-spacing:2px;color:${INK}">HOTCOIN DATA DESK</div>
  <div class="m" style="font-size:19px;font-weight:700;letter-spacing:1px;color:${INK}">hotcoin.com</div>
</div>
</body></html>`;

const out = `${DIR}/out/${d.date}-${d.type}-art.png`;
fs.mkdirSync(`${DIR}/out`, {recursive: true});
const browser = await chromium.launch();
const pg = await (await browser.newContext({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2})).newPage();
const f = `${DIR}/_p.html`; fs.writeFileSync(f, html);
await pg.goto('file://' + f, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({path: out}); fs.unlinkSync(f);
await browser.close(); console.log(out);
