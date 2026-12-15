// LinkedIn single image, Dec 15, 2026 13:00 UTC+8: "-$84B in 24 hours, 15 of our 16 biggest coins red" (Data Desk, market move).
// Sources:
//  - CoinGecko /global, updated_at 1797294365 (Dec 15, 2026 08:26 UTC+8): total market cap $1.703T, 24h change -4.69%,
//    so the 24h loss is 1.7031T / (1 - 0.0469) - 1.7031T = $83.8B. linkedin/singles/data/coingecko-global-2026-12-15.json
//  - CoinGecko /coins/markets, last_updated Dec 15, 2026 08:32 UTC+8, price_change_percentage_24h_in_currency.
//    linkedin/singles/data/coingecko-markets-2026-12-15.json
//  - The 16 coins: biggest by market cap among coins with a USDT pair on Hotcoin (api.hotcoinfin.com/v1/market/ticker,
//    Dec 15 08:34 UTC+8, linkedin/singles/data/hotcoin-ticker-2026-12-15.json); stablecoins left out.
//  - Coin logos: CoinGecko image field (linkedin/singles/src).
// No cause for the drop is claimed: no dated source found on Dec 15.
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/tue-red.mjs  -> linkedin/singles/out/tue-red.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/${f.endsWith('.jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const M = JSON.parse(fs.readFileSync(`${DIR}/data/coingecko-markets-2026-12-15.json`));
const IDS = [['bitcoin', 'BTC'], ['ethereum', 'ETH'], ['binancecoin', 'BNB'], ['ripple', 'XRP'], ['solana', 'SOL'], ['tron', 'TRX'],
  ['hyperliquid', 'HYPE'], ['zcash', 'ZEC'], ['dogecoin', 'DOGE'], ['chainlink', 'LINK'], ['cardano', 'ADA'], ['stellar', 'XLM'],
  ['bitcoin-cash', 'BCH'], ['litecoin', 'LTC'], ['near', 'NEAR'], ['avalanche-2', 'AVAX']];
const logo = (id) => { for (const e of ['.png', '.jpg']) if (fs.existsSync(`${DIR}/src/${id}${e}`)) return b64(`${DIR}/src/${id}${e}`); throw id; };
const TILES = IDS.map(([id, tk]) => { const c = M.find(x => x.id === id); return {id, tk, ch: c.price_change_percentage_24h_in_currency}; });

const tile = ({id, tk, ch}) => {
  const up = ch >= 0, t = Math.min(1, Math.abs(ch) / 9);
  const bg = up ? `rgba(23,168,107,${0.14 + 0.5 * t})` : `rgba(229,72,77,${0.10 + 0.9 * t})`;
  const dark = !up && t > 0.95;
  return `<div class="tile" style="background:${bg};color:${dark ? '#fff' : '#0B0E11'}">
    <div class="top"><img src="${logo(id)}"><span>${tk}</span></div>
    <div class="pc">${up ? '+' : '−'}${Math.abs(ch).toFixed(1)}%</div></div>`;
};

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#E5484D;text-transform:uppercase}
.num{font-weight:900;font-size:220px;letter-spacing:-11px;line-height:.86;margin-top:18px;color:#E5484D}
.b1{font-weight:800;font-size:54px;letter-spacing:-2px;margin-top:18px}
.b2{font-weight:700;font-size:42px;letter-spacing:-1.3px;color:#5B6168;margin-top:6px}
.b2 b{color:#17A86B}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:16px}
.tile{border-radius:18px;padding:18px 20px 16px;height:152px;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;gap:12px}
.top img{width:40px;height:40px;border-radius:50%;object-fit:cover;background:#fff}
.top span{font-family:'JetBrains Mono';font-weight:700;font-size:24px;letter-spacing:1px}
.pc{font-family:'JetBrains Mono';font-weight:700;font-size:40px;letter-spacing:-1px;text-align:right}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">DEC 15 · 08:30 UTC+8</div>
<div style="position:absolute;left:72px;right:72px;top:168px">
  <div class="k">Crypto market · last 24 hours</div>
  <div class="num">−$84B</div>
  <div class="b1">wiped off crypto in 24 hours.</div>
  <div class="b2">15 of our 16 biggest coins fell. Only <b>TRX</b> is up.</div>
  <div class="k" style="margin-top:42px;color:#5B6168">Our 16 biggest coins by market cap · 24h</div>
  <div class="grid">${TILES.map(tile).join('')}</div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => document.querySelector('.grid').getBoundingClientRect().bottom);
if (bottom > 1290) console.warn('grid bottom at', bottom);
await p.screenshot({path: `${DIR}/out/tue-red.png`}); await br.close();
console.log('ok', Math.round(bottom), TILES.map(t => t.tk + ' ' + t.ch.toFixed(2)).join(', '));
