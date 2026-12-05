// Industry-data post (Dec 5, 2026), art template, dense: "How Bitcoin got here" (30-day chart + dated drivers + stat tiles).
// Price: CoinGecko /coins/bitcoin/market_chart?days=30 (hourly, aggregated), pulled 2026-12-05 ~03:36 UTC (data/btc-30d-1205.json);
//   CoinGecko /coins/markets: price $44,194, 24h low $42,615, ATH $126,080 on 2025-10-06.
// Fear & Greed: CMC data-api v3 fear-greed/chart, pulled 2026-12-05 ~03:53 UTC (data/cmc-fng-1205.json): now 2, yesterday 3,
//   last week 9, last month 32, yearly high 82 (Aug 27, 2026), yearly low 3 (Dec 4) before today's 2.
// Drivers (news, read Dec 5): Coindoo "Bitcoin Plunges to Nearly 3-Year Low on Quantum Panic" (Dec 2 NSA/CISA/White House PQC call,
//   Dec 3 big-tech call + BTC -12% + ~$4B realized losses per Glassnode, Dec 4 late leverage flush to ~$42K, Dec 5 denial of an
//   unverified quantum claim); Yahoo Finance/CryptoProwl (Dec 3 spot BTC ETF outflows $715.6M, Nov outflows above $6B);
//   Crypto Briefing (24h liquidations ~$2.8B, broad estimate). Bloomberg headline: low near $42K, lowest in almost three years.
// Figures differ across sources; the graphic uses rounded numbers and names the date of each.
// Usage: PW_PATH=... node social/viral-tests/btc-crash-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '13', SIDE = 'left'] = process.argv.slice(2);
const P = JSON.parse(fs.readFileSync(`${DIR}/data/btc-30d-1205.json`, 'utf8')).prices;
const NOW = 44194, LOW = 42615, ATH = 126080, START = P[0][1];
const b64 = (f, t = 'png') => fs.existsSync(f) ? `data:image/${t};base64,` + fs.readFileSync(f).toString('base64') : '';
const PAPER = '#F2F0E8', G = '#7EC25A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)', DN = '#FF6B6B';
// chart
const CW = 1000, CH = 255, PL = 70, PR = 980, PT = 14;
const t0 = P[0][0], t1 = P[P.length - 1][0], ymin = 40000, ymax = 85000;
const sx = t => PL + (t - t0) / (t1 - t0) * (PR - PL), sy = v => PT + CH - (v - ymin) / (ymax - ymin) * CH;
const pts = P.map(([t, v]) => `${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
const grid = [40000, 50000, 60000, 70000, 80000].map(v => `<line x1="${PL}" x2="${PR}" y1="${sy(v)}" y2="${sy(v)}" stroke="#fff" stroke-opacity=".08" stroke-dasharray="3 7"/><text x="${PL - 10}" y="${sy(v) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="14" fill="${DIM}">$${v / 1000}K</text>`).join('');
const day = s => Date.parse(s + 'T00:00:00Z');
const ticks = ['2026-11-05', '2026-11-12', '2026-11-19', '2026-11-26', '2026-12-03'].map(d => `<text x="${sx(day(d))}" y="${PT + CH + 24}" text-anchor="middle" font-family="JetBrains Mono" font-size="14" fill="${DIM}">${new Date(day(d)).toUTCString().slice(5, 11).toUpperCase()}</text>`).join('');
const at = ms => { let best = P[0]; for (const p of P) if (Math.abs(p[0] - ms) < Math.abs(best[0] - ms)) best = p; return best; };
const marks = [['2', Date.parse('2026-12-02T12:00:00Z')], ['3', Date.parse('2026-12-03T14:00:00Z')], ['4', Date.parse('2026-12-04T23:00:00Z')]]
  .map(([n, ms]) => { const [t, v] = at(ms); const x = sx(t), y = sy(v);
    return `<line x1="${x}" x2="${x}" y1="${PT}" y2="${PT + CH}" stroke="${PAPER}" stroke-opacity=".18"/><circle cx="${x}" cy="${PT + 12}" r="13" fill="${n === '4' ? DN : PAPER}"/><text x="${x}" y="${PT + 17}" text-anchor="middle" font-family="JetBrains Mono" font-size="14" font-weight="700" fill="#07090A">${n}</text>`; }).join('');
const nov = `<rect x="${sx(day('2026-11-05'))}" y="${PT}" width="${sx(day('2026-12-01')) - sx(day('2026-11-05'))}" height="${CH}" fill="#fff" fill-opacity=".025"/><circle cx="${PL + 26}" cy="${PT + 12}" r="13" fill="${PAPER}"/><text x="${PL + 26}" y="${PT + 17}" text-anchor="middle" font-family="JetBrains Mono" font-size="14" font-weight="700" fill="#07090A">1</text>`;
const [lt, lv] = P.reduce((a, b) => b[1] < a[1] ? b : a);
const svg = `<svg width="${CW}" height="${CH + 40}" style="display:block">${grid}${ticks}${nov}
 <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DN}" stop-opacity=".28"/><stop offset="1" stop-color="${DN}" stop-opacity="0"/></linearGradient></defs>
 <path d="M${sx(t0)},${PT + CH} L${pts.replace(/ /g, ' L')} L${sx(t1)},${PT + CH} Z" fill="url(#ga)"/>
 <polyline points="${pts}" fill="none" stroke="${PAPER}" stroke-width="2.6" stroke-linejoin="round"/>${marks}
 <circle cx="${sx(lt)}" cy="${sy(lv)}" r="6" fill="${DN}"/>
</svg>`;
const ev = [
  ['1', 'NOV', 'Spot Bitcoin ETFs lose more than $6B in a record month of outflows.', 'ETF FLOWS'],
  ['2', 'DEC 2', 'NSA, CISA and the White House urge a faster move to post-quantum encryption.', 'US GOVERNMENT'],
  ['3', 'DEC 3', 'Big tech backs the call. BTC -12%, ETFs -$715.6M, ~$4B of realized losses.', 'ETF + ON-CHAIN DATA'],
  ['4', 'DEC 4', 'An unverified quantum claim spreads on X. Late Friday, leveraged longs are flushed and BTC hits ~$42K.', 'LIQUIDATIONS'],
];
const evHtml = ev.map(([n, d, t, s]) => `<div style="display:grid;grid-template-columns:30px 70px 1fr 170px;gap:12px;align-items:center;padding:10px 0;border-top:1px solid ${LINE}">
  <div class="m" style="width:26px;height:26px;border-radius:50%;background:${n === '4' ? DN : PAPER};color:#07090A;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center">${n}</div>
  <div class="m" style="font-size:15px;font-weight:700;color:${G}">${d}</div>
  <div style="font-size:19px;line-height:1.25;font-weight:600">${t}</div>
  <div class="m" style="font-size:12px;letter-spacing:1.5px;color:${DIM};text-align:right">${s}</div></div>`).join('');
const tiles = [['24H LOW', '$42.6K', DN], ['FROM ATH', `${(100 * (NOW / ATH - 1)).toFixed(0)}%`, DN], ['LIQUIDATED, 24H', '~$2.8B', PAPER]]
  .map(([k, v, c]) => `<div style="flex:1;padding:14px 16px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid ${LINE}"><div class="m" style="font-size:12px;letter-spacing:2px;color:${DIM}">${k}</div><div style="font-weight:800;font-size:34px;letter-spacing:-1px;color:${c};margin-top:4px">${v}</div></div>`).join('');
const fngPts = [[2, 'NOW', '${DN}'], [9, 'WEEK AGO', PAPER], [32, 'MONTH AGO', PAPER], [82, 'YEAR HIGH, AUG 27', G]];
const fng = `<div style="margin-top:14px;padding:14px 18px 16px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid ${LINE};display:grid;grid-template-columns:230px 1fr;gap:20px;align-items:center">
 <div><div class="m" style="font-size:12px;letter-spacing:2px;color:${DIM}">CMC FEAR &amp; GREED</div><div style="font-weight:800;font-size:44px;letter-spacing:-1px;color:${DN};line-height:1.05">2<span style="font-size:22px;color:${DIM};font-weight:600"> / 100</span></div><div class="m" style="font-size:12px;letter-spacing:1px;color:${DIM}">LOWEST THIS YEAR</div></div>
 <div style="position:relative;height:64px"><div style="position:absolute;left:0;right:0;top:26px;height:10px;border-radius:5px;background:linear-gradient(90deg,#E5484D,#E8A33A 35%,#F2D04B 50%,#9BD35A 70%,#2DBD85)"></div>
 ${fngPts.map(([v, l, c]) => `<div style="position:absolute;left:${v}%;top:20px;width:3px;height:22px;margin-left:-1.5px;background:${c === '${DN}' ? '#FF6B6B' : c}"></div><div class="m" style="position:absolute;left:${v}%;top:${l === 'NOW' ? 46 : 0}px;transform:translateX(${v < 10 ? '-4px' : v > 70 ? '-80%' : '-50%'});font-size:12px;letter-spacing:1px;white-space:nowrap;color:${c === '${DN}' ? '#FF6B6B' : c}">${l} ${v}</div>`).join('')}</div></div>`;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 640px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.94) 0%,rgba(7,9,10,.6) 50%,rgba(7,9,10,0) 80%)"></div>
