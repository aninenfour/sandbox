// Industry-data post (Dec 16, 2026), art template: "volatility stripes", one stripe per day, BTC 30-day realized volatility.
// Data: data-api.binance.vision BTCUSDT 1d klines (UTC closes) Jan 2019 to Dec 15, 2026 (today's open candle dropped),
//   pulled 2026-12-16 08:10 UTC (16:10 UTC+8) -> data/btc-vol30-1216.json (rows from 2022-01-01).
//   Volatility = stdev of the last 30 daily log returns x sqrt(365), in %.
//   Dec 15: 84.0% (close $44,306). Nov 15: 44.0% (1.9x). Peak Dec 12: 86.4%, the highest since Jul 12, 2022 (89.8%);
//   max between Jul 13, 2022 and Oct 31, 2026 was 83.9% (Mar 4, 2026). 2026 median: 40.4%.
// Usage: PW_PATH=... node social/viral-tests/btc-vol-stripes-art.mjs <bg id> [right|left] [bg y offset px]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '13', SIDE = 'left', BGY = '-40'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/btc-vol30-1216.json`, 'utf8')).rows;
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', DN = '#FF6B6B', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';

// colour ramp: calm -> dark green, normal -> green, high -> lime, extreme -> red
const STOPS = [[15, [16, 38, 26]], [35, [38, 92, 52]], [55, [126, 194, 90]], [79.99, [184, 242, 106]], [88, [255, 107, 107]]];
const col = v => {
  if (v >= 80) return `rgb(${STOPS.at(-1)[1]})`; // extreme days: brand red, no muddy lime-to-red blend
  if (v <= STOPS[0][0]) return `rgb(${STOPS[0][1]})`;
  for (let i = 1; i < STOPS.length; i++) if (v <= STOPS[i][0]) {
    const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], f = (v - a) / (b - a);
    return `rgb(${ca.map((x, j) => Math.round(x + (cb[j] - x) * f))})`;
  }
  return `rgb(${STOPS.at(-1)[1]})`;
};
const W = 940, L = 50, TOP = 50, SH = 500, BOT = TOP + SH, H = BOT + 44, N = D.length, SW = (W - L) / N;
const VMAX = 120, y = v => BOT - (v / VMAX) * SH;
let svg = '';
D.forEach((r, i) => { svg += `<rect x="${(L + i * SW).toFixed(2)}" y="${TOP}" width="${(SW + .6).toFixed(2)}" height="${SH}" fill="${col(r.v)}"/>`; });
// dark veil so the line reads on top of the stripes
svg += `<rect x="${L}" y="${TOP}" width="${W - L}" height="${SH}" fill="rgba(7,9,10,.28)"/>`;
// gridlines
for (const g of [40, 80]) {
  svg += `<line x1="${L - 6}" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="rgba(242,240,232,.35)" stroke-dasharray="4 6"/>`;
  svg += `<text x="${L - 10}" y="${y(g) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="15" font-weight="700" fill="${DIM}">${g}%</text>`;
}
// the volatility line
const pts = D.map((r, i) => `${(L + (i + .5) * SW).toFixed(1)},${y(r.v).toFixed(1)}`).join(' ');
svg += `<polyline points="${pts}" fill="none" stroke="#07090A" stroke-width="5" stroke-linejoin="round" opacity=".55"/>`;
svg += `<polyline points="${pts}" fill="none" stroke="${PAPER}" stroke-width="2.2" stroke-linejoin="round"/>`;
// year ticks
for (const yr of [2022, 2023, 2024, 2025, 2026]) {
  const i = D.findIndex(r => r.d >= `${yr}-01-01`), x = L + i * SW;
  svg += `<line x1="${x}" x2="${x}" y1="${BOT}" y2="${BOT + 10}" stroke="${DIM}"/>`;
  svg += `<text x="${x + 6}" y="${BOT + 32}" font-family="JetBrains Mono" font-size="16" fill="${DIM}">${yr}</text>`;
}
// annotations: Jul 2022 high, Nov 15 and Dec 15
const at = d => D.findIndex(r => r.d === d);
const ann = (d, label, sub, dx, anchor, dy = -22, ty = null) => {
  const i = at(d), x = L + (i + .5) * SW, yy = y(D[i].v);
  if (ty !== null) svg += `<line x1="${x}" x2="${x}" y1="${yy}" y2="${ty + (ty > yy ? -18 : 6)}" stroke="${PAPER}" stroke-width="1.5"/>`;
  svg += `<circle cx="${x}" cy="${yy}" r="6" fill="${PAPER}" stroke="#07090A" stroke-width="2"/>`;
  svg += `<text x="${x + dx}" y="${ty !== null ? ty : yy + dy}" text-anchor="${anchor}" font-family="JetBrains Mono" font-size="17" font-weight="800" fill="${PAPER}" paint-order="stroke" stroke="#07090A" stroke-width="4">${label}<tspan font-weight="500" fill="${PAPER}"> ${sub}</tspan></text>`;
};
ann('2022-07-12', '90%', 'JUL 2022', 10, 'start', -14);
ann('2026-11-15', '44%', 'NOV 15', -8, 'end', 0, BOT - 16);
ann('2026-12-15', '84%', 'DEC 15', 4, 'end', 0, TOP - 14);
const chart = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible">${svg}</svg>`;
const legend = STOPS.map(([v]) => `<span style="display:inline-block;width:46px;height:12px;background:${col(v)}"></span>`).join('');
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
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BTC · 30-DAY VOLATILITY</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">84%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Bitcoin's price swings nearly<br>doubled in a month.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">Up from 44% on Nov 15. The Dec 12 peak<br>was the highest since July 2022.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:520px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 30px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>ONE STRIPE = ONE DAY · 2022 TO DEC 15, 2026</span><span>ANNUALIZED</span></div>
 <div style="margin-top:6px">${chart}</div>
 <div class="m" style="display:flex;align-items:center;justify-content:center;gap:14px;margin-top:4px;font-size:14px;letter-spacing:1.5px;color:${DIM}">
  <span>CALM</span><span style="display:flex">${legend}</span><span>WILD</span></div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 16, 2026 · 16:10 UTC+8</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-vol-stripes-${BG}.png`}); await br.close();
console.log('days', N, 'last', D.at(-1));
