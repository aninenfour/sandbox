// New perpetual futures listing poster, 16:9 (1920x1080). Dec 8, 2026 (team missed the post; listings were already live).
// v2 (owner: "16x9, whitish bg, huge Hotcoin logo with opacity, dots; coin-shaped, more visual; no italic; ANDD green up or
// red down; DAMD logo").
// Source: internal listing sheet "2026上下架项目-各部门数据统计表" tab 12月上架 (screenshot from the owner, Dec 8):
//   Dec 8 20:00 UTC+8: AZTEC/USDT 25x, BB/USDT 50x, COLLECT/USDT 20x (crypto)
//   Dec 8 21:00 UTC+8: DAMD/USDT 20x, ANDD/USDT 20x, ANUU/USDT 20x (US stock ETFs)
// Underlyings checked Dec 8: DAMD = Defiance Daily Target 2X Short AMD ETF (defianceetfs.com/damd); ANDD = Leverage Shares
//   2x Short Anthropic Daily ETF, ANUU = 2x Long (leverageshares.com/us/anthropic-etfs).
// Logos: coins from CoinGecko image URLs (aztec, bouncebit, collect-on-fanable; homepages match the sheet links), fetched at
//   render time. Issuer marks (Defiance, Leverage Shares) supplied by the owner Dec 8, cleaned with logo-clean.py -> assets/.
// Usage: PW_PATH=... node social/listings/new-perps.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), BRAND = DIR + '/../../hotcoin-tradfi/public/brand';
const INK = '#0B0E11', LIME = '#B8F26A', G = '#7EC25A', BG = '#F3F4F0', GREY = '#6B716B', UP = '#2DBD85', DOWN = '#F6465D';
const cg = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const t = r.headers.get('content-type') || 'image/png';
  return `data:${t};base64,` + Buffer.from(await r.arrayBuffer()).toString('base64'); };
const b64 = (f, t = 'image/png') => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const LS = b64(`${DIR}/assets/leverageshares-mark.png`), DEF = b64(`${DIR}/assets/defiance-mark.png`);
const ROWS = [
  {head: 'CRYPTO', time: 'OPENED 20:00 UTC+8', items: [
    {pair: 'AZTEC', lev: 25, img: 'https://coin-images.coingecko.com/coins/images/70681/large/aztec.png'},
    {pair: 'BB', lev: 50, img: 'https://coin-images.coingecko.com/coins/images/37144/large/bb.jpeg'},
    {pair: 'COLLECT', lev: 20, img: 'https://coin-images.coingecko.com/coins/images/71291/large/collect.png'}]},
  {head: 'US STOCK ETFS', time: 'OPENED 21:00 UTC+8', items: [
    {pair: 'DAMD', lev: 20, mark: DEF, dir: -1, note: '2x short AMD'},
    {pair: 'ANDD', lev: 20, mark: LS, dir: -1, note: '2x short Anthropic'},
    {pair: 'ANUU', lev: 20, mark: LS, dir: 1, note: '2x long Anthropic'}]}];
for (const r of ROWS) for (const it of r.items) if (it.img) it.src = await cg(it.img);
const C = 196;  // coin diameter
const coin = (it) => `<div class="coin">
  <div class="edge"></div><div class="rim"></div>
  <div class="face" style="${it.src ? `background:url(${it.src}) center/cover` : 'background:radial-gradient(circle at 38% 30%,#FFFFFF,#ECEEE8 70%,#DCDFD8)'}">
   ${it.mark ? `<img src="${it.mark}" style="width:64%;height:64%;object-fit:contain">` : ''}</div>
  <div class="shine"></div>
  ${it.dir ? `<div class="badge" style="background:${it.dir > 0 ? UP : DOWN}"><svg width="26" height="22" viewBox="0 0 26 22"><path d="${it.dir > 0 ? 'M13 1 L25 21 L1 21 Z' : 'M1 1 L25 1 L13 21 Z'}" fill="#fff"/></svg></div>` : ''}
 </div>`;
