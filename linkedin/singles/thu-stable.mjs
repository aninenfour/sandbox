// LinkedIn single image, Dec 17, 2026 13:00 UTC+8: Data Desk "Stablecoins shrank $15.4B in November".
// Sources (fetched Dec 17, 2026, 08:35 UTC+8):
//  - DefiLlama stablecoins, total circulating USD-pegged supply, daily (stablecoins.llama.fi/stablecoincharts/all),
//    saved as linkedin/singles/data/llama-stable-all-2026-12-17.json. Monthly change = supply on the 1st of the next month
//    minus supply on the 1st of the month. Nov 2026: $295.1B -> $279.8B = -$15.4B, the largest monthly drop since May 2022
//    (-$27.8B). Record $312.3B on May 17, 2026. Dec 16, 2026: $280.5B. Jan 1, 2026: $301.7B (-$21.2B, -7% in 2026).
//    Yearly: Jan 1 2023 $137.3B, Jan 1 2024 $130.1B, Jan 1 2025 $201.9B, so 2026 is the first yearly drop since 2023.
//  - Cross-check: CoinGecko stablecoins category market cap $277.7B (Dec 17 00:27 UTC). DefiLlama USDT $171.5B (-$3.8B vs a month ago).
//  - Background art: official Tether logo from CoinGecko, halftoned (social/events/2026-11-anniv9/assets/usdt-halftone.png).
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/thu-stable.mjs  -> linkedin/singles/out/thu-stable.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);
const ART = b64(`${ROOT}/social/events/2026-11-anniv9/assets/usdt-halftone.png`);

const raw = JSON.parse(fs.readFileSync(`${DIR}/data/llama-stable-all-2026-12-17.json`));
const S = raw.map(x => ({d: new Date(+x.date * 1000), v: x.totalCirculatingUSD.peggedUSD / 1e9}));
const first = {}; S.forEach(r => { if (r.d.getUTCDate() === 1) first[r.d.getUTCFullYear() * 12 + r.d.getUTCMonth()] = r.v; });
const M = [];
for (let k = 2022 * 12; k <= 2026 * 12 + 10; k++) M.push({k, y: Math.floor(k / 12), m: k % 12, ch: first[k + 1] - first[k]});
const nov = M[M.length - 1], may22 = M.find(r => r.y === 2022 && r.m === 4);
const last = S[S.length - 1], jan1 = first[2026 * 12], peak = S.filter(r => r.d.getUTCFullYear() === 2026).reduce((a, b) => b.v > a.v ? b : a);
console.log({nov: nov.ch.toFixed(2), may22: may22.ch.toFixed(2), last: last.v.toFixed(2), lastD: last.d.toISOString().slice(0, 10),
  jan1: jan1.toFixed(2), ytd: (last.v - jan1).toFixed(2), peak: peak.v.toFixed(2), peakD: peak.d.toISOString().slice(0, 10),
  worse: M.filter(r => r.ch < nov.ch).map(r => `${r.y}-${r.m + 1}`)});

// bar chart of monthly change, Jan 2022 to Nov 2026
const CW = 936, GX = 78, CH = 470, top = 30, bot = -30, bw = (CW - GX) / M.length;
const Y = (v) => (top - v) / (top - bot) * CH, Z = Y(0);
const bars = M.map((r, i) => {
  const hero = r === nov || r === may22, col = r.ch < 0 ? (hero ? '#E5484D' : '#F2B8BA') : (r.y === 2026 ? '#17A86B' : '#A8DCC3');
  const y = Math.min(Y(r.ch), Z), h = Math.max(Math.abs(Y(r.ch) - Z), 1.5);
  return `<rect x="${(GX + i * bw + 1.5).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${h.toFixed(1)}" fill="${col}"/>`;
}).join('');
const grid = [20, 10, -10, -20].map(v => `<line x1="${GX}" x2="${CW}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ECEEF0" stroke-width="1.5"/>
  <text x="0" y="${Y(v) + 6}" font-family="JetBrains Mono" font-weight="700" font-size="17" fill="#A3A9AF">${v > 0 ? '+' : '-'}$${Math.abs(v)}B</text>`).join('');
