// LinkedIn single image, Dec 18, 2026 13:00 UTC+8: Data Desk "Micron sold 4.7x more than a year ago. The stock still fell."
// Sources:
//  - Micron press release, Dec 17, 2026, "Micron Technology, Inc. Reports Record Results for the First Quarter of Fiscal 2027"
//    (investors.micron.com; text read via the GlobeNewswire copy on stocktitan.net): fiscal Q1 2027 ended Dec 3, 2026.
//    Revenue $63.61B vs $54.23B prior quarter and $13.64B a year earlier (4.66x). Non-GAAP gross margin 87.0%.
//    Fiscal Q2 2027 guidance: revenue $68.0B +/- $1.5B, gross margin about 87%.
//  - Hotcoin public API ticker (api.hotcoinfin.com/v1/market/ticker, data/hotcoin-ticker-2026-12-18.json, Dec 18 08:34 UTC+8):
//    mub_usdt last 801.36, 24h high 862.59, 24h low 782.72, 24h change -0.9%. From the high: -7.1%.
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/fri-micron.mjs  -> linkedin/singles/out/fri-micron.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const T = Object.fromEntries(JSON.parse(fs.readFileSync(`${DIR}/data/hotcoin-ticker-2026-12-18.json`)).ticker.map(x => [x.symbol, x]));
const mu = T.mub_usdt, last = +mu.last, high = +mu.high, fromHigh = (last / high - 1) * 100;
const Q = [['A year ago', 'Q1 FY26', 13.64, '$13.64B'], ['Last quarter', 'Q4 FY26', 54.23, '$54.23B'], ['This quarter', 'Q1 FY27, to Dec 3', 63.61, '$63.61B'], ['Next quarter', 'Guided, Q2 FY27', 68.0, '$68.0B', true]];
const mult = Q[2][2] / Q[0][2];
console.log({last, high, fromHigh: fromHigh.toFixed(2), mult: mult.toFixed(2)});

const MAX = 88;
const bars = Q.map(([a, b, v, lab, guide], i) => `<div class="br">
  <div class="bl"><div class="ba">${a}</div><div class="bb">${b}</div></div>
  <div class="bt"><div style="width:${(v / MAX * 100).toFixed(1)}%;${guide ? 'background:repeating-linear-gradient(135deg,#0B0E11 0 2px,transparent 2px 10px);border:2.5px solid #0B0E11' : i === 2 ? 'background:#0B0E11' : 'background:#BDB6A6'}"></div>
  <span class="bv" style="left:calc(${(v / MAX * 100).toFixed(1)}% + 14px)${i === 2 ? ';color:#0B0E11' : ''}">${lab}</span></div></div>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#F3EFE6;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#3E7A2E;text-transform:uppercase}
.hero{font-weight:900;font-size:220px;letter-spacing:-11px;line-height:.85;margin-top:26px}
.hl{font-family:'JetBrains Mono';font-weight:700;font-size:21px;letter-spacing:2.5px;color:#7A7468;margin-top:16px}
.b1{font-weight:800;font-size:56px;letter-spacing:-2px;line-height:1.06;margin-top:38px}
.bars{margin-top:40px;border-top:2px solid #0B0E11}
.br{display:grid;grid-template-columns:240px 1fr;align-items:center;padding:25px 0;border-bottom:1px solid #D9D2C3}
.ba{font-weight:800;font-size:26px;letter-spacing:-.5px}.bb{font-family:'JetBrains Mono';font-weight:700;font-size:16px;color:#8C8577;margin-top:4px;letter-spacing:.8px;text-transform:uppercase}
.bt{position:relative;height:44px}.bt>div{height:100%;border-radius:3px}
.bv{position:absolute;top:50%;transform:translateY(-50%);font-weight:900;font-size:32px;letter-spacing:-1px;color:#6E685C}
.rx{display:grid;grid-template-columns:repeat(3,1fr);margin-top:48px;background:#0B0E11;color:#fff;border-radius:6px;padding:26px 30px}
.rx>div+div{border-left:1px solid #2A2F35;padding-left:26px}
.rn{font-weight:900;font-size:50px;letter-spacing:-2px}.rl{font-family:'JetBrains Mono';font-weight:700;font-size:16px;color:#8A9096;margin-top:6px;letter-spacing:1px;text-transform:uppercase}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#7A7468">DEC 18, 2026</div>
<div style="position:absolute;left:72px;right:72px;top:160px">
  <div class="k">Data Desk · Micron results</div>
  <div class="hero">$63.6B</div>
  <div class="hl">MICRON REVENUE IN ONE QUARTER</div>
  <div class="b1">${mult.toFixed(1)}x a year ago, and a record.<br><span style="color:#7A7468">The stock still fell.</span></div>
  <div class="bars">${bars}</div>
  <div class="rx">
    <div><div class="rn">$${high.toFixed(2)}</div><div class="rl">MU 24h high on Hotcoin</div></div>
    <div><div class="rn">$${last.toFixed(2)}</div><div class="rl">After the report</div></div>
    <div><div class="rn" style="color:#F6465D">${fromHigh.toFixed(1)}%</div><div class="rl">From the high</div></div>
  </div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => document.querySelector('.rx').getBoundingClientRect().bottom);
if (bottom > 1290) console.warn('reaction bottom at', bottom);
await p.screenshot({path: `${DIR}/out/fri-micron.png`}); await br.close();
console.log('ok', Math.round(bottom));
