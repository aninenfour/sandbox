// Industry-data post (Dec 10, 2026), art template: where DeFi's locked value sits, as a treemap of chains.
// Data: DefiLlama api.llama.fi/v2/chains (default TVL, no double counting), pulled 2026-12-10 ~08:15 UTC -> data/defi-chains-1210.json
//   Total $59.93B (426 chains listed, 282 with TVL above 0). Ethereum $32.71B = 54.6%, more than all other chains combined (45.4%).
//   Solana $4.24B, Tron $3.83B, Base $3.77B, BNB Chain $3.62B, Hyperliquid L1 $2.19B, Arbitrum $1.07B, 419 others $8.49B.
//   Context (not on the graphic): api.llama.fi/v2/historicalChainTvl, Dec 10 2025 total $117.8B, Ethereum share 58.5%.
// Usage: PW_PATH=... node social/viral-tests/defi-chains-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '02', SIDE = 'right'] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync(`${DIR}/data/defi-chains-1210.json`, 'utf8'));
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', INK = '#0B0E11', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
const T = D.total, pct = v => 100 * v / T, bn = v => `$${(v / 1e9).toFixed(v >= 1e10 ? 1 : 2)}B`;
const eth = D.top[0], rest = D.top.slice(1);
const ETH_PCT = pct(eth.tvl);
// ---- layout: Ethereum column on the left, others strip bottom-right, squarified chains top-right
const W = 944, H = 690, GAP = 6;
const ethW = Math.round(W * eth.tvl / T);
const RX = ethW + GAP, RW = W - RX, restSum = T - eth.tvl;
const othH = Math.round(H * D.others / restSum), CH = H - othH - GAP;
function squarify(items, x, y, w, h) {           // items sorted desc, {v}
  const out = []; let row = [], rest = [...items];
  const total = items.reduce((s, i) => s + i.v, 0), scale = (w * h) / total;
  const worst = (r, side) => { const s = r.reduce((a, i) => a + i.v * scale, 0); const mx = Math.max(...r.map(i => i.v * scale)), mn = Math.min(...r.map(i => i.v * scale)); return Math.max(side * side * mx / (s * s), (s * s) / (side * side * mn)); };
  while (rest.length) {
    const side = Math.min(w, h), it = rest[0];
    if (!row.length || worst([...row, it], side) <= worst(row, side)) { row.push(it); rest.shift(); continue; }
    lay(); }
  if (row.length) lay();
  function lay() { const s = row.reduce((a, i) => a + i.v * scale, 0);
    if (w >= h) { const cw = s / h; let yy = y; for (const i of row) { const ch = i.v * scale / cw; out.push({...i, x, y: yy, w: cw, h: ch}); yy += ch; } x += cw; w -= cw; }
    else { const rh = s / w; let xx = x; for (const i of row) { const cw = i.v * scale / rh; out.push({...i, x: xx, y, w: cw, h: rh}); xx += cw; } y += rh; h -= rh; }
    row = []; }
  return out;
}
const cells = squarify(rest.map(c => ({v: c.tvl, name: c.name.replace(' L1', '')})), RX, 0, RW, CH);
const shade = i => ['#3E7A2C', '#356B26', '#2E5E21', '#28521D', '#224719', '#1D3D15'][i] || '#1D3D15';
const cell = (c, i) => { const x = c.x + GAP / 2, y = c.y + GAP / 2, w = c.w - GAP, h = c.h - GAP, big = w > 150 && h > 120;
  const fs1 = big ? 26 : w > 110 ? 19 : 15, fs2 = big ? 44 : w > 110 ? 30 : 22;
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:10px;background:${shade(i)};padding:${big ? 18 : 12}px;box-sizing:border-box;overflow:hidden">
   <div style="font-weight:700;font-size:${fs1}px;letter-spacing:-.3px;line-height:1.1">${c.name}</div>
   <div style="font-weight:800;font-size:${fs2}px;letter-spacing:-1px;margin-top:6px;color:${LIME}">${pct(c.v).toFixed(1)}%</div>
   ${h > 110 ? `<div class="m" style="font-size:${big ? 16 : 13}px;color:${DIM};margin-top:4px">${bn(c.v)}</div>` : ''}</div>`; };
const tree = `<div style="position:relative;width:${W}px;height:${H}px">
 <div style="position:absolute;left:0;top:0;width:${ethW}px;height:${H}px;border-radius:12px;background:${LIME};color:${INK};padding:30px;box-sizing:border-box;position:absolute">
  <div style="font-weight:800;font-size:44px;letter-spacing:-1px">Ethereum</div>
  <div style="font-weight:800;font-size:120px;letter-spacing:-5px;line-height:1;margin-top:10px">${ETH_PCT.toFixed(1)}%</div>
  <div class="m" style="font-size:22px;margin-top:8px;opacity:.75">${bn(eth.tvl)}</div>
  <img src="${b64(DIR + '/assets/cg-ethereum.png')}" style="position:absolute;left:30px;bottom:30px;width:170px;height:170px">
 </div>
 ${cells.map((c, i) => cell(c, i)).join('')}
 <div style="position:absolute;left:${RX + GAP / 2}px;top:${CH + GAP + GAP / 2}px;width:${RW - GAP}px;height:${othH - GAP}px;border-radius:10px;background:repeating-linear-gradient(135deg,rgba(242,240,232,.07) 0 10px,rgba(242,240,232,.02) 10px 20px);border:1px solid ${LINE};padding:18px;box-sizing:border-box">
  <div style="font-weight:700;font-size:24px">All other chains</div>
  <div style="font-weight:800;font-size:40px;letter-spacing:-1px;margin-top:6px;color:${PAPER}">${pct(D.others).toFixed(1)}%</div>
  <div class="m" style="font-size:16px;color:${DIM};margin-top:4px">${bn(D.others)}</div></div>
</div>`;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} -90px/1100px auto no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:440px;height:100px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:540px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:760px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">WHERE DEFI LIVES · TVL BY CHAIN</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">${Math.round(ETH_PCT)}%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Of all DeFi value sits on Ethereum.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">More than every other chain combined.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:470px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:24px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}">
  <span>TOTAL VALUE LOCKED · ${bn(T)}</span><span>SHARE OF ALL DEFI</span></div>
 <div style="margin-top:20px">${tree}</div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 10, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/defi-chains-art-${BG}.png`}); await br.close();
console.log('total', bn(T), 'eth', ETH_PCT.toFixed(2), 'others', pct(D.others).toFixed(2), cells.map(c => `${c.name} ${Math.round(c.w)}x${Math.round(c.h)}`).join(', '));
