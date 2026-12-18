// LinkedIn single image, Dec 18, 2026 21:00 UTC+8: Hotcoin 101 "Market cap only counts the coins already out" (market cap vs fully diluted).
// Sources:
//  - CoinGecko /coins/markets (vs_currency usd, top 500), fetched Dec 18, 2026, 08:35 UTC+8, saved as
//    data/cg-markets-2026-12-18-p1.json and -p2.json (last_updated 2026-12-18T00:34:58Z).
//    Share in circulation = circulating_supply / max_supply. Fully diluted value here = price x max_supply.
//    HYPE: 237.5M of 1B (23.8%), market cap $14.96B, price $62.96, fully diluted $62.96B. SUI 41.6%, ONDO 48.7%,
//    XRP 63.7%, ARB 70.0%, LINK 76.7%, BTC 95.8% (19.97M of 21M).
//  - All seven trade on Hotcoin as USDT pairs (api.hotcoinfin.com/v1/common/symbols, Dec 17).
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/fri-fdv.mjs  -> linkedin/singles/out/fri-fdv.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const img = (f) => `data:image/${f.endsWith('jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const M = Object.fromEntries([1, 2].flatMap(p => JSON.parse(fs.readFileSync(`${DIR}/data/cg-markets-2026-12-18-p${p}.json`))).map(c => [c.id, c]));
const IDS = [['hyperliquid', 'HYPE', 'hyperliquid.jpg'], ['sui', 'SUI', 'sui.png'], ['ondo-finance', 'ONDO', 'ondo-finance.png'], ['ripple', 'XRP', 'ripple.png'],
  ['arbitrum', 'ARB', 'arbitrum.jpg'], ['chainlink', 'LINK', 'chainlink.png'], ['bitcoin', 'BTC', 'bitcoin.png']];
const R = IDS.map(([id, t, logo]) => { const c = M[id]; return {t, logo, share: c.circulating_supply / c.max_supply * 100, mc: c.market_cap, fdv: c.current_price * c.max_supply}; });
const H = R[0];
console.log(R.map(r => `${r.t} ${r.share.toFixed(1)}% mc ${(r.mc / 1e9).toFixed(2)} fdv ${(r.fdv / 1e9).toFixed(2)}`));

const logoTag = (r) => r.logo && fs.existsSync(`${DIR}/src/${r.logo}`)
  ? `<img src="${img(`${DIR}/src/${r.logo}`)}" style="width:40px;height:40px;border-radius:50%">` : `<div style="width:40px"></div>`;
const rows = R.map((r, i) => `<div class="row">
  <div class="tk">${logoTag(r)}<span>${r.t}</span></div>
  <div class="trk"><div class="fill" style="width:${r.share.toFixed(1)}%;background:${i === 0 ? '#0B0E11' : '#3C4248'}"></div></div>
  <div class="pc"${i === 0 ? ' style="color:#0B0E11"' : ''}>${Math.round(r.share)}%</div></div>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.b1{font-weight:800;font-size:60px;letter-spacing:-2.3px;line-height:1.04;margin-top:22px}
.duo{display:grid;grid-template-columns:1fr 1fr;margin-top:36px;border-top:2px solid #0B0E11;border-bottom:1px solid #DADDE0}
.duo>div{padding:20px 0 18px}.duo>div+div{border-left:1px solid #DADDE0;padding-left:34px}
.dn{font-weight:900;font-size:92px;letter-spacing:-4px;line-height:.95}
.dl{font-family:'JetBrains Mono';font-weight:700;font-size:18px;color:#8A9096;margin-top:10px;letter-spacing:1px;text-transform:uppercase}
.sub{font-family:'JetBrains Mono';font-weight:700;font-size:18px;letter-spacing:2.5px;color:#8A9096;margin-top:40px}
.leg{display:flex;gap:26px;margin-top:12px;font-family:'JetBrains Mono';font-weight:700;font-size:16px;color:#5B6168;letter-spacing:1px}
.leg i{display:inline-block;width:22px;height:14px;vertical-align:-1px;margin-right:8px;border-radius:2px}
.row{display:grid;grid-template-columns:170px 1fr 110px;align-items:center;gap:0 20px;padding:20px 0;border-bottom:1px solid #EEF0F2}
.tk{display:flex;align-items:center;gap:14px;font-family:'JetBrains Mono';font-weight:700;font-size:28px}
.trk{height:30px;border-radius:4px;background:repeating-linear-gradient(135deg,#E9ECEF 0 6px,#F7F8F9 6px 12px);overflow:hidden}
.fill{height:100%}
.pc{font-weight:900;font-size:40px;letter-spacing:-1.5px;text-align:right;color:#3C4248}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">DATA AS OF DEC 18, 2026</div>
<div style="position:absolute;left:72px;right:72px;top:160px">
  <div class="k">Hotcoin 101 · market cap vs fully diluted</div>
  <div class="b1">Only ${Math.round(H.share)}% of HYPE is trading.<br><span style="color:#5B6168">Market cap counts what's out.</span></div>
  <div class="duo">
    <div><div class="dn">$${(H.mc / 1e9).toFixed(1)}B</div><div class="dl">HYPE market cap today</div></div>
    <div><div class="dn" style="color:#8A9096">$${(H.fdv / 1e9).toFixed(1)}B</div><div class="dl">If all 1B HYPE were out</div></div>
  </div>
  <div class="sub">SHARE OF MAX SUPPLY IN CIRCULATION</div>
  <div class="leg"><span><i style="background:#3C4248"></i>TRADING NOW</span><span><i style="background:repeating-linear-gradient(135deg,#D5D9DD 0 4px,#F2F3F5 4px 8px)"></i>STILL TO COME</span></div>
  <div style="margin-top:10px">${rows}</div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const bottom = await p.evaluate(() => [...document.querySelectorAll('.row')].pop().getBoundingClientRect().bottom);
if (bottom > 1290) console.warn('rows bottom at', bottom);
await p.screenshot({path: `${DIR}/out/fri-fdv.png`}); await br.close();
console.log('ok', Math.round(bottom));
