// Industry-data post (Dec 12, 2026), art template: who earns crypto's fees, as two stacked towers.
// Data: DefiLlama api.llama.fi/overview/fees (dataType=dailyFees, total30d per protocol), pulled 2026-12-12 08:10 UTC
//   -> data/fees-groups-1212.json, data/fees-towers-1212.json. Protocols grouped by DefiLlama parentProtocol.
//   Tether $509.9M + Circle $211.2M (USDC $203.9M, USYC $7.1M, CCTP $0.2M) = $721.1M over 30 days.
//   Next 10: Polymarket $133.8M, Hyperliquid $129.7M, Pump.fun $84.5M (incl. PumpSwap), Aave $83.6M, Uniswap $57.2M,
//   Morpho $51.0M, Lido $37.1M, Fragment $33.7M, Titan Builder $32.5M, Sky $27.2M = $670.2M.
//   DefiLlama's headline total30d (all tracked fees) is $2.06B; not used on the graphic.
//   For stablecoin issuers DefiLlama's "fees" is the yield earned on reserves.
// Usage: PW_PATH=... node social/viral-tests/fees-towers-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '12', SIDE = 'right'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/fees-towers-1212.json`, 'utf8'));
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', INK = '#0B0E11', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
const m = v => `$${Math.round(v / 1e6)}M`;
const A = D.two.reduce((s, x) => s + x.v, 0), B = D.next.reduce((s, x) => s + x.v, 0);
const HMAX = 560, sc = HMAX / A, TW = 230, GAP = 3, BASE = 640;   // tower width, base line y inside panel
const LX = 70, RX = 420;
// left tower
let y = BASE, left = '';
const lc = [LIME, G], logos = [`${DIR}/assets/cg-tether.png`, `${DIR}/assets/cg-usdc.png`];
D.two.forEach((x, i) => { const h = x.v * sc; y -= h;
  left += `<div style="position:absolute;left:${LX}px;top:${y + GAP / 2}px;width:${TW}px;height:${h - GAP}px;background:${lc[i]};border-radius:8px;color:${INK};padding:16px 18px;box-sizing:border-box">
   <div style="display:flex;align-items:center;gap:10px"><img src="${b64(logos[i])}" style="width:34px;height:34px"><span style="font-weight:800;font-size:28px;letter-spacing:-.5px">${x.name}</span></div>
   <div class="m" style="font-size:24px;font-weight:700;margin-top:8px">${m(x.v)}</div></div>`; });
// right tower, labels to the right
y = BASE; let right = '', labels = '';
const shade = i => ['#5E7D52', '#55714A', '#4C6543', '#435A3C', '#3B4F35', '#34462F', '#2E3E2A', '#293725', '#253121', '#212C1E'][i];
const pos = [];
D.next.forEach((x, i) => { const h = x.v * sc; y -= h;
  right += `<div style="position:absolute;left:${RX}px;top:${y + GAP / 2}px;width:${TW}px;height:${h - GAP}px;background:${shade(i)};border-radius:5px"></div>`;
  pos.push({c: y + h / 2, x}); });
// spread labels so they never overlap (min 27px apart), top to bottom
pos.reverse(); const LH = 27; let last = -1e9;
for (const p of pos) { p.ly = Math.max(p.c, last + LH); last = p.ly; }
const shift = Math.max(0, last - (BASE - 10)); for (const p of pos) p.ly -= shift;
for (const p of pos) {
  labels += `<svg style="position:absolute;left:${RX + TW}px;top:0;overflow:visible" width="40" height="1"><path d="M4,${p.c} L22,${p.c} L34,${p.ly}" fill="none" stroke="${LINE}" stroke-width="1.5"/></svg>
  <div style="position:absolute;left:${RX + TW + 40}px;top:${p.ly - 13}px;height:26px;display:flex;align-items:center;gap:12px;white-space:nowrap">
   <span style="font-weight:700;font-size:21px">${p.x.name}</span><span class="m" style="font-size:18px;color:${DIM}">${m(p.x.v)}</span></div>`; }
const cap = (x, total, sub, col) => `<div style="position:absolute;left:${x}px;width:${TW}px;top:${BASE - total * sc - 62}px;text-align:center">
  <div class="m" style="font-size:30px;font-weight:700;color:${col}">${m(total)}</div></div>
  <div class="m" style="position:absolute;left:${x - 20}px;width:${TW + 40}px;top:${BASE + 16}px;text-align:center;font-size:15px;letter-spacing:2px;color:${DIM}">${sub}</div>`;
const chart = `<div style="position:relative;height:700px">${left}${right}${labels}
 <div style="position:absolute;left:${LX - 20}px;right:20px;top:${BASE}px;height:1px;background:${LINE}"></div>
 ${cap(LX, A, 'TETHER + CIRCLE', LIME)}${cap(RX, B, 'NEXT 10 COMBINED', PAPER)}</div>`;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right_ = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} -60px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right_ ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:440px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:540px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right_ ? 'right' : 'left'}:64px;top:64px;width:820px;text-align:${right_ ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">CRYPTO FEES · LAST 30 DAYS</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">${m(A)}</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Earned by just 2 stablecoin issuers.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">More than the next 10 protocols combined.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:470px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>FEES BY PROTOCOL · NOV 12 TO DEC 11</span><span>USD</span></div>
 <div style="margin-top:6px">${chart}</div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 12, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/fees-towers-art-${BG}.png`}); await br.close();
console.log('two', m(A), 'next10', m(B));
