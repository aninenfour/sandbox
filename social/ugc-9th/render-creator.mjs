// Hotcoin 9th Anniversary UGC poster, creator style (owner, Dec 1, 2026: big bold text, no small text, people in brand colours).
// People: AI generated with fal (fal-ai/flux/schnell), anonymous models, not real persons; lime clothes, filming vertical video.
// Cut out with rembg (isnet-general-use). Files: assets/creator-woman.png, assets/creator-man.png.
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos.
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-creator.mjs L|D [en|zh]   (L = lime, D = dark)
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const A = (f) => 'file://' + path.resolve(DIR, f);
const LOGO_B = A('../../hotcoin-tradfi/public/brand/logo-official-black.png');
const LOGO_W = A('../../hotcoin-tradfi/public/brand/logo-official-white.png');
const WOMAN = A('assets/creator-woman.png'), MAN = A('assets/creator-man.png');
const V = (process.argv[2] || 'L').toUpperCase();
const LANG = process.argv[3] || 'en';
const T = {
  en: {label: '9TH ANNIVERSARY', h1: 'SHOW US<br>YOUR 9!', h1d: 'SHOW US<br>YOUR <i>9</i>', win: 'WIN', amt: '30', unit: 'USDT', rw: 'FUTURES TRIAL<br>VOUCHERS', first: 'FIRST 50 VIDEOS',
       kick: 'JOIN THE 9TH ANNIVERSARY', rwd: 'WIN <i>30 USDT</i> IN FUTURES TRIAL VOUCHERS'},
  zh: {label: '九周年', h1: '晒出<br>你的 9！', h1d: '晒出<br>你的 <i>9</i>', win: '赢', amt: '30', unit: 'USDT', rw: '合约<br>体验券', first: '前 50 条视频',
       kick: '一起庆祝九周年', rwd: '赢 <i>30 USDT</i> 合约体验券'},
}[LANG];
const INK = '#0B0E11', LIME = '#B8F26A';
const common = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=Noto+Sans+SC:wght@700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden}
.u{text-transform:uppercase}
`;
let body;
if (V === 'L') {
  body = `<style>
  body{background:${LIME};color:${INK}}
  .diag{position:absolute;inset:0;background:${INK};clip-path:polygon(100% 24%,100% 100%,30% 100%)}
  .logo{position:absolute;left:72px;top:68px;height:44px}
  .label{position:absolute;left:72px;top:168px;background:#fff;padding:12px 20px;font-weight:900;font-size:34px;letter-spacing:.5px}
  h1{position:absolute;left:66px;top:236px;font-weight:900;font-size:168px;line-height:.9;letter-spacing:-6px}
  body.zh h1{letter-spacing:0;font-size:156px;line-height:1.02}
  .who{position:absolute;left:478px;top:478px;width:784px;height:1008px;background:url(${WOMAN}) center/contain no-repeat}
  .rw{position:absolute;left:72px;top:830px;width:420px}
  .rw .w{font-weight:900;font-size:62px;line-height:1}
  .rw .a{font-weight:900;font-size:230px;line-height:.82;letter-spacing:-10px;margin-top:8px}
  .rw .a small{font-size:62px;letter-spacing:-1px;margin-left:6px}
  .rw .t{font-weight:900;font-size:44px;line-height:1.02;margin-top:18px;letter-spacing:-1px}
  .first{position:absolute;left:72px;bottom:64px;background:${INK};color:${LIME};font-weight:900;font-size:34px;padding:14px 24px;border-radius:99px}
  </style>
  <div class="diag"></div>
  <img class="logo" src="${LOGO_B}">
  <div class="label">${T.label}</div>
  <h1>${T.h1}</h1>
  <div class="who"></div>
  <div class="rw"><div class="w">${T.win}</div><div class="a">${T.amt}<small>${T.unit}</small></div><div class="t">${T.rw}</div></div>
  <div class="first">${T.first}</div>`;
} else {
  body = `<style>
  body{background:${INK};color:#fff}
  .logo{position:absolute;left:72px;top:68px;height:44px}
  .kick{position:absolute;left:72px;top:176px;font-weight:900;font-size:40px;letter-spacing:.5px}
  h1{position:absolute;left:66px;top:236px;font-weight:900;font-size:186px;line-height:.88;letter-spacing:-7px}
  h1 i{font-style:normal;color:${LIME}}
  body.zh h1{letter-spacing:0;font-size:170px;line-height:1.02}
  .rwd{position:absolute;left:72px;top:600px;width:940px;font-weight:900;font-size:50px;line-height:1.08;letter-spacing:-1px}
  .rwd i{font-style:normal;color:${LIME}}
  .cards{position:absolute;left:66px;top:760px;display:flex;gap:24px}
  .card{width:300px;height:533px;border-radius:34px;overflow:hidden;position:relative;border:8px solid #fff}
  .c1{background:#ECEFF1 url(${WOMAN}) 50% 100%/170% auto no-repeat;transform:translateY(14px)}
  .c3{background:#ECEFF1 url(${MAN}) 50% 100%/170% auto no-repeat;transform:translateY(-10px)}
  .c2{background:${LIME};display:flex;flex-direction:column;align-items:center;justify-content:center;color:${INK}}
  .c2 b{font-weight:900;font-size:340px;line-height:.8;letter-spacing:-10px}
  .c2 span{margin-top:26px;width:92px;height:92px;border-radius:50%;background:${INK};display:flex;align-items:center;justify-content:center}
  .c2 span::after{content:'';border-left:30px solid ${LIME};border-top:19px solid transparent;border-bottom:19px solid transparent;margin-left:8px}
  .first{position:absolute;right:72px;top:66px;background:${LIME};color:${INK};font-weight:900;font-size:28px;padding:12px 22px;border-radius:99px}
  </style>
  <img class="logo" src="${LOGO_W}">
  <div class="first">${T.first}</div>
  <div class="kick">${T.kick}</div>
  <h1>${T.h1d}</h1>
  <div class="rwd">${T.rwd}</div>
  <div class="cards"><div class="card c1"></div><div class="card c2"><b>9</b><span></span></div><div class="card c3"></div></div>`;
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${common}</style></head><body class="${LANG}">${body}</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_creator-${V}-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-creator-${V}-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', V, LANG);
