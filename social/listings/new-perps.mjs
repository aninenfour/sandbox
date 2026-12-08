// New perpetual futures listing poster, 1080x1350. Dec 8, 2026 (team missed the post; listings were already live).
// Source: internal listing sheet "2026上下架项目-各部门数据统计表" tab 12月上架 (screenshot from the owner, Dec 8):
//   Dec 8 20:00 UTC+8: AZTEC/USDT 25x, BB/USDT 50x, COLLECT/USDT 20x (crypto)
//   Dec 8 21:00 UTC+8: DAMD/USDT 20x, ANDD/USDT 20x, ANUU/USDT 20x (US stock ETFs)
// Underlyings checked Dec 8: DAMD = Defiance Daily Target 2X Short AMD ETF (defianceetfs.com/damd); ANDD = Leverage Shares
//   2x Short Anthropic Daily ETF, ANUU = 2x Long (leverageshares.com/us/anthropic-etfs). No brand logos for these: text discs.
// Coin logos: CoinGecko image URLs only (aztec, bouncebit, collect-on-fanable), fetched at render time.
// Usage: PW_PATH=... node social/listings/new-perps.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = DIR + '/../..';
const LIME = '#B8F26A', G = '#7EC25A', INK = '#07090A', PAPER = '#F2F0E8', DIM = 'rgba(242,240,232,.58)', UP = '#2DBD85', DOWN = '#F6465D';
const cg = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); const t = r.headers.get('content-type') || 'image/png';
  return `data:${t};base64,` + Buffer.from(await r.arrayBuffer()).toString('base64'); };
const GROUPS = [
  {head: 'CRYPTO', time: 'OPENED DEC 8, 20:00 UTC+8', items: [
    {pair: 'AZTEC', lev: 25, img: 'https://coin-images.coingecko.com/coins/images/70681/large/aztec.png'},
    {pair: 'BB', lev: 50, img: 'https://coin-images.coingecko.com/coins/images/37144/large/bb.jpeg'},
    {pair: 'COLLECT', lev: 20, img: 'https://coin-images.coingecko.com/coins/images/71291/large/collect.png'}]},
  {head: 'US STOCK ETFS', time: 'OPENED DEC 8, 21:00 UTC+8', items: [
    {pair: 'DAMD', lev: 20, dir: -1, under: 'AMD'},
    {pair: 'ANDD', lev: 20, dir: -1, under: 'ANTHROPIC'},
    {pair: 'ANUU', lev: 20, dir: 1, under: 'ANTHROPIC'}]}];
for (const g of GROUPS) for (const it of g.items) if (it.img) it.src = await cg(it.img);
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const disc = (it) => it.src
  ? `<div class="disc"><img src="${it.src}" style="width:100%;height:100%;border-radius:50%;object-fit:cover"></div>`
  : `<div class="disc" style="background:radial-gradient(circle at 35% 30%,#1B2126,#0B0E11);display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="font:800 46px 'Inter Tight';letter-spacing:-1.5px;color:${it.dir > 0 ? UP : DOWN}">2X ${it.dir > 0 ? '▲' : '▼'}</div>
      <div class="m" style="font-size:${it.under.length > 5 ? 15 : 22}px;letter-spacing:2px;color:${PAPER};margin-top:6px">${it.under}</div>
      <div class="m" style="font-size:12px;letter-spacing:2px;color:${DIM};margin-top:4px">${it.dir > 0 ? 'LONG' : 'SHORT'} ETF</div></div>`;
const card = (it) => `<div style="display:flex;flex-direction:column;align-items:center;width:290px">${disc(it)}
  <div style="font:800 34px 'Inter Tight';letter-spacing:-.8px;margin-top:22px">${it.pair}<span style="color:${DIM};font-weight:600">/USDT</span></div>
  <div class="m" style="font-size:19px;letter-spacing:1px;margin-top:8px;color:${DIM}">Up to <b style="color:${LIME};font-size:24px">${it.lev}x</b></div></div>`;
const group = (g) => `<div style="position:relative;margin-top:40px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.1);padding:26px 30px 34px">
  <div class="m" style="display:flex;justify-content:space-between;font-size:16px;letter-spacing:3px"><span style="color:${LIME};font-weight:700">${g.head}</span><span style="color:${DIM}">${g.time}</span></div>
  <div style="display:flex;justify-content:space-between;margin-top:28px">${g.items.map(card).join('')}</div></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:${INK};font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}
.m{font-family:'JetBrains Mono'}.disc{width:168px;height:168px;border-radius:50%;padding:7px;box-sizing:border-box;background:#0B0E11;
 box-shadow:0 0 0 2px rgba(184,242,106,.55),0 0 42px rgba(126,194,90,.35),inset 0 0 0 1px rgba(255,255,255,.08)}</style></head><body>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(126,194,90,.22),transparent 70%),radial-gradient(ellipse 60% 30% at 50% 100%,rgba(126,194,90,.12),transparent 70%)"></div>
<div style="position:absolute;left:64px;right:64px;top:60px">
 <div style="display:flex;justify-content:space-between;align-items:center"><img src="${b64(ROOT + '/hotcoin-tradfi/public/brand/logo-official-white.png')}" style="height:38px">
  <span class="m" style="font-size:16px;letter-spacing:3px;color:${DIM}">USDT-M PERPETUALS</span></div>
 <div style="font-weight:800;font-size:104px;letter-spacing:-4.5px;line-height:.95;margin-top:84px">6 new perpetual<br>futures, <span style="font:italic 400 124px 'Instrument Serif';letter-spacing:-2px;color:${LIME}">now live</span></div>
 ${GROUPS.map(group).join('')}
</div>
</body></html>`;
const out = `${DIR}/out`; fs.mkdirSync(out, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(500);
const h = await p.evaluate(() => document.querySelector('body>div:last-of-type').getBoundingClientRect().bottom); console.log('content bottom', Math.round(h));
await p.screenshot({path: `${out}/2026-12-08-new-perps.png`}); await br.close();
