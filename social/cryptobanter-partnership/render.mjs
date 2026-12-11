// "Hotcoin × Crypto Banter" official partnership poster, 4:5 (1080x1350 @2x), plus a 16:9 version for X/banner use.
// Logos: Crypto Banter official files from cryptobanter.com (/images/crypto-navbar-logo-white.svg, /favicon.svg), Dec 11, 2026;
//   Hotcoin: hotcoin-tradfi/public/brand. No people on the graphic. Look: live-studio stage, Hotcoin lime meets Banter red.
// Run: PW_PATH=$(npm root -g)/playwright node social/cryptobanter-partnership/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BR = 'file://' + DIR + '../../hotcoin-tradfi/public/brand/';
const A = 'file://' + DIR + 'assets/';
const LIME = '#B8F26A', RED = '#FE0000';

const page = (W, H, wide) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700;800&family=Instrument+Serif:ital@1&display=block">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#050607;font-family:'Inter Tight';color:#fff}
.glowL{position:absolute;left:${wide ? -260 : -380}px;top:${wide ? -160 : 120}px;width:${wide ? 1100 : 1100}px;height:${wide ? 1100 : 1000}px;border-radius:50%;background:radial-gradient(circle,rgba(184,242,106,.42),rgba(184,242,106,0) 62%)}
.glowR{position:absolute;right:${wide ? -260 : -380}px;top:${wide ? -160 : 120}px;width:1100px;height:${wide ? 1100 : 1000}px;border-radius:50%;background:radial-gradient(circle,rgba(254,0,0,.42),rgba(254,0,0,0) 62%)}
.beams{position:absolute;inset:0;background:
  conic-gradient(from 200deg at 0% 0%,transparent 0deg,rgba(184,242,106,.10) 18deg,transparent 30deg,rgba(184,242,106,.07) 44deg,transparent 52deg),
  conic-gradient(from 110deg at 100% 0%,transparent 0deg,rgba(254,40,40,.07) 8deg,transparent 20deg,rgba(254,40,40,.10) 34deg,transparent 50deg)}
.floor{position:absolute;left:-50%;right:-50%;bottom:${wide ? -40 : 0}px;height:${wide ? 430 : 560}px;transform:perspective(600px) rotateX(64deg);transform-origin:50% 100%;
  background-image:linear-gradient(rgba(255,255,255,.16) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.16) 2px,transparent 2px);background-size:90px 90px;
  -webkit-mask-image:linear-gradient(0deg,#000 10%,transparent 85%)}
.grain{position:absolute;inset:0;opacity:.07;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>")}
.onair{position:absolute;left:50%;top:${wide ? 70 : 92}px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:12px 22px;border-radius:99px;
  background:rgba(254,0,0,.14);box-shadow:inset 0 0 0 2px rgba(254,60,60,.7),0 0 40px rgba(254,0,0,.35);font:800 20px 'JetBrains Mono';letter-spacing:5px;color:#ffdddd}
.onair i{width:14px;height:14px;border-radius:50%;background:${RED};box-shadow:0 0 14px ${RED},0 0 4px #fff}
.k{position:absolute;left:0;right:0;top:${wide ? 150 : 190}px;text-align:center;font:800 22px 'JetBrains Mono';letter-spacing:8px;color:rgba(255,255,255,.75)}
h1{position:absolute;left:0;right:0;top:${wide ? 186 : 236}px;text-align:center;font:900 ${wide ? 108 : 126}px/0.95 'Inter Tight';letter-spacing:-5px}
h1 em{font:400 italic ${wide ? 120 : 140}px 'Instrument Serif';letter-spacing:-1px;background:linear-gradient(90deg,${LIME},#fff 50%,#ff5a5a);-webkit-background-clip:text;color:transparent;padding-right:8px}
.stage{position:absolute;left:0;right:0;top:${wide ? 430 : 600}px;display:flex;justify-content:center;align-items:center;gap:${wide ? 70 : 54}px}
.tile{width:${wide ? 230 : 250}px;height:${wide ? 230 : 250}px;border-radius:56px;display:flex;align-items:center;justify-content:center;position:relative}
.tile.h{background:linear-gradient(145deg,#1b2116,#07090a);box-shadow:inset 0 0 0 2.5px rgba(184,242,106,.6),0 0 70px rgba(184,242,106,.45),0 30px 60px rgba(0,0,0,.6);transform:perspective(900px) rotateY(16deg)}
.tile.c{background:linear-gradient(145deg,#2a0606,#0a0505);box-shadow:inset 0 0 0 2.5px rgba(254,60,60,.7),0 0 70px rgba(254,0,0,.45),0 30px 60px rgba(0,0,0,.6);transform:perspective(900px) rotateY(-16deg)}
.tile img{width:58%}
.tile::after{content:'';position:absolute;left:8%;right:8%;bottom:-62%;height:60%;border-radius:40px;background:inherit;opacity:.18;filter:blur(6px);transform:scaleY(-1);-webkit-mask-image:linear-gradient(180deg,transparent,#000)}
.x{font:300 ${wide ? 90 : 96}px 'Inter Tight';color:rgba(255,255,255,.85);text-shadow:0 0 30px rgba(255,255,255,.4)}
.spark{position:absolute;left:50%;top:${wide ? 545 : 725}px;width:${wide ? 340 : 300}px;height:4px;transform:translateX(-50%);border-radius:4px;background:linear-gradient(90deg,${LIME},#fff,${RED});filter:blur(1px);box-shadow:0 0 24px #fff;opacity:.0}
.logos{position:absolute;left:0;right:0;top:${wide ? 770 : 1010}px;display:flex;justify-content:center;align-items:center;gap:40px}
.logos .hc{height:${wide ? 52 : 56}px}.logos .cb{height:${wide ? 74 : 82}px}
.logos b{width:2px;height:62px;background:rgba(255,255,255,.3)}
.sub{position:absolute;left:0;right:0;top:${wide ? 880 : 1132}px;text-align:center;font:700 ${wide ? 30 : 34}px 'Inter Tight';color:rgba(255,255,255,.88)}
.st{position:absolute;left:0;right:0;top:${wide ? 940 : 1218}px;text-align:center;font:800 20px 'JetBrains Mono';letter-spacing:7px;color:${LIME}}
</style></head><body>
<div class="glowL"></div><div class="glowR"></div><div class="beams"></div><div class="floor"></div><div class="grain"></div>
<div class="onair"><i></i>OFFICIAL PARTNERSHIP</div>
<div class="k">HOTCOIN × CRYPTO BANTER</div>
<h1>Better <em>together</em></h1>
<div class="stage">
  <div class="tile h"><img src="${BR}symbol-lime-dot.svg"></div>
  <div class="x">×</div>
  <div class="tile c"><img src="${A}cb-icon.svg" style="width:62%;border-radius:50%"></div>
</div>
<div class="logos"><img class="hc" src="${BR}logo-official-white.png"><b></b><img class="cb" src="${A}cb-logo-white.svg"></div>
<div class="sub">New opportunities for the global crypto community</div>
<div class="st">STAY TUNED</div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
for (const [name, W, H, wide] of [['hotcoin-x-crypto-banter', 1080, 1350, false], ['hotcoin-x-crypto-banter-16x9', 1920, 1080, true]]) {
  fs.writeFileSync(DIR + `out/${name}.html`, page(W, H, wide));
  const p = await b.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 2});
  await p.goto('file://' + DIR + `out/${name}.html`, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({path: DIR + `${name}.png`});
  await p.close();
}
await b.close();
console.log('ok');
