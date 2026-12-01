// "$BLZ/USDT opens today" listing poster, 4:5 (1080x1350 @2x). New look: night launch board with a split-flap clock.
// Listing time: Hotcoin public API api.hotcoinfin.com/v1/common/symbols, blz_usdt listTime 1796122800000
//   = Dec 1, 2026 19:00 UTC+8 (11:00 UTC). Board shows a 35-minute countdown (posted ~18:25 UTC+8, Alex's request), main partition, spot (checked Dec 1, 17:50 UTC+8). Page: hotcoin.com/en_US/spot/blz-usdt/
// BLZ logo: CoinGecko coin image (bluzo), same file as social/blz-welcome/assets/blz-original.jpg.
// Run: PW_PATH=$(npm root -g)/playwright node social/blz-listing/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const f = p => 'file://' + p;

const flap = d => `<div class="flap"><span>${d}</span></div>`;
// Paw prints drawn in SVG (Bluzo's own motif), scattered faintly in the background.
const paw = (x, y, s, r, o) => `<svg class="paw" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;transform:rotate(${r}deg);opacity:${o}" viewBox="0 0 100 100"><ellipse cx="50" cy="66" rx="24" ry="20"/><ellipse cx="22" cy="40" rx="10" ry="13"/><ellipse cx="40" cy="24" rx="10" ry="13"/><ellipse cx="60" cy="24" rx="10" ry="13"/><ellipse cx="78" cy="40" rx="10" ry="13"/></svg>`;
const paws = [[70, 300, 70, -20, .10], [930, 260, 90, 18, .10], [120, 780, 56, 12, .08], [900, 760, 64, -14, .09], [40, 560, 40, 30, .07], [990, 560, 44, -30, .07]].map(a => paw(...a)).join('');

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@600;700;800&family=Instrument+Serif:ital@1&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight';color:#fff;
 background:radial-gradient(ellipse 900px 700px at 50% 34%,#123a8a 0%,#0a1a3d 42%,#07090A 78%)}
.rays{position:absolute;left:50%;top:430px;width:1700px;height:1700px;transform:translate(-50%,-50%);
 background:repeating-conic-gradient(from 0deg,rgba(184,242,106,.10) 0deg 5deg,transparent 5deg 15deg);
 -webkit-mask:radial-gradient(circle,#000 0 18%,transparent 52%);mask:radial-gradient(circle,#000 0 18%,transparent 52%)}
.dots{position:absolute;inset:0;background-image:radial-gradient(#fff 1.1px,transparent 1.2px);background-size:22px 22px;opacity:.06}
.paw{position:absolute;fill:#7fb2ff}
.logo{position:absolute;left:60px;top:58px;height:38px}
.tag{position:absolute;right:60px;top:56px;font:800 19px 'JetBrains Mono';letter-spacing:4px;color:#0B0E11;background:#B8F26A;padding:10px 18px;border-radius:99px}
.coin{position:absolute;left:50%;top:128px;width:480px;height:480px;margin-left:-240px;border-radius:50%;
 box-shadow:0 0 0 10px #B8F26A,0 0 0 22px rgba(184,242,106,.22)}
.halo{position:absolute;left:50%;top:368px;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;background:radial-gradient(circle,rgba(70,145,255,.55) 0%,rgba(40,100,230,.28) 34%,rgba(20,60,160,0) 62%)}
.coin img{display:block;width:480px;height:480px}
.spark{position:absolute;width:18px;height:18px;background:#B8F26A;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
.k{position:absolute;left:0;right:0;top:652px;text-align:center;font:800 22px 'JetBrains Mono';letter-spacing:6px;color:#B8F26A}
h1{position:absolute;left:0;right:0;top:688px;text-align:center;font:900 132px/1 'Inter Tight';letter-spacing:-5px}
h1 span{color:#9cc4ff}
.sub{position:absolute;left:0;right:0;top:832px;text-align:center;font:700 40px 'Inter Tight';letter-spacing:-.5px;color:rgba(255,255,255,.9)}
.sub b{font-weight:800;color:#B8F26A}
.board{position:absolute;left:50%;top:950px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:26px 34px;border-radius:30px;
 background:linear-gradient(#141a22,#0b0f14);border:2px solid #2a3440;box-shadow:0 30px 60px rgba(0,0,0,.55)}
.flap{position:relative;width:104px;height:146px;border-radius:16px;background:linear-gradient(#232b35 0 50%,#1a212a 50% 100%);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 2px 0 rgba(255,255,255,.06)}
.flap::after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;background:#07090A}
.flap span{font:800 108px/1 'JetBrains Mono';color:#fff;letter-spacing:-4px}
.colon{font:800 90px/1 'JetBrains Mono';color:#B8F26A;margin:0 2px 40px}
.in{position:absolute;left:0;right:0;top:910px;text-align:center;font:800 20px 'JetBrains Mono';letter-spacing:6px;color:#B8F26A}
.unit{display:flex;flex-direction:column;align-items:center;gap:10px}.unit>span{font:800 16px 'JetBrains Mono';letter-spacing:4px;color:rgba(255,255,255,.55)}
.pair{display:flex;gap:10px}
.cta{position:absolute;left:0;right:0;bottom:46px;display:flex;justify-content:center;gap:14px}
.pill{font:800 24px 'Inter Tight';padding:16px 30px;border-radius:99px;background:#fff;color:#0B0E11}
.pill.g{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.35);font-family:'JetBrains Mono';font-weight:700;font-size:21px}
</style></head><body>
<div class="rays"></div><div class="dots"></div>${paws}
<img class="logo" src="${f(BRAND + 'logo-official-white.png')}">
<p class="tag">NEW LISTING</p>
<div class="halo"></div><div class="coin"><img src="${f(DIR + 'blz-coin.png')}"></div>
<div class="spark" style="left:250px;top:178px"></div><div class="spark" style="left:800px;top:518px;transform:scale(1.4)"></div><div class="spark" style="left:820px;top:150px;transform:scale(.8)"></div><div class="spark" style="left:226px;top:538px;transform:scale(.7)"></div>
<p class="k">SPOT TRADING · TUE, DEC 1</p>
<h1>$BLZ<span>/USDT</span></h1>
<p class="sub">The pack lands on <b>Hotcoin</b> today</p>
<p class="in">OPENING IN</p><div class="board"><div class="unit"><div class="pair">${flap('0')}${flap('0')}</div><span>HRS</span></div><span class="colon">:</span><div class="unit"><div class="pair">${flap('3')}${flap('5')}</div><span>MIN</span></div><span class="colon">:</span><div class="unit"><div class="pair">${flap('0')}${flap('0')}</div><span>SEC</span></div></div>
<div class="cta"><span class="pill">Trade $BLZ on Hotcoin</span></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const file = DIR + 'out/listing.html';
fs.writeFileSync(file, html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + file);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'hotcoin-blz-listing.png'});
await b.close();
console.log('done');
