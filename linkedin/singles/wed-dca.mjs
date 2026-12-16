// LinkedIn single image, Dec 16, 2026 13:00 UTC+8: Hotcoin 101 "Same $5,000 in Bitcoin: -37% bought weekly, -49% all at once".
// Sources:
//  - BTCUSDT daily candles, Binance public market data (data-api.binance.vision/api/v3/klines, interval 1d, from Jan 1, 2026 UTC),
//    saved as linkedin/singles/data/btc-1d-2026.json. Weekly plan: $100 at the open of each Monday, Jan 5 to Dec 14, 2026
//    (50 buys, $5,000). All at once: $5,000 at the Jan 1, 2026 open ($87,648.21). Valued at the Dec 16 candle's latest price
//    ($44,587.31, fetched Dec 16 08:40 UTC+8). Weekly: 0.07071 BTC, average price $70,714, worth $3,153 (-36.9%).
//    All at once: 0.05705 BTC, worth $2,544 (-49.1%). No fees counted. Market prices are a global reference, not Hotcoin fills.
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/wed-dca.mjs  -> linkedin/singles/out/wed-dca.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const K = JSON.parse(fs.readFileSync(`${DIR}/data/btc-1d-2026.json`)).map(x => ({t: x[0], o: +x[1], c: +x[4], d: new Date(x[0])}));
const NOW = K[K.length - 1].c, JAN1 = K[0].o;
const BUYS = K.filter(k => k.d.getUTCDay() === 1 && k.t <= Date.UTC(2026, 11, 14));
const btcW = BUYS.reduce((s, k) => s + 100 / k.o, 0), inv = 100 * BUYS.length, avg = inv / btcW;
const valW = btcW * NOW, valL = inv / JAN1 * NOW;
const pct = (v) => Math.round((v / inv - 1) * 100);
console.log({buys: BUYS.length, avg: avg.toFixed(0), valW: valW.toFixed(0), valL: valL.toFixed(0), pW: pct(valW), pL: pct(valL), NOW});

// chart
const CW = 936, CH = 430, y0 = 35000, y1 = 100000;
const X = (t) => (t - K[0].t) / (K[K.length - 1].t - K[0].t) * CW, Y = (v) => CH - (v - y0) / (y1 - y0) * CH;
const line = K.map((k, i) => `${i ? 'L' : 'M'}${X(k.t).toFixed(1)},${Y(k.c).toFixed(1)}`).join('');
const dots = BUYS.map(k => `<circle cx="${X(k.t).toFixed(1)}" cy="${Y(k.o).toFixed(1)}" r="5" fill="#17A86B"/>`).join('');
const hl = (v, col) => `<line x1="0" x2="${CW}" y1="${Y(v)}" y2="${Y(v)}" stroke="${col}" stroke-width="2.5" stroke-dasharray="9 7"/>`;
const tag = (v, col, label, x, dy) => { const w = label.length * 12.7 + 24;
  return `<rect x="${x - w}" y="${Y(v) + dy - 24}" width="${w}" height="34" rx="6" fill="#fff" stroke="${col}" stroke-width="2"/>
  <text x="${x - 12}" y="${Y(v) + dy}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="21" fill="${col}">${label}</text>`; };
const grid = [40000, 60000, 80000, 100000].map(v => `<line x1="0" x2="${CW}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E6E8EA" stroke-width="1.5"/>
  <text x="0" y="${Y(v) - 8}" font-family="JetBrains Mono" font-weight="700" font-size="18" fill="#9AA0A6">$${v / 1000}K</text>`).join('');
const months = ['JAN', 'APR', 'JUL', 'OCT', 'DEC'].map((m, i) => {
  const t = [Date.UTC(2026, 0, 1), Date.UTC(2026, 3, 1), Date.UTC(2026, 6, 1), Date.UTC(2026, 9, 1), Date.UTC(2026, 11, 1)][i];
  return `<text x="${X(t)}" y="${CH + 30}" text-anchor="${i === 0 ? 'start' : 'middle'}" font-family="JetBrains Mono" font-weight="700" font-size="18" fill="#9AA0A6">${m}</text>`;
}).join('');
const fmtK = (v) => '$' + (v / 1000).toFixed(1) + 'K';
const svg = `<svg width="${CW}" height="${CH + 40}" viewBox="0 0 ${CW} ${CH + 40}">${grid}
  ${hl(JAN1, '#E5484D')}${hl(avg, '#17A86B')}
  <path d="${line}" fill="none" stroke="#0B0E11" stroke-width="3.5" stroke-linejoin="round"/>${dots}${months}
  ${tag(JAN1, '#E5484D', 'ALL AT ONCE: ' + fmtK(JAN1), CW, -18)}${tag(avg, '#17A86B', 'WEEKLY AVERAGE: ' + fmtK(avg), CW, 34)}</svg>`;

const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.b1{font-weight:800;font-size:58px;letter-spacing:-2.2px;line-height:1.02;margin-top:18px}
.cmp{display:grid;grid-template-columns:1fr 1fr;gap:0;margin-top:34px;border-top:2px solid #0B0E11;border-bottom:1px solid #DADDE0}
.cmp>div{padding:22px 0 20px}.cmp>div+div{border-left:1px solid #DADDE0;padding-left:36px}
.n{font-weight:900;font-size:128px;letter-spacing:-6px;line-height:.9}
.l1{font-weight:800;font-size:32px;letter-spacing:-.8px;margin-top:12px}
.l2{font-family:'JetBrains Mono';font-weight:700;font-size:20px;color:#8A9096;margin-top:8px;letter-spacing:.5px}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">BTC · 2026 TO DEC 16</div>
<div style="position:absolute;left:72px;right:72px;top:166px">
  <div class="k">Hotcoin 101 · buying a little every week</div>
  <div class="b1">Same $5,000 in Bitcoin.<br><span style="color:#5B6168">Two ways to buy it this year.</span></div>
  <div class="cmp">
    <div><div class="n" style="color:#E5484D">${pct(valW)}%</div><div class="l1">$100 every Monday</div><div class="l2">NOW ${money(valW)} · <span style="color:#17A86B">${money(valW - valL)} LESS LOST</span></div></div>
    <div><div class="n" style="color:#E5484D">${pct(valL)}%</div><div class="l1">$5,000 on Jan 1</div><div class="l2">NOW ${money(valL)}</div></div>
  </div>
  <div style="margin-top:30px">${svg}</div>
  <div style="font-weight:800;font-size:34px;letter-spacing:-1px;line-height:1.18;margin-top:22px">Buying every week cut the average price to ${fmtK(avg)}.<br><span style="color:#5B6168">In a rising year, all at once usually wins.</span></div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => document.querySelector('body>div:last-of-type').getBoundingClientRect().bottom);
if (bottom > 1300) console.warn('chart bottom at', bottom);
await p.screenshot({path: `${DIR}/out/wed-dca.png`}); await br.close();
console.log('ok', Math.round(bottom));
