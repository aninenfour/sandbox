// Hotcoin 9th Anniversary UGC poster, clean white editorial version. 1080x1350 @2x.
// Background photo: AI generated with fal (fal-ai/flux/schnell, Dec 1, 2026), lime foil "9" balloon filmed on an upright
// phone by an anonymous hand on white; levels lifted to pure white, tiny phone UI text softened. File: assets/bg-white-9.jpg.
// A = full text, B = minimal (details in the post caption).
// Reward: 30 USDT in futures trial vouchers, first 50 valid videos; +20 USDT for the most original video.
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-white.mjs A|B [en|zh]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOGO = 'file://' + path.resolve(DIR, '../../hotcoin-tradfi/public/brand/logo-official-black.png');
const BG = 'file://' + path.resolve(DIR, 'assets/bg-white-9.jpg');
const V = (process.argv[2] || 'A').toUpperCase();
const LANG = process.argv[3] || 'en';
const T = {
  en: {
    kick: '9TH ANNIVERSARY', kick2: 'VIDEO CHALLENGE',
    h1: 'Show us<br><em>your 9.</em>',
    sub: 'Film a short vertical video: a 9th anniversary wish, your Hotcoin story, or what Hotcoin means to you.',
    spec: [['FORMAT', '9:16 vertical'], ['LENGTH', '15 to 60 s'], ['SHOW', 'a 9, written or held up'], ['FACE', 'welcome, not required']],
    unit: 'USDT', rw: 'in futures trial vouchers', cap: 'First 50 valid videos', bonus: '+20 USDT · most original video',
    hire: 'We are looking for video creators to join our team. New to Hotcoin? Submit anyway.',
    cta: 'Submit via the form, link in post', date: 'DEC 3 TO 14, 2026',
    bLine: '9:16 VERTICAL · 15 TO 60 S<br>FIRST 50 VALID VIDEOS · DEC 3 TO 14',
  },
  zh: {
    kick: '九周年', kick2: '视频征集',
    h1: '晒出<br><em>你的 9</em>',
    sub: '拍一条竖版短视频：送上九周年祝福，或讲讲你和 Hotcoin 的故事。',
    spec: [['格式', '竖版 9:16'], ['时长', '15 至 60 秒'], ['出现', '一个 9，写下或举起'], ['出镜', '欢迎，非必须']],
    unit: 'USDT', rw: '合约体验券', cap: '前 50 条有效视频', bonus: '+20 USDT · 最具创意视频',
    hire: '我们正在招募视频创作者加入团队。还不是 Hotcoin 用户？也欢迎投稿。',
    cta: '通过表单投稿，链接见帖子', date: '2026.12.03 至 12.14',
    bLine: '竖版 9:16 · 15 至 60 秒<br>前 50 条有效视频 · 12.03 至 12.14',
  },
}[LANG];
const INK = '#0B0E11', LIME = '#B8F26A', GREEN = '#17A86B', GREY = '#6B7280', LINE = '#E3E6E8';

