// Hotcoin 9th Anniversary UGC poster, photo version. 1080x1350 @2x.
// Background: AI generated with fal (fal-ai/flux/schnell, Dec 1, 2026): lime foil "9" balloon filmed on an upright phone
// by an anonymous hand. No logos or faces in the image; tiny phone UI text softened. File: assets/bg-hand-9.jpg.
// Variant A keeps the full poster text; variant B is minimal (details go in the post caption).
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos; +20 USDT for the most original video.
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-photo.mjs A|B [en|zh]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOGO = 'file://' + path.resolve(DIR, '../../hotcoin-tradfi/public/brand/logo-official-white.png');
const BG = 'file://' + path.resolve(DIR, 'assets/bg-hand-9.jpg');
const V = (process.argv[2] || 'A').toUpperCase();
const LANG = process.argv[3] || 'en';
const T = {
  en: {
    kick: '9TH ANNIVERSARY · VIDEO CHALLENGE',
    h1A: 'Show<br>us your<br><i>9</i>.', h1B: 'Show us<br>your <i>9</i>.',
    sub: 'Film a short vertical video: your 9th anniversary wish, your Hotcoin story, or what Hotcoin means to you.',
    fmt: [['9:16', 'Vertical video'], ['15 to 60 s', 'Short and clear'], ['Show a 9', 'Write it, hold it up'], ['Face welcome', 'Not required']],
    hire: 'We are looking for video creators to join our team. New to Hotcoin? Submit anyway.',
    rw: 'in futures trial vouchers', cap: 'First 50 valid videos', bonus: '+20 USDT for the most original video',
    cta: 'Submit via the form · link in post', date: 'Dec 3 to 14, 2026',
    bLine: '9:16 vertical · 15 to 60 s · first 50 valid videos',
  },
  zh: {
    kick: '九周年 · 视频征集',
    h1A: '晒出<br>你的<br><i>9</i>', h1B: '晒出<br>你的 <i>9</i>',
    sub: '拍一条竖版短视频：送上九周年祝福，或讲讲你和 Hotcoin 的故事。',
    fmt: [['9:16', '竖版视频'], ['15 至 60 秒', '简短清晰'], ['出现 9', '写下或举起'], ['欢迎出镜', '非必须']],
    hire: '我们正在招募视频创作者加入团队。还不是 Hotcoin 用户？也欢迎投稿。',
    rw: '合约体验券', cap: '前 50 条有效视频', bonus: '最具创意视频额外 +20 USDT',
    cta: '通过表单投稿 · 链接见帖子', date: '2026年12月3日至14日',
    bLine: '竖版 9:16 · 15 至 60 秒 · 前 50 条有效视频',
  },
}[LANG];
const INK = '#0B0E11', LIME = '#B8F26A';

