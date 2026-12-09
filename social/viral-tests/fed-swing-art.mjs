// Industry-data post (Dec 9, 2026, the day of the Dec 8-9 FOMC decision, 03:00 UTC+8 Dec 10), art template:
// BTC in the 24 hours after each of the last 15 Fed rate decisions, as floating range bars (high to low) with a close dot.
// Decision dates: federalreserve.gov FOMC calendar (2025: Jan 29, Mar 19, May 7, Jun 18, Jul 30, Sep 17, Oct 29, Dec 10;
//   2026: Jan 28, Mar 18, Apr 29, Jun 17, Jul 29, Sep 16, Oct 28). Statement at 2:00 pm ET = 19:00 UTC (EST) or 18:00 UTC (EDT).
// Prices: Binance public data (data-api.binance.vision) BTCUSDT 1h klines, pulled 2026-12-09 ~08:15 UTC. Window = open of the
//   decision hour to the open 24 hours later; high/low over those 24 candles. Data: data/btc-fomc-1209.json
// Findings: median 24h high-low swing after a decision 4.6% (mean 4.2%); 8 up, 7 down. Normal days (660 daily windows from
//   18:00 UTC, Jan 1 2025 to Dec 7 2026, excluding decision windows): median 3.0% (mean 3.5%). data/btc-normal-range-1209.json
// Usage: PW_PATH=... node social/viral-tests/fed-swing-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '16', SIDE = 'right'] = process.argv.slice(2);
const rows = JSON.parse(fs.readFileSync(`${DIR}/data/btc-fomc-1209.json`, 'utf8'));
const normal = JSON.parse(fs.readFileSync(`${DIR}/data/btc-normal-range-1209.json`, 'utf8'));
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const FED_MED = med(rows.map(r => r.range)), NORM_MED = normal.normal_median_range;
const up = rows.filter(r => r.chg > 0).length, down = rows.length - up;
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', UPC = '#5FD38D', DNC = '#FF6B6B', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
// chart: y = % vs the price at the decision; each bar = low..high in the next 24h, dot = close after 24h
const W = 940, H = 455, L = 70, TOP = 30, MIN = -9, MAX = 6, n = rows.length, cw = (W - L) / n;
const y = v => TOP + (MAX - v) / (MAX - MIN) * H;
const bars = rows.map((r, i) => { const lo = (r.lo / r.open - 1) * 100, hi = (r.hi / r.open - 1) * 100, x = L + cw * i + cw / 2, c = r.chg >= 0 ? UPC : DNC;
  return `<rect x="${x - 11}" y="${y(hi)}" width="22" height="${y(lo) - y(hi)}" rx="11" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-opacity=".7" stroke-width="1.5"/>
   <circle cx="${x}" cy="${y(r.chg)}" r="8.5" fill="${c}" stroke="#0B0E11" stroke-width="3"/>`; }).join('');
const grid = [-8, -4, 0, 4].map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? 'rgba(242,240,232,.45)' : LINE}" ${v === 0 ? 'stroke-dasharray="6 6"' : ''}/>
  <text x="${L - 14}" y="${y(v) + 6}" text-anchor="end" font-size="17" fill="${DIM}" font-family="JetBrains Mono">${v > 0 ? '+' : ''}${v}%</text>`).join('');
const MON = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const xl = rows.map((r, i) => `<text x="${L + cw * i + cw / 2}" y="${TOP + H + 34}" text-anchor="middle" font-size="15" fill="${DIM}" font-family="JetBrains Mono">${MON[+r.date.slice(5, 7)]}</text>`).join('');
const yrs = [['2025', 0, 7], ['2026', 8, 14]].map(([t, a, b]) => { const x1 = L + cw * a + 8, x2 = L + cw * (b + 1) - 8;
  return `<line x1="${x1}" x2="${x2}" y1="${TOP + H + 52}" y2="${TOP + H + 52}" stroke="${LINE}"/><text x="${(x1 + x2) / 2}" y="${TOP + H + 76}" text-anchor="middle" font-size="16" fill="${PAPER}" font-family="JetBrains Mono" letter-spacing="2">${t}</text>`; }).join('');
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:420px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:640px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:680px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BTC AFTER FED DECISIONS · 24H</div>
 <div style="font-weight:800;font-size:170px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">${FED_MED.toFixed(1)}%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Typical BTC swing in the 24h<br>after a Fed decision.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">A normal day: ${NORM_MED.toFixed(1)}%. Direction: ${up} up, ${down} down.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:560px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;align-items:center;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>LAST ${n} DECISIONS · VS PRICE AT DECISION</span>
  <span style="display:flex;gap:22px;align-items:center"><span><svg width="14" height="26" style="vertical-align:middle;margin-right:8px"><rect x="1" y="1" width="12" height="24" rx="6" fill="${PAPER}" fill-opacity=".2" stroke="${PAPER}" stroke-opacity=".6"/></svg>HIGH TO LOW</span>
  <span><svg width="16" height="16" style="vertical-align:middle;margin-right:8px"><circle cx="8" cy="8" r="7" fill="${UPC}"/></svg><svg width="16" height="16" style="vertical-align:middle;margin-right:8px"><circle cx="8" cy="8" r="7" fill="${DNC}"/></svg>AFTER 24H</span></span></div>
 <svg width="${W}" height="${H + 110}" style="margin-top:14px">${grid}${bars}${xl}${yrs}</svg>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 9, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/fed-swing-art-${BG}.png`}); await br.close();
console.log('fed median', FED_MED.toFixed(2), 'normal median', NORM_MED.toFixed(2), 'up', up, 'down', down,
  'min lo', Math.min(...rows.map(r => (r.lo / r.open - 1) * 100)).toFixed(2), 'max hi', Math.max(...rows.map(r => (r.hi / r.open - 1) * 100)).toFixed(2));
