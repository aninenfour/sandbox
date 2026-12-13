// Industry-data post (Dec 13, 2026), art template: BTC 2026 as a calendar of green and red days.
// Data: public spot klines BTC/USDT 1d (data-api.binance.vision; exchange not named in public copy),
//   Jan 1 to Dec 12, 2026 UTC daily candles (346 closed days), pulled 2026-12-13 ~08:12 UTC -> data/btc-cal-1213.json
//   Green = close > open. 167 green, 179 red, 0 flat (48.3% green).
//   YTD: Jan 1 open $87,648.21 -> Dec 13 ~08:10 UTC $48,601 = -44.5%.
//   Avg green day +1.62%, avg red day -1.79%. Through Dec 12 close $47,625 = -45.7%.
//   Worst day Feb 5 -14.0%, Dec 4 -13.9%; best Feb 6 +12.2%. Longest red streak 7, green 8.
//   Month returns: Jun -20.4%, Nov -23.2%, Dec so far -18.5%; Aug +25.0%.
// Usage: PW_PATH=... node social/viral-tests/btc-calendar-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '08', SIDE = 'left'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/btc-cal-1213.json`, 'utf8')).days;
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
const UP = [45, 189, 133], DN = [246, 70, 93];
const map = Object.fromEntries(D.map(x => [x.d, (x.c / x.o - 1) * 100]));
const up = D.filter(x => x.c > x.o).length, dn = D.filter(x => x.c < x.o).length, N = D.length;
const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const DIM_M = [31,28,31,30,31,30,31,31,30,31,30,31];
const CELL = 25, GAP = 3, LX = 60;
let svg = '';
for (let m = 0; m < 12; m++) {
  const y = m * (CELL + GAP + 10);
  svg += `<text x="0" y="${y + CELL * .72}" font-family="JetBrains Mono" font-size="15" letter-spacing="1" fill="${DIM}">${MON[m]}</text>`;
  for (let d = 1; d <= DIM_M[m]; d++) {
    const x = LX + (d - 1) * (CELL + GAP), key = `2026-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const v = map[key];
    if (v === undefined) { svg += `<rect x="${x + .75}" y="${y + .75}" width="${CELL - 1.5}" height="${CELL - 1.5}" rx="5" fill="none" stroke="rgba(242,240,232,.16)" stroke-width="1.5"/>`; continue; }
    const c = v > 0 ? UP : DN, a = Math.min(1, .38 + Math.abs(v) / 6 * .62);
    svg += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="5" fill="rgba(${c.join(',')},${a.toFixed(2)})"/>`;
  }
}
const W = LX + 31 * (CELL + GAP), H = 12 * (CELL + GAP + 10);
const cal = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
const pctUp = up / N * 100;
const chg = D.map(x => (x.c / x.o - 1) * 100), avgU = chg.filter(v => v > 0), avgD = chg.filter(v => v < 0);
const aU = avgU.reduce((a, b) => a + b, 0) / avgU.length, aD = avgD.reduce((a, b) => a + b, 0) / avgD.length;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} -60px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:440px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:540px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:820px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BTC IN 2026 · ONE SQUARE PER DAY</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">${up} of ${N}</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Days BTC closed green this year.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">Almost half. Still down about 45% year to date.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:500px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:26px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>DAILY CLOSE VS OPEN (UTC)</span><span>JAN 1 TO DEC 12</span></div>
 <div style="margin-top:22px">${cal}</div>
 <div style="margin-top:26px;display:flex;height:16px;border-radius:8px;overflow:hidden">
  <div style="width:${pctUp}%;background:rgb(${UP.join(',')})"></div><div style="flex:1;background:rgb(${DN.join(',')})"></div></div>
 <div style="display:flex;justify-content:space-between;margin-top:22px">
  <div><div style="font-weight:800;font-size:56px;letter-spacing:-2px;line-height:1;color:rgb(${UP.join(',')})">${up}</div>
   <div style="font-weight:700;font-size:23px;margin-top:8px">green days</div><div class="m" style="font-size:16px;color:${DIM};margin-top:6px">AVG +${aU.toFixed(2)}% EACH</div></div>
  <div style="text-align:right"><div style="font-weight:800;font-size:56px;letter-spacing:-2px;line-height:1;color:rgb(${DN.join(',')})">${dn}</div>
   <div style="font-weight:700;font-size:23px;margin-top:8px">red days</div><div class="m" style="font-size:16px;color:${DIM};margin-top:6px">AVG ${aD.toFixed(2)}% EACH</div></div>
 </div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 13, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-calendar-art-${BG}.png`}); await br.close();
console.log('up', up, 'down', dn, 'N', N, 'W', W, 'H', H);
