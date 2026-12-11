// Industry-data post (Dec 11, 2026), art template: when the day's BTC trading happens, as a 24-hour clock of volume.
// Data: public spot klines BTC/USDT 1h (data-api.binance.vision; exchange not named in public copy), 90 days
//   Sep 12 00:00 to Dec 10 23:00 UTC (2,160 hourly candles, 90 per hour slot), pulled 2026-12-11 ~08:15 UTC -> data/btc-hours-1211.json
//   Quote volume (USDT) summed by hour of day in UTC+8.
//   21:00, 22:00, 23:00 UTC+8 = 6.05% + 7.31% + 6.79% = 20.15% of all volume in 12.5% of the day.
//   Busiest hour 22:00 (7.31%, avg ~$108M/h) vs quietest 05:00 and 06:00 (3.167% / 3.170%, ~$47M/h): 2.3x.
//   Same hours also move most: avg high-low range 1.18% at 22:00 vs 0.54% at 19:00 (not on the graphic).
//   US stock market opens 9:30 ET = 21:30 UTC+8 in US summer time (to Nov 1) and 22:30 UTC+8 after.
// Usage: PW_PATH=... node social/viral-tests/btc-hours-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '03', SIDE = 'right'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/btc-hours-1211.json`, 'utf8'));
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', INK = '#0B0E11', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
const S = D.share_pct, HOT = [21, 22, 23];
const hotSum = HOT.reduce((a, h) => a + S[h], 0);
const maxH = S.indexOf(Math.max(...S)), minV = Math.min(...S), minH = S.indexOf(minV);
const ratio = S[maxH] / minV;
// ---- clock: 24 radial bars, 00:00 at the top, clockwise
const CX = 330, CY = 330, R0 = 110, RMAX = 292, SMAX = 7.6;
const pol = (r, a) => [CX + r * Math.sin(a), CY - r * Math.cos(a)];
const step = 2 * Math.PI / 24, half = step * 0.40;
const wedge = (h, r1) => { const a = h * step + step / 2, a1 = a - half, a2 = a + half;
  const [x1, y1] = pol(R0, a1), [x2, y2] = pol(r1, a1), [x3, y3] = pol(r1, a2), [x4, y4] = pol(R0, a2);
  return `M${x1},${y1} L${x2},${y2} A${r1},${r1} 0 0 1 ${x3},${y3} L${x4},${y4} A${R0},${R0} 0 0 0 ${x1},${y1}Z`; };
let svg = '';
for (const r of [R0 + (RMAX - R0) * 0.5, RMAX]) svg += `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${LINE}" stroke-dasharray="3 6"/>`;
for (let h = 0; h < 24; h++) {
  const r1 = R0 + (RMAX - R0) * S[h] / SMAX, hot = HOT.includes(h);
  svg += `<path d="${wedge(h, r1)}" fill="${hot ? LIME : 'rgba(242,240,232,.30)'}"/>`;
}
// hot arc band just outside
const aA = 21 * step + 0.02, aB = 24 * step - 0.02, RB = RMAX + 18;
{ const [x1, y1] = pol(RB, aA), [x2, y2] = pol(RB, aB);
  svg += `<path d="M${x1},${y1} A${RB},${RB} 0 0 1 ${x2},${y2}" fill="none" stroke="${LIME}" stroke-width="4" stroke-linecap="round"/>`; }
// hour labels
for (const h of [0, 3, 6, 9, 12, 15, 18]) { const [x, y] = pol(R0 - 26, h * step);
  svg += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-family="JetBrains Mono" font-size="17" fill="${DIM}">${String(h).padStart(2, '0')}</text>`; }
for (const h of HOT) { const a = h * step + step / 2, r1 = R0 + (RMAX - R0) * S[h] / SMAX; const [x, y] = pol(r1 - 22, a);
  svg += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="15" fill="${INK}">${h}</text>`; }
const clock = `<svg width="660" height="660" viewBox="0 0 660 660" style="overflow:visible">${svg}
 <text x="${CX}" y="${CY - 14}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" letter-spacing="2" fill="${DIM}">HOUR OF DAY</text>
 <text x="${CX}" y="${CY + 22}" text-anchor="middle" font-family="JetBrains Mono" font-size="22" font-weight="700" fill="${PAPER}">UTC+8</text></svg>`;
const stat = (big, line, sub, col) => `<div style="margin-bottom:34px"><div style="font-weight:800;font-size:64px;letter-spacing:-2.5px;line-height:1;color:${col}">${big}</div>
  <div style="font-weight:700;font-size:23px;margin-top:8px;line-height:1.2">${line}</div><div class="m" style="font-size:15px;color:${DIM};margin-top:6px;line-height:1.4">${sub}</div></div>`;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} -60px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:440px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:540px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:800px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BTC/USDT SPOT · LAST 90 DAYS</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">${Math.round(hotSum)}%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Of BTC spot volume trades in just 3 hours.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">21:00 to midnight UTC+8, around Wall Street's open.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:470px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>SHARE OF VOLUME BY HOUR</span><span>SEP 12 TO DEC 10</span></div>
 <div style="display:flex;align-items:center;height:calc(100% - 40px)">
  <div style="flex:0 0 640px;margin-left:-10px">${clock}</div>
  <div style="flex:1;padding-left:16px">
   ${stat(`${S[maxH].toFixed(1)}%`, `Busiest hour: ${maxH}:00`, `${ratio.toFixed(1)}x the quietest hour`, LIME)}
   ${stat(`${minV.toFixed(1)}%`, 'Quietest: 05:00 and 06:00', 'Each hour, Asia early morning', PAPER)}
  </div>
 </div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 11, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-hours-art-${BG}.png`}); await br.close();
console.log('hot3', hotSum.toFixed(2), 'max', maxH, S[maxH].toFixed(2), 'min', minH, minV.toFixed(2), 'ratio', ratio.toFixed(2));
