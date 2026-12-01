// Hotcoin 9th Anniversary UGC poster, hero creator on a layered lime background (owner, Dec 1, 2026: background with depth,
// big bold text, creators in brand green, phone backs only). Inspired by the energy of big-brand affiliate posters, not copied:
// our own floating-dot motif, halftone texture and ink panel.
// People: AI generated with fal (flux/schnell + recraft crisp upscale), anonymous models, not real persons; clothes recoloured
// to the Hotcoin dot green #7EC25A. Files: assets/creator-boy.png, assets/creator-girl.png.
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos.
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-hero.mjs boy|girl [en|zh]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const A = (f) => 'file://' + path.resolve(DIR, f);
const WHO = process.argv[2] || 'boy';
const LANG = process.argv[3] || 'en';
const T = {
  en: {label: '9TH ANNIVERSARY', h1: 'SHOW US<br>YOUR 9!', win: 'WIN', unit: 'USDT', rw: 'FUTURES TRIAL<br>VOUCHERS', first: 'FIRST 50 VIDEOS'},
  zh: {label: '九周年', h1: '晒出<br>你的 9！', win: '赢', unit: 'USDT', rw: '合约<br>体验券', first: '前 50 条视频'},
}[LANG];
const PERSON = {
  boy: {src: A('assets/creator-boy.png'), css: 'left:452px;top:430px;width:720px;height:925px'},
  girl: {src: A('assets/creator-girl.png'), css: 'left:446px;top:534px;width:634px;height:815px'},
}[WHO];
const INK = '#0B0E11', LIME = '#B8F26A', DOT = '#7EC25A';
const dots = [
  [930, 250, 30, DOT], [1000, 400, 14, INK], [400, 610, 22, '#fff'], [600, 140, 16, DOT], [990, 150, 12, '#fff'],
  [470, 1180, 18, DOT], [860, 560, 12, '#fff'], [380, 780, 12, INK], [700, 300, 10, INK],
];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=Noto+Sans+SC:wght@700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden;color:${INK};
  background:radial-gradient(circle at 74% 64%, #F4FFE0 0%, #D9F8A6 20%, ${LIME} 46%, #9CD94F 100%)}
.bands{position:absolute;inset:0;background:
  linear-gradient(118deg, transparent 0 34%, rgba(255,255,255,.22) 34% 46%, transparent 46% 58%, rgba(255,255,255,.14) 58% 66%, transparent 66%),
  linear-gradient(118deg, transparent 0 8%, rgba(255,255,255,.10) 8% 18%, transparent 18%)}
.tone{position:absolute;right:-60px;top:-40px;width:620px;height:620px;
  background-image:radial-gradient(rgba(11,14,17,.16) 2.2px, transparent 2.6px);background-size:16px 16px;
  -webkit-mask-image:radial-gradient(circle at 70% 30%, #000 0%, transparent 70%)}
.panel{position:absolute;inset:0;background:linear-gradient(160deg,#1A2025,${INK} 60%);clip-path:polygon(100% 20%,100% 100%,44% 100%)}
.panel2{position:absolute;inset:0;background:${DOT};clip-path:polygon(100% 17%,100% 20%,44% 100%,41.6% 100%)}
.dot{position:absolute;border-radius:50%}
.glow{position:absolute;left:520px;top:600px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.55),rgba(255,255,255,0) 65%)}
.who{position:absolute;${PERSON.css};background:url(${PERSON.src}) center bottom/contain no-repeat;filter:drop-shadow(0 26px 40px rgba(0,0,0,.28))}
.logo{position:absolute;left:72px;top:68px;height:44px}
.label{position:absolute;left:72px;top:168px;background:#fff;padding:12px 20px;font-weight:900;font-size:34px;letter-spacing:.5px;box-shadow:0 10px 30px rgba(0,0,0,.08)}
h1{position:absolute;left:66px;top:236px;font-weight:900;font-size:168px;line-height:.9;letter-spacing:-6px}
body.zh h1{letter-spacing:0;font-size:156px;line-height:1.02}
.rw{position:absolute;left:72px;top:830px;width:400px}
.rw .w{font-weight:900;font-size:62px;line-height:1}
.rw .a{font-weight:900;font-size:198px;line-height:.82;letter-spacing:-10px;margin-top:8px;display:flex;align-items:flex-end}
.rw .a small{font-size:50px;letter-spacing:-1px;margin-left:6px;margin-bottom:6px}
.rw .t{font-weight:900;font-size:44px;line-height:1.02;margin-top:18px;letter-spacing:-1px}
.first{position:absolute;left:72px;bottom:64px;background:${INK};color:${LIME};font-weight:900;font-size:34px;padding:14px 24px;border-radius:99px}
</style></head><body class="${LANG}">
<div class="bands"></div><div class="tone"></div>
<div class="panel2"></div><div class="panel"></div>
<div class="glow"></div>
${dots.map(([x, y, r, c]) => `<div class="dot" style="left:${x}px;top:${y}px;width:${r}px;height:${r}px;background:${c}"></div>`).join('')}
<div class="who"></div>
<img class="logo" src="${A('../../hotcoin-tradfi/public/brand/logo-official-black.png')}">
<div class="label">${T.label}</div>
<h1>${T.h1}</h1>
<div class="rw"><div class="w">${T.win}</div><div class="a">30<small>${T.unit}</small></div><div class="t">${T.rw}</div></div>
<div class="first">${T.first}</div>
</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_hero-${WHO}-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-hero-${WHO}-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', WHO, LANG);
