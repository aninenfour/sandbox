// "Welcome $NZERO to Hotcoin" giveaway poster, 4:5 (1080x1350 @2x). Same reward mechanics as the BTH and BLZ welcome
// giveaways, new look: a transit-map poster (NetZero is a low-carbon mobility project, cycling and public transport).
// Logos: NetZero official brand files from nzerotoken.com/assets/brand (sent by the NZERO team in the Hotcoin x NZERO group, Dec 10, 2026);
//   Hotcoin: hotcoin-tradfi/public/brand. NZERO is not on CoinGecko; its whitepaper notes the ticker was used by a legacy asset,
//   so only the official brand files are used.
// Facts: Hotcoin announcement "Hotcoin Will Globally Launch NetZero (NZERO)", Dec 10, 2026: NZERO/USDT spot, launch schedule
//   to be announced separately; NZERO is an ERC-20 on Polygon PoS, 1B total supply. Colours from the NetZero logo SVG (#123F36, #198463).
// Rewards (same as BTH/BLZ, to confirm with the team): $500 in futures trial vouchers = 10 random UIDs x $20 + first 60 new users x $5.
// Run: PW_PATH=$(npm root -g)/playwright node social/nzero-welcome/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BR = 'file://' + DIR + '../../hotcoin-tradfi/public/brand/';
const A = 'file://' + DIR + 'assets/';
const DEEP = '#123F36', NZ = '#198463', LIME = '#B8F26A', INK = '#0B0E11';

// stations on the two lines (x in px inside the map card)
const L1 = [[96, 'Follow', 'both accounts'], [300, 'Like', '+ repost'], [504, 'Reply', 'with your UID']];
const L2 = [[96, 'Sign up', 'via our link'], [300, 'New user', 'first 60 only']];
const st = (x, y, a, b, c) => `<div class="st" style="left:${x}px;top:${y}px"><i style="border-color:${c}"></i><b>${a}</b><span>${b}</span></div>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&family=Instrument+Serif:ital@1&display=block">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight';background:#F3F6F0;color:${INK}}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(18,63,54,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(18,63,54,.06) 1px,transparent 1px);background-size:54px 54px;
  -webkit-mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.5) 60%,transparent 100%)}
.top{position:absolute;left:64px;right:64px;top:56px;display:flex;align-items:center;justify-content:space-between}
.logos{display:flex;align-items:center;gap:22px}
.logos .hc{height:40px}.logos .nz{height:46px}
.logos em{font:700 26px 'JetBrains Mono';color:rgba(11,14,17,.35);font-style:normal}
.tagk{font:800 17px 'JetBrains Mono';letter-spacing:3px;color:${DEEP};border:2px solid ${DEEP};border-radius:10px;padding:8px 12px}
h1{position:absolute;left:64px;top:160px;font:900 104px/0.96 'Inter Tight';letter-spacing:-4px}
h1 span{color:${NZ}}
.next{position:absolute;left:66px;top:372px;font:400 italic 46px 'Instrument Serif';color:${DEEP}}
.amt{position:absolute;left:58px;top:462px;display:flex;align-items:flex-end;gap:26px}
.amt .n{font:900 236px/0.9 'Inter Tight';letter-spacing:-12px;color:${DEEP}}
.amt .u{font:800 34px/1.12 'Inter Tight';padding-bottom:26px;letter-spacing:-.5px}
.amt .u small{display:block;font:800 17px 'JetBrains Mono';letter-spacing:3px;color:${NZ};margin-bottom:10px}
.map{position:absolute;left:48px;right:48px;top:716px;height:560px;background:#fff;border-radius:34px;box-shadow:0 24px 60px rgba(18,63,54,.14),inset 0 0 0 1.5px rgba(18,63,54,.1)}
.lh{position:absolute;left:44px;font:800 17px 'JetBrains Mono';letter-spacing:3px;display:flex;align-items:center;gap:14px}
.lh .bd{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font:900 24px 'Inter Tight';letter-spacing:0}
.line{position:absolute;height:16px;border-radius:8px}
.st{position:absolute;width:190px;margin-left:-22px}
.st i{display:block;width:44px;height:44px;border-radius:50%;background:#fff;border:9px solid}
.st b{display:block;margin-top:16px;font:800 30px 'Inter Tight';letter-spacing:-.5px}
.st span{display:block;margin-top:4px;font:600 21px 'Inter Tight';color:rgba(11,14,17,.6)}
.term{position:absolute;right:40px;width:262px;border-radius:24px;padding:22px 24px;color:#fff}
.term .k{font:800 15px 'JetBrains Mono';letter-spacing:3px;opacity:.8}
.term .r{font:900 54px/1 'Inter Tight';letter-spacing:-1.5px;margin-top:10px}
.term .r em{font-style:normal;opacity:.65;font-weight:700;font-size:40px;margin:0 4px}
.term .d{font:700 20px 'Inter Tight';margin-top:8px;opacity:.85}
.hub{position:absolute;width:64px;height:64px;border-radius:50%;background:${INK};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px #fff,0 0 0 11px ${DEEP}}
.hub img{width:34px}
.foot{position:absolute;left:64px;right:64px;top:1290px;display:flex;justify-content:space-between;font:700 22px 'Inter Tight';color:${DEEP}}
.foot b{font:800 22px 'JetBrains Mono';letter-spacing:.5px}
</style></head><body>
<div class="grid"></div>
<div class="top"><div class="logos"><img class="hc" src="${BR}logo-official-black.png"><em>×</em><img class="nz" src="${A}NetZero_Logo_Light.svg"></div><div class="tagk">WELCOME GIVEAWAY</div></div>
<h1>Welcome <span>$NZERO</span><br>to Hotcoin</h1>
<div class="next">Next stop: rewards</div>
<div class="amt"><div class="n">$500</div><div class="u"><small>TOTAL POOL</small>in futures<br>trial vouchers</div></div>
<div class="map">
  <div class="lh" style="top:40px"><div class="bd" style="background:${NZ};color:#fff">1</div><span style="color:${NZ}">LUCKY DRAW LINE</span></div>
  <div class="line" style="left:96px;width:640px;top:136px;background:${NZ}"></div>
  ${L1.map(([x, a, b]) => st(x, 122, a, b, NZ)).join('')}
  <div class="term" style="top:96px;background:${NZ}"><div class="k">10 WINNERS</div><div class="r">10<em>×</em>$20</div><div class="d">random draw</div></div>
  <div class="lh" style="top:300px"><div class="bd" style="background:${LIME};color:${DEEP}">2</div><span style="color:${DEEP}">NEW USER LINE</span></div>
  <div class="line" style="left:96px;width:640px;top:396px;background:${LIME};box-shadow:inset 0 0 0 3px rgba(18,63,54,.18)"></div>
  ${L2.map(([x, a, b]) => st(x, 382, a, b, '#8FCB3F')).join('')}
  <div class="hub" style="left:472px;top:372px"><img src="${BR}symbol-official-white.png"></div>
  <div class="term" style="top:356px;background:${DEEP}"><div class="k" style="color:${LIME};opacity:1">FIRST 60</div><div class="r" style="color:${LIME}">60<em>×</em>$5</div><div class="d">first come, first served</div></div>
</div>
<div class="foot"><span>One reward per UID</span><b>hotcoin.com/r/Collab</b></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/poster.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + DIR + 'out/poster.html', {waitUntil: 'networkidle'});
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
await p.screenshot({path: DIR + 'hotcoin-nzero-welcome-map.png'});
await b.close();
console.log('ok');