const cell = (it) => `<div style="display:flex;flex-direction:column;align-items:center;width:330px">${coin(it)}
  <div style="font:800 36px 'Inter Tight';letter-spacing:-1px;margin-top:30px;color:${INK}">${it.pair}<span style="color:${GREY};font-weight:600">/USDT</span></div>
  <div class="m" style="font-size:19px;margin-top:8px;color:${GREY}">Up to <b style="color:${INK};background:${LIME};padding:2px 8px;border-radius:6px;font-size:21px">${it.lev}x</b></div>
  ${it.note ? `<div class="m" style="font-size:16px;letter-spacing:1.5px;margin-top:12px;color:${it.dir > 0 ? UP : DOWN};font-weight:700">${it.note.toUpperCase()} ETF</div>` : ''}</div>`;
const row = (r) => `<div style="margin-top:0">
  <div class="m" style="display:flex;align-items:center;gap:14px;font-size:17px;letter-spacing:3px;color:${INK};margin-left:22px">
   <i style="width:10px;height:10px;border-radius:50%;background:${G};display:inline-block"></i><b>${r.head}</b><span style="color:${GREY}">· ${r.time}</span></div>
  <div style="display:flex;margin-top:26px">${r.items.map(cell).join('')}</div></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1920px;height:1080px;background:${BG};font-family:'Inter Tight';color:${INK};position:relative;overflow:hidden}
body>*{position:absolute}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}
.coin{position:relative;width:${C}px;height:${C + 14}px}
.edge{position:absolute;left:0;top:14px;width:${C}px;height:${C}px;border-radius:50%;
 background:repeating-linear-gradient(90deg,#5E8F3E 0 3px,#7FB056 3px 6px);box-shadow:0 26px 36px -10px rgba(11,14,17,.35)}
.rim{position:absolute;left:0;top:0;width:${C}px;height:${C}px;border-radius:50%;
 background:conic-gradient(from 210deg,#F4FFE0,#B8F26A,#7EC25A,#D9F7B0,#F6FFE8,#9ED36F,#6FAE4A,#CFF59A,#F4FFE0)}
.face{position:absolute;left:13px;top:13px;width:${C - 26}px;height:${C - 26}px;border-radius:50%;display:flex;align-items:center;justify-content:center;
 box-shadow:inset 0 3px 6px rgba(11,14,17,.35),inset 0 -2px 3px rgba(255,255,255,.6)}
.shine{position:absolute;left:0;top:0;width:${C}px;height:${C}px;border-radius:50%;pointer-events:none;
 background:linear-gradient(135deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,.18) 100%)}
.badge{position:absolute;right:-6px;bottom:6px;width:62px;height:62px;border-radius:50%;border:5px solid ${BG};display:flex;align-items:center;justify-content:center;box-sizing:border-box}
</style></head><body>
<div style="inset:0;background:radial-gradient(circle,rgba(11,14,17,.16) 1.7px,transparent 2.2px) 0 0/24px 24px;
 -webkit-mask-image:radial-gradient(ellipse 60% 75% at 66% 52%,#000 20%,rgba(0,0,0,.25) 70%,transparent 100%)"></div>
<img src="${b64(BRAND + '/symbol-black.svg', 'image/svg+xml')}" style="left:640px;top:-90px;width:1260px;height:1260px;opacity:.06">
<img src="${b64(BRAND + '/logo-official-black.png')}" style="left:96px;top:86px;height:48px">
<div style="left:96px;top:268px;width:640px">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${GREY}">USDT-M PERPETUAL FUTURES</div>
 <div style="font-weight:900;font-size:124px;letter-spacing:-5px;line-height:1.02;margin-top:22px">6 new<br>perpetual<br>futures</div>
 <div style="display:inline-block;margin-top:28px;background:${LIME};padding:8px 24px 14px;border-radius:14px;font-weight:900;font-size:84px;letter-spacing:-3.5px;line-height:1">now live</div>
 <div class="m" style="font-size:20px;letter-spacing:2px;color:${INK};margin-top:44px">DEC 8, 2026 · UTC+8</div>
</div>
<div style="left:760px;top:118px;display:flex;flex-direction:column;gap:64px">${ROWS.map(row).join('')}</div>
</body></html>`;
const out = `${DIR}/out`; fs.mkdirSync(out, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(500);
const b = await p.evaluate(() => { const r = document.querySelector('body>div:last-of-type').getBoundingClientRect(); return [r.right, r.bottom].map(Math.round); });
console.log('coins block right/bottom', b);
await p.screenshot({path: `${out}/2026-12-08-new-perps-wide.png`}); await br.close();
