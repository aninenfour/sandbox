// Legend Card giveaway poster (4:5, 1080x1350 @2x) for the 9th Anniversary Career Recap.
// Card art: card-crop.png, cut from the in-app "My Trading Card" screen (Hotcoin's own campaign asset, UID masked).
// Prizes from proposal.md: 10 x 20 USDT random, top 3 OVR +10 USDT each, lowest OVR 10 USDT. Total 240 USDT.
// Dates: Dec 5 to 11, 2026 (UTC+8), winners Dec 14.
// Run: PW_PATH=$(npm root -g)/playwright node social/events/2026-12-legend-card/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../../hotcoin-tradfi/public/brand/';

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .12 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);

const rows = [
  ['10 random winners', '20 USDT', 'each'],
  ['Top 3 OVR', '+10 USDT', 'each'],
  ['Lowest OVR', '10 USDT', 'underdog prize'],
];

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@600;700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#07090A;color:#F5F7F2;font-family:'Inter Tight'}
.glow{position:absolute;inset:0;background:
  radial-gradient(620px 520px at 26% 64%, rgba(184,242,106,.20), rgba(184,242,106,0) 70%),
  radial-gradient(700px 380px at 50% 104%, rgba(126,194,90,.28), rgba(126,194,90,0) 70%),
  radial-gradient(520px 300px at 90% 0%, rgba(184,242,106,.10), rgba(184,242,106,0) 70%)}
.pitch{position:absolute;left:-60px;right:-60px;bottom:-40px;height:330px;opacity:.16;
  background:repeating-linear-gradient(90deg, rgba(184,242,106,.5) 0 2px, transparent 2px 120px);
  transform:perspective(500px) rotateX(58deg);transform-origin:bottom}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay}
.logo{position:absolute;left:72px;top:72px;height:40px}
.chip{position:absolute;right:72px;top:70px;font:700 22px 'JetBrains Mono';letter-spacing:3px;color:#07090A;background:#B8F26A;border-radius:40px;padding:11px 22px}
.h{position:absolute;left:72px;top:160px;font:900 112px/.95 'Inter Tight';letter-spacing:-4.5px}
.h span{color:#B8F26A}
.sub{position:absolute;left:74px;top:398px;width:900px;font:600 34px/1.3 'Inter Tight';color:rgba(245,247,242,.86)}
.card{position:absolute;left:66px;top:486px;width:440px;transform:rotate(-5deg);
  filter:drop-shadow(0 34px 60px rgba(0,0,0,.7)) drop-shadow(0 0 50px rgba(184,242,106,.22))}
.card img{width:100%;display:block;clip-path:polygon(50% 0, 62% 3%, 86% 5.5%, 97% 13%, 97% 86%, 86% 92%, 50% 100%, 14% 92%, 3% 86%, 3% 13%, 14% 5.5%, 38% 3%)}
.prize{position:absolute;left:590px;top:520px;width:420px}
.k{font:700 22px 'JetBrains Mono';letter-spacing:4px;color:#B8F26A}
.pool{font:900 118px/1 'Inter Tight';letter-spacing:-5px;margin-top:10px}
.pool small{font:800 44px 'Inter Tight';letter-spacing:-1px;color:#B8F26A;margin-left:8px}
.row{border-top:1.5px solid rgba(245,247,242,.18);padding:20px 0 18px}
.row:first-of-type{margin-top:26px}
.row .a{font:700 28px 'Inter Tight';color:rgba(245,247,242,.78)}
.row .b{font:900 50px/1.05 'Inter Tight';letter-spacing:-1.5px;margin-top:4px}
.row .b em{font-style:normal;font:700 26px 'Inter Tight';letter-spacing:0;color:rgba(245,247,242,.7);margin-left:10px}
.steps{position:absolute;left:72px;right:72px;top:1158px;display:flex;align-items:center;gap:16px;font:800 30px 'Inter Tight'}
.steps .s{background:rgba(245,247,242,.08);border:1.5px solid rgba(245,247,242,.16);border-radius:14px;padding:14px 20px}
.steps .ar{color:#B8F26A;font-weight:900}
.date{position:absolute;left:72px;right:72px;top:1250px;display:flex;justify-content:space-between;font:700 26px 'JetBrains Mono';letter-spacing:1px;color:#F5F7F2}
.date b{color:#B8F26A}
</style></head><body>
<div class="glow"></div><div class="pitch"></div>
<img class="logo" src="file://${BRAND}logo-official-white.png">
<div class="chip">9TH ANNIVERSARY</div>
<p class="h">Show us your<br><span>Legend Card.</span></p>
<p class="sub">Generate your Career Recap card, post it on X, win USDT.</p>
<div class="card"><img src="file://${DIR}card-crop.png"></div>
<div class="prize">
  <div class="k">PRIZE POOL</div>
  <div class="pool">240<small>USDT</small></div>
  ${rows.map(([a, b, c]) => `<div class="row"><div class="a">${a}</div><div class="b">${b}<em>${c}</em></div></div>`).join('')}
</div>
<div class="steps"><span class="s">Career Recap</span><span class="ar">→</span><span class="s">Generate card</span><span class="ar">→</span><span class="s">Post on X</span></div>
<div class="date"><span>DEC 5 TO 11 · UTC+8</span><span>WINNERS <b>DEC 14</b></span></div>
<div class="grain"></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/poster.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + DIR + 'out/poster.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'hotcoin-legend-card-giveaway.png'});
await b.close();
console.log('done');
