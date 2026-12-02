// Industry-data post, art version: same stablecoin waffle as stable-waffle.mjs, on one of the designer's 17 classical
// backgrounds (social/daily/bg/set/green/NN.jpg, brand ink-to-green recolour), with the data on a dark frosted panel.
// Source: DefiLlama stablecoins.llama.fi/stablecoins (peggedUSD), pulled 2026-12-02 ~08:10 UTC (data/stables.json).
// Usage: PW_PATH=... node social/viral-tests/stable-waffle-art.mjs <bg id 01-17> [right|left]  (side where the subject sits)
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '17', SIDE = 'right'] = process.argv.slice(2);
const all = JSON.parse(fs.readFileSync(`${DIR}/data/stables.json`, 'utf8')).peggedAssets.filter(a => a.pegType === 'peggedUSD')
  .map(a => ({sym: a.symbol, gecko: a.gecko_id, v: a.circulating?.peggedUSD || 0, p: a.circulatingPrevMonth?.peggedUSD || 0})).sort((a, b) => b.v - a.v);
const T = all.reduce((s, a) => s + a.v, 0), Tp = all.reduce((s, a) => s + a.p, 0);
const PAPER = '#F2F0E8', G = '#7EC25A', OTHER = 'rgba(255,255,255,.10)';
const top = all.slice(0, 6).map((a, i) => ({...a, c: [PAPER, G, '#3E7A2C', '#9AA59C', '#6B756D', '#454D47'][i]}));
const rest = {sym: 'Others', v: T - top.reduce((s, a) => s + a.v, 0), p: Tp - top.reduce((s, a) => s + a.p, 0), c: OTHER, n: all.length - 6};
const groups = [...top, rest];
const raw = groups.map(g => 100 * g.v / T); const sq = raw.map(Math.floor); const left = 100 - sq.reduce((a, b) => a + b, 0);
raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => sq[i]++);
const cells = groups.flatMap((g, i) => Array(sq[i]).fill(g.c));
const b64 = (f, t = 'png') => fs.existsSync(f) ? `data:image/${t};base64,` + fs.readFileSync(f).toString('base64') : '';
const pct = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
const both = 100 * (top[0].v + top[1].v) / T;
const UP = '#5FD38D', DN = '#FF6B6B', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
const legend = groups.map(g => `<div style="display:grid;grid-template-columns:22px 34px 1fr auto;align-items:center;gap:12px;height:53px;border-top:1px solid ${LINE}">
  <div style="width:22px;height:22px;border-radius:4px;background:${g.c};${g.c === OTHER ? 'outline:1px solid rgba(255,255,255,.3);outline-offset:-1px' : ''}"></div>
  ${g.gecko ? `<img src="${b64(`${DIR}/logos/${g.gecko}.png`)}" style="width:30px;height:30px;border-radius:50%">` : '<div></div>'}
  <div style="font-weight:700;font-size:25px">${g.sym}${g.n ? `<span style="font-weight:500;color:${DIM};font-size:19px"> (${g.n} more coins)</span>` : ''}</div>
  <div class="m" style="text-align:right;font-size:22px"><b>$${(g.v / 1e9).toFixed(1)}B</b> <span style="color:${DIM}">${(100 * g.v / T).toFixed(1)}%</span>
   <span style="color:${g.v >= g.p ? UP : DN};font-size:17px;display:inline-block;width:78px">${pct(100 * (g.v / g.p - 1))}</span></div></div>`).join('');
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${SIDE === 'right' ? '90deg' : '270deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:560px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:780px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${SIDE === 'right' ? 'left' : 'right'}:64px;top:64px;width:620px;text-align:${SIDE === 'right' ? 'left' : 'right'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">USD STABLECOIN SUPPLY</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-5px;line-height:.9;margin-top:18px">${Math.round(both)}<span style="font-size:72px;letter-spacing:-2px"> of 100</span></div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">stablecoin dollars are<br>USDT or USDC.</div>
 <div style="font-size:25px;color:${DIM};margin-top:12px;line-height:1.35">Total supply $${(T / 1e9).toFixed(1)}B,<br>${pct(100 * (T / Tp - 1))} in 30 days (from $${(Tp / 1e9).toFixed(1)}B).</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:520px;bottom:110px;border-radius:22px;background:rgba(11,14,17,.72);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:28px 24px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM};margin-bottom:14px"><span>EACH SQUARE = 1%</span><span>SUPPLY · SHARE · 30D</span></div>
 <div style="display:grid;grid-template-columns:repeat(20,42px);grid-template-rows:repeat(5,42px);grid-auto-flow:column;gap:6px;justify-content:center">${cells.map(c => `<div style="border-radius:5px;background:${c};${c === OTHER ? 'outline:1px solid rgba(255,255,255,.22);outline-offset:-1px' : ''}"></div>`).join('')}</div>
 <div style="margin-top:22px">${legend}</div>
</div>
<div class="m" style="position:absolute;left:64px;bottom:52px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 2, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:46px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/stable-waffle-art-${BG}.png`}); await br.close();
console.log('ok', BG);
