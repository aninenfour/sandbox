// Hotcoin 9th Anniversary UGC poster, alternative with the owner's own photo (guy in a green hoodie and sunglasses with a 9
// balloon, full body, Dec 1, 2026). Photo: assets/user/guy-balloon.jpg, cut out with rembg (isnet) -> guy-balloon-cut.png.
// Layered lime background, big bold text, no small print.
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos.
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-guy.mjs [en|zh]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const A = (f) => 'file://' + path.resolve(DIR, f);
const LANG = process.argv[2] || 'en';
const T = {
  en: {label: '9TH ANNIVERSARY', h1: 'SHOW US<br>YOUR 9!', win: 'WIN', unit: 'USDT', rw: 'FUTURES TRIAL<br>VOUCHERS', first: 'FIRST 50 VIDEOS'},
  zh: {label: '九周年', h1: '晒出<br>你的 9！', win: '赢', unit: 'USDT', rw: '合约<br>体验券', first: '前 50 条视频'},
}[LANG];
const INK = '#0B0E11', LIME = '#B8F26A', DOT = '#7EC25A';
const dots = [[420, 500, 18, '#fff'], [70, 470, 12, INK], [430, 1240, 16, DOT], [980, 1010, 14, '#fff'], [620, 330, 12, DOT], [1000, 760, 20, DOT]];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=Noto+Sans+SC:wght@700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden;color:${INK};
  background:radial-gradient(circle at 70% 66%, #F4FFE0 0%, #D9F8A6 22%, ${LIME} 50%, #9CD94F 100%)}
.bands{position:absolute;inset:0;background:
  linear-gradient(118deg, transparent 0 30%, rgba(255,255,255,.22) 30% 42%, transparent 42% 55%, rgba(255,255,255,.14) 55% 63%, transparent 63%),
  linear-gradient(118deg, transparent 0 6%, rgba(255,255,255,.10) 6% 15%, transparent 15%)}
.tone{position:absolute;left:-80px;top:560px;width:620px;height:620px;
  background-image:radial-gradient(rgba(11,14,17,.12) 2.2px, transparent 2.6px);background-size:16px 16px;
  -webkit-mask-image:radial-gradient(circle at 30% 50%, #000 0%, transparent 68%)}
.panel{position:absolute;inset:0;background:linear-gradient(200deg,#1A2025,${INK} 60%);clip-path:polygon(66% 0,100% 0,100% 66%)}
.panel2{position:absolute;inset:0;background:${DOT};clip-path:polygon(63.6% 0,66% 0,100% 66%,100% 69%)}
.dot{position:absolute;border-radius:50%}
.glow{position:absolute;left:440px;top:520px;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.5),rgba(255,255,255,0) 65%)}
.floor{position:absolute;left:596px;top:1262px;width:330px;height:52px;border-radius:50%;background:radial-gradient(ellipse,rgba(11,14,17,.32),rgba(11,14,17,0) 70%)}
.who{position:absolute;left:300px;top:426px;width:920px;height:920px;background:url(${A('assets/user/guy-balloon-cut.png')}) center/contain no-repeat;filter:drop-shadow(0 18px 30px rgba(0,0,0,.22))}
.logo{position:absolute;left:72px;top:68px;height:44px}
.label{position:absolute;left:72px;top:160px;background:#fff;padding:11px 18px;font-weight:900;font-size:32px;letter-spacing:.5px;box-shadow:0 10px 30px rgba(0,0,0,.08)}
h1{position:absolute;left:66px;top:226px;font-weight:900;font-size:132px;line-height:.9;letter-spacing:-5px}
body.zh h1{letter-spacing:0;font-size:124px;line-height:1.02}
.rw{position:absolute;left:72px;top:560px;width:400px}
.rw .w{font-weight:900;font-size:60px;line-height:1}
.rw .a{font-weight:900;font-size:206px;line-height:.82;letter-spacing:-9px;margin-top:8px;display:flex;align-items:flex-end}
.rw .a small{font-size:52px;letter-spacing:-1px;margin-left:6px;margin-bottom:6px}
.rw .t{font-weight:900;font-size:44px;line-height:1.02;margin-top:18px;letter-spacing:-1px}
.first{position:absolute;left:72px;top:980px;background:${INK};color:${LIME};font-weight:900;font-size:32px;padding:14px 24px;border-radius:99px}
</style></head><body class="${LANG}">
<div class="bands"></div><div class="tone"></div>
<div class="panel2"></div><div class="panel"></div>
<div class="glow"></div>
${dots.map(([x, y, r, c]) => `<div class="dot" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;background:${c}"></div>`).join('')}
<div class="floor"></div>
<div class="who"></div>
<img class="logo" src="${A('../../hotcoin-tradfi/public/brand/logo-official-black.png')}">
<div class="label">${T.label}</div>
<h1>${T.h1}</h1>
<div class="rw"><div class="w">${T.win}</div><div class="a">30<small>${T.unit}</small></div><div class="t">${T.rw}</div></div>
<div class="first">${T.first}</div>
</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_guy-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-guy-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', LANG);
