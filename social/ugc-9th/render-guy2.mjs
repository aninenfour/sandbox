// Hotcoin 9th Anniversary UGC poster, owner's guy photo zoomed in (legs cut, waist up), balloon as a separate floating layer.
// Photo: assets/user/guy-balloon.jpg -> guy-balloon-cut.png (rembg isnet) -> guy-only.png + guy-only-balloon.png.
// A: "SHOW US YOUR 9!"  B: "CELEBRATE 9 WITH HOTCOIN" (owner, Dec 1, 2026).
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos.
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-guy2.mjs A|B [en|zh]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const A = (f) => 'file://' + path.resolve(DIR, f);
const V = (process.argv[2] || 'A').toUpperCase();
const LANG = process.argv[3] || 'en';
const T = {
  en: {label: '9TH ANNIVERSARY', hA: 'SHOW US<br>YOUR 9!', hB: 'CELEBRATE<br>9 WITH<br>HOTCOIN', win: 'WIN 30 USDT', rw: 'IN FUTURES TRIAL VOUCHERS', first: 'FIRST 50 VIDEOS'},
  vi: {label: 'KỶ NIỆM 9 NĂM', hA: 'KHOE<br>SỐ 9 CỦA BẠN!', hB: 'MỪNG 9 NĂM<br>CÙNG<br>HOTCOIN', win: 'NHẬN 30 USDT', rw: 'VOUCHER TRẢI NGHIỆM FUTURES', first: '50 VIDEO ĐẦU TIÊN'},
  zh: {label: '九周年', hA: '晒出<br>你的 9！', hB: '和 Hotcoin<br>一起庆祝<br>九周年', win: '赢 30 USDT', rw: '合约体验券', first: '前 50 条视频'},
}[LANG];
const L = V === 'A'
  ? {h: T.hA, hs: 132, ht: 226, win: 474, guyTop: 610, gl: 60, gw: 1201, ball: 'left:790px;top:150px;width:262px;height:422px'}
  : {h: T.hB, hs: 112, ht: 222, win: 566, guyTop: 690, gl: 118, gw: 1147, ball: 'left:836px;top:236px;width:220px;height:355px'};
if (LANG === 'zh' || LANG === 'vi') Object.assign(L, V === 'A' ? {win: 522, guyTop: 655} : {win: 592, guyTop: 712});
if (LANG === 'vi') L.guyTop += 22;
const INK = '#0B0E11', LIME = '#B8F26A', DOT = '#7EC25A';
const dots = [[110, 860, 18, '#fff'], [40, 1000, 12, INK], [60, 1250, 16, DOT], [700, 150, 14, '#fff']];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&subset=vietnamese&family=Noto+Sans+SC:wght@700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden;color:${INK};
  background:radial-gradient(circle at 70% 72%, #F4FFE0 0%, #D9F8A6 22%, ${LIME} 50%, #9CD94F 100%)}
.bands{position:absolute;inset:0;background:
  linear-gradient(118deg, transparent 0 30%, rgba(255,255,255,.22) 30% 42%, transparent 42% 55%, rgba(255,255,255,.14) 55% 63%, transparent 63%),
  linear-gradient(118deg, transparent 0 6%, rgba(255,255,255,.10) 6% 15%, transparent 15%)}
.tone{position:absolute;left:-80px;top:720px;width:620px;height:620px;
  background-image:radial-gradient(rgba(11,14,17,.12) 2.2px, transparent 2.6px);background-size:16px 16px;
  -webkit-mask-image:radial-gradient(circle at 30% 50%, #000 0%, transparent 68%)}
.panel{position:absolute;inset:0;background:linear-gradient(200deg,#1A2025,${INK} 60%);clip-path:polygon(66% 0,100% 0,100% 66%)}
.panel2{position:absolute;inset:0;background:${DOT};clip-path:polygon(63.6% 0,66% 0,100% 66%,100% 69%)}
.dot{position:absolute;border-radius:50%}
.glow{position:absolute;left:${L.gl + 300}px;top:${L.guyTop - 40}px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.5),rgba(255,255,255,0) 65%)}
.ball{position:absolute;${L.ball};background:url(${A('assets/user/guy-only-balloon.png')}) center/contain no-repeat;filter:drop-shadow(0 18px 30px rgba(0,0,0,.25))}
.guy{position:absolute;left:${L.gl}px;top:${L.guyTop}px;width:${L.gw}px;height:2900px;background:url(${A('assets/user/guy-only.png')}) left top/100% auto no-repeat;filter:drop-shadow(0 18px 30px rgba(0,0,0,.22))}
.logo{position:absolute;left:72px;top:68px;height:44px}
.label{position:absolute;left:72px;top:160px;background:#fff;padding:11px 18px;font-weight:900;font-size:32px;letter-spacing:.5px;box-shadow:0 10px 30px rgba(0,0,0,.08)}
h1{position:absolute;left:66px;top:${L.ht}px;font-weight:900;font-size:${L.hs}px;line-height:.9;letter-spacing:-5px}
body.zh h1{letter-spacing:0;line-height:1.04}
body.vi h1{line-height:1.02;letter-spacing:-4px}
body.vi .rw .a{line-height:1.08}
body.vi .rw .t{margin-top:6px}
.rw{position:absolute;left:72px;top:${L.win}px;width:900px}
.rw .a{font-weight:900;font-size:${V === 'A' ? 100 : 88}px;line-height:.9;letter-spacing:-3.5px}
.rw .t{font-weight:900;font-size:34px;line-height:1.05;margin-top:10px;letter-spacing:-.5px}
.rw .first{display:inline-block;margin-top:18px;background:${INK};color:${LIME};font-weight:900;font-size:30px;padding:13px 22px;border-radius:99px;letter-spacing:0}
</style></head><body class="${LANG}">
<div class="bands"></div><div class="tone"></div>
<div class="panel2"></div><div class="panel"></div>
<div class="glow"></div>
${dots.map(([x, y, r, c]) => `<div class="dot" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;background:${c}"></div>`).join('')}
<div class="ball"></div>
<div class="guy"></div>
<img class="logo" src="${A('../../hotcoin-tradfi/public/brand/logo-official-black.png')}">
<div class="label">${T.label}</div>
<h1>${L.h}</h1>
<div class="rw"><div class="a">${T.win}</div><div class="t">${T.rw}</div><div class="first">${T.first}</div></div>
</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_guy2-${V}-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-guy2-${V}-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', V, LANG);
