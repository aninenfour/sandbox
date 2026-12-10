// "Welcome $NZERO to Hotcoin" giveaway poster, visual version, 4:5 (1080x1350 @2x).
// Background: Canva AI image (generated Dec 10, 2026 at the user's request): green eco city at sunrise, cyclist on a lit bike
//   lane and an electric tram, fitting NetZero's low-carbon commuting theme. Exported from Canva as assets/canva-bg.png.
// Logos: NetZero official brand files (nzerotoken.com/assets/brand), Hotcoin: hotcoin-tradfi/public/brand.
// Rewards (same as BTH/BLZ): $500 in futures trial vouchers = 10 random UIDs x $20 + first 60 new users x $5.
// Run: PW_PATH=$(npm root -g)/playwright node social/nzero-welcome/render-visual.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BR = 'file://' + DIR + '../../hotcoin-tradfi/public/brand/';
const A = 'file://' + DIR + 'assets/';
const DEEP = '#123F36', NZ = '#198463', LIME = '#B8F26A';

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700;800&display=block">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight';background:#0b0e11}
.bg{position:absolute;left:0;top:-40px;width:1080px;height:1440px;object-fit:cover}
.tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(246,250,244,.88) 0%,rgba(246,250,244,.55) 24%,rgba(246,250,244,0) 44%,rgba(0,0,0,0) 70%,rgba(6,20,16,.55) 86%,rgba(6,20,16,.85) 100%)}
.top{position:absolute;left:0;right:0;top:54px;display:flex;justify-content:center;align-items:center;gap:22px}
.top .hc{height:42px}.top .nz{height:50px}
.top em{font:700 28px 'JetBrains Mono';color:rgba(18,63,54,.45);font-style:normal}
.k{position:absolute;left:0;right:0;top:146px;text-align:center;font:800 20px 'JetBrains Mono';letter-spacing:6px;color:${NZ}}
h1{position:absolute;left:0;right:0;top:186px;text-align:center;font:900 92px/0.98 'Inter Tight';letter-spacing:-3.5px;color:${DEEP}}
h1 span{color:${NZ}}
.amt{position:absolute;left:0;right:0;top:384px;text-align:center;font:900 208px/1 'Inter Tight';letter-spacing:-10px;color:#fff;
  text-shadow:0 6px 30px rgba(18,63,54,.45),0 2px 0 rgba(18,63,54,.25)}
.amt small{display:table;margin:6px auto 0;font:800 30px 'Inter Tight';letter-spacing:0;color:#fff;background:rgba(18,63,54,.85);padding:10px 24px;border-radius:99px;text-shadow:none}
.chips{position:absolute;left:56px;right:56px;bottom:62px;display:flex;gap:18px}
.chip{flex:1;border-radius:30px;padding:26px 28px;background:rgba(10,28,22,.62);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  box-shadow:inset 0 0 0 1.5px rgba(184,242,106,.45),0 20px 40px rgba(0,0,0,.35);color:#fff}
.chip .r{font:900 64px/1 'Inter Tight';letter-spacing:-2px;color:${LIME}}
.chip .r em{font-style:normal;font-weight:700;font-size:46px;opacity:.7;margin:0 6px}
.chip .d{font:700 26px 'Inter Tight';margin-top:10px}
.chip .s{font:800 15px 'JetBrains Mono';letter-spacing:3px;color:rgba(255,255,255,.7);margin-bottom:12px}
</style></head><body>
<img class="bg" src="${A}canva-bg.png"><div class="tint"></div>
<div class="top"><img class="hc" src="${BR}logo-official-black.png"><em>×</em><img class="nz" src="${A}NetZero_Logo_Light.svg"></div>
<div class="k">WELCOME GIVEAWAY</div>
<h1>Welcome <span>$NZERO</span><br>to Hotcoin</h1>
<div class="amt">$500<small>in futures trial vouchers</small></div>
<div class="chips">
  <div class="chip"><div class="s">LUCKY DRAW</div><div class="r">10<em>×</em>$20</div><div class="d">random winners</div></div>
  <div class="chip"><div class="s">NEW USERS</div><div class="r">60<em>×</em>$5</div><div class="d">first come, first served</div></div>
</div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/poster-visual.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + DIR + 'out/poster-visual.html', {waitUntil: 'networkidle'});
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
await p.screenshot({path: DIR + 'hotcoin-nzero-welcome.png'});
await b.close();
console.log('ok');
