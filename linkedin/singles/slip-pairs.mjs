// LinkedIn single image, order book 101 part 2: "Same 10,000 USDT. Up to $65 extra." (P3 Hotcoin 101).
// Source: Hotcoin public API, api.hotcoinfin.com/v1/depth?symbol=<pair>&step=0 (100 levels a side), read Dec 12, 2026
// 11:09 to 11:10 UTC+8. Snapshot: linkedin/carousels/data/hotcoin-depth-2026-12-12.json.
// Cost = what a 10,000 USDT market buy pays above the mid price ((best ask + best bid) / 2): half the spread plus
// walking up the ask levels. Values (USDT): BTC 0.003, ETH 0.206, BNB 0.335, DOGE 3.150, SOL 3.478, XRP 5.145,
// TRX 9.299, ADA 11.986, FLOKI 27.713, SHIB 46.368, OP 49.180, CHZ 65.424. At 100,000 USDT: BTC 0.03, CHZ 2,519.62.
// Logos: CoinGecko image field (linkedin/singles/src/*.png). Order books change every second; the date sits on the graphic.
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/slip-pairs.mjs  -> linkedin/singles/out/slip-pairs.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const snap = JSON.parse(fs.readFileSync(`${ROOT}/linkedin/carousels/data/hotcoin-depth-2026-12-12.json`, 'utf8'));
const COINS = [['btc', 'bitcoin', 'Bitcoin'], ['eth', 'ethereum', 'Ether'], ['bnb', 'binancecoin', 'BNB'], ['doge', 'dogecoin', 'Dogecoin'],
  ['sol', 'solana', 'Solana'], ['xrp', 'ripple', 'XRP'], ['trx', 'tron', 'TRON'], ['ada', 'cardano', 'Cardano'],
  ['floki', 'floki', 'FLOKI'], ['shib', 'shiba-inu', 'Shiba Inu'], ['op', 'optimism', 'Optimism'], ['chz', 'chiliz', 'Chiliz']]
  .map(([t, f, n]) => ({t: t.toUpperCase(), n, logo: b64(`${DIR}/src/${f}.png`), v: snap[`${t}_usdt`].cost_vs_mid['10000']}))
  .sort((a, b) => a.v - b.v);
const MAX = 70;
const money = (v) => v < 0.01 ? '<$0.01' : '$' + v.toFixed(2);
const col = (v) => v < 6 ? '#17A86B' : v < 20 ? '#0B0E11' : '#E5484D';
const rows = COINS.map((c) => `<div class="r">
  <img src="${c.logo}"><div class="nm">${c.n} <span>${c.t}</span></div>
  <div class="bar"><i style="width:${Math.max(c.v / MAX * 100, 0.6)}%;background:${col(c.v)}"></i></div>
  <div class="v" style="color:${col(c.v)}">${money(c.v)}</div></div>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.h1{font-weight:900;font-size:90px;letter-spacing:-4px;line-height:.96;margin-top:16px}
.h2{font-weight:900;font-size:90px;letter-spacing:-4px;line-height:.96;color:#E5484D}
.s{font-weight:700;font-size:30px;letter-spacing:-.6px;color:#5B6168;margin-top:18px;line-height:1.25}
.hd{display:grid;grid-template-columns:52px 250px 1fr 140px;gap:20px;font-family:'JetBrains Mono';font-weight:700;font-size:17px;letter-spacing:2.5px;color:#8A9096;padding-bottom:10px;border-bottom:2px solid #0B0E11}
.r{display:grid;grid-template-columns:52px 250px 1fr 140px;gap:20px;align-items:center;height:51px;border-bottom:1px solid #E4E7EA}
.r img{width:44px;height:44px;border-radius:50%;object-fit:cover}
.nm{font-weight:800;font-size:29px;letter-spacing:-.6px;white-space:nowrap}
.nm span{font-family:'JetBrains Mono';font-weight:700;font-size:17px;letter-spacing:1.5px;color:#8A9096;margin-left:6px}
.bar{height:22px;background:#F2F4F5;border-radius:3px;overflow:hidden}.bar i{display:block;height:100%;border-radius:3px}
.v{font-family:'JetBrains Mono';font-weight:700;font-size:27px;text-align:right}
.tk{display:flex;align-items:center;gap:26px;background:#0B0E11;color:#fff;border-radius:6px;padding:26px 32px}
.tk b{color:#B8F26A}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">LIVE ORDER BOOK · DEC 12, 11:10 UTC+8</div>
<div style="position:absolute;left:72px;right:72px;top:160px;bottom:64px;display:flex;flex-direction:column">
  <div class="k">Order book 101 · part 2</div>
  <div class="h1">Same 10,000 USDT.</div>
  <div class="h2">Up to $65 extra.</div>
  <div class="s">One market buy on 12 of our pairs. What it costs above the mid price.</div>
  <div style="margin-top:auto">
    <div class="hd"><span></span><span>PAIR / USDT</span><span>THINNER BOOK →</span><span style="text-align:right">EXTRA COST</span></div>
    ${rows}
  </div>
  <div class="tk" style="margin-top:30px">
    <div style="font-weight:900;font-size:40px;letter-spacing:-1.4px;line-height:1.08;flex:1">Thin book? Use a <b>limit order.</b><div style="font-weight:600;font-size:25px;letter-spacing:-.3px;color:rgba(255,255,255,.72);margin-top:8px">It fills at your price or better, or it waits.</div></div>
  </div>
</div>
</body></html>`;

const out = `${DIR}/out/slip-pairs.png`;
fs.mkdirSync(path.dirname(out), {recursive: true});
const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready);
const over = await p.evaluate(() => [...document.querySelectorAll('.nm,.v,.h1,.h2,.s,.tk')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().bottom > 1350).map((e) => e.className + ':' + e.textContent.slice(0, 30)));
const top = await p.evaluate(() => document.querySelector('.hd').getBoundingClientRect().top - document.querySelector('.s').getBoundingClientRect().bottom);
console.log('overflow', over, 'gap above table', Math.round(top));
await p.screenshot({path: out, type: 'png'}); await b.close(); console.log(out);
