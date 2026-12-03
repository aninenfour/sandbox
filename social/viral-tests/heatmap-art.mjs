// Industry-data post (Dec 3, 2026), art template: return heatmap, top 20 coins by market cap x 24H / 7D / 30D / 1Y.
// Source: CoinGecko /coins/markets (vs USD, price_change_percentage=24h,7d,30d,1y), pulled 2026-12-03 ~08:10 UTC
// (data/markets-1203.json). Stablecoins, gold tokens, wrapped/staked tokens and exchange tokens excluded (WBT, BNB, OKB, LEO, CRO...).
// Logos: CoinGecko image URLs. Background: designer set green/NN.jpg (rotation in README Posted table).
// Usage: PW_PATH=... node social/viral-tests/heatmap-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; import {execFileSync} from 'child_process';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '15', SIDE = 'right'] = process.argv.slice(2);
const SKIP = new Set('usdt usdc usde dai usds usd1 pyusd fdusd tusd bnb okb leo cro bgb gt wbt xaut paxg steth wsteth wbtc weeth wbeth cbbtc reth susde bsc-usd rlusd usdtb buidl usdg usdy usyc eursafo usdf btw figr_heloc'.split(' '));
const coins = JSON.parse(fs.readFileSync(`${DIR}/data/markets-1203.json`, 'utf8')).filter(c => !SKIP.has(c.symbol)).slice(0, 20);
const K = [['24H', '24h'], ['7D', '7d'], ['30D', '30d'], ['1Y', '1y']];
const v = (c, k) => c[`price_change_percentage_${k}_in_currency`];
fs.mkdirSync(`${DIR}/logos`, {recursive: true});
for (const c of coins) { const f = `${DIR}/logos/${c.id}.png`; if (!fs.existsSync(f)) try { execFileSync('curl', ['-s', '-o', f + '.img', c.image]); execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}.img').convert('RGBA').save('${f}')`]); } catch {} }
const b64 = (f, t = 'png') => fs.existsSync(f) ? `data:image/${t};base64,` + fs.readFileSync(f).toString('base64') : '';
const PAPER = '#F2F0E8', G = '#7EC25A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
// diverging cell colour: red for losses, green for gains, intensity by size (cap 40% for short frames, 80% for 1Y)
const cell = (x, cap) => { const a = Math.min(1, Math.abs(x) / cap); const [r, g, b] = x < 0 ? [229, 72, 77] : [95, 211, 141];
  return `rgba(${r},${g},${b},${(0.14 + 0.76 * a).toFixed(2)})`; };
const caps = {'24h': 10, '7d': 20, '30d': 40, '1y': 80};
const pct = x => `${x >= 0 ? '+' : ''}${x.toFixed(1)}%`;
const green30 = coins.filter(c => v(c, '30d') > 0).length, red30 = coins.length - green30;
const green1y = coins.filter(c => v(c, '1y') > 0);
const rows = coins.map((c, i) => `<div style="display:grid;grid-template-columns:30px 190px repeat(4,1fr);gap:6px;align-items:center;height:33px">
  <div class="m" style="font-size:14px;color:${DIM}">${i + 1}</div>
  <div style="display:flex;align-items:center;gap:9px;font-weight:700;font-size:19px"><img src="${b64(`${DIR}/logos/${c.id}.png`)}" style="width:22px;height:22px;border-radius:50%">${c.symbol.toUpperCase()}</div>
  ${K.map(([, k]) => `<div class="m" style="height:29px;border-radius:5px;background:${cell(v(c, k), caps[k])};display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;color:${PAPER}">${pct(v(c, k))}</div>`).join('')}</div>`).join('');
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${SIDE === 'right' ? '90deg' : '270deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:440px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:660px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${SIDE === 'right' ? 'left' : 'right'}:64px;top:64px;width:640px;text-align:${SIDE === 'right' ? 'left' : 'right'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">TOP 20 COINS · 30-DAY RETURN</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-5px;line-height:.9;margin-top:18px">${red30}<span style="font-size:72px;letter-spacing:-2px"> of ${coins.length}</span></div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">are down over the last<br>30 days.</div>
 <div style="font-size:25px;color:${DIM};margin-top:12px;line-height:1.35">Only ${green1y.length} are up on the year:<br>${green1y.map(c => c.symbol.toUpperCase()).join(', ')}.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:440px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.74);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:20px 24px 0">
 <div class="m" style="display:grid;grid-template-columns:30px 190px repeat(4,1fr);gap:6px;font-size:14px;letter-spacing:2px;color:${DIM};margin-bottom:8px"><span></span><span>COIN</span>${K.map(([l]) => `<span style="text-align:center">${l}</span>`).join('')}</div>
 <div style="display:grid;gap:5px">${rows}</div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 3, 2026 · USD</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/heatmap-art-${BG}.png`}); await br.close();
console.log(red30, coins.length, green1y.map(c => c.symbol).join(','), coins.map(c => c.symbol).join(','));