const years = [2022, 2023, 2024, 2025, 2026].map(y => { const i = M.findIndex(r => r.y === y && r.m === 0), x0 = GX + i * bw;
  return `<line x1="${x0}" x2="${x0}" y1="${CH}" y2="${CH + 10}" stroke="#C9CDD1" stroke-width="2"/>
  <text x="${x0 + 6}" y="${CH + 32}" font-family="JetBrains Mono" font-weight="700" font-size="18" fill="#8A9096">${y}</text>`; }).join('');
const callout = (r, label, anchor) => { const i = M.indexOf(r), x = GX + i * bw + bw / 2, y = Y(r.ch), dx = anchor === 'start' ? 1 : -1;
  return `<line x1="${x + dx * 10}" x2="${x + dx * 30}" y1="${y - 8}" y2="${y - 8}" stroke="#E5484D" stroke-width="2"/>
  <text x="${x + dx * 38}" y="${y - 1}" text-anchor="${anchor}" font-family="JetBrains Mono" font-weight="700" font-size="21" fill="#E5484D">${label}</text>`; };
const svg = `<svg width="${CW}" height="${CH + 40}" viewBox="0 0 ${CW} ${CH + 40}" overflow="visible">${grid}
  <line x1="${GX}" x2="${CW}" y1="${Z}" y2="${Z}" stroke="#0B0E11" stroke-width="2"/>${bars}${years}
  ${callout(may22, 'MAY 2022: -$' + Math.abs(may22.ch).toFixed(1) + 'B', 'start')}
  ${callout(nov, 'NOV 2026: -$' + Math.abs(nov.ch).toFixed(1) + 'B', 'end')}</svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.hero{font-weight:900;font-size:196px;letter-spacing:-9px;line-height:.86;color:#E5484D;margin-top:22px}
.b1{font-weight:800;font-size:50px;letter-spacing:-1.8px;line-height:1.06;margin-top:22px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);border-top:2px solid #0B0E11;border-bottom:1px solid #DADDE0;margin-top:30px}
.stats>div{padding:18px 0 16px}.stats>div+div{border-left:1px solid #DADDE0;padding-left:24px}
.sn{font-weight:900;font-size:46px;letter-spacing:-1.8px}
.sl{font-family:'JetBrains Mono';font-weight:700;font-size:17px;color:#8A9096;margin-top:6px;letter-spacing:.6px;text-transform:uppercase}
</style></head><body>
<img src="${ART}" style="position:absolute;right:-250px;top:-30px;width:660px;opacity:.08">
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">DATA AS OF DEC 16, 2026</div>
<div style="position:absolute;left:72px;right:72px;top:160px">
  <div class="k">Data Desk · stablecoin supply</div>
  <div class="hero">-$${Math.abs(nov.ch).toFixed(1)}B</div>
  <div class="b1">Stablecoins shrank in November.<br><span style="color:#5B6168">The biggest monthly drop since May 2022.</span></div>
  <div style="margin-top:34px;font-family:'JetBrains Mono';font-weight:700;font-size:18px;letter-spacing:2.5px;color:#8A9096">MONTHLY CHANGE IN TOTAL STABLECOIN SUPPLY</div>
  <div style="margin-top:14px">${svg}</div>
  <div class="stats">
    <div><div class="sn">$${peak.v.toFixed(1)}B</div><div class="sl">Record, May 17</div></div>
    <div><div class="sn">$${last.v.toFixed(1)}B</div><div class="sl">Now, Dec 16</div></div>
    <div><div class="sn" style="color:#E5484D">-$${Math.abs(last.v - jan1).toFixed(1)}B</div><div class="sl">In 2026 so far</div></div>
  </div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => document.querySelector('.stats').getBoundingClientRect().bottom);
if (bottom > 1290) console.warn('stats bottom at', bottom);
await p.screenshot({path: `${DIR}/out/thu-stable.png`}); await br.close();
console.log('ok', Math.round(bottom));
