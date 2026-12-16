// PT "Termômetro Hotcoin": white data post, 4 biggest crypto gainers vs 4 biggest losers on Hotcoin (24h), BTC as headline.
// Input JSON: {stamp, btc, head, sub, up:[{t,n,p,logo}], down:[...], out}. Logos from CoinGecko only (art/news/).
// Data source: Hotcoin public ticker (api.hotcoinfin.com/v1/market/ticker), cross-checked on CoinGecko; sources in the JSON _src.
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/termometro.mjs <json>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const img = (p, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(p).toString('base64');
const L = img('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png');
const max = Math.max(...[...J.up, ...J.down].map(r => Math.abs(parseFloat(r.p.replace(',', '.')))));
const row = (r, up) => {
  const v = Math.abs(parseFloat(r.p.replace(',', '.')));
  const w = Math.max(6, (v / max) * 100);
  const c = up ? '#17A86B' : '#E5484D';
  return `<div class="row"><img class="lg" src="${img(`${DIR}/art/news/${r.logo}`)}"><div class="tk"><b>$${r.t}</b><span>${r.n}</span></div>
  <div class="bar"><i style="width:${w}%;background:${c}"></i></div><div class="pc" style="color:${c}">${up ? '+' : '−'}${r.p.replace('-', '')}%</div></div>`;
};
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;background:#fff;color:#0B0E11;font-family:'Inter Tight';position:relative}
.bg{position:absolute;inset:0;background-image:radial-gradient(#0B0E11 1.1px,transparent 1.3px);background-size:14px 14px;opacity:.045}
.wrap{position:absolute;inset:0;padding:72px 76px}
.k{font:700 22px 'JetBrains Mono';letter-spacing:3px;color:#0B0E11;opacity:.55}
.h{margin-top:26px;font-weight:800;font-size:132px;letter-spacing:-5px;line-height:.95;color:${J.btcUp ? '#17A86B' : '#E5484D'}}
.h small{font-size:58px;letter-spacing:-2px;color:#0B0E11;margin-left:14px}
.s1{margin-top:22px;font-weight:600;font-size:40px;letter-spacing:-.8px;line-height:1.15}
.s2{margin-top:8px;font-weight:500;font-size:30px;color:#6b7075;line-height:1.25}
.sec{margin-top:44px;font:700 20px 'JetBrains Mono';letter-spacing:3px;padding-bottom:12px;border-bottom:1.5px solid #0B0E11}
.row{display:flex;align-items:center;height:76px;border-bottom:1px solid #e3e5e7}
.lg{width:44px;height:44px;border-radius:50%;margin-right:18px}
.tk{width:290px;display:flex;flex-direction:column}.tk b{font-size:30px;font-weight:800;letter-spacing:-.5px}.tk span{font-size:19px;color:#6b7075;font-weight:500}
.bar{flex:1;height:18px;background:#f1f2f3;border-radius:9px;overflow:hidden;margin-right:22px}.bar i{display:block;height:100%;border-radius:9px}
.pc{width:150px;text-align:right;font:700 32px 'JetBrains Mono';letter-spacing:-1px}
.ft{position:absolute;left:76px;right:76px;bottom:62px;display:flex;justify-content:space-between;align-items:center}
.ft img{height:34px}.ft span{font:500 20px 'JetBrains Mono';letter-spacing:2px;color:#6b7075}
</style></head><body><div class="bg"></div><div class="wrap">
<div class="k">TERMÔMETRO HOTCOIN · 24H</div>
<div class="h">${J.btc}%<small>$BTC</small></div>
<div class="s1">${J.head}</div><div class="s2">${J.sub}</div>
<div class="sec">SUBIRAM MAIS</div>${J.up.map(r => row(r, true)).join('')}
<div class="sec">CAÍRAM MAIS</div>${J.down.map(r => row(r, false)).join('')}
</div><div class="ft"><img src="${L}"><span>${J.stamp}</span></div></body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
await pg.screenshot({path: J.out}); await br.close(); console.log('ok', J.out);