const common = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Instrument+Serif:ital@0;1&family=Noto+Sans+SC:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:${INK};font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden}
.m{font-family:'JetBrains Mono','Noto Sans SC',monospace}
.bg{position:absolute;left:0;top:70px;width:1080px;height:1350px;background:url(${BG}) center/cover no-repeat}
.top{position:absolute;left:72px;right:72px;top:60px;display:flex;justify-content:space-between;align-items:center}
.top img{height:36px}
.top .m{font-size:15px;letter-spacing:2.4px;color:${INK};text-align:right;line-height:1.5}
.top .m span{color:${GREY}}
.rule{position:absolute;left:72px;right:72px;top:118px;height:1px;background:${INK}}
h1{position:absolute;z-index:1;isolation:isolate;right:72px;text-align:right;font-weight:600;font-size:118px;line-height:.98;letter-spacing:-5px}
h1 em{font-family:'Instrument Serif','Noto Sans SC',serif;font-style:italic;font-weight:400;letter-spacing:-2px;font-size:136px;position:relative}
h1 em::after{content:'';position:absolute;left:-6px;right:-2px;bottom:16px;height:26px;background:${LIME};z-index:-1;border-radius:3px}
body.zh h1{letter-spacing:0;font-weight:700;font-size:108px;line-height:1.1}
body.zh h1 em{font-family:'Noto Sans SC',sans-serif;font-style:normal;font-weight:700;font-size:108px;letter-spacing:0}
.amt{font-weight:600;letter-spacing:-6px;line-height:.9;display:flex;align-items:flex-end;gap:10px}
.amt small{font-family:'JetBrains Mono',monospace;font-size:26px;letter-spacing:1px;font-weight:600;margin-bottom:12px}
.pill{display:inline-block;background:${LIME};color:${INK};font-weight:600;border-radius:99px}
`;
let body = '';
if (V === 'A') {
  body = `<style>
  h1{top:156px}
  .sub{position:absolute;right:72px;top:420px;width:430px;text-align:right;font-size:21px;line-height:1.42;color:${GREY};font-weight:500}
  .spec{position:absolute;right:72px;top:540px;width:430px;border-top:1px solid ${INK}}
  .spec div{display:flex;justify-content:space-between;align-items:baseline;padding:11px 0;border-bottom:1px solid ${LINE};font-size:20px;font-weight:500}
  .spec small{font-size:13.5px;letter-spacing:1.8px;color:${GREY}}
  .rw{position:absolute;left:72px;top:808px;width:430px}
  .amt{font-size:168px}
  .rw b{display:block;margin-top:14px;font-size:27px;font-weight:600;letter-spacing:-.4px}
  .rw span{display:block;margin-top:4px;font-size:20px;color:${GREY};font-weight:500}
  .rw .pill{margin-top:16px;font-size:18px;padding:8px 14px}
  .hire{position:absolute;left:72px;top:1172px;width:400px;font-size:18px;line-height:1.4;font-weight:500;border-top:1px solid ${INK};padding-top:12px}
  .foot{position:absolute;left:72px;right:72px;bottom:44px;display:flex;justify-content:space-between;align-items:baseline}
  .foot b{font-size:20px;font-weight:600}
  .foot span{font-size:15px;letter-spacing:2px;background:#fff;padding:4px 8px;border-radius:4px}
  </style>
  <div class="bg"></div>
  <div class="top"><img src="${LOGO}"><div class="m">${T.kick}<br><span>${T.kick2}</span></div></div><div class="rule"></div>
  <h1>${T.h1}</h1>
  <div class="sub">${T.sub}</div>
  <div class="spec">${T.spec.map(([a, b]) => `<div><small class="m">${a}</small><span>${b}</span></div>`).join('')}</div>
  <div class="rw"><div class="amt">30<small>${T.unit}</small></div><b>${T.rw}</b><span>${T.cap}</span><div class="pill">${T.bonus}</div></div>
  <div class="hire">${T.hire}</div>
  <div class="foot"><b>${T.cta}</b><span class="m">${T.date}</span></div>`;
} else {
  body = `<style>
  h1{top:170px}
  .rw{position:absolute;left:72px;top:860px;width:440px}
  .amt{font-size:190px}
  .rw b{display:block;margin-top:16px;font-size:30px;font-weight:600;letter-spacing:-.4px}
  .rw .pill{margin-top:16px;font-size:19px;padding:8px 15px}
  .line{position:absolute;left:72px;top:1150px;width:430px;font-size:15px;line-height:1.6;letter-spacing:1.2px;color:${INK};border-top:1px solid ${INK};padding-top:12px}
  </style>
  <div class="bg"></div>
  <div class="top"><img src="${LOGO}"><div class="m">${T.kick}<br><span>${T.kick2}</span></div></div><div class="rule"></div>
  <h1>${T.h1}</h1>
  <div class="rw"><div class="amt">30<small>${T.unit}</small></div><b>${T.rw}</b><div class="pill">${T.bonus}</div></div>
  <div class="line m">${T.bLine}</div>`;
}
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${common}</style></head><body class="${LANG}">${body}</body></html>`;
const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_white-${V}-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-white-${V}-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', V, LANG);
