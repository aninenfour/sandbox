// Industry-data post (Dec 18, 2026), art template: "bear vs bear" drawdown paths, three BTC cycles on one axis.
// Data: data-api.binance.vision BTCUSDT 1d klines (UTC), Aug 17, 2017 to Dec 17, 2026 (today's open candle dropped),
//   pulled 2026-12-18 08:12 UTC (16:12 UTC+8) -> data/btc-bears-1218.json. Drawdown = daily close / cycle-top daily high - 1.
//   Tops (daily high): Dec 17, 2017 $19,798.68; Nov 10, 2021 $69,000.00; Oct 6, 2025 $126,199.63.
//   Lows (daily close): Dec 15, 2018 $3,211.72 = -83.8% (day 363); Nov 21, 2022 $15,781.29 = -77.1% (day 376);
//   this cycle so far Dec 5, 2026 $43,078.71 = -65.9% (day 425). Dec 17, 2026 close $44,843.37 = -64.5% (day 437).
//   Single exchange's data (exchange opened Aug 2017, so the 2013 and 2014 cycles are not shown).
// Usage: PW_PATH=... node social/viral-tests/btc-bears-art.mjs <bg id> [right|left] [bg y offset px]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '05', SIDE = 'left', BGY = '0'] = process.argv.slice(2);
const DATA = JSON.parse(fs.readFileSync(`${DIR}/data/btc-bears-1218.json`, 'utf8'));
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';

// --- chart: x = days since the top (0 to 600), y = drawdown 0 to -90%
const W = 860, H = 520, XMAX = 600, YMIN = -0.9;
const sx = t => (t / XMAX) * W, sy = v => (v / YMIN) * H;
let svg = '';
for (const g of [0, -0.2, -0.4, -0.6, -0.8]) svg += `<line x1="0" x2="${W}" y1="${sy(g)}" y2="${sy(g)}" stroke="rgba(242,240,232,${g ? .10 : .28})"/>` +
  `<text x="-12" y="${sy(g) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="15" fill="${DIM}">${g ? Math.round(g * 100) + '%' : '0'}</text>`;
for (const t of [0, 100, 200, 300, 400, 500, 600]) svg += `<text x="${sx(t)}" y="${H + 46}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" fill="${DIM}">${t}</text>`;
const STY = [
  {c: 'rgba(242,240,232,.38)', w: 2.4, name: '2018'},
  {c: G, w: 2.8, name: '2022'},
  {c: PAPER, w: 4.4, name: 'NOW'},
];
DATA.cycles.forEach((cy, k) => {
  const pts = cy.path.filter(p => p[0] <= XMAX).map(p => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');
  svg += `<polyline points="${pts}" fill="none" stroke="${STY[k].c}" stroke-width="${STY[k].w}" stroke-linejoin="round" stroke-linecap="round"/>`;
});
const dot = (t, v, fill, label, anchor, dx, dy, color = PAPER) =>
  `<circle cx="${sx(t)}" cy="${sy(v)}" r="7" fill="${fill}" stroke="#07090A" stroke-width="2.5"/>` +
  `<text x="${sx(t) + dx}" y="${sy(v) + dy}" text-anchor="${anchor}" font-family="JetBrains Mono" font-size="18" font-weight="800" fill="${color}" paint-order="stroke" stroke="#07090A" stroke-width="5">${label}</text>`;
// labels sit in empty space with a short leader line, never on top of another series
const lead = (t, v, lt, lv, c) => `<line x1="${sx(t)}" y1="${sy(v)}" x2="${sx(lt)}" y2="${sy(lv)}" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 4"/>`;
const tag = (t, v, label, anchor, color) => `<text x="${sx(t)}" y="${sy(v)}" text-anchor="${anchor}" font-family="JetBrains Mono" font-size="18" font-weight="800" fill="${color}">${label}</text>`;
svg += lead(363, -0.838, 340, -0.875, 'rgba(242,240,232,.5)') + tag(338, -0.895, '-84% · 2018 LOW', 'end', 'rgba(242,240,232,.8)');
svg += lead(376, -0.771, 398, -0.875, G) + tag(400, -0.895, '-77% · 2022 LOW', 'start', G);
svg += lead(437, -0.645, 452, -0.515, LIME) + tag(456, -0.50, '-64% NOW', 'start', LIME);
svg += `<circle cx="${sx(363)}" cy="${sy(-0.838)}" r="7" fill="${PAPER}" stroke="#07090A" stroke-width="2.5"/>`;
svg += `<circle cx="${sx(376)}" cy="${sy(-0.771)}" r="7" fill="${G}" stroke="#07090A" stroke-width="2.5"/>`;
svg += `<circle cx="${sx(437)}" cy="${sy(-0.645)}" r="14" fill="${LIME}" opacity=".25"/><circle cx="${sx(437)}" cy="${sy(-0.645)}" r="7" fill="${LIME}" stroke="#07090A" stroke-width="2.5"/>`;

const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const key = (c, w, label) => `<span style="display:flex;align-items:center;gap:10px"><span style="width:30px;height:${w}px;background:${c};border-radius:2px"></span>${label}</span>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;600;700;800&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} ${BGY}px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:400px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:500px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:900px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BITCOIN BEAR MARKETS</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${PAPER}">-64%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Bitcoin is 64% below its top.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">The last two crashes went deeper:<br>-84% in 2018 and -77% in 2022.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:520px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 30px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>DROP FROM EACH CYCLE'S TOP</span><span>DAYS SINCE THE TOP →</span></div>
 <div class="m" style="display:flex;gap:30px;margin-top:18px;font-size:15px;letter-spacing:1.5px;color:${DIM}">
  ${key('rgba(242,240,232,.38)', 3, 'TOP DEC 2017')}${key(G, 3, 'TOP NOV 2021')}${key(PAPER, 5, 'TOP OCT 2025')}</div>
 <div style="margin:34px 0 0 70px"><svg width="${W}" height="${H + 40}" viewBox="0 0 ${W} ${H + 40}" style="overflow:visible">${svg}</svg></div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 18, 2026 · 16:12 UTC+8</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-bears-${BG}.png`}); await br.close();
console.log('ok', DATA.cycles.map(c => c.path.at(-1)));
