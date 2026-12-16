// PT delisting timeline card (ink + lime vertical timeline). Input JSON: {kicker, title, items:[{d, h, what, list}], out}.
// Sources (Hotcoin announcements, read 16/12): spot delisting 0G, SKR, TURBO, CFG, WAL (deposits off 2026-12-17 08:00 UTC,
// trading 2026-12-18 08:00 UTC, withdrawals until 2027-01-17 08:00 UTC); futures delisting PCVXUSDT, CARDSUSDT
// (HotcoinWillDelistSelectedPerpetualFutureson2026-12-18-2: new positions off 06:30 UTC, closed 07:00 UTC on 2026-12-18).
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/agenda_deslist.mjs <json>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const item = (r, i) => `<div class="it"><div class="dot${i === J.hot ? ' hot' : ''}"></div>
<div class="when"><b>${r.d}</b><span>${r.h}</span></div><div class="what"><b>${r.what}</b><span>${r.list}</span></div></div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;background:#0B0E11;color:#fff;font-family:'Inter Tight';position:relative}
.wrap{position:absolute;inset:0;padding:76px 80px}
.k{font:700 22px 'JetBrains Mono';letter-spacing:3px;color:#B8F26A}
.t{margin-top:24px;font-weight:800;font-size:86px;letter-spacing:-3px;line-height:1}
.t em{font-family:'Instrument Serif';font-style:italic;font-weight:400;color:#B8F26A;letter-spacing:-1px}
.tl{position:relative;margin-top:70px}
.tl:before{content:'';position:absolute;left:13px;top:18px;bottom:40px;width:2px;background:linear-gradient(#B8F26A,rgba(184,242,106,.15))}
.it{position:relative;display:flex;padding-left:62px;margin-bottom:54px}
.dot{position:absolute;left:0;top:8px;width:28px;height:28px;border-radius:50%;border:3px solid #B8F26A;background:#0B0E11}
.dot.hot{background:#B8F26A;box-shadow:0 0 0 10px rgba(184,242,106,.15)}
.when{width:230px;display:flex;flex-direction:column}.when b{font:700 34px 'JetBrains Mono';letter-spacing:-1px}.when span{font:500 24px 'JetBrains Mono';color:#9aa0a6;margin-top:6px}
.what{flex:1;display:flex;flex-direction:column}.what b{font-size:36px;font-weight:600;letter-spacing:-.5px;line-height:1.15}.what span{font:500 24px 'JetBrains Mono';color:#B8F26A;margin-top:10px;letter-spacing:1px}
.ft{position:absolute;left:80px;right:80px;bottom:66px;display:flex;justify-content:space-between;align-items:center}
.ft img{height:34px}.ft span{font:500 20px 'JetBrains Mono';letter-spacing:2px;color:#9aa0a6}
</style></head><body><div class="wrap">
<div class="k">${J.kicker}</div><div class="t">${J.title}</div>
<div class="tl">${J.items.map(item).join('')}</div></div>
<div class="ft"><img src="${L}"><span>HORÁRIO DE BRASÍLIA</span></div></body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
await pg.screenshot({path: J.out}); await br.close(); console.log('ok', J.out);