<div style="position:absolute;left:0;right:0;top:300px;height:160px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:460px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:56px;top:52px;width:600px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:17px;letter-spacing:3px;color:${G}">BITCOIN · LAST 30 DAYS</div>
 <div style="font-weight:800;font-size:132px;letter-spacing:-5px;line-height:.9;margin-top:14px;color:${DN}">${(100 * (NOW / START - 1)).toFixed(0)}%</div>
 <div style="font-weight:700;font-size:36px;letter-spacing:-.8px;margin-top:14px;line-height:1.15">From $${(START / 1000).toFixed(1)}K to $${(NOW / 1000).toFixed(1)}K.<br>How we got here.</div>
</div>
<div style="position:absolute;left:30px;right:30px;top:370px;bottom:96px;border-radius:22px;background:rgba(11,14,17,.78);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:20px 22px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:13px;letter-spacing:2px;color:${DIM};margin-bottom:6px"><span>BTC/USD, HOURLY</span><span>NOV 5 TO DEC 5</span></div>
 ${svg}
 <div class="m" style="font-size:13px;letter-spacing:2px;color:${G};margin:10px 0 4px">WHAT BROUGHT US HERE</div>
 ${evHtml}
 <div style="display:flex;gap:10px;margin-top:14px">${tiles}</div>
 ${fng}
</div>
<div class="m" style="position:absolute;left:56px;bottom:42px;font-size:14px;letter-spacing:2px;color:${DIM}">DEC 5, 2026 · 11:36 UTC+8</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:56px;bottom:36px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-crash-art-${BG}.png`}); await br.close();
console.log((100 * (NOW / START - 1)).toFixed(1), START, (100 * (NOW / ATH - 1)).toFixed(1), new Date(lt).toISOString(), lv);
