// Carousel (Dec 5, 2026), art template: "How Bitcoin got here", cover + 4 timeline slides, 1080x1350 each.
// Background: our own stone ₿ monument (gm inbox dec1, fal Seedream) in the designer-set halftone green treatment:
//   social/daily/bg/set/green/btc1.jpg (subject right).
// Price: CoinGecko market_chart days=30 hourly, pulled 2026-12-05 ~03:36 UTC (data/btc-30d-1205.json); now $44,194, 24h low $42,615.
// Fear & Greed: CMC data-api fear-greed, 2 on Dec 5, 32 a month ago (data/cmc-fng-1205.json).
// Events: Coindoo (Dec 2 NSA/CISA/White House PQC call; crypto leaders say no immediate threat; Dec 3 big-tech call, BTC -12%,
//   ~$4B realized losses per Glassnode; Dec 4 leverage flush to ~$42K), Yahoo Finance (Dec 3 spot BTC ETFs -$715.6M; Nov >$6B out),
//   Crypto Briefing (~$2.8B liquidated in 24h, broad estimate). Rounded, dated figures only.
// Usage: PW_PATH=... node social/viral-tests/btc-crash-carousel.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const P = JSON.parse(fs.readFileSync(`${DIR}/data/btc-30d-1205.json`, 'utf8')).prices;
const NOW = 44194, START = P[0][1];
const b64 = (f, t = 'png') => fs.existsSync(f) ? `data:image/${t};base64,` + fs.readFileSync(f).toString('base64') : '';
const BG = b64(`${DIR}/../daily/bg/set/green/btc1.jpg`, 'jpeg'), LOGO = b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png');
const PAPER = '#F2F0E8', G = '#7EC25A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)', DN = '#FF6B6B';
const day = s => Date.parse(s);
const t0 = P[0][0], t1 = P[P.length - 1][0];
function chart(W, H, hi) { // hi = [fromISO, toISO] highlighted window, or null
  const PL = 64, PR = W - 16, PT = 10, ymin = 40000, ymax = 85000;
  const sx = t => PL + (t - t0) / (t1 - t0) * (PR - PL), sy = v => PT + H - (v - ymin) / (ymax - ymin) * H;
  const line = arr => arr.map(([t, v]) => `${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const grid = [40000, 60000, 80000].map(v => `<line x1="${PL}" x2="${PR}" y1="${sy(v)}" y2="${sy(v)}" stroke="#fff" stroke-opacity=".08" stroke-dasharray="3 7"/><text x="${PL - 10}" y="${sy(v) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="14" fill="${DIM}">$${v / 1000}K</text>`).join('');
  const ticks = ['2026-11-05', '2026-11-19', '2026-12-03'].map(d => `<text x="${sx(day(d + 'T00:00:00Z'))}" y="${PT + H + 24}" text-anchor="middle" font-family="JetBrains Mono" font-size="14" fill="${DIM}">${new Date(day(d + 'T00:00:00Z')).toUTCString().slice(5, 11).toUpperCase()}</text>`).join('');
  let seg = '', band = '';
  if (hi) { const a = day(hi[0]), b = day(hi[1]); const s = P.filter(([t]) => t >= a && t <= b);
    band = `<rect x="${sx(a)}" y="${PT}" width="${Math.max(6, sx(b) - sx(a))}" height="${H}" fill="${G}" fill-opacity=".10"/>`;
    seg = `<polyline points="${line(s)}" fill="none" stroke="${DN}" stroke-width="4" stroke-linejoin="round"/>`; }
  const [lt, lv] = P[P.length - 1];
  return `<svg width="${W}" height="${H + 34}" style="display:block">${grid}${ticks}${band}
   <polyline points="${line(P)}" fill="none" stroke="${PAPER}" stroke-opacity="${hi ? .35 : 1}" stroke-width="2.6" stroke-linejoin="round"/>${seg}
   <circle cx="${sx(lt)}" cy="${sy(lv)}" r="6" fill="${DN}"/></svg>`;
}
const frame = (inner, n) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${BG}) calc(100% + 280px) 0/auto 770px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(7,9,10,.95) 0%,rgba(7,9,10,.7) 45%,rgba(7,9,10,0) 72%)"></div>
<div style="position:absolute;left:0;right:0;top:540px;height:230px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:760px;bottom:0;background:#07090A"></div>
${inner}
<div style="position:absolute;left:64px;bottom:44px;display:flex;gap:8px;align-items:center">${[0, 1, 2, 3, 4].map(i => `<div style="width:${i === n ? 28 : 9}px;height:9px;border-radius:5px;background:${i === n ? G : 'rgba(255,255,255,.25)'}"></div>`).join('')}
 <span class="m" style="font-size:14px;letter-spacing:2px;color:${DIM};margin-left:10px">DEC 5, 2026</span></div>
