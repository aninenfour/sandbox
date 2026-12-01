// Industry-data post (Dec 1, 2026): BTC November vs December monthly returns, 2013 to 2026.
// Source: CoinMarketCap data-api v3.1 cryptocurrency/historical (id=1, USD, interval=30d -> calendar months),
// pulled 2026-12-01 ~08:15 UTC (data/btc-monthly.json). Return = month close / month open - 1.
// Finding: in every year November closed red (2018, 2019, 2021, 2022, 2025), December also closed red (5 of 5).
// Nov 2026: -23.1%. Small sample, history only, not a forecast.
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const q = JSON.parse(fs.readFileSync(`${DIR}/data/btc-monthly.json`, 'utf8')).data.quotes;
const r = Object.fromEntries(q.map(x => [x.timeOpen.slice(0, 7), (x.quote.close / x.quote.open - 1) * 100]));
const years = []; for (let y = 2014; y <= 2026; y++) years.push(y);   // 2013 left out: Nov +454% breaks the scale
const UP = '#17A86B', DN = '#E5484D', INK = '#0B0E11', GREY = '#8A8A85';
const CAP = 50, HALF = 150;   // bar half-width in px at +/-50%
const pct = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
const bar = v => { if (v == null) return `<div style="height:22px;display:flex;align-items:center;justify-content:center;font:700 20px 'JetBrains Mono';color:${INK}">?</div>`;
  const w = Math.min(HALF, Math.abs(v) / CAP * HALF), c = v >= 0 ? UP : DN;
  return `<div style="position:relative;height:22px"><div style="position:absolute;left:${HALF}px;top:-4px;bottom:-4px;width:1px;background:#CFCFCA"></div>
   <div style="position:absolute;top:0;height:22px;background:${c};border-radius:3px;${v >= 0 ? `left:${HALF}px` : `left:${HALF - w}px`};width:${Math.max(2, w)}px"></div></div>`; };
const row = y => { const n = r[`${y}-11`], d = r[`${y}-12`], hit = n < 0;
  return `<div style="display:grid;grid-template-columns:90px ${2 * HALF}px 96px ${2 * HALF}px 96px;align-items:center;gap:14px;height:56px;border-top:1px solid #ECECE8;${hit ? 'background:#FDF1F1' : ''};padding:0 18px;${y === 2026 ? 'background:#F4F9EF;border-top:2px solid ' + INK : ''}">
   <div class="m" style="font-size:22px;font-weight:700;color:${hit || y === 2026 ? INK : GREY}">${y}</div>
   ${bar(n)}<div class="m" style="text-align:right;font-size:20px;color:${n >= 0 ? UP : DN}">${pct(n)}</div>
   ${bar(d)}<div class="m" style="text-align:right;font-size:20px;color:${d == null ? INK : d >= 0 ? UP : DN}">${d == null ? 'Dec ?' : pct(d)}</div></div>`; };
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#fff;font-family:'Inter Tight';color:${INK};position:relative}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="padding:60px 64px 0">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:#6B6B66">BITCOIN MONTHLY RETURNS · NOVEMBER VS DECEMBER</div>
 <div style="display:flex;align-items:flex-end;gap:22px;margin-top:14px">
  <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;color:${DN}">5 of 5</div>
 </div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Every red November since 2014 was<br>followed by a red December.</div>
 <div style="font-size:26px;color:#6B6B66;margin-top:10px">November 2026 closed ${pct(r['2026-11'])}. History, not a forecast.</div>
</div>
<div style="position:absolute;left:46px;right:46px;top:450px">
 <div class="m" style="display:grid;grid-template-columns:90px ${2 * HALF}px 96px ${2 * HALF}px 96px;gap:14px;padding:0 18px 10px;font-size:15px;letter-spacing:2px;color:${GREY}">
  <div>YEAR</div><div style="text-align:center">NOVEMBER</div><div></div><div style="text-align:center">DECEMBER</div><div></div></div>
 ${years.map(row).join('')}<div style="border-top:1px solid #ECECE8"></div>
</div>
<img src="data:image/png;base64,${fs.readFileSync(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-black.png').toString('base64')}" style="position:absolute;right:64px;bottom:40px;height:28px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(300);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/btc-december.png`}); await br.close();
console.log('ok');
