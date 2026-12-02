// Industry-data post (Dec 2, 2026): USD stablecoin supply split as a 10x10 waffle (each square = 1% of supply).
// Source: DefiLlama stablecoins.llama.fi/stablecoins (peggedUSD only, circulating vs circulatingPrevMonth),
// pulled 2026-12-02 ~08:10 UTC (data/stables.json). Logos: CoinGecko image URLs (data/stable-logos.json).
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const all = JSON.parse(fs.readFileSync(`${DIR}/data/stables.json`, 'utf8')).peggedAssets.filter(a => a.pegType === 'peggedUSD')
  .map(a => ({sym: a.symbol, gecko: a.gecko_id, v: a.circulating?.peggedUSD || 0, p: a.circulatingPrevMonth?.peggedUSD || 0})).sort((a, b) => b.v - a.v);
const T = all.reduce((s, a) => s + a.v, 0), Tp = all.reduce((s, a) => s + a.p, 0);
const INK = '#0B0E11', G = '#7EC25A', OTHER = '#ECEEEA';
const top = all.slice(0, 6).map((a, i) => ({...a, c: [INK, G, '#2F6B3A', '#6E7A72', '#A3ADA6', '#C9D0CB'][i]}));
const rest = {sym: 'Others', v: T - top.reduce((s, a) => s + a.v, 0), p: Tp - top.reduce((s, a) => s + a.p, 0), c: OTHER, n: all.length - 6};
const groups = [...top, rest];
// largest-remainder rounding to exactly 100 squares
const raw = groups.map(g => 100 * g.v / T); const sq = raw.map(Math.floor); const left = 100 - sq.reduce((a, b) => a + b, 0);
raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => sq[i]++);
const cells = groups.flatMap((g, i) => Array(sq[i]).fill(g.c));
const b64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : '';
const pct = v => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
const both = 100 * (top[0].v + top[1].v) / T;
const legend = groups.map(g => `<div style="display:grid;grid-template-columns:22px 34px 1fr auto;align-items:center;gap:12px;height:62px;border-top:1px solid #ECECE8">
  <div style="width:22px;height:22px;border-radius:4px;background:${g.c};${g.c === OTHER ? 'border:1px solid #D5D9D4' : ''}"></div>
  ${g.gecko ? `<img src="${b64(`${DIR}/logos/${g.gecko}.png`)}" style="width:30px;height:30px;border-radius:50%">` : '<div></div>'}
  <div style="font-weight:700;font-size:25px">${g.sym}${g.n ? `<span style="font-weight:500;color:#8A8A85;font-size:19px"> (${g.n} more coins)</span>` : ''}</div>
  <div class="m" style="text-align:right;font-size:22px"><b>$${(g.v / 1e9).toFixed(1)}B</b> <span style="color:#8A8A85">${(100 * g.v / T).toFixed(1)}%</span>
   <span style="color:${g.v >= g.p ? '#17A86B' : '#E5484D'};font-size:17px;display:inline-block;width:78px">${pct(100 * (g.v / g.p - 1))}</span></div></div>`).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#fff;font-family:'Inter Tight';color:${INK};position:relative}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="padding:60px 64px 0">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:#6B6B66">USD STABLECOIN SUPPLY · EACH SQUARE = 1%</div>
 <div style="font-weight:800;font-size:140px;letter-spacing:-5px;line-height:.9;margin-top:16px">${Math.round(both)}<span style="font-size:70px;letter-spacing:-2px"> of 100</span></div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:14px">stablecoin dollars are USDT or USDC.</div>
 <div style="font-size:26px;color:#6B6B66;margin-top:8px">Total supply $${(T / 1e9).toFixed(1)}B, ${pct(100 * (T / Tp - 1))} in 30 days (from $${(Tp / 1e9).toFixed(1)}B).</div>
</div>
<div style="position:absolute;left:64px;top:470px;display:grid;grid-template-columns:repeat(20,42px);gap:6px;grid-auto-flow:column;grid-template-rows:repeat(5,42px)">${cells.map(c => `<div style="width:42px;height:42px;border-radius:5px;background:${c};${c === OTHER ? 'outline:1px solid #DDE1DC;outline-offset:-1px' : ''}"></div>`).join('')}</div>
<div style="position:absolute;left:64px;right:64px;top:760px">${legend}<div style="border-top:1px solid #ECECE8"></div>
 <div class="m" style="font-size:14px;letter-spacing:2px;color:#8A8A85;margin-top:10px;text-align:right">SUPPLY · SHARE · 30D</div></div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-black.png')}" style="position:absolute;right:64px;bottom:56px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(300);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/stable-waffle.png`}); await br.close();
console.log(Math.round(both), (T / 1e9).toFixed(1), (Tp / 1e9).toFixed(1), groups.map((g, i) => g.sym + ':' + sq[i]).join(' '));
