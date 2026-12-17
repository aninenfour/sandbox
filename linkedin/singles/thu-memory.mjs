// LinkedIn single image, Dec 17, 2026 21:00 UTC+8: Why Hotcoin "Micron reports tonight. Storage stocks moved first."
// Sources (fetched Dec 17, 2026, 08:35 UTC+8):
//  - Hotcoin public API, market list (api.hotcoinfin.com/v1/common/symbols, saved as data/hotcoin-symbols-2026-12-17.json):
//    358 enabled spot markets: assetCategory crypto 282, us_stock 73, metal 3. MU listed as mub_usdt since Jun 15, 2026.
//  - Hotcoin public API ticker (api.hotcoinfin.com/v1/market/ticker, data/hotcoin-ticker-2026-12-17.json), 24h change:
//    mub_usdt +9.12%, sndkb_usdt +14.65%, stxb_usdt +12.68%, wdcb_usdt +12.60%. Prices not shown (token prices).
//  - Micron fiscal Q1 2027 results call: Thu Dec 17, 2026, 2:30 pm Mountain time = Fri Dec 18 05:30 UTC+8
//    (Micron press release via investors.micron.com, announced Nov 19, 2026). No company logos used (typographic tickers only).
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/thu-memory.mjs  -> linkedin/singles/out/thu-memory.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const LOGO_W = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`);

const SYM = JSON.parse(fs.readFileSync(`${DIR}/data/hotcoin-symbols-2026-12-17.json`)).data.filter(x => x.state === 'enable');
const cat = (c) => SYM.filter(x => x.assetCategory === c).length;
const NS = cat('us_stock'), NC = cat('crypto'), NM = cat('metal');
const T = Object.fromEntries(JSON.parse(fs.readFileSync(`${DIR}/data/hotcoin-ticker-2026-12-17.json`)).ticker.map(x => [x.symbol, x]));
const ROWS = [['MU', 'mub_usdt', 'Micron', 'Memory, reports tonight'], ['SNDK', 'sndkb_usdt', 'Sandisk', 'Flash memory'],
  ['STX', 'stxb_usdt', 'Seagate', 'Hard drives'], ['WDC', 'wdcb_usdt', 'Western Digital', 'Hard drives']]
  .map(([t, s, n, note]) => ({t, n, note, ch: +T[s].change}));
console.log({NS, NC, NM, rows: ROWS.map(r => r.t + ' ' + r.ch)});
const MAX = 16;

const rows = ROWS.map((r, i) => `<div class="row">
  <div class="tk">${r.t}</div>
  <div><div class="nm">${r.n}</div><div class="nt"${i === 0 ? ' style="color:#B8F26A"' : ''}>${r.note}</div></div>
  <div class="bar"><div style="width:${(r.ch / MAX * 100).toFixed(1)}%;background:${i === 0 ? '#B8F26A' : '#2DBD85'}"></div></div>
  <div class="pc"${i === 0 ? ' style="color:#B8F26A"' : ''}>+${r.ch.toFixed(1)}%</div></div>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#0B0E11;color:#fff;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#B8F26A;text-transform:uppercase}
.b1{font-weight:800;font-size:76px;letter-spacing:-3px;line-height:1.0;margin-top:22px}
.sub{font-family:'JetBrains Mono';font-weight:700;font-size:19px;letter-spacing:2.5px;color:#7D858C;margin-top:40px}
.tbl{margin-top:16px;border-top:2px solid #fff}
.row{display:grid;grid-template-columns:160px 290px 1fr 190px;align-items:center;gap:0 18px;padding:36px 0;border-bottom:1px solid #2A2F35}
.tk{font-family:'JetBrains Mono';font-weight:700;font-size:54px;letter-spacing:-1px}
.nm{font-weight:800;font-size:30px;letter-spacing:-.6px}
.nt{font-family:'JetBrains Mono';font-weight:700;font-size:17px;color:#7D858C;margin-top:6px;letter-spacing:1px;text-transform:uppercase}
.bar{height:16px;background:#1A1F24;border-radius:3px;overflow:hidden}.bar>div{height:100%;border-radius:3px}
.pc{font-weight:900;font-size:46px;letter-spacing:-1.6px;text-align:right;color:#2DBD85}
.foot{display:grid;grid-template-columns:repeat(3,1fr);margin-top:70px}
.fn{font-weight:900;font-size:92px;letter-spacing:-4px;line-height:.9}
.fl{font-family:'JetBrains Mono';font-weight:700;font-size:18px;color:#7D858C;margin-top:12px;letter-spacing:1px;text-transform:uppercase;line-height:1.4}
</style></head><body>
<img src="${LOGO_W}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#7D858C">DEC 17, 2026</div>
<div style="position:absolute;left:72px;right:72px;top:166px">
  <div class="k">Why Hotcoin · US stocks, traded with USDT</div>
  <div class="b1">Micron reports tonight.<br><span style="color:#7D858C">Storage stocks moved first.</span></div>
  <div class="sub">24H CHANGE ON HOTCOIN · DEC 17, 08:35 UTC+8</div>
  <div class="tbl">${rows}</div>
  <div class="foot">
    <div><div class="fn" style="color:#B8F26A">${NS}</div><div class="fl">US stocks<br>and ETFs</div></div>
    <div><div class="fn">${NC}</div><div class="fl">Crypto<br>markets</div></div>
    <div><div class="fn">${SYM.length}</div><div class="fl">Spot markets<br>in total</div></div>
  </div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => document.querySelector('.foot').getBoundingClientRect().bottom);
if (bottom > 1290) console.warn('foot bottom at', bottom);
await p.screenshot({path: `${DIR}/out/thu-memory.png`}); await br.close();
console.log('ok', Math.round(bottom));
