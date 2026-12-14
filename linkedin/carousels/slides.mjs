// LinkedIn carousel slides (1080x1350 @2x) for the week of Nov 26, 2026. Cover = the matching linkedin/covers render.
// Style: ink ground, brand-green shape, light film grain, official logo, Inter Tight + JetBrains Mono, no italics.
// Sources:
//  - bots: Birdeye estimate as reported by BeInCrypto (Nov 2026): ~2/3 of on-chain trades by bots, 1 to 3% of wallets,
//    up to 80% of Solana volume automated; methodology due Dec 2026.
//  - autumn: TradFi launch Sep 7, 2026 (newsfilecorp release 312987); TOKEN2049 Singapore Oct 7 to 8, 2026 at Marina Bay Sands
//    (TOKEN2049 press release Aug 2026), booth Level 5 PB5-5 + PB5-6 (our Oct posts); PoR snapshot Oct 29, 2026 (BTC 105%,
//    ETH 109%, USDT 113%); Global Legends Challenge prizes from our campaign post (jersey, ball, gift box, iPhone 18 Pro).
//  - funding (Nov 30): illustrative worked example, no live rates. Math: 10,000 x 0.01% = 1 USDT per settlement, x3 a day
//    = 3, x30 = 90 USDT; at 0.10%: 10 per settlement, 30 a day, 900 in 30 days = 9% of the position. Intervals and
//    rates vary by contract (see the contract page countdown); positive funding: longs pay shorts, negative: shorts pay longs.
//  - datadesk (Dec 1): BTC/ETH/SOL/XRP/DOGE monthly open/close Nov 2026, USDT pairs, public exchange klines (UTC months):
//    BTC 77,582.02 -> 59,612.76 (-23.16%), intraday low 55,130; ETH 2,255.65 -> 1,665.49 (-26.16%); SOL 95.54 -> 72.57 (-24.04%);
//    XRP 1.2519 -> 0.943 (-24.67%); DOGE 0.07562 -> 0.05933 (-21.54%). BTC Oct -7.22%. Monthly drops of 23%+ since Aug 2017:
//    2018-01 -25.01, 2018-03 -32.94, 2018-11 -36.55, 2020-03 -24.79, 2021-05 -35.43, 2022-06 -37.29. Stablecoins (DefiLlama
//    stablecoincharts/all, peggedUSD): Sep 1 298.85B, Oct 1 303.15B, Nov 1 295.92B, Nov 30 280.42B. BTC dominance 57.6%
//    (CoinGecko /global, Dec 1 00:45 UTC).
//  - liq (Dec 4): BTC/USDT candles, Binance public data (data-api.binance.vision), UTC. Dec 3, 2026 daily: open 58,934.83,
//    high 59,639.82, low 50,855.00, close 52,853.16 (-10.32%); open to low -13.71%. Liquidation of a long opened at the open,
//    illustrative (0.5% maintenance margin, no fees): entry x (1 - 1/lev + 0.005): 20x 56,283 (first hourly low under it:
//    06:00 UTC = 14:00 UTC+8, low 56,073), 10x 53,336 (09:00 UTC = 17:00 UTC+8, low 52,200), 5x 47,443, 2x 29,762 (never hit).
//    2x at the close: 2,000 x (52,853.16/58,934.83 - 1) = -206.4 USDT. Days with daily low <= 90% of daily open,
//    Aug 17, 2017 to Dec 3, 2026 (3,397 daily candles): 94 (2017 22, 2018 23, 2019 7, 2020 7, 2021 16, 2022 11, 2023 1,
//    2024 3, 2025 1, 2026 3). Close-to-open drops of 10%+: 31, two in 2026 (Feb 5 -14.02%, Dec 3 -10.32%).
//  - teams (Dec 3): 8 teams from the Nov 25 plan copy; roles and pay from the Moledao rescan of Nov 30, 2026.
//  - hiring: moledao.io/companies/hotcoin/jobs/ (21 listings, 16 distinct roles), pulled Nov 26, 2026.
// Run: node linkedin/carousels/slides.mjs <deck>   -> linkedin/carousels/out/<deck>/NN.png + <deck>.pdf
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; import {execFileSync} from 'child_process';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f, t = 'image/png') => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const LOGO_W = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`);

const shell = (inner, n, total, opts = {}) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Noto+Sans+SC:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#07090A;color:#F2F4EF;font-family:'Inter Tight','Noto Sans SC',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#B8F26A;text-transform:uppercase}
.h{font-weight:800;font-size:84px;letter-spacing:-3.5px;line-height:1.02;margin-top:18px}
.s{font-weight:600;font-size:36px;letter-spacing:-.6px;line-height:1.3;color:rgba(242,244,239,.82);margin-top:24px}
.big{font-weight:900;font-size:300px;letter-spacing:-14px;line-height:.9;background:linear-gradient(180deg,#fff 20%,#B8F26A 140%);-webkit-background-clip:text;color:transparent}
.row{display:flex;gap:28px;align-items:flex-start;padding:30px 0;border-top:1px solid rgba(255,255,255,.18)}
.row .n{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:26px;color:#B8F26A;min-width:56px;padding-top:6px}
.row .t{font-weight:700;font-size:40px;letter-spacing:-.8px;line-height:1.2}
.row .t small{display:block;font-weight:500;font-size:28px;color:rgba(242,244,239,.7);letter-spacing:-.2px;margin-top:6px}
.job{display:grid;grid-template-columns:1fr auto;gap:6px 24px;padding:30px 0;border-top:1px solid rgba(255,255,255,.18);align-items:baseline}
.job .r{font-weight:700;font-size:44px;letter-spacing:-.6px;line-height:1.15}
.job .zh{font-weight:500;font-size:28px;margin-top:4px;color:rgba(242,244,239,.6)}
.job .p{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:30px;color:#B8F26A;text-align:right;white-space:nowrap}
.job .w{font-family:'JetBrains Mono',monospace;font-size:24px;margin-top:4px;color:rgba(242,244,239,.65);text-align:right;white-space:nowrap}
.pg{position:absolute;right:72px;top:76px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:3px;color:rgba(242,244,239,.6)}
</style></head><body>
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="${opts.cx ?? 1120}" cy="${opts.cy ?? 1240}" r="460" fill="#163F26"/><circle cx="${opts.cx2 ?? -60}" cy="${opts.cy2 ?? 1330}" r="150" fill="#0E2A19"/></svg>
<img src="${LOGO_W}" style="position:absolute;left:72px;top:68px;height:40px">
<div class="pg">${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div>
<div style="position:absolute;left:72px;right:72px;top:170px;bottom:90px;display:flex;flex-direction:column">${inner}</div>
<canvas id="g" width="1080" height="1350" style="position:absolute;inset:0;mix-blend-mode:overlay;opacity:.16"></canvas>
<script>(async()=>{await document.fonts.ready;const g=document.getElementById('g').getContext('2d'),d=g.createImageData(1080,1350);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);document.body.dataset.done=1})();</script>
</body></html>`;


