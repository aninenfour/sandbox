// Industry-data post (Dec 6, 2026), art template: how far the top 12 coins sit below their all-time highs (ranked bars).
// Source: CoinGecko /coins/markets (vs USD, ath_change_percentage, ath_date), pulled 2026-12-06 ~08:10 UTC (data/markets-1206.json).
// Stablecoins, gold, wrapped/staked and exchange tokens excluded. Logos: CoinGecko image URLs.
// Usage: PW_PATH=... node social/viral-tests/ath-bars-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; import {execFileSync} from 'child_process';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '07', SIDE = 'right'] = process.argv.slice(2);
const SKIP = new Set('usdt usdc usde dai usds usd1 pyusd fdusd tusd bnb okb leo cro bgb gt wbt xaut paxg steth wsteth wbtc weeth wbeth cbbtc reth susde bsc-usd rlusd usdtb buidl usdg usdy usyc eursafo usdf btw figr_heloc'.split(' '));
const coins = JSON.parse(fs.readFileSync(`${DIR}/data/markets-1206.json`, 'utf8')).filter(c => !SKIP.has(c.symbol)).slice(0, 12)
  .sort((a, b) => b.ath_change_percentage - a.ath_change_percentage);
for (const c of coins) { const f = `${DIR}/logos/${c.id}.png`; if (!fs.existsSync(f)) try { execFileSync('curl', ['-s', '-o', f + '.img', c.image]); execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}.img').convert('RGBA').save('${f}')`]); } catch {} }
const b64 = (f, t = 'png') => fs.existsSync(f) ? `data:image/${t};base64,` + fs.readFileSync(f).toString('base64') : '';
const PAPER = '#F2F0E8', G = '#7EC25A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)', DN = '#FF6B6B';
const btc = coins.find(c => c.symbol === 'btc');
const rows = coins.map(c => { const p = -c.ath_change_percentage, isB = c.symbol === 'btc';
  return `<div style="display:grid;grid-template-columns:150px 1fr 92px;gap:14px;align-items:center;height:40px">
  <div style="display:flex;align-items:center;gap:10px;font-weight:700;font-size:21px"><img src="${b64(`${DIR}/logos/${c.id}.png`)}" style="width:24px;height:24px;border-radius:50%">${c.symbol.toUpperCase()}</div>
  <div style="height:22px;background:rgba(255,255,255,.06);border-radius:4px;position:relative"><div style="position:absolute;right:0;top:0;bottom:0;width:${p}%;background:${isB ? DN : 'rgba(255,107,107,.45)'};border-radius:4px"></div></div>
  <div class="m" style="text-align:right;font-size:19px;font-weight:700;color:${isB ? DN : PAPER}">-${p.toFixed(0)}%</div></div>`; }).join('');
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:420px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:640px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:640px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">TOP 12 COINS · DISTANCE FROM ATH</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-5px;line-height:.9;margin-top:18px;color:${DN}">-${(-btc.ath_change_percentage).toFixed(0)}%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Bitcoin is down 65% from its peak.<br>9 of the top 12 are down more.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:440px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:22px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM};margin-bottom:12px"><span>BELOW ALL-TIME HIGH</span><span>USD</span></div>
 <div style="display:grid;gap:18px">${rows}</div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 6, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/ath-bars-art-${BG}.png`}); await br.close();
console.log(coins.map(c => c.symbol + ' ' + c.ath_change_percentage.toFixed(1)).join(', '));
