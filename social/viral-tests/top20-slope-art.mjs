// Industry-data post (Dec 14, 2026), art template: slope chart of the crypto top 20 by market cap, Jan 1 vs today.
// Data: CMC data-api. Jan 1: /v3/cryptocurrency/listings/historical?date=2026-01-01 (snapshot 2026-01-01 00:00 UTC);
//   now: /v3/cryptocurrency/listing sorted by market cap, pulled 2026-12-14 ~12:05 UTC -> data/top20-ranks-1214.json
//   HYPE #15 -> #9 (+6, biggest climb in the top 20), price $24.20 -> $61.91 (+156%); mcap $8.2B -> $15.5B.
//   BTC $88,732 -> $46,810 (-47.2%). Other climbers: ZEC 14->10, USDC 6->4. Biggest drops: BCH 11->19, ADA 10->16, DOGE 9->12.
//   Headline scoped to coins in the Jan 1 top 20: NEAR climbed further from outside (#38 -> #20), DAI #23 -> #18.
//   Left the top 20: LTC (19), CC Canton (20). New in: DAI (18), NEAR (20).
// Usage: PW_PATH=... node social/viral-tests/top20-slope-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '14', SIDE = 'right'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/top20-ranks-1214.json`, 'utf8'));
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', DN = '#F6465D', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
const J = Object.fromEntries(D.jan1.map(c => [c.s, c.r])), N = Object.fromEntries(D.now.map(c => [c.s, c.r]));
const all = [...new Set([...D.jan1.map(c => c.s), ...D.now.map(c => c.s)])];
const W = 940, H = 640, X1 = 150, X2 = W - 150, Y0 = 14, RH = (H - 2 * Y0) / 19.6;
const y = r => Y0 + (r - 1) * RH, OUT = 21.2; // off-chart slot for coins that left / were not in the top 20
let svg = '';
for (const s of all) {
  const a = J[s], b = N[s], hype = s === 'HYPE';
  const drop = a && b && b - a >= 3, col = hype ? LIME : drop ? DN : 'rgba(242,240,232,.28)';
  const ya = y(a ?? OUT), yb = y(b ?? OUT);
  if (a && b) svg += `<path d="M${X1},${ya} C${(X1 + X2) / 2},${ya} ${(X1 + X2) / 2},${yb} ${X2},${yb}" fill="none" stroke="${col}" stroke-width="${hype ? 5 : drop ? 2.5 : 1.6}" opacity="${hype || drop ? 1 : .9}"/>`;
  const fw = hype ? 800 : 600, fc = hype ? LIME : drop ? DN : PAPER, op = hype || drop ? 1 : .75;
  if (a) svg += `<circle cx="${X1}" cy="${ya}" r="${hype ? 6 : 3.5}" fill="${col}"/><text x="${X1 - 16}" y="${ya + 6}" text-anchor="end" font-family="JetBrains Mono" font-size="17" font-weight="${fw}" fill="${fc}" opacity="${op}">${s} <tspan fill="${DIM}" font-weight="500">${a}</tspan></text>`;
  if (b) svg += `<circle cx="${X2}" cy="${yb}" r="${hype ? 6 : 3.5}" fill="${col}"/><text x="${X2 + 16}" y="${yb + 6}" font-family="JetBrains Mono" font-size="17" font-weight="${fw}" fill="${fc}" opacity="${op}"><tspan fill="${DIM}" font-weight="500">${b}</tspan> ${s}</text>`;
}
const chart = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible">${svg}</svg>`;
const hy0 = D.jan1.find(c => c.s === 'HYPE').p, hy1 = D.now.find(c => c.s === 'HYPE').p;
const bt0 = D.jan1.find(c => c.s === 'BTC').p, bt1 = D.now.find(c => c.s === 'BTC').p;
const hyC = (hy1 / hy0 - 1) * 100, btC = (bt1 / bt0 - 1) * 100;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600;700;800&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} -60px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:400px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:500px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:860px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">CRYPTO TOP 20 BY MARKET CAP · 2026</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">#15 → #9</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Biggest climb of January's top 20: HYPE.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">Up ${Math.round(hyC)}% this year while BTC is down ${Math.round(-btC)}%.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:450px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 30px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>RANK ON JAN 1</span><span>RANK TODAY, DEC 14</span></div>
 <div style="margin-top:20px">${chart}</div>
 <div class="m" style="display:flex;gap:28px;justify-content:center;margin-top:14px;font-size:14px;letter-spacing:1.5px;color:${DIM}">
  <span><span style="color:${LIME}">━</span> HYPE</span><span><span style="color:${DN}">━</span> DOWN 3+ PLACES</span></div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 14, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/top20-slope-art-${BG}.png`}); await br.close();
console.log('hype', hyC.toFixed(1), 'btc', btC.toFixed(1));