// Photo slide (Nov 27): full-bleed licensed photo, ink grade, lime frame, kicker, big date/number, headline, sub.
const b64j = (f) => `data:image/jpeg;base64,` + fs.readFileSync(f).toString('base64');
const photoShell = (o, n, total) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#07090A;color:#F2F4EF;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${o.pos || '50% 50%'};transform:scale(${o.zoom || 1});transform-origin:${o.origin || '50% 50%'};filter:saturate(.85) contrast(1.05)}
.grade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,9,10,.2) 0%,rgba(7,9,10,0) 30%,rgba(7,9,10,.55) 55%,rgba(7,9,10,.94) 78%)}
.frame{position:absolute;inset:28px;border:2px solid rgba(184,242,106,.85);border-radius:6px}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:22px;letter-spacing:4px;color:#B8F26A;text-transform:uppercase}
.big{font-weight:900;font-size:150px;letter-spacing:-7px;line-height:.9;margin-top:14px;background:linear-gradient(180deg,#fff 30%,#B8F26A 150%);-webkit-background-clip:text;color:transparent}
.h{font-weight:800;font-size:64px;letter-spacing:-2.6px;line-height:1.04;margin-top:16px}
.s{font-weight:600;font-size:32px;letter-spacing:-.4px;line-height:1.3;color:rgba(242,244,239,.84);margin-top:18px}
.pg{position:absolute;right:72px;top:76px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:3px;color:#F2F4EF;background:rgba(7,9,10,.55);padding:6px 12px;border-radius:99px}
</style></head><body>
<img class="ph" src="${b64j(`${ROOT}/linkedin/covers/src/${o.photo}`)}">
<div class="grade"></div><div class="frame"></div>
<img src="${LOGO_W}" style="position:absolute;left:72px;top:72px;height:40px">
<div class="pg">${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div>
<div style="position:absolute;left:72px;right:72px;bottom:96px">${o.html}</div>
<canvas id="g" width="1080" height="1350" style="position:absolute;inset:0;mix-blend-mode:overlay;opacity:.12"></canvas>
<script>(async()=>{await document.fonts.ready;const g=document.getElementById('g').getContext('2d'),d=g.createImageData(1080,1350);let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);document.body.dataset.done=1})();</script>
</body></html>`;

// White data slide (Nov 30): the team's best performer style. White ground, ink type, green/red numbers, hairlines.
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);
const whiteShell = (inner, n, total) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#FFFFFF;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.h{font-weight:800;font-size:78px;letter-spacing:-3px;line-height:1.03;margin-top:18px}
.s{font-weight:600;font-size:34px;letter-spacing:-.5px;line-height:1.32;color:#5B6168;margin-top:22px}
.num{font-weight:900;font-size:220px;letter-spacing:-10px;line-height:.9}
.g{color:#17A86B}.r{color:#E5484D}
.tbl{margin-top:44px;border-top:2px solid #0B0E11}
.tr{display:grid;grid-template-columns:1fr auto;padding:26px 0;border-bottom:1px solid #DADDE0;align-items:baseline}
.tr .a{font-weight:600;font-size:34px;color:#3A3F45}.tr .b{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:38px}
.card{flex:1;border-radius:24px;padding:40px 36px;border:2px solid #0B0E11}
.card .t{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:22px;letter-spacing:3px;text-transform:uppercase}
.card .b{font-weight:800;font-size:58px;letter-spacing:-2px;line-height:1.05;margin-top:22px}
.card .c{font-weight:600;font-size:28px;color:#5B6168;margin-top:18px;line-height:1.3}
.pg{position:absolute;right:72px;top:76px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div class="pg">${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div>
<div style="position:absolute;left:72px;right:72px;top:170px;bottom:90px;display:flex;flex-direction:column">${inner}</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

const JOBS = JSON.parse(fs.readFileSync(`${DIR}/hotcoin-jobs.json`, 'utf8'));
const jobRows = (ids) => ids.map(id => { const j = JOBS.find(x => x.key === id); return `<div class="job"><div><div class="r">${j.en}</div><div class="zh">${j.zh}</div></div><div><div class="p">${j.pay || 'Pay on request'}</div><div class="w">${j.where}</div></div></div>`; }).join('');

const BTC_NOV = [77582, 78354, 76816, 77454, 80504, 76088, 75844, 75868, 74851, 75368, 73796, 74015, 71460, 68314, 64150, 65351, 64883, 64947, 63068, 61987, 58952, 60216, 61271, 61271, 59832, 60458, 60577, 59923, 59373, 60013, 59613]; // daily closes Oct 31 to Nov 30, 2026 (UTC)
const lineChart = (vals, lo, hi) => { const W = 936, H = 640, x = i => i / (vals.length - 1) * W, y = v => H - (v - lo) / (hi - lo) * H;
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="-10 -30 956 720" style="width:100%;margin-top:50px">
    ${[60000, 70000, 80000].map(g => `<line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="#E4E7EA" stroke-width="2"/><text x="0" y="${y(g) - 10}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">$${g / 1000}K</text>`).join('')}
    <path d="${d} L${W} ${H} L0 ${H} Z" fill="rgba(229,72,77,.08)"/><path d="${d}" fill="none" stroke="#E5484D" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="0" cy="${y(vals[0])}" r="10" fill="#0B0E11"/><circle cx="${W}" cy="${y(vals[vals.length - 1])}" r="10" fill="#E5484D"/>
    <text x="${W}" y="${H + 50}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">NOV 30</text><text x="0" y="${H + 50}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">NOV 1</text></svg>`; };
const DROPS = [['Jan 2018', 25.01], ['Mar 2018', 32.94], ['Nov 2018', 36.55], ['Mar 2020', 24.79], ['May 2021', 35.43], ['Jun 2022', 37.29], ['Nov 2026', 23.16]];
// Roles from the Moledao rescan, Nov 30, 2026 (linkedin/carousels/moledao-scan-2026-11-30.json): 15 listings, 13 roles.
const ROLES30 = (rows) => rows.map(([r, p, w]) => `<div class="job" style="padding:22px 0"><div><div class="r" style="font-size:38px">${r}</div></div><div><div class="p" style="font-size:28px">${p}</div><div class="w" style="font-size:22px">${w}</div></div></div>`).join('');
// liq deck (Dec 4): BTC/USDT hourly candles Dec 3, 2026 00:00 to 23:00 UTC (= 08:00 Dec 3 to 07:59 Dec 4, UTC+8).
const LIQ_H = [59284, 59611, 59640, 59452, 59457, 58777, 57633, 57131, 56477, 56006, 54037, 53210, 52587, 52820, 53798, 54791, 55060, 54234, 52862, 52089, 53498, 54574, 54349, 53827];
const LIQ_L = [58935, 59124, 59289, 59265, 58666, 56822, 56073, 55866, 55903, 52200, 52830, 52430, 50855, 51378, 52222, 52493, 53999, 52800, 51486, 51222, 51169, 52006, 53496, 52711];
const LIQ_C = [59261, 59526, 59313, 59380, 58704, 56836, 56997, 56174, 55903, 53039, 52929, 52511, 51434, 52483, 52815, 54682, 54060, 52811, 51856, 51356, 52554, 53746, 53726, 52853];
const LIQ_OPEN = 58935, LIQ20 = 56283, LIQ10 = 53336;
const liqChart = () => { const W = 936, H = 560, lo = 50000, hi = 60000, n = 24, x = i => (i + .5) / n * W, y = v => H - (v - lo) / (hi - lo) * H;
  const d = `M0 ${y(LIQ_OPEN).toFixed(1)} ` + LIQ_C.map((v, i) => `L${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const lvl = (v, lab, col, hour, tx) => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${col}" stroke-width="3" stroke-dasharray="12 10"/>
    <text x="${tx}" y="${y(v) + 34}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="${col}">${lab}</text>
    <circle cx="${x(hour)}" cy="${y(v)}" r="13" fill="${col}" stroke="#fff" stroke-width="4"/>`;
  return `<svg viewBox="-10 -40 956 680" style="width:100%;margin-top:auto">
    ${[50000, 55000, 60000].map(g => `<line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="#E4E7EA" stroke-width="2"/><text x="${W}" y="${y(g) - 10}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">$${g / 1000}K</text>`).join('')}
    ${LIQ_H.map((h, i) => `<line x1="${x(i)}" x2="${x(i)}" y1="${y(h)}" y2="${y(LIQ_L[i])}" stroke="#C9CED3" stroke-width="10" stroke-linecap="round"/>`).join('')}
    <path d="${d}" fill="none" stroke="#0B0E11" stroke-width="5" stroke-linejoin="round"/>
    ${lvl(LIQ20, '20X WIPED · 14:00', '#E5484D', 6, 0)}
    ${lvl(LIQ10, '10X WIPED · 17:00', '#E5484D', 9, 0)}
    <circle cx="0" cy="${y(LIQ_OPEN)}" r="10" fill="#0B0E11"/>
    <text x="0" y="${H + 52}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">DEC 3, 08:00</text>
    <text x="${W}" y="${H + 52}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">DEC 4, 08:00 (UTC+8)</text></svg>`; };
const LIQ_YEARS = [['2017*', 22], ['2018', 23], ['2019', 7], ['2020', 7], ['2021', 16], ['2022', 11], ['2023', 1], ['2024', 3], ['2025', 1], ['2026', 3]];
const LEV = [['2x', 50, 0], ['3x', 33, 0], ['5x', 20, 0], ['10x', 10, 1], ['20x', 5, 1], ['50x', 2, 1]];
const check = (n, t, s) => `<div style="display:flex;gap:28px;padding:30px 0;border-top:1px solid #DADDE0"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:28px;color:#17A86B;min-width:56px;padding-top:8px">${n}</div><div><div style="font-weight:800;font-size:48px;letter-spacing:-1.4px">${t}</div><div style="font-weight:600;font-size:30px;color:#5B6168;margin-top:8px">${s}</div></div></div>`;
const LIQ_DECK = {cover: `${ROOT}/linkedin/covers/out/fri-liq.png`, white: true, slides: [
    `<div class="k">Bitcoin · Dec 3, 2026 · hourly</div><div class="h"><span class="r">−10.3%</span> in one day.</div><div class="s">Open <b style="color:#0B0E11">$58,935</b>. Low <b style="color:#0B0E11">$50,855</b>. Close <b style="color:#0B0E11">$52,853</b>. From the open to the low: <b class="r">−13.7%</b>.</div>${liqChart()}`,
    `<div class="k">The rough rule</div><div class="h">Leverage decides<br>how far is too far.</div><div class="s">A long gets wiped when price falls about <b style="color:#0B0E11">100% ÷ leverage</b>. On Dec 3 it fell 13.7% from the open (dashed line).</div>
     <div style="margin-top:40px;border-top:2px solid #0B0E11">${LEV.map(([l, p, dead]) => `<div style="display:grid;grid-template-columns:150px 1fr 260px;align-items:center;gap:24px;padding:22px 0;border-bottom:1px solid #DADDE0">
       <div style="font-family:'JetBrains Mono';font-weight:700;font-size:40px">${l}</div>
       <div style="position:relative;height:44px;background:#F1F3F5;border-radius:8px"><div style="position:absolute;left:0;top:0;bottom:0;width:${p * 1.6}%;border-radius:8px;background:${dead ? '#E5484D' : '#17A86B'}"></div><div style="position:absolute;left:${13.7 * 1.6}%;top:-10px;bottom:-10px;border-left:3px dashed #0B0E11"></div><div style="position:absolute;left:${Math.max(p * 1.6, 13.7 * 1.6) + 2}%;top:4px;font-family:'JetBrains Mono';font-weight:700;font-size:28px">${p}%</div></div>
       <div style="font-weight:800;font-size:36px;text-align:right" class="${dead ? 'r' : 'g'}">${dead ? 'Wiped out' : 'Survived'}</div></div>`).join('')}</div>
     <div class="s" style="margin-top:auto">Maintenance margin and fees bring liquidation a little closer. Your exact price is on the order screen.</div>`,
    `<div class="k">Worked example · long at the Dec 3 open</div><div class="h">Same 1,000 USDT.<br>Two endings.</div>
     <div style="display:flex;gap:28px;margin-top:48px"><div class="card" style="border-color:#E5484D"><div class="t r">10x · 10,000 USDT</div><div class="b">Gone by 17:00.</div><div class="c">Liquidation near $53,336. The whole 1,000 USDT margin is lost.</div></div>
     <div class="card" style="border-color:#17A86B"><div class="t g">2x · 2,000 USDT</div><div class="b">Still in the trade.</div><div class="c">Liquidation near $29,762. Down 206 USDT at the close.</div></div></div>
     <svg viewBox="0 0 936 300" style="margin-top:56px;width:100%">
       <text x="0" y="34" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#5B6168">MARGIN LEFT AT THE CLOSE · 10X</text><rect x="0" y="52" width="936" height="60" rx="10" fill="#F1F3F5"/><text x="20" y="94" font-family="JetBrains Mono" font-weight="700" font-size="32" fill="#E5484D">0 USDT</text>
       <text x="0" y="184" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#5B6168">MARGIN LEFT AT THE CLOSE · 2X</text><rect x="0" y="202" width="936" height="60" rx="10" fill="#F1F3F5"/><rect x="0" y="202" width="${936 * .794}" height="60" rx="10" fill="#17A86B"/><text x="${936 * .794 + 18}" y="244" font-family="JetBrains Mono" font-weight="700" font-size="32" fill="#0B0E11">794</text>
     </svg>
     <div class="s" style="margin-top:auto">Assumes 0.5% maintenance margin, no fees. Times UTC+8.</div>`,
    `<div class="k">How often does this happen?</div><div class="num r" style="margin-top:16px">94</div><div class="h" style="font-size:58px;letter-spacing:-2px">days since Aug 2017 when Bitcoin traded 10%+ below its daily open.</div>
     <div style="display:flex;align-items:flex-end;gap:16px;height:400px;margin-top:auto">${LIQ_YEARS.map(([yr, v]) => `<div style="flex:1;text-align:center"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:28px;color:${yr === '2026' ? '#E5484D' : '#0B0E11'}">${v}</div><div style="height:${Math.max(v / 23 * 290, 8)}px;margin-top:10px;border-radius:8px;background:${yr === '2026' ? '#E5484D' : '#D5D9DD'}"></div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:20px;color:#5B6168;margin-top:12px">${yr}</div></div>`).join('')}</div>
     <div class="s" style="margin-top:36px">Each one would have wiped a 10x long opened that morning. *2017 from Aug 17.</div>`,
    `<div class="k">What a risk desk checks first</div><div class="h" style="margin-bottom:20px">Three checks before<br>any leveraged trade.</div>
     ${check('01', 'Liquidation price', 'beyond a normal bad day, not inside it')}${check('02', 'Position size', 'lose at most 1% of the account if the stop hits')}${check('03', 'Stop loss', 'well before liquidation, never at it')}
     <div style="margin-top:auto;border-top:2px solid #0B0E11;padding-top:40px"><div class="h" style="font-size:60px;margin-top:0">Follow Hotcoin for a<br><span class="g">101</span> every week.</div></div>`,
  ]};
// hiring2 (Dec 7): Moledao rescan Dec 7, 2026 (linkedin/carousels/moledao-scan-2026-12-07.json): 17 listings, 15 roles.
// New Dec 4: Futures BD, Spot BD (Listing BD), C2C Business Lead (job pages read Dec 7). Gone: part-time PT-BR translator.
const NEWROLE = (r, pay, xp, what) => `<div style="padding:44px 0;border-top:1px solid #DADDE0">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:20px"><div style="font-weight:800;font-size:52px;letter-spacing:-1.4px">${r}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:26px;color:#17A86B;white-space:nowrap">${pay}</div></div>
  <div style="font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:2px;color:#8A9096;margin-top:10px">REMOTE · ${xp}</div>
  <div style="font-weight:600;font-size:33px;color:#5B6168;margin-top:12px;line-height:1.3">${what}</div></div>`;
const OPEN = (rows, pad = 21) => `<div style="margin-top:36px;border-top:2px solid #0B0E11">${rows.map(([r, w, p]) => `<div style="display:grid;grid-template-columns:1fr auto;gap:4px 24px;padding:${pad}px 0;border-bottom:1px solid #DADDE0;align-items:baseline">
  <div style="font-weight:700;font-size:34px;letter-spacing:-.6px">${r}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:26px;text-align:right">${p}</div>
  <div style="font-family:'JetBrains Mono';font-weight:700;font-size:18px;letter-spacing:2px;color:#8A9096">${w}</div></div>`).join('')}</div>`;
const HIRING2_DECK = {cover: `${ROOT}/linkedin/covers/out/mon-hiring2.png`, white: true, slides: [
    `<div class="k">New this week · posted Dec 4</div><div class="h" style="margin-bottom:26px">Three new<br>BD roles.</div>
     ${NEWROLE('Futures BD', 'Negotiable', '1 TO 3 YEARS', 'Grow our futures business with KOLs, trading teams and communities worldwide.')}
     ${NEWROLE('Spot BD (Listing BD)', 'Negotiable', '1 TO 3 YEARS', 'Find strong projects, run the due diligence, bring their tokens to Hotcoin.')}
     ${NEWROLE('C2C Business Lead', '¥12K to 30K/mo', '3 TO 5 YEARS', 'Own fiat deposits and withdrawals: recruit merchants, build and lead the team.')}`,
    `<div class="k">Still open · 7 roles</div><div class="h" style="font-size:72px">BD and operations.</div>${OPEN([
      ['BD Leader', 'REMOTE', '$3K to 5K'], ['Overseas Contract BD, Europe and US', 'REMOTE', '$2K to 5K'],
      ['Overseas Derivatives Operations', 'REMOTE', '$5K to 10K'], ['Overseas Futures Operations', 'REMOTE', 'Negotiable'],
      ['Channel Business Operations', 'REMOTE', '$1.6K to 2.8K'], ['User Growth Operations', 'REMOTE', 'Negotiable'],
      ['Web3 Growth Operations', 'SHENZHEN', '$3K to 5K']])}
     <div class="s" style="margin-top:auto">Monthly pay, as listed on Moledao.</div>`,
    `<div class="k">Still open · 5 roles</div><div class="h" style="font-size:72px">Product, support, interns.</div>${OPEN([
      ['Web3 Product Manager', 'SHENZHEN', '$3K to 5K'], ['CEX Customer Service', 'CHINA', '$1.2K to 2K'],
      ['Operations Intern / Assistant', 'REMOTE', '$500 to 1.2K'], ['Growth Operations Intern', 'REMOTE', '$200 to 500'],
      ['SEO and Brand Content Intern', 'REMOTE', '$200 to 500']], 36)}
     <div class="s" style="margin-top:auto">New to crypto? The three intern roles are the way in.</div>`,
    `<div class="k">How to apply</div><div class="h">15 roles.<br>One link.</div><div class="s">Full descriptions and the apply button:<br><b style="color:#0B0E11">moledao.io/companies/hotcoin/jobs</b></div>
     <div style="margin-top:auto;display:flex;gap:40px;align-items:flex-end"><img src="${b64(`${DIR}/out/hiring-qr.png`)}" style="width:300px;height:300px;border-radius:16px;background:#fff;padding:18px;border:2px solid #0B0E11"><div class="s" style="margin:0 0 10px">Scan to see every role.<br>Or DM us the role name<br>and your CV.</div></div>`,
  ]};
// fear (Dec 8): Crypto Fear and Greed index, alternative.me /fng/?limit=0 (daily value at 00:00 UTC, data from Feb 1, 2018),
// pulled Dec 8, 2026 00:40 UTC. BTC/USDT daily closes (UTC), public exchange data (data-api.binance.vision).
// Index today 7 (Dec 8), 6 on Dec 4 and Dec 7; record low 5 (Aug 22, 2019; Feb 12 and Feb 23, 2026). First reading of 10
// this run: Nov 15, 2026 (BTC close 65,351.05); BTC Dec 8 00:40 UTC 47,137.87 = -27.9%.
// "Extreme lows": days at 10 or below; readings within 14 days of each other count as one episode (14 episodes before the
// current one). Returns from the close of the episode's first day, 30/90/365 days later:
// Feb 6 2018 +21.2/+22.4/-55.5; Nov 25 2018 -8.3/+0.8/+74.0; Dec 14 2018 +7.8/+20.3/+119.1; Aug 22 2019 -1.1/-19.8/+14.2;
// Mar 13 2020 +23.8/+66.4/+996.8; May 24 2021 -13.2/+26.9/-23.6; Jun 22 2021 -0.7/+32.3/-38.5; Jul 21 2021 +53.4/+100.0/-28.0;
// Jan 8 2022 +5.2/+1.4/-58.9; May 10 2022 -2.9/-23.2/-11.0; Feb 27 2025 -2.4/+27.2/-22.2; Nov 15 2025 -9.6/-28.0/-31.6;
// Feb 6 2026 -6.5/+13.4/n.a.; Jun 8 2026 -1.3/+27.4/n.a. Higher after 30 days 5 of 14, 90 days 11 of 14, 1 year 4 of 12.
const FNG_SER = [27, 27, 28, 25, 27, 25, 29, 30, 31, 30, 29, 27, 29, 29, 34, 34, 31, 41, 46, 62, 72, 71, 66, 73, 74, 65, 71, 73, 68, 69, 62, 69, 63, 65, 74, 73, 73, 71, 69, 66, 69, 56, 63, 61, 57, 69, 51, 50, 56, 71, 71, 70, 78, 71, 71, 71, 74, 70, 74, 73, 71, 74, 72, 67, 65, 70, 73, 71, 64, 59, 64, 61, 69, 57, 62, 53, 63, 55, 53, 59, 55, 63, 68, 50, 51, 54, 50, 48, 51, 51, 30, 30, 34, 37, 26, 34, 50, 28, 25, 28, 29, 32, 29, 28, 20, 13, 10, 10, 12, 11, 10, 12, 12, 11, 11, 11, 13, 11, 12, 10, 11, 19, 12, 12, 13, 6, 9, 8, 6, 7];
const FEAR_EP = [['Feb 2018', 22.4], ['Nov 2018', 0.8], ['Dec 2018', 20.3], ['Aug 2019', -19.8], ['Mar 2020', 66.4], ['May 2021', 26.9], ['Jun 2021', 32.3],
  ['Jul 2021', 100.0], ['Jan 2022', 1.4], ['May 2022', -23.2], ['Feb 2025', 27.2], ['Nov 2025', -28.0], ['Feb 2026', 13.4], ['Jun 2026', 27.4]];
const fngChart = () => { const W = 936, H = 640, n = FNG_SER.length, x = i => i / (n - 1) * W, y = v => H - v / 100 * H;
  const d = FNG_SER.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const months = [['AUG', 0], ['SEP', 31], ['OCT', 61], ['NOV', 92], ['DEC', 122]];
  return `<svg viewBox="-10 -30 956 760" style="width:100%;margin-top:auto">
    <rect x="0" y="${y(10)}" width="${W}" height="${y(0) - y(10)}" fill="rgba(246,70,93,.22)"/>
    <text x="8" y="${y(10) - 12}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#F6465D">10 OR BELOW</text>
    ${[25, 50, 75].map(g => `<line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="rgba(242,244,239,.14)" stroke-width="2"/><text x="${W}" y="${y(g) - 10}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="rgba(242,244,239,.5)">${g}</text>`).join('')}
    <path d="${d}" fill="none" stroke="#B8F26A" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="${x(n - 1)}" cy="${y(FNG_SER[n - 1])}" r="12" fill="#B8F26A" stroke="#07090A" stroke-width="4"/>
    ${months.map(([m, i]) => `<text x="${x(i)}" y="${H + 46}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="rgba(242,244,239,.55)">${m}</text>`).join('')}</svg>`; };
const horizon = (when, n, of, up) => `<div style="display:grid;grid-template-columns:1fr auto;align-items:center;padding:50px 0;border-top:1px solid rgba(255,255,255,.18)">
  <div><div style="font-weight:800;font-size:52px;letter-spacing:-1.6px">${when}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:22px;letter-spacing:2px;color:rgba(242,244,239,.6);margin-top:8px">HIGHER ${n} OF ${of} TIMES</div></div>
  <div style="font-weight:900;font-size:120px;letter-spacing:-6px;color:${up ? '#2DBD85' : '#F6465D'}">${n}/${of}</div></div>`;
const FEAR_DECK = {cover: `${ROOT}/linkedin/covers/out/tue-fear.png`, noBlob: true, slides: [
    `<div class="k">Where we are · Aug 1 to Dec 8, 2026</div><div class="h">Single digits<br>for days.</div><div class="s">The index first hit 10 on Nov 15. Since then Bitcoin went from <b style="color:#F2F4EF">$65,351</b> to <b style="color:#F2F4EF">$47,138</b>, another <b style="color:#F6465D">−27.9%</b>.</div>${fngChart()}`,
    `<div class="k">14 extreme lows since 2018</div><div class="h" style="margin-bottom:36px">Fear is not<br>a timing signal.</div>
     ${horizon('30 days later', 5, 14, 0)}${horizon('90 days later', 11, 14, 1)}${horizon('1 year later', 4, 12, 0)}
     <div class="s" style="margin-top:auto">Measured from Bitcoin's close on the first day of each low.</div>`,
    `<div class="k">90 days after each low</div><div class="h" style="font-size:72px;margin-bottom:30px">Mostly up.<br>Never guaranteed.</div>
     <div>${FEAR_EP.map(([l, v]) => `<div style="display:grid;grid-template-columns:170px 1fr;align-items:center;height:58px">
       <div style="font-family:'JetBrains Mono';font-weight:700;font-size:24px;color:rgba(242,244,239,.7)">${l.toUpperCase()}</div>
       <div style="position:relative;height:34px"><div style="position:absolute;left:24%;top:-10px;bottom:-10px;border-left:2px solid rgba(242,244,239,.35)"></div>
       <div style="position:absolute;top:0;bottom:0;border-radius:4px;background:${v >= 0 ? '#2DBD85' : '#F6465D'};${v >= 0 ? `left:24%;width:${v * .52}%` : `right:76%;width:${-v * .52}%`}"></div>
       <div style="position:absolute;top:-2px;font-family:'JetBrains Mono';font-weight:700;font-size:24px;${v >= 0 ? `left:calc(24% + ${v * .52}% + 12px)` : `right:calc(76% + ${-v * .52}% + 12px)`}">${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%</div></div></div>`).join('')}</div>`,
    `<style>.row{padding:48px 0}.row .t{font-size:46px}.row .t small{font-size:32px}</style><div class="k">What to take from it</div><div class="h" style="margin-bottom:40px">Three things<br>the data says.</div>
     <div class="row"><div class="n">01</div><div class="t">A month later, it's a coin flip<small>Bitcoin was lower 9 of 14 times</small></div></div>
     <div class="row"><div class="n">02</div><div class="t">Lows can go lower<small>this time, −27.9% after the first 10</small></div></div>
     <div class="row"><div class="n">03</div><div class="t">Size for the drop you can survive<small>not for the bounce you hope for</small></div></div>
     <div style="margin-top:auto;border-top:2px solid #B8F26A;padding-top:32px"><div class="h" style="font-size:60px;margin-top:0">Follow Hotcoin for<br><span style="color:#B8F26A">data</span> every week.</div></div>`,
  ]};

// fed deck (Dec 9): Hotcoin 101 on the Dec 8-9, 2026 FOMC decision.
// Sources: FOMC meeting dates, federalreserve.gov/monetarypolicy/fomccalendars.htm (read Dec 9, 2026; Dec 8-9 meeting has projections).
//   Decisions at 14:00 Washington time = 18:00 UTC (EDT) / 19:00 UTC (EST); Dec 9 2026 = Dec 10 03:00 UTC+8.
// BTC/USDT hourly opens, Binance public data (data-api.binance.vision), Jan 1 2023 to Dec 9 2026. Move = open at the decision
// hour to the open 24h later. 31 decisions Feb 1 2023 to Oct 28 2026: up 16, down 15; mean |move| 2.41% (median 1.94%).
// Other days: 19:00 UTC to +24h, excluding +-2 days around a decision, n = 1,321: mean 1.71% (median 1.13%), 3%+ 16.8%, 5%+ 5.9%.
// Fed days 3%+: 11 of 31 (35.5%); 5%+: 5 of 31 (16.1%). Biggest: 2026-01-28 -6.78, 2024-09-18 +6.16, 2024-12-18 -5.60,
// 2026-06-17 -5.30, 2024-07-31 -5.20. Liquidation rough rule: ~100% / leverage (see liq deck).
const FED_MV = [4.25, -0.77, 0.93, -3.39, -0.17, -2.0, 0.76, 1.73, -1.53, 2.52, 3.07, -4.13, -5.2, 6.16, 0.27, -5.6, 2.65, -0.16, 4.9, 0.18, -0.06, 1.8, -3.93, -1.94, -6.78, -2.43, 0.09, -5.3, 0.94, 1.18, 0.04];
const fedDots = () => `<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:22px;margin-top:48px">${FED_MV.map(v => `<div style="aspect-ratio:1;border-radius:50%;${Math.abs(v) >= 3 ? `background:${v > 0 ? '#17A86B' : '#E5484D'}` : 'border:4px solid #DADDE0'}"></div>`).join('')}</div>`;
const fedBar = (lab, v, col, sub) => `<div style="padding:30px 0;border-top:1px solid #DADDE0"><div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font-weight:700;font-size:38px">${lab}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:56px;color:${col}">${v.toFixed(2)}%</div></div>
  <div style="height:56px;background:#F1F3F5;border-radius:10px;margin-top:18px"><div style="height:100%;width:${v / 2.6 * 100}%;background:${col};border-radius:10px"></div></div><div style="font-weight:600;font-size:28px;color:#5B6168;margin-top:14px">${sub}</div></div>`;
const FED_DECK = {cover: `${ROOT}/linkedin/covers/out/wed-fed.png`, white: true, slides: [
  `<div class="k">Fed day · Dec 8 to 9</div><div class="h">The Fed decides<br>US interest rates.</div><div class="s">Its committee meets 8 times a year. Each meeting ends with a decision, a statement and a press conference.</div>
   <div style="display:flex;gap:28px;margin-top:64px"><div class="card"><div class="t">Washington</div><div class="b">14:00</div><div class="c">Wednesday, Dec 9</div></div><div class="card" style="background:#0B0E11;color:#fff"><div class="t" style="color:#B8F26A">Beijing · UTC+8</div><div class="b">03:00</div><div class="c" style="color:rgba(255,255,255,.75)">Thursday, Dec 10</div></div></div>
   <div style="margin-top:56px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:4px;color:#5B6168">2026 DECISION DAYS</div>
   <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px">${['Jan 28', 'Mar 18', 'Apr 29', 'Jun 17', 'Jul 29', 'Sep 16', 'Oct 28', 'Dec 9'].map((d, i) => `<div style="padding:20px 0;text-align:center;border-radius:14px;font-family:'JetBrains Mono';font-weight:700;font-size:30px;${i === 7 ? 'background:#B8F26A;color:#0B0E11' : 'background:#F1F3F5;color:#5B6168'}">${d}</div>`).join('')}</div>
   <div class="s" style="margin-top:auto;color:#0B0E11">Rates change what cash pays. So money moves between cash, stocks and crypto, often within minutes.</div>`,
  `<div class="k">Bitcoin · 24 hours after the decision</div><div class="h">Fed days<br>move more.</div><div class="s">Average 24-hour move, up or down.<br>Feb 2023 to Oct 2026.</div>
   <div style="margin-top:auto;display:flex;align-items:baseline;gap:28px"><div class="num g" style="font-size:190px">+41%</div><div style="font-weight:700;font-size:38px;line-height:1.2;letter-spacing:-.6px">bigger moves<br>on Fed days</div></div>
   <div style="margin-top:40px">${fedBar('31 Fed days', 2.41, '#0B0E11', 'Median 1.94%')}${fedBar('1,321 other days', 1.71, '#A9AFB5', 'Median 1.13%')}</div>`,
  `<div class="k">Moves of 3% or more</div><div class="h"><span class="g">11</span> of 31<br>Fed days.</div><div class="s">That is about 1 in 3. On other days it was about 1 in 6. For 5%+ moves: 5 of 31 Fed days vs 6% of other days.</div>${fedDots()}
   <div style="display:flex;gap:44px;margin-top:40px;font-family:'JetBrains Mono';font-weight:700;font-size:26px;letter-spacing:2px;color:#5B6168"><span><b style="color:#17A86B">●</b> UP 3%+</span><span><b style="color:#E5484D">●</b> DOWN 3%+</span><span>○ SMALLER</span></div>
   <div style="margin-top:auto;padding-top:34px;border-top:2px solid #0B0E11;display:flex;align-items:center;justify-content:space-between"><div style="font-weight:800;font-size:44px;letter-spacing:-1px">Other days: 1 in 6</div>
   <div style="display:flex;gap:16px">${[1, 0, 0, 0, 0, 0].map(f => `<div style="width:58px;height:58px;border-radius:50%;${f ? 'background:#0B0E11' : 'border:4px solid #DADDE0'}"></div>`).join('')}</div></div>`,
  `<div class="k">Which way?</div><div class="h">16 up. 15 down.<br>A coin flip.</div><div class="s">The size of the move is easier to expect than its direction. The five biggest:</div>
   <div class="tbl">${[['Jan 28, 2026', -6.78], ['Sep 18, 2024', 6.16], ['Dec 18, 2024', -5.60], ['Jun 17, 2026', -5.30], ['Jul 31, 2024', -5.20]].map(([d, v]) => `<div class="tr" style="padding:34px 0"><div class="a" style="font-size:38px">${d}</div><div class="b ${v > 0 ? 'g' : 'r'}">${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%</div></div>`).join('')}</div>`,
  `<div class="k">Before 03:00</div><div class="h" style="margin-bottom:36px">Plan for the swing,<br>not the direction.</div>
   <div style="display:flex;flex-direction:column;gap:34px">${check('01', 'Check your leverage', 'A 6.8% move can wipe out a 15x position.')}${check('02', 'Set stops before 03:00', 'Prices can jump in the first minutes.')}${check('03', 'Size down or sit out', 'Missing one move costs less than a forced exit.')}</div>
   <div style="margin-top:auto;background:#0B0E11;color:#fff;border-radius:24px;padding:40px 44px"><div style="font-weight:800;font-size:50px;letter-spacing:-1.6px;line-height:1.1">A new <span style="color:#B8F26A">101</span> every week.<br>Follow Hotcoin.</div><div style="font-weight:600;font-size:28px;color:rgba(255,255,255,.75);margin-top:14px">Futures trading is high risk. Not financial advice.</div></div>`,
]};

// fedhike deck (Dec 10): Data Desk on the Dec 9, 2026 FOMC decision.
// Sources: FOMC statements, federalreserve.gov/newsevents/pressreleases/monetaryYYYYMMDDa.htm (read Dec 10, 2026, 08:50 UTC+8):
//   Dec 9 2026 raise 1/4 pt to 4 to 4-1/4% (vote 12-0); Oct 28 2026 hold 3-3/4 to 4; Sep 16 2026 raise to 3-3/4 to 4;
//   Jan 28, Mar 18, Apr 29, Jun 17, Jul 29 2026 hold 3-1/2 to 3-3/4; Dec 10 2025 cut to 3-1/2 to 3-3/4; Oct 29 2025 cut to
//   3-3/4 to 4; Sep 17 2025 cut to 4 to 4-1/4; Jul 30 2025 hold 4-1/4 to 4-1/2. Statement quotes from the Dec 9 statement.
// BTC/USDT 5-minute klines, Binance public data (data-api.binance.vision), Dec 9 12:00 UTC to Dec 10 00:35 UTC:
//   open Dec 9 12:00 UTC (20:00 UTC+8) 48,582.58; open at the decision 19:00 UTC (03:00 UTC+8) 50,919.22 (+4.8%);
//   low 49,123.00 in the 19:35 UTC candle (03:35 UTC+8), -3.53%; close 00:35 UTC (08:35 UTC+8) 50,092.57, -1.62%.
const RATES = [['Jul 30, 25', 4.5, 'h'], ['Sep 17', 4.25, 'c'], ['Oct 29', 4.0, 'c'], ['Dec 10', 3.75, 'c'], ['Jan 28, 26', 3.75, 'h'], ['Mar 18', 3.75, 'h'], ['Apr 29', 3.75, 'h'], ['Jun 17', 3.75, 'h'], ['Jul 29', 3.75, 'h'], ['Sep 16', 4.0, 'u'], ['Oct 28', 4.0, 'h'], ['Dec 9, 26', 4.25, 'u']];
const rateChart = () => { const W = 936, H = 560, n = RATES.length, x = i => 130 + i / (n - 1) * (W - 150), y = v => H - (v - 3.5) / 1.1 * H + 10;
  let d = `M${x(0)} ${y(RATES[0][1])}`; RATES.forEach(([, v], i) => { if (i) d += ` L${x(i)} ${y(RATES[i - 1][1])} L${x(i)} ${y(v)}`; });
  return `<svg viewBox="-10 -20 956 690" style="width:100%;margin-top:auto">
    ${[3.75, 4.0, 4.25, 4.5].map(g => `<line x1="110" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="#E4E7EA" stroke-width="2"/><text x="0" y="${y(g) + 8}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">${g.toFixed(2)}%</text>`).join('')}
    <path d="${d}" fill="none" stroke="#0B0E11" stroke-width="6" stroke-linejoin="round"/>
    ${RATES.map(([lab, v, k], i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${k === 'u' ? 14 : 9}" fill="${k === 'u' ? '#E5484D' : k === 'c' ? '#17A86B' : '#fff'}" stroke="${k === 'h' ? '#0B0E11' : '#fff'}" stroke-width="4"/>`).join('')}
    <text x="${x(n - 1)}" y="${y(4.25) - 34}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#E5484D">DEC 9: +0.25</text>
    <text x="${x(9)}" y="${y(4.0) - 30}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#E5484D">SEP 16: +0.25</text>
    <text x="${x(0)}" y="${H + 62}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">JUL 2025</text>
    <text x="${x(n - 1)}" y="${H + 62}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096">DEC 2026</text></svg>
    <div style="display:flex;gap:40px;margin-top:22px;font-family:'JetBrains Mono';font-weight:700;font-size:24px;letter-spacing:2px;color:#5B6168"><span><b style="color:#17A86B">●</b> CUT</span><span>○ HOLD</span><span><b style="color:#E5484D">●</b> HIKE</span><span style="margin-left:auto">UPPER BOUND</span></div>`; };
const FEDHIKE_DECK = {cover: `${ROOT}/linkedin/covers/out/thu-fedhike.png`, white: true, slides: [
  `<div class="k">US interest rates · Dec 9 decision</div><div class="h">Second hike<br>in three months.</div><div class="s">The range is now <b style="color:#0B0E11">4.00 to 4.25%</b>, back where it was in Sep 2025. The vote was 12 to 0.</div>${rateChart()}`,
  `<div class="k">Bitcoin around the decision · UTC+8</div><div class="h">Up into it.<br>Down on it.</div>
   <div class="tbl">${[['Dec 9, 20:00', '$48,583', ''], ['Dec 10, 03:00 · decision', '$50,919', '+4.8%'], ['03:35 · low', '$49,123', '−3.5%'], ['08:35', '$50,093', '−1.6%']].map(([a, b, c]) => `<div class="tr" style="grid-template-columns:1fr 240px 170px;padding:44px 0"><div class="a" style="font-size:38px">${a}</div><div class="b" style="text-align:right">${b}</div><div class="b ${c.startsWith('+') ? 'g' : 'r'}" style="text-align:right">${c}</div></div>`).join('')}</div>
   <div class="s" style="margin-top:36px">Bitcoin climbed 4.8% in the 7 hours before the decision, then gave back 3.5% in 35 minutes. Changes are vs the row above, last row vs the decision.</div>`,
  `<div class="k">In the Fed's own words · Dec 9</div><div class="h" style="margin-bottom:40px">Why they hiked.</div>
   ${['Inflation remains elevated.', 'Economic activity is expanding at a strong pace.', 'Job gains have kept pace with the workforce.'].map(q => `<div style="border-left:8px solid #B8F26A;padding:18px 0 18px 34px;margin-bottom:34px;font-weight:800;font-size:58px;letter-spacing:-2px;line-height:1.1">“${q}”</div>`).join('')}
   <div style="margin-top:auto;background:#0B0E11;color:#fff;border-radius:24px;padding:40px 44px"><div style="font-weight:800;font-size:44px;letter-spacing:-1.4px;line-height:1.15">Yesterday: 1 in 3 Fed days<br>moved Bitcoin 3%+.<br><span style="color:#B8F26A">This one: −3.5% in 35 minutes.</span></div><div style="font-weight:600;font-size:28px;color:rgba(255,255,255,.75);margin-top:16px">Futures trading is high risk. Not financial advice.</div></div>`,
]};

// slip deck (Dec 11): Hotcoin 101 on market vs limit orders and slippage.
// Sources: Hotcoin public order books, api.hotcoinfin.com/v1/depth?symbol=<pair>&step=0 (100 levels a side), snapshot
//   timestamps 1796949311-1796949312 = Dec 11, 2026 08:35 UTC+8, saved in linkedin/carousels/data/hotcoin-depth-2026-12-11.json.
//   Extra cost = order size minus (coins received x best ask), walking the ask side, no fees. 1,000,000 USDT market buy:
//   BTC 1.12 (0.0001%), ETH 16.04 (0.0016%), SOL 330.32 (0.033%), XRP 994.42 (0.0995%), DOGE 3,499.90 (0.35%).
//   100,000 USDT: BTC, ETH, SOL, XRP 0.00 (filled inside the best ask), DOGE 52.40. Spreads: BTC 0.03 (46,887.74/46,887.77),
//   ETH 0.05, SOL 0.03, XRP 0.0005, DOGE 0.00003. Slide 2 order book is illustrative (made-up coin, round numbers).
//   Coin logos: CoinGecko /coins/markets image field (linkedin/singles/src).
const SLIP_EX = [[1.000, 3000], [1.002, 3000], [1.005, 2000], [1.010, 5000]];
const slipEx = () => { let rem = 10000, qty = 0; const rows = SLIP_EX.map(([p, v]) => { const f = Math.min(rem, v); rem -= f; qty += f / p; return [p, v, f]; });
  return {rows, qty, extra: 10000 - qty * SLIP_EX[0][0], avg: 10000 / qty}; };
const SLIP_REAL = [['bitcoin.png', 'Bitcoin', 'BTC', 1.12], ['ethereum.png', 'Ether', 'ETH', 16.04], ['solana.png', 'Solana', 'SOL', 330.32], ['ripple.png', 'XRP', 'XRP', 994.42], ['dogecoin.png', 'Dogecoin', 'DOGE', 3499.90]];
const COINLOGO = (f) => b64(`${ROOT}/linkedin/singles/src/${f}`, f.endsWith('.jpg') ? 'image/jpeg' : 'image/png');
const darkCard = (t, b, c, hi) => `<div style="flex:1;border-radius:24px;padding:40px 36px;${hi ? 'background:#B8F26A;color:#0B0E11' : 'border:2px solid rgba(242,244,239,.35)'}"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:22px;letter-spacing:3px">${t}</div><div style="font-weight:800;font-size:66px;letter-spacing:-2.4px;line-height:1.05;margin-top:24px">${b}</div><div style="font-weight:600;font-size:33px;line-height:1.3;margin-top:22px;opacity:.82">${c}</div></div>`;
const darkCheck = (n, t, s) => `<div style="display:flex;gap:28px;padding:40px 0;border-top:1px solid rgba(255,255,255,.18)"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:28px;color:#B8F26A;min-width:56px;padding-top:8px">${n}</div><div><div style="font-weight:800;font-size:48px;letter-spacing:-1.4px">${t}</div><div style="font-weight:600;font-size:30px;color:rgba(242,244,239,.72);margin-top:8px">${s}</div></div></div>`;
const mono = (sz, col) => `font-family:'JetBrains Mono';font-weight:700;font-size:${sz}px;${col ? `color:${col};` : ''}`;
const SLIP_DECK = {cover: `${ROOT}/linkedin/covers/out/fri-slip.png`, slides: [
  `<div class="k">The basics</div><div class="h">Two ways to buy.</div>
   <div style="display:flex;gap:28px;margin-top:56px">${darkCard('MARKET ORDER', 'Buy now.', 'Fills right away at the best prices sellers offer. Your average price can drift as it fills.', 1)}${darkCard('LIMIT ORDER', 'Buy at your price.', 'Fills only at your price or better. It can wait, or never fill.', 0)}</div>
   <div style="margin-top:auto">
     <div style="${mono(20, 'rgba(242,244,239,.6)')}letter-spacing:4px">BTC/USDT ON HOTCOIN · DEC 11, 08:35 UTC+8</div>
     <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;margin-top:22px">
       <div style="background:rgba(45,189,133,.16);border-left:8px solid #2DBD85;border-radius:12px;padding:24px 28px"><div style="${mono(20, '#2DBD85')}letter-spacing:3px">BEST BUY ORDER</div><div style="${mono(40)}margin-top:8px">$46,887.74</div></div>
       <div style="text-align:center"><div style="${mono(20, '#B8F26A')}letter-spacing:3px">SPREAD</div><div style="font-weight:900;font-size:58px;letter-spacing:-2px;color:#B8F26A">3¢</div></div>
       <div style="background:rgba(246,70,93,.16);border-right:8px solid #F6465D;border-radius:12px;padding:24px 28px;text-align:right"><div style="${mono(20, '#F6465D')}letter-spacing:3px">BEST SELL ORDER</div><div style="${mono(40)}margin-top:8px">$46,887.77</div></div></div>
     <div class="s" style="font-size:32px">A market buy starts at the best sell order. If that order is too small, it moves on to the next one.</div></div>`,
  (() => { const e = slipEx(); return `<div class="k">Example · buy 10,000 USDT of a small coin</div><div class="h">How a market<br>order fills.</div>
   <div style="margin-top:50px;${mono(20, 'rgba(242,244,239,.6)')}letter-spacing:3px;display:grid;grid-template-columns:200px 1fr 200px;gap:24px"><span>PRICE</span><span>SELL ORDERS ON THE BOOK</span><span style="text-align:right">YOU TAKE</span></div>
   ${e.rows.map(([p, v, f]) => `<div style="display:grid;grid-template-columns:200px 1fr 200px;gap:24px;align-items:center;padding:20px 0;border-bottom:1px solid rgba(255,255,255,.14)">
     <div style="${mono(38, '#F6465D')}">${p.toFixed(3)}</div>
     <div style="position:relative;height:54px;background:rgba(242,244,239,.08);border-radius:8px;width:${v / 5000 * 70}%"><div style="position:absolute;left:0;top:0;bottom:0;width:${f / v * 100}%;background:#B8F26A;border-radius:8px"></div><div style="position:absolute;left:calc(100% + 14px);top:10px;${mono(26, 'rgba(242,244,239,.6)')}white-space:nowrap">$${v.toLocaleString('en-US')}</div></div>
     <div style="${mono(34, f ? '#B8F26A' : 'rgba(242,244,239,.4)')}text-align:right">${f ? '$' + f.toLocaleString('en-US') : '-'}</div></div>`).join('')}
   <div class="s" style="font-size:32px;margin-top:34px">Your order takes the cheapest sell orders first, then the next price up. The more levels it eats, the worse your average.</div>
   <div style="margin-top:auto;display:flex;gap:28px;align-items:flex-end">
     <div style="flex:1"><div style="${mono(20, 'rgba(242,244,239,.6)')}letter-spacing:3px">BEST PRICE</div><div style="${mono(52)}margin-top:10px">1.000</div></div>
     <div style="flex:1"><div style="${mono(20, 'rgba(242,244,239,.6)')}letter-spacing:3px">YOUR AVERAGE</div><div style="${mono(52)}margin-top:10px">${e.avg.toFixed(4)}</div></div>
     <div style="flex:1.2;background:#F6465D;color:#fff;border-radius:20px;padding:22px 28px"><div style="${mono(20)}letter-spacing:3px">SLIPPAGE</div><div style="font-weight:900;font-size:56px;letter-spacing:-2px;margin-top:6px">$${e.extra.toFixed(2)}</div><div style="font-weight:700;font-size:24px">+${((e.avg - 1) * 100).toFixed(2)}% vs the best price</div></div></div>`; })(),
  `<div class="k">Hotcoin order books · Dec 11, 08:35 UTC+8</div><div class="h">Same $1M order.<br>Different cost.</div><div class="s">Extra paid vs the best price, for a $1,000,000 market buy.</div>
   <div style="margin-top:44px">${SLIP_REAL.map(([f, n, t, v]) => `<div style="display:grid;grid-template-columns:64px 250px 1fr;gap:22px;align-items:center;padding:20px 0;border-top:1px solid rgba(255,255,255,.14)">
     <img src="${COINLOGO(f)}" style="width:60px;height:60px;border-radius:50%;object-fit:cover"><div style="font-weight:700;font-size:38px;letter-spacing:-.8px">${n} <span style="${mono(22, 'rgba(242,244,239,.55)')}">${t}</span></div>
     <div style="display:flex;align-items:center;gap:18px"><div style="height:44px;border-radius:8px;flex:none;background:${v > 1000 ? '#F6465D' : '#B8F26A'};width:${Math.max(6, v / 3499.9 * 380)}px"></div><div style="${mono(36)}white-space:nowrap">$${v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2)}</div></div></div>`).join('')}</div>
   <div style="margin-top:auto;border-top:2px solid #B8F26A;padding-top:30px;font-weight:700;font-size:36px;letter-spacing:-.6px;line-height:1.3">At $100,000, BTC, ETH, SOL and XRP all filled at the best price: <span style="color:#B8F26A">$0 extra.</span></div>`,
  `<div class="k">Before you click buy</div><div class="h" style="margin-bottom:36px">Market or limit?</div>
   <div style="display:flex;flex-direction:column;gap:20px">${darkCheck('01', 'Market for deep books', 'Bitcoin and Ether: even $1M barely moves the price.')}${darkCheck('02', 'Limit for thin books', 'Smaller coins have fewer orders. Name your price.')}${darkCheck('03', 'Check the book first', 'The spread and the depth are on every trade page.')}</div>
   <div style="margin-top:auto;background:#B8F26A;color:#0B0E11;border-radius:24px;padding:40px 44px"><div style="font-weight:800;font-size:50px;letter-spacing:-1.6px;line-height:1.1">A new 101 every week.<br>Follow Hotcoin.</div><div style="font-weight:600;font-size:28px;margin-top:14px;opacity:.8">Data from our public order books. Not financial advice.</div></div>`,
]};

// hiring3 (Dec 14): Moledao rescan Dec 14, 2026 (linkedin/carousels/moledao-scan-2026-12-14.json): 19 listings, 17 roles.
// New (posted Dec 7 to 9, job pages read Dec 14): Senior On-chain Trading and Quantitative Backend Engineer (Perps),
// Senior Go Backend Engineer (Web3 Data Products), Senior Data Platform Architect (Web3 / On-chain Data): Shenzhen, office,
// 3 to 5 yrs, $5,000 to 10,000/month, interviews online, on site, online. Retail User Engagement Specialist and C2C BD: remote,
// 1 to 3 yrs, negotiable. SEO Site Network Specialist: remote, 1 to 3 yrs, $2,000 to 2,500. Gone since Dec 7: CEX Customer
// Service, Channel Business Operations, User Growth Operations, Operations Intern / Assistant.
const ENG = (r, what) => `<div style="padding:34px 0;border-top:1px solid rgba(255,255,255,.18)">
  <div style="font-weight:800;font-size:43px;letter-spacing:-1.1px;line-height:1.1">${r}</div>
  <div style="font-weight:600;font-size:31px;color:rgba(242,244,239,.75);margin-top:14px;line-height:1.32">${what}</div></div>`;
const NEW3 = (r, pay, what) => `<div style="padding:48px 0;border-top:1px solid rgba(255,255,255,.18)">
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:20px"><div style="font-weight:800;font-size:46px;letter-spacing:-1.2px">${r}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:28px;color:${pay.startsWith('$') ? '#B8F26A' : 'rgba(242,244,239,.75)'};white-space:nowrap">${pay}</div></div>
  <div style="font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:2px;color:rgba(242,244,239,.55);margin-top:10px">REMOTE · 1 TO 3 YEARS</div>
  <div style="font-weight:600;font-size:31px;color:rgba(242,244,239,.75);margin-top:12px;line-height:1.32">${what}</div></div>`;
const STILL = (rows) => `<div style="margin-top:34px;border-top:2px solid #B8F26A">${rows.map(([r, w, p]) => `<div style="display:grid;grid-template-columns:1fr 150px 190px;gap:20px;padding:19px 0;border-bottom:1px solid rgba(255,255,255,.14);align-items:baseline">
  <div style="font-weight:700;font-size:31px;letter-spacing:-.5px">${r}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:17px;letter-spacing:2px;color:rgba(242,244,239,.5)">${w}</div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:25px;text-align:right;color:${p.startsWith('$') || p.startsWith('¥') ? '#B8F26A' : 'rgba(242,244,239,.75)'}">${p}</div></div>`).join('')}</div>`;
const HIRING3_DECK = {cover: `${ROOT}/linkedin/covers/out/mon-hiring3.png`, slides: [
    `<div class="k">New · engineering · Shenzhen</div><div class="h" style="font-size:76px;margin-bottom:10px">Build our next<br>trading products.</div>
     <div style="font-family:'JetBrains Mono';font-weight:700;font-size:24px;letter-spacing:2px;color:#B8F26A;margin:18px 0 26px">$5K TO 10K / MONTH · 3 TO 5 YEARS · ON SITE</div>
     ${ENG('Senior On&#8209;chain Trading and Quant Backend Engineer (Perps)', 'Build our perpetuals platform: market data, orders, positions, accounts and funding.')}
     ${ENG('Senior Go Backend Engineer (Web3 Data Products)', 'APIs for markets, positions and portfolios, plus wallet login and watchlists.')}
     ${ENG('Senior Data Platform Architect (Web3 / On&#8209;chain Data)', 'Own the data platform: on-chain indexing, multi-chain data models, storage and queries.')}`,
    `<div class="k">New · remote</div><div class="h" style="font-size:76px;margin-bottom:26px">Three roles you<br>can do from anywhere.</div>
     ${NEW3('Retail User Engagement', 'Negotiable', 'Guide new users one to one through KYC, the first deposit and the first trade.')}
     ${NEW3('C2C BD', 'Negotiable', 'Recruit merchants and make fiat deposits and withdrawals smoother.')}
     ${NEW3('SEO Site Network', '$2K to 2.5K', 'Plan, build and grow our multilingual site network and its search traffic.')}`,
    `<div class="k">Still open · 11 roles</div><div class="h" style="font-size:72px">BD, operations,<br>product, interns.</div>${STILL([
      ['BD Leader', 'REMOTE', '$3K to 5K'], ['Overseas Contract BD, Europe and US', 'REMOTE', '$2K to 5K'],
      ['Futures BD', 'REMOTE', 'Negotiable'], ['Spot BD (Listing BD)', 'REMOTE', 'Negotiable'], ['C2C Business Lead', 'REMOTE', '¥12K to 30K'],
      ['Overseas Derivatives Operations', 'REMOTE', '$5K to 10K'], ['Overseas Futures Operations', 'REMOTE', 'Negotiable'],
      ['Web3 Growth Operations', 'SHENZHEN', '$3K to 5K'], ['Web3 Product Manager', 'SHENZHEN', '$3K to 5K'],
      ['Growth Operations Intern', 'REMOTE', '$200 to 500'], ['SEO and Brand Content Intern', 'REMOTE', '$500']])}`,
    `<div class="k">How to apply</div><div class="h">17 roles.<br>One link.</div><div class="s">Full descriptions and the apply button:<br><b style="color:#F2F4EF">moledao.io/companies/hotcoin/jobs</b></div>
     <div style="margin-top:auto;display:flex;gap:40px;align-items:flex-end"><img src="${b64(`${DIR}/out/hiring-qr.png`)}" style="width:300px;height:300px;border-radius:16px;background:#fff;padding:18px"><div class="s" style="margin:0 0 10px">Scan to see every role.<br>Or DM us here on LinkedIn.<br><span style="font-size:28px;color:rgba(242,244,239,.6)">Monthly pay, as listed on Moledao.</span></div></div>`,
  ]};
const DECKS = {
  hiring3: HIRING3_DECK,
  slip: SLIP_DECK,
  fedhike: FEDHIKE_DECK,
  fed: FED_DECK,
  fear: FEAR_DECK,
  hiring2: HIRING2_DECK,
  liq: LIQ_DECK,
  teams: {cover: `${ROOT}/linkedin/covers/out/thu-careers.png`, slides: [
    `<div class="k">Behind one screen · teams 1 to 4</div><div class="h" style="margin-bottom:56px">Keep it safe.<br>Keep it fair.</div>
     <div class="row" style="padding:46px 0"><div class="n">01</div><div class="t" style="font-size:50px">Risk<small>watches positions and liquidations around the clock</small></div></div>
     <div class="row" style="padding:46px 0"><div class="n">02</div><div class="t" style="font-size:50px">Listing research<small>checks a project before its coin goes live</small></div></div>
     <div class="row" style="padding:46px 0"><div class="n">03</div><div class="t" style="font-size:50px">Security<small>protects wallets, keys and accounts</small></div></div>
     <div class="row" style="padding:46px 0"><div class="n">04</div><div class="t" style="font-size:50px">Liquidity and BD<small>keeps order books deep so prices stay fair</small></div></div>`,
    `<div class="k">Behind one screen · teams 5 to 8</div><div class="h" style="margin-bottom:56px">Keep it running.<br>Keep it growing.</div>
     <div class="row" style="padding:46px 0"><div class="n">05</div><div class="t" style="font-size:50px">Compliance<small>licences, identity checks, local rules</small></div></div>
     <div class="row" style="padding:46px 0"><div class="n">06</div><div class="t" style="font-size:50px">Support<small>answers users 24/7, in many languages</small></div></div>
     <div class="row" style="padding:46px 0"><div class="n">07</div><div class="t" style="font-size:50px">Product and engineering<small>builds the app, the charts, the bots</small></div></div>
     <div class="row" style="padding:46px 0"><div class="n">08</div><div class="t" style="font-size:50px">Growth and operations<small>brings users in and keeps markets running</small></div></div>`,
    `<div class="k">Open now · BD and operations · 6 roles</div><div class="h" style="font-size:76px;margin-bottom:28px">Teams 4 and 8 are hiring.</div>${ROLES30([
      ['BD Leader', '$3K to 5K/mo', 'Remote'], ['Overseas Futures BD, Europe and US', '$2K to 5K/mo', 'Remote'],
      ['Channel Business Operations', '$1.6K to 2.8K/mo', 'Remote'], ['Overseas Derivatives Operations', '$5K to 10K/mo', 'Remote'],
      ['Overseas Futures Operations', 'Pay on request', 'Remote'], ['User Growth Operations', 'Pay on request', 'Remote']])}`,
    `<div class="k">Open now · product, growth, support · 7 roles</div><div class="h" style="font-size:76px;margin-bottom:28px">Teams 6, 7 and 8 too.</div>${ROLES30([
      ['Web3 Product Manager', '$3K to 5K/mo', 'Shenzhen'], ['Web3 Growth Operations', '$3K to 5K/mo', 'Shenzhen'],
      ['CEX Customer Service', '$1.2K to 2K/mo', 'Remote (CN)'], ['Brazilian Portuguese Translator', 'Part-time', 'Remote'],
      ['Operations Intern / Assistant', '$500 to 1.2K/mo', 'Remote'], ['Growth Operations Intern', '$200 to 500/mo', 'Remote'],
      ['SEO and Brand Content Intern', '$200 to 500/mo', 'Remote']])}`,
    `<div class="k">How to apply</div><div class="h">Pick your team.<br>Apply on Moledao<br>or DM us here.</div><div class="s">All 13 open roles, with full descriptions:<br><b style="color:#B8F26A">moledao.io/companies/hotcoin/jobs</b></div>
     <div style="margin-top:auto;display:flex;gap:40px;align-items:flex-end"><img src="${b64(`${DIR}/out/hiring-qr.png`)}" style="width:300px;height:300px;border-radius:16px;background:#fff;padding:18px"><div class="s" style="margin:0 0 10px">Scan to see every role.<br>Which team would you join?<br>Comment the number.</div></div>`,
  ]},

  datadesk: {cover: `${ROOT}/linkedin/covers/out/tue-datadesk.png`, white: true, slides: [
    `<div class="k">November 2026 · Bitcoin</div><div class="h">From $77,582<br>to $59,613.</div><div class="s">Lowest trade: <b style="color:#0B0E11">$55,130</b>. The second red month in a row (October: −7.2%).</div>${lineChart(BTC_NOV, 55000, 82000)}`,
    `<div class="k">Bitcoin's monthly drops of 23%+</div><div class="h">Worst month since<br>June 2022.</div>
     <div style="margin-top:44px">${DROPS.map(([m, v]) => `<div style="display:grid;grid-template-columns:190px 1fr 140px;align-items:center;gap:20px;padding:22px 0"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:28px;color:${m === 'Nov 2026' ? '#E5484D' : '#5B6168'}">${m}</div><div style="height:58px;border-radius:10px;width:${v / 37.29 * 100}%;background:${m === 'Nov 2026' ? '#E5484D' : '#D5D9DD'}"></div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:30px;text-align:right;color:${m === 'Nov 2026' ? '#E5484D' : '#0B0E11'}">−${v.toFixed(1)}%</div></div>`).join('')}</div>
     <div class="s" style="margin-top:auto">Since August 2017, only 6 months fell harder. Monthly candles, UTC.</div>`,
    `<div class="k">November 2026 · the rest of the board</div><div class="h">Altcoins fell<br>harder.</div>
     <div class="tbl"><div class="tr" style="padding:40px 0"><div class="a">Ethereum · $2,256 to $1,665</div><div class="b r">−26.2%</div></div>
     <div class="tr" style="padding:40px 0"><div class="a">XRP · $1.25 to $0.94</div><div class="b r">−24.7%</div></div>
     <div class="tr" style="padding:40px 0"><div class="a">Solana · $95.54 to $72.57</div><div class="b r">−24.0%</div></div>
     <div class="tr" style="padding:40px 0"><div class="a">Bitcoin · $77,582 to $59,613</div><div class="b r">−23.2%</div></div>
     <div class="tr" style="padding:40px 0"><div class="a">Dogecoin · $0.076 to $0.059</div><div class="b r">−21.5%</div></div></div>
     <div class="s" style="margin-top:auto">Bitcoin dominance on Dec 1: <b style="color:#0B0E11">57.6%</b> of the whole crypto market.</div>`,
    `<div class="k">Stablecoin supply · November</div><div class="num r" style="font-size:190px;margin-top:20px">−$15.5B</div><div class="h" style="font-size:60px">down to $280.4B. The second monthly drop in a row.</div>
     <div style="display:flex;align-items:flex-end;gap:34px;height:470px;margin-top:60px">${[['Sep 1', 298.85], ['Oct 1', 303.15], ['Nov 1', 295.92], ['Nov 30', 280.42]].map(([d, v], i) => `<div style="flex:1;text-align:center"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:26px;color:${i === 3 ? '#E5484D' : '#0B0E11'}">$${v.toFixed(1)}B</div><div style="height:${(v - 250) / 55 * 360}px;margin-top:10px;border-radius:10px;background:${i === 3 ? '#E5484D' : '#D5D9DD'}"></div><div style="font-family:'JetBrains Mono';font-weight:700;font-size:22px;color:#5B6168;margin-top:12px">${d}</div></div>`).join('')}</div>`,
    `<div class="k">What it tells us</div><div class="h" style="font-size:70px">Prices fell, and the stablecoin pile shrank with them.</div><div class="s">That usually means some money left crypto, instead of waiting on the sidelines for a bounce.</div>
     <div class="tbl"><div class="tr"><div class="a">Bitcoin, November</div><div class="b r">−23.2%</div></div><div class="tr"><div class="a">Stablecoin supply</div><div class="b r">−$15.5B</div></div><div class="tr"><div class="a">Bitcoin dominance, Dec 1</div><div class="b">57.6%</div></div></div>
     <div style="margin-top:auto"><div class="h" style="font-size:60px">Follow Hotcoin for the<br><span class="g">Data Desk</span> every month.</div></div>`,
  ]},

  funding: {cover: `${ROOT}/linkedin/covers/out/mon-funding.png`, white: true, slides: [
    `<div class="k">The basics</div><div class="h">Perpetual futures<br>never expire.</div><div class="s">So something has to keep their price close to the real (spot) price. That something is funding: a small payment between traders, at set times.</div>
     <svg viewBox="0 0 936 420" style="margin-top:auto;width:100%">
       <line x1="0" y1="250" x2="936" y2="250" stroke="#0B0E11" stroke-width="5"/>
       <path d="M0 250 C 120 250 160 120 280 110 S 420 230 520 236 S 700 330 800 330 S 900 260 936 252" fill="none" stroke="#17A86B" stroke-width="7"/>
       <text x="0" y="292" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#0B0E11">SPOT PRICE</text>
       <text x="300" y="96" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#17A86B">PERP ABOVE SPOT: FUNDING +</text>
       <text x="560" y="380" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#E5484D">PERP BELOW SPOT: FUNDING −</text>
     </svg>`,
    `<div class="k">Who pays whom</div><div class="h" style="margin-bottom:48px">It depends on<br>the sign.</div>
     <div style="display:flex;gap:28px"><div class="card"><div class="t g">Funding positive +</div><div class="b">Longs pay shorts.</div><div class="c">Perp trades above spot. More traders want to be long.</div></div>
     <div class="card"><div class="t r">Funding negative −</div><div class="b">Shorts pay longs.</div><div class="c">Perp trades below spot. More traders want to be short.</div></div></div>
     <svg viewBox="0 0 936 300" style="margin-top:56px;width:100%">
       <rect x="0" y="70" width="300" height="160" rx="24" fill="#E8F7EF"/><text x="150" y="168" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="56" fill="#0B0E11">LONGS</text>
       <rect x="636" y="70" width="300" height="160" rx="24" fill="#FDECEC"/><text x="786" y="168" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="56" fill="#0B0E11">SHORTS</text>
       <path d="M320 120 H600" stroke="#17A86B" stroke-width="8"/><path d="M600 104 L628 120 L600 136 Z" fill="#17A86B"/>
       <text x="468" y="100" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#17A86B">WHEN +</text>
       <path d="M616 190 H336" stroke="#E5484D" stroke-width="8"/><path d="M336 174 L308 190 L336 206 Z" fill="#E5484D"/>
       <text x="468" y="236" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#E5484D">WHEN −</text>
     </svg>
     <div class="s" style="margin-top:auto">The exchange doesn't keep it. It moves between traders.</div>`,
    `<div class="k">Worked example</div><div class="h">A normal day.</div><div class="s">Long 10,000 USDT, funding +0.01% per settlement, 3 settlements a day.</div>
     <div class="tbl"><div class="tr"><div class="a">Each settlement</div><div class="b">10,000 × 0.01% = <span class="r">1 USDT</span></div></div>
     <div class="tr"><div class="a">Per day</div><div class="b">1 × 3 = <span class="r">3 USDT</span></div></div>
     <div class="tr"><div class="a">Over 30 days</div><div class="b"><span class="r">90 USDT</span></div></div></div>
     <svg viewBox="0 0 936 220" style="margin-top:60px;width:100%">
       <line x1="20" y1="110" x2="916" y2="110" stroke="#0B0E11" stroke-width="4"/>
       ${[0, 1, 2].map(i => `<circle cx="${120 + i * 300}" cy="110" r="22" fill="#E5484D"/><text x="${120 + i * 300}" y="60" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="30" fill="#E5484D">−1 USDT</text><text x="${120 + i * 300}" y="178" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#5B6168">SETTLEMENT ${i + 1}</text>`).join('')}
     </svg>
     <div class="s" style="margin-top:auto">Small, but it is charged on your position size, not your margin.</div>`,
    `<div class="k">When a trade gets crowded</div><div class="num r" style="margin-top:20px">9%</div><div class="h" style="font-size:64px">of the position, gone in 30 days.</div>
     <div class="tbl"><div class="tr"><div class="a">Funding +0.10% per settlement</div><div class="b">10 USDT</div></div>
     <div class="tr"><div class="a">Per day (3 settlements)</div><div class="b">30 USDT</div></div>
     <div class="tr"><div class="a">Over 30 days, 10,000 USDT long</div><div class="b r">900 USDT</div></div></div>
     <svg viewBox="0 0 936 250" style="margin-top:46px;width:100%">
       <text x="0" y="40" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#5B6168">30 DAYS AT 0.01%</text><rect x="0" y="56" width="${876 * 90 / 900}" height="54" rx="8" fill="#0B0E11"/><text x="${876 * 90 / 900 + 16}" y="96" font-family="JetBrains Mono" font-weight="700" font-size="30" fill="#0B0E11">90</text>
       <text x="0" y="170" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#5B6168">30 DAYS AT 0.10%</text><rect x="0" y="186" width="800" height="54" rx="8" fill="#E5484D"/><text x="816" y="226" font-family="JetBrains Mono" font-weight="700" font-size="30" fill="#E5484D">900</text>
     </svg>
     <div class="s" style="margin-top:auto">Very high funding usually means everyone is on the same side.</div>`,
    `<div class="k">Before you open a perp</div><div class="h" style="margin-bottom:40px">Three checks.</div>
     <div class="tbl" style="margin-top:0"><div class="tr"><div class="a" style="color:#0B0E11;font-weight:700;font-size:40px">01  The rate and its sign</div></div>
     <div class="tr"><div class="a" style="color:#0B0E11;font-weight:700;font-size:40px">02  The countdown to the next settlement</div></div>
     <div class="tr"><div class="a" style="color:#0B0E11;font-weight:700;font-size:40px">03  How long you plan to hold</div></div></div>
     <div class="s" style="font-size:30px">Rates and settlement times vary by contract. Example figures, not live rates. Futures trading is high risk.</div>
     <div style="margin-top:auto"><div class="h" style="font-size:64px">Follow Hotcoin for<br>a new <span class="g">101</span> every week.</div></div>`,
  ]},
  autumn: {cover: `${ROOT}/linkedin/covers/out/fri-autumn.png`, slides: [
    {photo: 'screen.jpg', pos: '50% 40%', html: `<div class="k">September 7</div><div class="big">TradFi</div><div class="h">US stock-linked products, 24/7, with stablecoins.</div><div class="s">Trade when Wall Street sleeps, weekends included.</div>`},
    {photo: 'mbs-night.jpg', pos: '50% 35%', html: `<div class="k">October 7 to 8 · Singapore</div><div class="big">TOKEN2049</div><div class="h">Our green booth at Marina Bay Sands.</div><div class="s">Level 5, PB5-5 and PB5-6. Two days of traders, builders and football.</div>`},
    {photo: 'vault.jpg', pos: '0% 0%', zoom: 2.1, origin: '30% 8%', html: `<div class="k">October 29 · Proof of reserves</div><div class="big">105%+</div><div class="h">BTC 105%, ETH 109%, USDT 113%.</div><div class="s">Every user asset covered, with a buffer on top.</div>`},
    {photo: 'pitch.jpg', pos: '50% 30%', html: `<div class="k">November · ends Nov 29</div><div class="big">Legends</div><div class="h">The Global Legends Challenge with Ronaldinho.</div><div class="s">A limited-edition jersey, ball and gift box, plus an iPhone 18 Pro, up for grabs.</div>`},
    `<div class="k">Year 9</div><div class="h" style="font-size:96px">Same job since 2017.</div><div class="s" style="font-size:40px">Keep it safe. Keep it simple. Keep shipping.</div><div style="margin-top:auto"><div class="h" style="font-size:72px">Which one should we<br>tell you more about?<br><span style="color:#B8F26A">1, 2, 3 or 4</span></div></div>`,
  ]},
  bots: {cover: `${ROOT}/linkedin/covers/out/thu-bots.png`, slides: [
    `<div class="k">The estimate</div><div class="big" style="margin-top:40px">~2/3</div><div class="h" style="font-size:72px">of on-chain crypto trades<br>are made by bots.</div><div class="s">They come from just <b style="color:#B8F26A">1 to 3%</b> of wallets.</div>`,
    `<div class="k">Read it right</div><div class="h">It counts trades,<br>not volume.</div><div class="s">One bot can fire hundreds of small trades a minute. Each one counts once, whatever its size. So “2/3 of trades” does not mean bots move 2/3 of the money.</div>`,
    `<div class="k">Where it's highest</div><div class="big" style="margin-top:40px">80%</div><div class="h" style="font-size:72px">of Solana volume<br>can be automated.</div><div class="s">The data is on-chain, where every trade is public. Exchange order books can't be split into human and machine trades this way.</div>`,
    `<div class="k">How a bot is spotted</div><div class="h" style="margin-bottom:40px">Things no human<br>can do.</div>
     <div class="row"><div class="n">01</div><div class="t">Several trades per second<small>from the same wallet</small></div></div>
     <div class="row"><div class="n">02</div><div class="t">Buys within seconds of a listing<small>before a person could read the news</small></div></div>
     <div class="row"><div class="n">03</div><div class="t">Complex contract calls<small>many steps bundled into one move</small></div></div>`,
    `<div class="k">If you trade by hand</div><div class="h" style="margin-bottom:40px">Don't race them.<br>Out-discipline them.</div>
     <div class="row"><div class="n">01</div><div class="t">Skip the speed game<small>you won't be first to a listing</small></div></div>
     <div class="row"><div class="n">02</div><div class="t">Win on size, stops and time frame<small>where machines have no edge over you</small></div></div>
     <div class="row"><div class="n">03</div><div class="t">Automate the boring part<small>a trading bot follows your rules, every time</small></div></div>`,
    `<div class="k">Sources</div><div class="h" style="font-size:56px">Birdeye on-chain estimate, reported by BeInCrypto, Nov 2026.</div><div class="s">Full methodology is due in December 2026, so treat the numbers as an estimate. Not financial advice.</div><div style="margin-top:auto"><div class="h" style="font-size:72px">Follow Hotcoin<br>for weekly <span style="color:#B8F26A">data</span>.</div></div>`,
  ]},
  hiring: {cover: `${ROOT}/linkedin/covers/out/thu-hiring.png`, slides: [
    `<div class="k">BD and partnerships · 5 roles</div><div class="h" style="font-size:84px;margin-bottom:36px">Grow the network.</div>${jobRows(['bdlead', 'futbd', 'futbd-euus', 'spotbd', 'c2c'])}`,
    `<div class="k">Growth and operations · 3 roles</div><div class="h" style="font-size:84px;margin-bottom:36px">Grow the users.</div>${jobRows(['web3growth', 'usergrowth', 'futops'])}`,
    `<div class="k">Product, tech and media · 3 roles</div><div class="h" style="font-size:84px;margin-bottom:36px">Build and tell it.</div>${jobRows(['pm', 'cfd', 'media'])}`,
    `<div class="k">Interns, language and support · 5 roles</div><div class="h" style="font-size:84px;margin-bottom:36px">Start here.</div>${jobRows(['ai-intern', 'seo-intern', 'growth-intern', 'pt', 'cs'])}`,
    `<div class="k">How to apply</div><div class="h">Apply on Moledao<br>or DM us here.</div><div class="s">All 16 roles, with full descriptions:<br><b style="color:#B8F26A">moledao.io/companies/hotcoin/jobs</b></div>
     <div style="margin-top:auto;display:flex;gap:40px;align-items:flex-end"><img src="${b64(`${DIR}/out/hiring-qr.png`)}" style="width:300px;height:300px;border-radius:16px;background:#fff;padding:18px"><div class="s" style="margin:0 0 10px">Scan to see every open role.<br>Know someone? Tag them below.</div></div>`,
  ]},
};

const deck = process.argv[2]; const D = DECKS[deck]; if (!D) throw new Error('deck? ' + Object.keys(DECKS));
const OUT = `${DIR}/out/${deck}`; fs.mkdirSync(OUT, {recursive: true});
const total = D.slides.length + 1;
fs.copyFileSync(D.cover, `${OUT}/01.png`);
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [i, inner] of D.slides.entries()) {
  await p.setContent(typeof inner === 'object' ? photoShell(inner, i + 2, total) : D.white ? whiteShell(inner, i + 2, total) : shell(inner, i + 2, total, D.noBlob ? {cx: -3000, cx2: -3000} : i % 2 ? {cx: -120, cy: 1250, cx2: 1100, cy2: 1320} : {}), {waitUntil: 'networkidle'});
  await p.waitForSelector('body[data-done]'); await p.waitForTimeout(120);
  if (typeof inner !== 'object') { const ov = await p.evaluate(() => { const c = document.querySelector('body>div:nth-of-type(2)'); return c.scrollHeight - c.clientHeight; });
  if (ov > 2) console.warn(`slide ${i + 2}: content overflows by ${ov}px`); }
  await p.screenshot({path: `${OUT}/${String(i + 2).padStart(2, '0')}.png`});
}
await br.close();
execFileSync('python3', ['-c', `
import glob
from PIL import Image
fs=sorted(glob.glob('${OUT}/[0-9][0-9].png'))
ims=[Image.open(f).convert('RGB').resize((1080,1350),Image.LANCZOS) for f in fs]
ims[0].save('${OUT}/${deck}.pdf',save_all=True,append_images=ims[1:],resolution=144)
print(len(ims),'pages')`], {stdio: 'inherit'});
