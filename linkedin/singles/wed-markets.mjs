// LinkedIn single image, Dec 9, 2026 13:00 UTC+8: "357 spot markets, 2 of the top 8 are gold" (Why Hotcoin / behind the scenes).
// Sources:
//  - Hotcoin public API api.hotcoinfin.com/v1/market/ticker, snapshot timestamp 1796776820 = Dec 9, 2026 08:40 UTC+8:
//    357 spot pairs (351 USDT, 5 USDC, 1 BTC). 24h quote volume rank of USDT pairs, stablecoin pairs (USDC, FDUSD) left out:
//    BTC 707.9M, ETH 185.3M, SOL 19.5M, PAXG 12.0M, XRP 11.2M, DOGE 8.3M, HYPE 7.7M, XAUT 7.3M. 24h change as returned.
//  - Coin logos: CoinGecko /coins/markets image field (linkedin/singles/src).
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/wed-markets.mjs  -> linkedin/singles/out/wed-markets.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/${f.endsWith('.jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const ROWS = [
  ['bitcoin.png', 'Bitcoin', 'BTC', 0.90], ['ethereum.png', 'Ether', 'ETH', -0.24], ['solana.png', 'Solana', 'SOL', 1.41],
  ['pax-gold.png', 'PAX Gold', 'PAXG', -0.05, 1], ['ripple.png', 'XRP', 'XRP', 0.64], ['dogecoin.png', 'Dogecoin', 'DOGE', 0.47],
  ['hyperliquid.jpg', 'Hyperliquid', 'HYPE', 3.18], ['tether-gold.png', 'Tether Gold', 'XAUT', 0.02, 1],
];
const row = ([f, name, tk, ch, gold], i) => `<div class="tr${gold ? ' gold' : ''}"><div class="rk">${String(i + 1).padStart(2, '0')}</div>
  <img src="${b64(`${DIR}/src/${f}`)}"><div class="nm">${name} <span>${tk}</span></div>${gold ? '<div class="tag">GOLD-BACKED</div>' : '<div></div>'}
  <div class="ch" style="color:${ch >= 0 ? '#17A86B' : '#E5484D'}">${ch >= 0 ? '+' : '−'}${Math.abs(ch).toFixed(2)}%</div></div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.num{font-weight:900;font-size:210px;letter-spacing:-10px;line-height:.86;margin-top:18px}
.b1{font-weight:800;font-size:54px;letter-spacing:-2px;margin-top:16px}
.b2{font-weight:700;font-size:44px;letter-spacing:-1.4px;color:#5B6168;margin-top:6px}
.b2 b{color:#B98A12}
.tbl{margin-top:44px;border-top:2px solid #0B0E11}
.tr{display:grid;grid-template-columns:56px 60px 1fr auto 150px;gap:22px;align-items:center;padding:12px 0;border-bottom:1px solid #DADDE0}
.tr.gold{background:linear-gradient(90deg,rgba(228,183,60,.16),rgba(228,183,60,0))}
.rk{font-family:'JetBrains Mono';font-weight:700;font-size:24px;color:#8A9096;padding-left:6px}
.tr img{width:56px;height:56px;border-radius:50%;object-fit:cover}
.nm{font-weight:700;font-size:38px;letter-spacing:-.8px}.nm span{font-family:'JetBrains Mono';font-weight:700;font-size:24px;color:#8A9096;letter-spacing:1px;margin-left:8px}
.tag{font-family:'JetBrains Mono';font-weight:700;font-size:18px;letter-spacing:2px;color:#8A6608;border:2px solid #D9B54A;border-radius:99px;padding:6px 14px}
.ch{font-family:'JetBrains Mono';font-weight:700;font-size:30px;text-align:right}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">DEC 9 · 08:40 UTC+8</div>
<div style="position:absolute;left:72px;right:72px;top:170px">
  <div class="k">Hotcoin spot exchange</div>
  <div class="num">357</div>
  <div class="b1">spot markets, open 24/7.</div>
  <div class="b2">And <b>2</b> of the 8 most traded are gold.</div>
  <div class="k" style="margin-top:40px;color:#5B6168">Most traded, 24h · stablecoins left out</div>
  <div class="tbl" style="margin-top:16px">${ROWS.map(row).join('')}</div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => document.querySelector('.tbl').getBoundingClientRect().bottom);
if (bottom > 1290) console.warn('table bottom at', bottom);
await p.screenshot({path: `${DIR}/out/wed-markets.png`}); await br.close();
console.log('ok', Math.round(bottom));