<img src="${LOGO}" style="position:absolute;right:64px;bottom:38px;height:30px">
</body></html>`;
const panel = (top, html) => `<div style="position:absolute;left:40px;right:40px;top:${top}px;bottom:110px;border-radius:22px;background:rgba(11,14,17,.78);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 26px 0">${html}</div>`;
const slides = [];
// cover
slides.push(frame(`<div style="position:absolute;left:64px;top:64px;width:560px">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">BITCOIN · LAST 30 DAYS</div>
 <div style="font-weight:800;font-size:170px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${DN}">${(100 * (NOW / START - 1)).toFixed(0)}%</div>
 <div style="font-weight:700;font-size:42px;letter-spacing:-1px;margin-top:18px;line-height:1.15">From $${(START / 1000).toFixed(1)}K to $${(NOW / 1000).toFixed(1)}K.</div>
 <div style="font-size:28px;color:${DIM};margin-top:10px">How we got here, in 4 steps &rarr;</div></div>
${panel(640, `<div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM};margin-bottom:10px"><span>BTC/USD, HOURLY</span><span>NOV 5 TO DEC 5</span></div>${chart(948, 470, null)}`)}`, 0));
const ev = [
  ['NOV 2026', '$6B+', 'pulled from spot Bitcoin ETFs in November.', 'A record month of outflows set the tone.', ['2026-11-05T00:00:00Z', '2026-12-01T00:00:00Z']],
  ['DEC 2', 'Quantum warning', 'NSA, CISA and the White House urge a faster move to post-quantum encryption.', 'Crypto leaders say there is no immediate threat to Bitcoin.', ['2026-12-02T00:00:00Z', '2026-12-03T00:00:00Z']],
  ['DEC 3', '-12%', 'for Bitcoin in a day, as big tech backs the call.', 'Spot ETFs lose $715.6M. About $4B of losses are realized on-chain.', ['2026-12-03T00:00:00Z', '2026-12-04T00:00:00Z']],
  ['DEC 4', '$42K', 'Late Friday, leveraged longs are flushed.', 'About $2.8B liquidated in 24h. Fear & Greed hits 2 out of 100, the lowest this year.', ['2026-12-04T00:00:00Z', '2026-12-05T06:00:00Z']],
];
ev.forEach(([d, stat, l1, l2, hi], i) => slides.push(frame(`<div style="position:absolute;left:64px;top:64px;width:540px">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">HOW WE GOT HERE · ${i + 1}/4</div>
 <div class="m" style="font-size:30px;font-weight:700;margin-top:26px">${d}</div>
 <div style="font-weight:800;font-size:${stat.length > 6 ? 104 : 160}px;letter-spacing:-5px;line-height:.92;margin-top:10px;color:${i === 1 ? PAPER : DN}">${stat}</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:18px;line-height:1.18">${l1}</div></div>
${panel(760, `<div style="font-size:27px;line-height:1.35;color:${PAPER};margin-bottom:22px">${l2}</div><div class="m" style="font-size:14px;letter-spacing:2px;color:${DIM};margin-bottom:8px">BTC/USD, LAST 30 DAYS</div>${chart(948, 255, hi)}`)}`, i + 1)));
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
fs.mkdirSync(`${DIR}/out/btc-crash`, {recursive: true});
for (let i = 0; i < slides.length; i++) { await p.setContent(slides[i], {waitUntil: 'networkidle'}); await p.waitForTimeout(300); await p.screenshot({path: `${DIR}/out/btc-crash/slide-${i + 1}.png`}); }
await br.close(); console.log('ok', slides.length);
