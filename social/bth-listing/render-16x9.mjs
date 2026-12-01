// "$BTH/USDT almost there" listing poster, 16:9 (1920x1080 @2x), same design as render.mjs (4:5). Same layout family as social/blz-listing (Alex asked
//   "same as BLZ"), but no clock: a loading bar at ~90% with "almost there".
// Listing time: Hotcoin public API api.hotcoinfin.com/v1/common/symbols, bth_usdt listTime 1796180400000
//   = Dec 2, 2026 11:00 UTC+8, main partition, spot (checked Dec 1, 20:41 UTC+8). Page: hotcoin.com/en_US/spot/bth-usdt/
// BTH logo: supplied by the BTH team via Alex (social/bth-welcome/assets/bth-logo-src.png), transparent PNG.
// Run: PW_PATH=$(npm root -g)/playwright node social/bth-listing/render-16x9.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const f = p => 'file://' + p;
const PCT = 90;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@600;700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;position:relative;font-family:'Inter Tight';color:#fff;
 background:radial-gradient(ellipse 1100px 900px at 74% 50%,#5a0f45 0%,#2a0822 42%,#07090A 80%)}
.rays{position:absolute;left:1420px;top:540px;width:1700px;height:1700px;transform:translate(-50%,-50%);
 background:repeating-conic-gradient(from 0deg,rgba(255,79,184,.10) 0deg 5deg,transparent 5deg 15deg);
 -webkit-mask:radial-gradient(circle,#000 0 18%,transparent 52%);mask:radial-gradient(circle,#000 0 18%,transparent 52%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(#fff 1.1px,transparent 1.2px);background-size:22px 22px;opacity:.06}
.halo{position:absolute;left:1420px;top:540px;width:1100px;height:1100px;margin:-550px 0 0 -550px;border-radius:50%;
 background:radial-gradient(circle,rgba(255,60,170,.55) 0%,rgba(200,20,130,.25) 36%,rgba(120,0,80,0) 62%)}
.logo{position:absolute;left:96px;top:72px;height:44px}
.tag{position:absolute;right:96px;top:72px;font:800 19px 'JetBrains Mono';letter-spacing:4px;color:#0B0E11;background:#B8F26A;padding:10px 18px;border-radius:99px}
.coin{position:absolute;left:1420px;top:540px;width:640px;height:640px;margin:-320px 0 0 -320px;filter:drop-shadow(0 40px 60px rgba(0,0,0,.55))}
.spark{position:absolute;width:18px;height:18px;background:#B8F26A;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
.k{position:absolute;left:96px;top:220px;font:800 22px 'JetBrains Mono';letter-spacing:6px;color:#B8F26A}
h1{position:absolute;left:90px;top:262px;font:900 150px/1 'Inter Tight';letter-spacing:-5px}
h1 span{color:#ff7cc8}
.sub{position:absolute;left:96px;top:432px;font:700 44px 'Inter Tight';letter-spacing:-.5px;color:rgba(255,255,255,.9)}
.sub b{font-weight:800;color:#B8F26A}
.load{position:absolute;left:96px;width:780px;top:560px;border-radius:30px;padding:30px 34px 34px;background:linear-gradient(#171018,#0d0a0f);border:2px solid #3a2436;box-shadow:0 30px 60px rgba(0,0,0,.55)}
.row{display:flex;align-items:baseline;justify-content:space-between}
.row p{font:800 22px 'JetBrains Mono';letter-spacing:5px;color:rgba(255,255,255,.75)}
.row b{font:900 64px/1 'Inter Tight';letter-spacing:-2px;color:#B8F26A}
.track{position:relative;height:56px;margin-top:18px;border-radius:16px;background:#251a24;overflow:hidden}
.fill{position:absolute;left:0;top:0;bottom:0;width:${PCT}%;border-radius:16px;
 background:repeating-linear-gradient(-45deg,#B8F26A 0 22px,#a4e055 22px 44px);box-shadow:0 0 30px rgba(184,242,106,.55)}
.fill::after{content:'';position:absolute;right:0;top:0;bottom:0;width:6px;background:#fff;border-radius:3px;box-shadow:0 0 18px #fff}
.cta{position:absolute;left:96px;bottom:96px;display:flex}
.pill{font:800 26px 'Inter Tight';padding:18px 34px;border-radius:99px;background:#fff;color:#0B0E11}
</style></head><body>
<div class="rays"></div><div class="dots"></div><div class="halo"></div>
<img class="logo" src="${f(BRAND + 'logo-official-white.png')}">
<p class="tag">NEW LISTING</p>
<img class="coin" src="${f(DIR + 'bth-logo.png')}">
<div class="spark" style="left:1110px;top:240px"></div><div class="spark" style="left:1730px;top:780px;transform:scale(1.4)"></div><div class="spark" style="left:1740px;top:220px;transform:scale(.8)"></div><div class="spark" style="left:1100px;top:830px;transform:scale(.7)"></div>
<p class="k">SPOT TRADING · COMING SOON</p>
<h1>$BTH<span>/USDT</span></h1>
<p class="sub">Bitcoin Hunter lands on <b>Hotcoin</b></p>
<div class="load"><div class="row"><p>LOADING · ALMOST THERE</p><b>${PCT}%</b></div><div class="track"><div class="fill"></div></div></div>
<div class="cta"><span class="pill">Get ready to trade $BTH</span></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const file = DIR + 'out/listing-16x9.html';
fs.writeFileSync(file, html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 2});
await p.goto('file://' + file);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'hotcoin-bth-listing-16x9.png'});
await b.close();
console.log('done');
