// "423 days since Bitcoin's last all-time high": one-slide year-end joke in a "Wrapped" style (dark grain, blurred light
//   streaks, glowing wide type), redone in Hotcoin colours with a real number instead of a made-up one.
// Data: Binance BTC/USDT daily candles (data-api.binance.vision). All-time high 126,199.63 on Oct 6, 2025; highest monthly
//   high since Nov 2025 is 111,250.01, so no new high. Days from Oct 6, 2025 to Dec 3, 2026 = 423. Checked Dec 3, 2026.
//   The number is only true on Dec 3: post that day, or re-run with DAYS updated.
// Type: Unbounded (the daily Top 5 series face) + Inter Tight. Run: PW_PATH=$(npm root -g)/playwright node social/ath-days/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const DAYS = 423;

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .16 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);

// soft light streaks: thick strokes, heavily blurred
const streaks = `<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0">
<defs>
 <filter id="b1" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2150"><feGaussianBlur stdDeviation="26"/></filter>
 <filter id="b2" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2150"><feGaussianBlur stdDeviation="12"/></filter>
 <linearGradient id="g1" x1="0" x2="1"><stop offset="0" stop-color="#7EC25A"/><stop offset=".5" stop-color="#B8F26A"/><stop offset="1" stop-color="#E9FFD0"/></linearGradient>
 <linearGradient id="g2" x1="0" x2="1"><stop offset="0" stop-color="#2DBD85"/><stop offset=".6" stop-color="#B8F26A"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
</defs>
<g filter="url(#b1)" opacity=".85">
 <path d="M-120 210 C 220 40, 520 10, 900 -60" stroke="url(#g1)" stroke-width="70" fill="none"/>
 <path d="M-160 1300 C 240 1170, 700 1220, 1240 1120" stroke="url(#g2)" stroke-width="90" fill="none"/>
 <path d="M-160 1400 C 300 1290, 760 1350, 1240 1250" stroke="#7EC25A" stroke-width="60" fill="none" opacity=".7"/>
</g>
<g filter="url(#b2)" opacity=".9">
 <path d="M-100 1346 C 300 1240, 720 1290, 1200 1190" stroke="#F2FFE4" stroke-width="10" fill="none"/>
 <path d="M-60 168 C 240 40, 560 10, 880 -50" stroke="#F2FFE4" stroke-width="8" fill="none"/>
</g>
</svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@700;800;900&family=Inter+Tight:wght@600;700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#07090A;color:#B8F26A;text-align:center}
.orb{position:absolute;left:840px;top:170px;width:190px;height:190px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55) 0 14%,rgba(184,242,106,0) 24%,rgba(184,242,106,.0) 34%,rgba(184,242,106,.75) 46%,rgba(184,242,106,0) 70%);filter:blur(10px)}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay;opacity:1}
.logo{position:absolute;left:50%;top:128px;height:40px;transform:translateX(-50%)}
.glow{background:linear-gradient(180deg,#D6FF9A 0%,#B8F26A 45%,#7EC25A 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
 filter:drop-shadow(0 0 22px rgba(184,242,106,.45))}
.q{position:absolute;left:60px;right:60px;top:240px;font:800 66px/1.08 'Unbounded';letter-spacing:-2px}
.n{position:absolute;left:0;right:0;top:480px;font:900 360px/1 'Unbounded';letter-spacing:-18px}
.d{position:absolute;left:0;right:0;top:822px;font:800 70px/1 'Unbounded';letter-spacing:-2px}
.s{position:absolute;left:0;right:0;top:922px;font:700 40px 'Inter Tight';color:#E9F7DA;opacity:.92}
.s b{color:#B8F26A;font-weight:800}
.p{position:absolute;left:0;right:0;top:1006px;font:800 46px 'Unbounded';letter-spacing:-1px}
</style></head><body>
${streaks}
<div class="orb"></div><div class="grain"></div>
<img class="logo" src="file://${BRAND}logo-official-white.png">
<p class="q glow">How long since<br>Bitcoin's last<br>all-time high?</p>
<p class="n glow">${DAYS}</p>
<p class="d glow">days.</p>
<p class="s">Since <b>$126,199</b> on Oct 6, 2025.</p>
<p class="p glow">Not that anyone's counting.</p>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/slide.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + DIR + 'out/slide.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'hotcoin-ath-423-days.png'});
await b.close();
console.log('done');
