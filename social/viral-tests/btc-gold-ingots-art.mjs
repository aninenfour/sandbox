// Industry-data post (Dec 17, 2026), art template: isotype "ingot" chart, BTC priced in ounces of gold.
// Data: data-api.binance.vision 1d klines (UTC closes), BTCUSDT and PAXGUSDT (PAXG = 1 troy oz of gold), Aug 28, 2020
//   to Dec 16, 2026 (today's open candle dropped), pulled 2026-12-17 08:10 UTC (16:10 UTC+8) -> data/btc-gold-1217.json.
//   Ratio = BTC close / PAXG close. Peak of the whole series: Dec 17, 2024, 39.99 oz (BTC $106,133.74 / gold $2,654.00),
//   exactly two years before this post. Dec 16, 2026: 12.08 oz (BTC $44,038.03 / gold $3,646.78), -69.8%.
//   2026 low: Dec 5, 11.48 oz, the lowest since Mar 11, 2023 (10.83). Jan 1, 2026: 20.36 oz.
//   Cross-check: gold token price on the What to Watch post (XAUT $3,663.90, Dec 17 11:56 UTC+8) agrees within 0.5%.
// Usage: PW_PATH=... node social/viral-tests/btc-gold-ingots-art.mjs <bg id> [right|left] [bg y offset px]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '06', SIDE = 'right', BGY = '-60'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/btc-gold-1217.json`, 'utf8')).map(r => ({d: r.d, v: r.b / r.g}));
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';

// --- ingot grid: 40 bars (Dec 17, 2024), 12 still bought today, stacked from the bottom
const COLS = 8, ROWS = 5, IW = 96, IH = 50, GX = 16, GY = 18, TOTAL = 40, NOW = 12;
const GW = COLS * IW + (COLS - 1) * GX, GH = ROWS * IH + (ROWS - 1) * GY;
const ingot = (x, y, lit) => {
  // trapezoid bar: top face + front face
  const t = 14, inset = 12;
  const top = `M${x + inset},${y} L${x + IW - inset},${y} L${x + IW - 4},${y + t} L${x + 4},${y + t} Z`;
  const front = `M${x + 4},${y + t} L${x + IW - 4},${y + t} L${x + IW},${y + IH} L${x},${y + IH} Z`;
  if (lit) return `<path d="${front}" fill="${G}"/><path d="${top}" fill="${LIME}"/>` +
    `<line x1="${x + 10}" x2="${x + IW - 10}" y1="${y + IH - 7}" y2="${y + IH - 7}" stroke="rgba(7,9,10,.25)" stroke-width="2"/>`;
  return `<path d="${front}" fill="none" stroke="rgba(242,240,232,.28)" stroke-width="1.6" stroke-dasharray="5 5"/>` +
    `<path d="${top}" fill="none" stroke="rgba(242,240,232,.28)" stroke-width="1.6" stroke-dasharray="5 5"/>`;
};
let grid = '';
for (let k = 0; k < TOTAL; k++) {
  const row = ROWS - 1 - Math.floor(k / COLS), col = k % COLS; // fill bottom row first, left to right
  grid += ingot(col * (IW + GX), row * (IH + GY), k < NOW);
}

// --- sparkline of the ratio, 2021 to now
const SW = 920, SH = 210, S = D.filter(r => r.d >= '2021-01-01'), N = S.length, VMAX = 42;
const sx = i => (i / (N - 1)) * SW, sy = v => SH - (v / VMAX) * SH;
let spark = '';
for (const g of [10, 20, 30, 40]) spark += `<line x1="0" x2="${SW}" y1="${sy(g)}" y2="${sy(g)}" stroke="rgba(242,240,232,.10)"/>` +
  `<text x="-10" y="${sy(g) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="14" fill="${DIM}">${g}</text>`;
const pts = S.map((r, i) => `${sx(i).toFixed(1)},${sy(r.v).toFixed(1)}`).join(' ');
spark += `<polygon points="0,${SH} ${pts} ${SW},${SH}" fill="rgba(184,242,106,.10)"/>`;
spark += `<polyline points="${pts}" fill="none" stroke="${LIME}" stroke-width="2.4" stroke-linejoin="round"/>`;
for (const yr of [2022, 2023, 2024, 2025, 2026]) {
  const i = S.findIndex(r => r.d >= `${yr}-01-01`);
  spark += `<text x="${sx(i) + 4}" y="${SH + 24}" font-family="JetBrains Mono" font-size="14" fill="${DIM}">${yr}</text>`;
}
const mark = (d, label, anchor, dx, dy) => {
  const i = S.findIndex(r => r.d === d), x = sx(i), y = sy(S[i].v);
  return `<circle cx="${x}" cy="${y}" r="6" fill="${PAPER}" stroke="#07090A" stroke-width="2"/>` +
    `<text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}" font-family="JetBrains Mono" font-size="16" font-weight="800" fill="${PAPER}" paint-order="stroke" stroke="#07090A" stroke-width="4">${label}</text>`;
};
spark += mark('2024-12-17', '40 OZ · DEC 17, 2024', 'end', -12, 4);
spark += mark('2026-12-16', '12 OZ', 'end', -12, 22);

const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600;700;800&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} ${BGY}px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:400px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:500px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:900px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BTC PRICED IN GOLD</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">12 oz</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">One bitcoin buys 12 ounces of gold.<br>Two years ago today, it bought 40.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">The Dec 5 low of 11.5 oz was the<br>lowest since March 2023.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:520px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 30px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>ONE BAR = ONE OUNCE OF GOLD</span><span>WHAT 1 BTC BUYS</span></div>
 <div style="display:flex;justify-content:center;margin-top:26px"><svg width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}">${grid}</svg></div>
 <div class="m" style="display:flex;justify-content:center;gap:40px;margin-top:22px;font-size:15px;letter-spacing:1.5px;color:${DIM}">
  <span style="display:flex;align-items:center;gap:10px"><span style="width:26px;height:14px;background:${LIME}"></span>DEC 16, 2026: 12</span>
  <span style="display:flex;align-items:center;gap:10px"><span style="width:24px;height:12px;border:1.6px dashed rgba(242,240,232,.5)"></span>ALL 40: DEC 17, 2024</span></div>
 <div style="margin:34px 0 0 40px"><svg width="${SW}" height="${SH + 30}" viewBox="0 0 ${SW} ${SH + 30}" style="overflow:visible">${spark}</svg></div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 17, 2026 · 16:10 UTC+8</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-gold-ingots-${BG}.png`}); await br.close();
console.log('days', D.length, 'last', D.at(-1));
