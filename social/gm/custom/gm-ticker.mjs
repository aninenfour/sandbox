// GM concept (Dec 15): "GM/USDT" trading-pair card in Hotcoin UI style, 1:1. Code only, joke pair (not a real market).
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/gm-ticker.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const SYM = b64(`${DIR}/../../../hotcoin-tradfi/public/brand/symbol-official-white.png`);
const LIME = '#B8F26A', INK = '#0B0E11', UP = '#2DBD85', DIM = 'rgba(242,240,232,.55)';
// candles: a quiet night (00:00 to 07:00), then the morning breakout
let seed = 4; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const C = []; let p = 50;
for (let i = 0; i < 26; i++) { const o = p; const drift = i < 15 ? (r() - .5) * 3 : 4 + r() * 9; p = Math.max(20, o + drift); C.push({o, c: p, h: Math.max(o, p) + r() * 3, l: Math.min(o, p) - r() * 3}); }
const W = 860, H = 380, max = Math.max(...C.map(c => c.h)), min = Math.min(...C.map(c => c.l));
const Y = v => H - (v - min) / (max - min) * (H - 20) - 10, cw = W / C.length;
let svg = '';
for (let y = 0; y < 4; y++) svg += `<line x1="0" x2="${W}" y1="${H * y / 3}" y2="${H * y / 3}" stroke="rgba(255,255,255,.06)"/>`;
C.forEach((c, i) => { const x = i * cw + cw / 2, up = c.c >= c.o, col = i >= 15 ? LIME : up ? 'rgba(45,189,133,.55)' : 'rgba(246,70,93,.55)';
  svg += `<line x1="${x}" x2="${x}" y1="${Y(c.h)}" y2="${Y(c.l)}" stroke="${col}" stroke-width="2"/><rect x="${x - cw * .32}" y="${Y(Math.max(c.o, c.c))}" width="${cw * .64}" height="${Math.max(3, Math.abs(Y(c.o) - Y(c.c)))}" rx="2" fill="${col}"/>`; });
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&family=JetBrains+Mono:wght@500;700;800&display=block');
body{margin:0;width:1080px;height:1080px;background:radial-gradient(120% 90% at 80% 10%,#1a2a12 0%,${INK} 55%);font-family:'Inter Tight';color:#F2F0E8;position:relative;overflow:hidden}.m{font-family:'JetBrains Mono'}</style></head><body>
<div style="position:absolute;left:70px;right:70px;top:176px;border-radius:36px;background:rgba(20,24,28,.85);border:1px solid rgba(255,255,255,.08);box-shadow:0 40px 120px rgba(0,0,0,.6),0 0 80px rgba(184,242,106,.08);padding:44px 40px">
 <div style="display:flex;align-items:center;gap:18px">
  <div style="width:64px;height:64px;border-radius:50%;background:${LIME};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:30px;color:${INK}">gm</div>
  <div><div style="font-weight:800;font-size:44px;letter-spacing:-1px">GM<span style="color:${DIM};font-weight:600">/USDT</span></div>
   <div class="m" style="font-size:15px;letter-spacing:2px;color:${DIM};margin-top:2px">SPOT · GOOD MORNING</div></div>
  <div style="margin-left:auto;text-align:right"><div class="m" style="font-weight:800;font-size:46px;color:${LIME}">+100%</div>
   <div class="m" style="font-size:15px;letter-spacing:2px;color:${DIM}">SINCE COFFEE</div></div>
 </div>
 <div style="margin-top:34px"><svg width="${W}" height="${H}">${svg}</svg></div>
 <div class="m" style="display:flex;justify-content:space-between;margin-top:22px;font-size:17px;color:${DIM}">
  <span>24H HIGH <b style="color:#F2F0E8">FIRST SIP</b></span><span>24H LOW <b style="color:#F2F0E8">ALARM</b></span><span>VOL <b style="color:#F2F0E8">MAX</b></span></div>
</div>
<img src="${SYM}" style="position:absolute;left:70px;top:58px;height:56px">
<div style="position:absolute;left:${70 + 258 / 328 * 56 + 9}px;right:70px;top:${58 + 261 / 328 * 56 - 1}px;height:2px;background:linear-gradient(90deg,#7EC25A,rgba(126,194,90,.2))"></div>
<div style="position:absolute;left:70px;top:888px;font-weight:800;font-size:64px;letter-spacing:-2px">Buy the morning.</div>
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/../out/dec15`, {recursive: true}); await pg.screenshot({path: `${DIR}/../out/dec15/gm-ticker.jpg`, type: 'jpeg', quality: 92}); await br.close();
