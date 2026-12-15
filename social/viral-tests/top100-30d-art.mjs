// Industry-data post (Dec 15, 2026), art template: dot plot of the 30-day price change of the crypto top 100.
// Data: CMC data-api /v3/cryptocurrency/listing sorted by market cap, pulled 2026-12-15 08:11 UTC (16:11 UTC+8),
//   field quotes[0].percentChange30d (USD). Stablecoins (tag 'stablecoin', any *USD* symbol) and gold tokens (XAUt, PAXG)
//   excluded, then the first 100 kept (CMC ranks 1 to 115) -> data/top100-30d-1215.json.
//   88 down / 12 up, median -24.1%, 64 worse than -20%. BTC -31.3% ($44,029), ETH -23.7%. Best +145% (rank 40), worst -86.7% (rank 111).
//   Cross-check CoinGecko /coins/markets 30d at the same time: BTC -31.5, ETH -23.8, SOL -21.8 (CMC -21.4).
// Usage: PW_PATH=... node social/viral-tests/top100-30d-art.mjs <bg id> [right|left] [bg y offset px]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '06', SIDE = 'right', BGY = '-60'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/top100-30d-1215.json`, 'utf8')).rows;
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', UP = '#5FD38D', DN = '#FF6B6B', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';

// 5% bins from -90% to +45%, plus one overflow column for > +100%
const LO = -90, HI = 45, STEP = 5, NB = (HI - LO) / STEP;
const W = 940, H = 650, PADL = 20, GAP = 30, BW = (W - PADL - GAP - 40) / (NB + 1);
const R = 10, VS = 24, BASE = H - 40;
const xBin = i => PADL + i * BW + BW / 2, xOver = PADL + NB * BW + GAP + BW / 2;
const xVal = v => PADL + ((v - LO) / STEP) * BW;
const cols = {};
for (const c of D) {
  const k = c.p30 > HI ? 'over' : Math.floor((c.p30 - LO) / STEP);
  (cols[k] ||= []).push(c);
}
let svg = '';
// gridline at 0 and axis ticks
for (const t of [-80, -60, -40, -20, 0, 20, 40]) {
  svg += `<line x1="${xVal(t)}" x2="${xVal(t)}" y1="40" y2="${BASE + 8}" stroke="${t === 0 ? 'rgba(242,240,232,.45)' : LINE}" stroke-width="${t === 0 ? 1.5 : 1}"/>`;
  svg += `<text x="${xVal(t)}" y="${BASE + 34}" text-anchor="middle" font-family="JetBrains Mono" font-size="16" fill="${DIM}">${t > 0 ? '+' : ''}${t}%</text>`;
}
svg += `<text x="${xOver}" y="${BASE + 34}" text-anchor="middle" font-family="JetBrains Mono" font-size="16" fill="${DIM}">&gt;100%</text>`;
svg += `<line x1="${PADL + NB * BW + GAP / 2}" x2="${PADL + NB * BW + GAP / 2}" y1="${BASE - 60}" y2="${BASE + 8}" stroke="${LINE}" stroke-dasharray="3 4"/>`;
// median
const med = [...D.map(c => c.p30)].sort((a, b) => a - b), median = (med[49] + med[50]) / 2;
svg += `<line x1="${xVal(median)}" x2="${xVal(median)}" y1="8" y2="${BASE + 8}" stroke="${LIME}" stroke-width="2" stroke-dasharray="6 6"/>`;
svg += `<text x="${xVal(median) + 12}" y="28" font-family="JetBrains Mono" font-size="17" font-weight="700" fill="${LIME}">MEDIAN ${median.toFixed(0)}%</text>`;
const marks = [];
for (const [k, list] of Object.entries(cols)) {
  const hl = c => (c.sym === 'BTC' || c.sym === 'ETH') ? 1 : 0;
  list.sort((a, b) => hl(a) - hl(b) || a.rank - b.rank); // biggest coins low, BTC/ETH on top of their stack
  const x = k === 'over' ? xOver : xBin(+k);
  list.forEach((c, j) => {
    const yy = BASE - R - j * VS, hi = c.sym === 'BTC' || c.sym === 'ETH';
    svg += `<circle cx="${x}" cy="${yy}" r="${R}" fill="${hi ? PAPER : c.p30 < 0 ? DN : UP}" opacity="${hi ? 1 : .88}"/>`;
    if (hi) marks.push({c, x, yy});
  });
}
// BTC / ETH labels beside the top dot of their stack (BTC left: short neighbour; ETH right: short neighbour)
for (const {c, x, yy} of marks) {
  const left = c.sym === 'BTC';
  svg += `<text x="${left ? x - R - 10 : x + R + 10}" y="${yy + 7}" text-anchor="${left ? 'end' : 'start'}" font-family="JetBrains Mono" font-size="20" font-weight="800" fill="${PAPER}">${c.sym} <tspan font-weight="500" fill="${DIM}">${c.p30.toFixed(0)}%</tspan></text>`;
}
const chart = `<svg width="${W}" height="${H + 40}" viewBox="0 0 ${W} ${H + 40}" style="overflow:visible">${svg}</svg>`;
const down = D.filter(c => c.p30 < 0).length, up = D.length - down;
const btc = D.find(c => c.sym === 'BTC').p30;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600;700;800&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} ${BGY}px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:400px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:500px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:860px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">CRYPTO TOP 100 · 30-DAY PRICE CHANGE</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${DN}">${down} of 100</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">of the top coins are down over 30 days.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">The median coin lost ${Math.abs(median).toFixed(0)}%. BTC is down ${Math.abs(btc).toFixed(0)}%.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:450px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 30px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>ONE DOT = ONE COIN · TOP 100 BY MARKET CAP</span><span>EXCL. STABLECOINS, GOLD</span></div>
 <div style="margin-top:22px">${chart}</div>
 <div class="m" style="display:flex;gap:28px;justify-content:center;margin-top:16px;font-size:14px;letter-spacing:1.5px;color:${DIM}">
  <span><span style="color:${DN}">●</span> DOWN ${down}</span><span><span style="color:${UP}">●</span> UP ${up}</span><span><span style="color:${PAPER}">●</span> BTC, ETH</span></div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 15, 2026 · 16:11 UTC+8</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/top100-30d-art-${BG}.png`}); await br.close();
console.log('down', down, 'up', up, 'median', median.toFixed(1), 'btc', btc.toFixed(1), 'max stack', Math.max(...Object.values(cols).map(l => l.length)));
