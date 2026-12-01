// Hotcoin 9th Anniversary UGC poster with the owner's own creator photo (duo in green hoodies with a 9 balloon, Dec 1, 2026).
// Photo supplied by the owner (assets/user/duo-balloon.jpg); laptop logo painted out; cut out with rembg (isnet), table restored
// from the photo (assets/user/duo-table-cut.png) with the ring-light and box bases cleaned off the tabletop.
// Layered lime background (gradient, glow, light bands, halftone, ink panel, floating dots), big bold text, no small print.
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos.
// A: "SHOW US YOUR 9!"  B: "CELEBRATE 9 WITH HOTCOIN".
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-duo.mjs [en|zh] [A|B]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const A = (f) => 'file://' + path.resolve(DIR, f);
const LANG = process.argv[2] || 'en';
const V = (process.argv[3] || 'A').toUpperCase();
const T = {
  en: {label: '9TH ANNIVERSARY', h1: 'SHOW US<br>YOUR 9!', h1B: 'CELEBRATE<br>9 WITH<br>HOTCOIN', win: 'WIN', unit: 'USDT', rw: 'IN FUTURES TRIAL VOUCHERS', first: 'FIRST 50 VIDEOS'},
  zh: {label: '九周年', h1: '晒出<br>你的 9！', h1B: '和 Hotcoin<br>一起庆祝<br>九周年', win: '赢', unit: 'USDT', rw: '合约体验券', first: '前 50 条视频'},
}[LANG];
const INK = '#0B0E11', LIME = '#B8F26A', DOT = '#7EC25A';
const dots = [[1000, 120, 26, DOT], [940, 700, 14, '#fff'], [430, 140, 14, INK], [60, 600, 18, '#fff'], [30, 900, 12, DOT], [1010, 520, 12, INK]];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=Noto+Sans+SC:wght@700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden;color:${INK};
  background:radial-gradient(circle at 50% 78%, #F4FFE0 0%, #D9F8A6 22%, ${LIME} 50%, #9CD94F 100%)}
.bands{position:absolute;inset:0;background:
  linear-gradient(118deg, transparent 0 30%, rgba(255,255,255,.22) 30% 42%, transparent 42% 55%, rgba(255,255,255,.14) 55% 63%, transparent 63%),
  linear-gradient(118deg, transparent 0 6%, rgba(255,255,255,.10) 6% 15%, transparent 15%)}
.tone{position:absolute;right:-80px;top:-60px;width:680px;height:620px;
  background-image:radial-gradient(rgba(11,14,17,.15) 2.2px, transparent 2.6px);background-size:16px 16px;
  -webkit-mask-image:radial-gradient(circle at 70% 30%, #000 0%, transparent 70%)}
.panel{position:absolute;inset:0;background:linear-gradient(160deg,#1A2025,${INK} 60%);clip-path:polygon(100% 56%,100% 100%,62% 100%)}
.panel2{position:absolute;inset:0;background:${DOT};clip-path:polygon(100% 53.6%,100% 56%,62% 100%,59.8% 100%)}
.dot{position:absolute;border-radius:50%}
.glow{position:absolute;left:190px;top:700px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.5),rgba(255,255,255,0) 65%)}
.who{position:absolute;left:-14px;top:262px;width:1108px;height:1108px;background:url(${A('assets/user/duo-table-cut.png')}) center/contain no-repeat;filter:drop-shadow(0 24px 40px rgba(0,0,0,.25))}
.logo{position:absolute;left:72px;top:68px;height:44px}
.col{position:absolute;left:470px;top:112px;width:560px}
.label{display:inline-block;background:#fff;padding:11px 18px;font-weight:900;font-size:30px;letter-spacing:.5px;box-shadow:0 10px 30px rgba(0,0,0,.08)}
h1{margin-top:16px;font-weight:900;font-size:114px;line-height:.9;letter-spacing:-4px}
body.zh h1{letter-spacing:0;font-size:116px;line-height:1.02}
.win{margin-top:24px;font-weight:900;font-size:88px;line-height:.9;letter-spacing:-3px}
.win small{font-size:44px;letter-spacing:-1px;margin-left:4px}
.rw{margin-top:10px;font-weight:900;font-size:31px;letter-spacing:-.5px}
.first{display:inline-block;margin-top:16px;background:${INK};color:${LIME};font-weight:900;font-size:28px;padding:12px 22px;border-radius:99px}
body.B .col{top:70px}
body.B h1{font-size:100px;letter-spacing:-3.5px}
body.B .win{margin-top:20px;font-size:80px}
body.B .win small{font-size:40px}
body.B .first{margin-top:14px}
</style></head><body class="${LANG} ${V}">
<div class="bands"></div><div class="tone"></div>
<div class="panel2"></div><div class="panel"></div>
<div class="glow"></div>
${dots.map(([x, y, r, c]) => `<div class="dot" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;background:${c}"></div>`).join('')}
<div class="who"></div>
<img class="logo" src="${A('../../hotcoin-tradfi/public/brand/logo-official-black.png')}">
<div class="col"><div class="label">${T.label}</div><h1>${V === 'B' ? T.h1B : T.h1}</h1>
<div class="win">${T.win} 30<small>${T.unit}</small></div><div class="rw">${T.rw}</div><div class="first">${T.first}</div></div>
</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_duo-${LANG}-${V}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-duo-${LANG}${V === 'B' ? '-B' : ''}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', LANG, V);