const css = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&family=Noto+Sans+SC:wght@500;700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#000;color:#fff;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden}
.m{font-family:'JetBrains Mono','Noto Sans SC',monospace}
.bg{position:absolute;background:url(${BG}) center/cover no-repeat}
.top{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center;z-index:3}
.top img{height:40px}
.kick{font-size:16px;letter-spacing:2.6px;border:1.5px solid rgba(255,255,255,.35);border-radius:99px;padding:9px 18px;background:rgba(0,0,0,.35)}
h1{font-weight:800;line-height:.96;letter-spacing:-4px}
h1 i{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;color:${LIME};letter-spacing:0}
body.zh h1{letter-spacing:0;line-height:1.08}
.reward{border-radius:26px;background:${LIME};color:${INK};display:flex;align-items:center;gap:26px}
.amt{font-weight:800;letter-spacing:-5px;line-height:1}
.amt small{letter-spacing:0;margin-left:6px;font-weight:700}
.rw{display:flex;flex-direction:column;gap:5px}
.rw b{font-weight:700;letter-spacing:-.5px;line-height:1.1}
.rw span{font-weight:600}
.rw em{font-style:normal;margin-top:4px;font-weight:700;background:${INK};color:${LIME};border-radius:99px;padding:6px 13px;align-self:flex-start}
`;
let body = '';
if (V === 'A') {
  body = `<style>
  .bg{left:210px;top:120px;width:979px;height:1224px}
  .fadeL{position:absolute;left:180px;top:0;width:160px;height:1350px;background:linear-gradient(90deg,#000,rgba(0,0,0,0))}
  .fadeB{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(0deg,#000 40%,rgba(0,0,0,0))}
  h1{position:absolute;left:72px;top:150px;font-size:112px}
  h1 i{font-size:150px}
  body.zh h1{font-size:104px}
  .sub{position:absolute;left:72px;top:520px;width:420px;font-size:23px;line-height:1.38;color:#C9CFCC;font-weight:500}
  .fmt{position:absolute;left:72px;top:690px;width:430px;display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .fmt div{border:1.5px solid rgba(255,255,255,.2);border-radius:14px;padding:12px 14px;background:rgba(0,0,0,.55)}
  .fmt b{display:block;font-size:25px;font-weight:700;color:${LIME}}
  .fmt span{font-size:16.5px;color:#C9CFCC}
  .hire{position:absolute;left:72px;top:912px;width:430px;font-size:20px;line-height:1.35;font-weight:600;padding-left:16px;border-left:3px solid ${LIME}}
  .reward{position:absolute;left:72px;right:72px;top:1080px;height:166px;padding:0 34px}
  .amt{font-size:120px}.amt small{font-size:34px}
  .rw b{font-size:31px}.rw span{font-size:21px}.rw em{font-size:19px}
  .foot{position:absolute;left:72px;right:72px;bottom:46px;display:flex;justify-content:space-between;align-items:center}
  .foot b{font-size:24px;font-weight:700}.foot span{font-size:20px;color:${LIME}}
  </style>
  <div class="bg"></div><div class="fadeL"></div><div class="fadeB"></div>
  <div class="top"><img src="${LOGO}"><div class="kick m">${T.kick}</div></div>
  <h1>${T.h1A}</h1>
  <div class="sub">${T.sub}</div>
  <div class="fmt">${T.fmt.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  <div class="hire">${T.hire}</div>
  <div class="reward"><div class="amt">30<small>USDT</small></div><div class="rw"><b>${T.rw}</b><span>${T.cap}</span><em>${T.bonus}</em></div></div>
  <div class="foot"><b>${T.cta}</b><span class="m">${T.date}</span></div>`;
} else {
  body = `<style>
  .bg{left:0;top:0;width:1088px;height:1360px}
  .fade{position:absolute;inset:0;background:radial-gradient(ellipse 760px 560px at 0% 100%,rgba(0,0,0,.92) 35%,rgba(0,0,0,0) 100%)}
  h1{position:absolute;left:72px;top:808px;font-size:118px}
  h1 i{font-size:160px}
  body.zh h1{font-size:108px;top:800px}
  .reward{position:absolute;left:72px;top:1112px;height:140px;padding:0 26px 0 28px;gap:20px}
  .amt{font-size:92px}.amt small{font-size:27px}
  .rw b{font-size:25px}.rw span{font-size:18.5px}
  .line{position:absolute;left:72px;bottom:44px;font-size:19px;letter-spacing:.5px;color:#E6EAE8}
  </style>
  <div class="bg"></div><div class="fade"></div>
  <div class="top"><img src="${LOGO}"><div class="kick m">${T.kick}</div></div>
  <h1>${T.h1B}</h1>
  <div class="reward"><div class="amt">30<small>USDT</small></div><div class="rw"><b>${T.rw}</b><span>${T.bonus}</span></div></div>
  <div class="line m">${T.bLine}</div>`;
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${LANG}">${body}</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_photo-${V}-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-photo-${V}-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', V, LANG);
