// "How to get your Legend Card" tutorial carousel (4 slides, 4:5, 1080x1350 @2x).
// Screens: shots/*.png, in-app screenshots of the 9th Anniversary Career Recap (Dec 4, 2026, 1170x2532).
// The tester's referral code and QR on the share sheet are blurred. Highlight boxes are in % of the screenshot.
// Run: PW_PATH=$(npm root -g)/playwright node social/events/2026-12-legend-card/tutorial.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../../hotcoin-tradfi/public/brand/';

// box helper from 924x2000 preview coordinates to %
const B = (x1, y1, x2, y2) => ({l: x1 / 9.24, t: y1 / 20, w: (x2 - x1) / 9.24, h: (y2 - y1) / 20});

const SLIDES = [
  {title: 'Open the <span>9th Anniversary</span> page, then tap <span>Career Recap</span>.',
   phones: [{src: '1-campaign', hi: [B(362, 1262, 676, 1362)]}]},
  {title: 'Tap <span>Start My Career Recap</span>.',
   note: 'First time? Join the main campaign when asked.',
   phones: [{src: '2-unlock', hi: [B(76, 970, 850, 1078)]}]},
  {title: 'Swipe up through your career and tap <span>Generate My Legend Card</span>.',
   phones: [{src: '3-career', hi: [B(270, 1708, 655, 1856)]}]},
  {title: 'Tap <span>Share My Legend Card</span> and pick <span>X</span>.',
   note: 'Quote our event post with #HotcoinMagic #Hotcoin9thAnniversary',
   phones: [{src: '4-card', hi: [B(36, 1798, 890, 1906)]},
            {src: '5-share', hi: [B(96, 1636, 182, 1768)], blur: [B(150, 1262, 778, 1472)]}]},
];

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .10 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);

const phone = (p, h) => `<div class="ph" style="height:${h}px;width:${Math.round(h * 1170 / 2532)}px">
  <img src="file://${DIR}shots/${p.src}.png">
  ${(p.blur || []).map((b) => `<div class="blur" style="left:${b.l}%;top:${b.t}%;width:${b.w}%;height:${b.h}%"></div>`).join('')}
  ${p.hi.map((b) => `<div class="hi" style="left:${b.l}%;top:${b.t}%;width:${b.w}%;height:${b.h}%"></div>`).join('')}
</div>`;

const page = (s, i) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#07090A;color:#F5F7F2;font-family:'Inter Tight'}
.glow{position:absolute;inset:0;background:radial-gradient(700px 600px at 50% 78%, rgba(184,242,106,.16), rgba(184,242,106,0) 70%)}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay}
.logo{position:absolute;left:72px;top:64px;height:34px}
.k{position:absolute;right:72px;top:68px;font:700 21px 'JetBrains Mono';letter-spacing:3px;color:#B8F26A}
.n{position:absolute;left:72px;top:140px;font:900 120px/1 'Inter Tight';letter-spacing:-5px;color:#B8F26A}
.t{position:absolute;left:250px;right:72px;top:150px;font:800 50px/1.12 'Inter Tight';letter-spacing:-1.5px}
.t span{color:#B8F26A}
.note{position:absolute;left:250px;right:72px;top:${s.title.length > 70 ? 340 : 290}px;font:600 28px/1.3 'Inter Tight';color:rgba(245,247,242,.78)}
.phones{position:absolute;left:0;right:0;bottom:0;top:${s.phones.length > 1 ? 440 : 420}px;display:flex;justify-content:center;align-items:flex-start;gap:48px}
.ph{position:relative;border-radius:42px;overflow:hidden;border:3px solid rgba(245,247,242,.22);box-shadow:0 40px 90px rgba(0,0,0,.65)}
.ph img{position:absolute;inset:0;width:100%;height:100%}
.hi{position:absolute;border:5px solid #B8F26A;border-radius:18px;box-shadow:0 0 0 2400px rgba(0,0,0,.42), 0 0 34px rgba(184,242,106,.85), inset 0 0 18px rgba(184,242,106,.35);margin:-6px 0 0 -6px;padding:6px;box-sizing:content-box}
.blur{position:absolute;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);background:rgba(20,20,20,.25);border-radius:12px}
</style></head><body>
<div class="glow"></div>
<img class="logo" src="file://${BRAND}logo-official-white.png">
<div class="k">LEGEND CARD · ${i + 1}/${SLIDES.length}</div>
<div class="n">0${i + 1}</div>
<p class="t">${s.title}</p>
${s.note ? `<p class="note">${s.note}</p>` : ''}
<div class="phones">${s.phones.map((p) => phone(p, s.phones.length > 1 ? 870 : 900)).join('')}</div>
<div class="grain"></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [i, s] of SLIDES.entries()) {
  fs.writeFileSync(DIR + `out/tut${i + 1}.html`, page(s, i));
  await p.goto('file://' + DIR + `out/tut${i + 1}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.screenshot({path: DIR + `hotcoin-legend-card-how-to-${i + 1}.png`});
}
await b.close();
console.log('done');
