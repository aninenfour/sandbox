// Hotcoin 9th Anniversary UGC video challenge poster, "Show us your 9". 1080x1350 @2x.
// Rules (owner, Dec 1, 2026): vertical video, face welcome not required; topics: anniversary wishes, Hotcoin story,
// impressions of the brand. Reward: 30 USDT in futures trial vouchers to the first 50 valid videos (first come, first served),
// plus 20 USDT extra for the most original and clear video. Creator-hiring line on the poster.
// Dates are a proposal pending team approval (Dec 3 to 14, 2026, UTC+8).
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render.mjs [en|zh]
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOGO = 'file://' + path.resolve(DIR, '../../hotcoin-tradfi/public/brand/logo-official-white.png');
const LANG = process.argv[2] || 'en';
const T = {
  en: {
    kick: '9TH ANNIVERSARY · VIDEO CHALLENGE',
    h1: 'Show us<br>your <i>9</i>.',
    sub: 'Join the celebration. Film a short vertical video: your 9th anniversary wish, your Hotcoin story, or what Hotcoin means to you.',
    fmt: [['9:16', 'Vertical video'], ['15 to 60 s', 'Short and clear'], ['Show a 9', 'Write it, hold it up'], ['Face welcome', 'Not required']],
    phTop: 'VERTICAL 9:16', phBot: '15 TO 60 SECONDS', phYou: 'you, on camera (optional)',
    ideasH: 'Say anything',
    ideas: ['Happy 9th wishes', 'Your Hotcoin story', 'What Hotcoin means to you'],
    amt: '30', unit: 'USDT', rw: 'in futures trial vouchers', cap: 'First 50 valid videos',
    bonus: '+20 USDT for the most original video',
    hire: 'We are looking for video creators to join our team. New to Hotcoin? Submit anyway, we want to meet you.',
    cta: 'Submit via the form · link in post', date: 'Dec 3 to 14, 2026',
  },
  zh: {
    kick: '九周年 · 视频征集',
    h1: '晒出<br>你的 <i>9</i>',
    sub: '一起庆祝。拍一条竖版短视频：送上九周年祝福，或讲讲你和 Hotcoin 的故事。',
    fmt: [['9:16', '竖版视频'], ['15 至 60 秒', '简短清晰'], ['出现 9', '写下或举起'], ['欢迎出镜', '非必须']],
    phTop: '竖版 9:16', phBot: '15 至 60 秒', phYou: '你本人出镜（可选）',
    ideasH: '内容随你',
    ideas: ['九周年祝福', '你和 Hotcoin 的故事', 'Hotcoin 对你的意义'],
    amt: '30', unit: 'USDT', rw: '合约体验券', cap: '前 50 条有效视频',
    bonus: '最具创意视频额外 +20 USDT',
    hire: '我们正在招募视频创作者加入团队。还不是 Hotcoin 用户？也欢迎投稿。',
    cta: '通过表单投稿 · 链接见帖子', date: '2026年12月3日至14日',
  },
}[LANG];

const INK = '#0B0E11', LIME = '#B8F26A', GREEN = '#7EC25A';
const html = `<!doctype html><html><head><meta charset="utf-8">
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&family=Noto+Sans+SC:wght@500;700;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:${INK};color:#fff;font-family:'Inter Tight','Noto Sans SC',sans-serif;position:relative;overflow:hidden}
.m{font-family:'JetBrains Mono','Noto Sans SC',monospace}
.grain{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.05) 1px,transparent 1.4px);background-size:7px 7px}
.glow{position:absolute;right:-180px;top:180px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(184,242,106,.20),rgba(184,242,106,0) 65%)}
.top{position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center}
.top img{height:40px}
.kick{font-size:17px;letter-spacing:2.6px;border:1.5px solid rgba(255,255,255,.35);border-radius:99px;padding:9px 18px}
h1{position:absolute;left:72px;top:150px;font-weight:800;font-size:124px;line-height:.98;letter-spacing:-5px}
h1 i{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;color:${LIME};font-size:150px;letter-spacing:0}
body.zh h1{letter-spacing:0;font-size:112px;line-height:1.06}
.sub{position:absolute;left:72px;top:440px;width:490px;font-size:26px;line-height:1.38;color:#C9CFCC;font-weight:500}
.fmt{position:absolute;left:72px;top:628px;width:470px;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fmt div{border:1.5px solid rgba(255,255,255,.18);border-radius:16px;padding:14px 16px}
.fmt b{display:block;font-size:30px;font-weight:700;color:${LIME};letter-spacing:-.5px}
.fmt span{font-size:19px;color:#C9CFCC}
.ideas{position:absolute;left:72px;top:776px;width:470px}
.ideas small{font-size:16px;letter-spacing:2px;color:#9AA3A0}
.ideas div{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.ideas span{font-size:19px;font-weight:600;background:rgba(255,255,255,.08);border-radius:99px;padding:8px 14px}
.phone{position:absolute;right:86px;top:168px;width:356px;height:680px;border-radius:52px;background:#14191D;border:3px solid #2A3237;box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 0 0 10px #0E1215}
.screen{position:absolute;inset:16px;border-radius:40px;overflow:hidden;background:linear-gradient(180deg,#1B2226,#10161A)}
.notch{position:absolute;left:50%;top:14px;width:96px;height:26px;margin-left:-48px;border-radius:20px;background:#0B0E11}
.safe{position:absolute;left:22px;right:22px;top:56px;bottom:56px;border:2px dashed rgba(184,242,106,.55);border-radius:22px}
.lab{position:absolute;left:0;right:0;text-align:center;font-size:15px;letter-spacing:2px;color:${LIME}}
.lab.t{top:22px}.lab.b{bottom:20px}
.person{position:absolute;left:50%;top:150px;margin-left:-70px;width:140px;height:250px}
.person .h{position:absolute;left:35px;top:0;width:70px;height:70px;border-radius:50%;border:2px solid rgba(255,255,255,.35)}
.person .s{position:absolute;left:0;top:84px;width:140px;height:170px;border-radius:70px 70px 18px 18px;border:2px solid rgba(255,255,255,.35);border-bottom:none}
.card{position:absolute;left:50%;top:300px;margin-left:-92px;width:184px;height:200px;background:#F4F1EA;border-radius:14px;transform:rotate(-6deg);box-shadow:0 18px 40px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}
.card b{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400;font-size:220px;line-height:1;color:${INK};margin-top:-14px}
.card::after{content:'';position:absolute;left:14px;top:14px;width:22px;height:22px;border-radius:50%;background:${LIME}}
.you{position:absolute;left:0;right:0;top:532px;text-align:center;font-size:17px;color:#C9CFCC}
.rec{position:absolute;right:40px;top:72px;display:flex;align-items:center;gap:7px;font-size:14px;color:#fff}
.rec i{width:12px;height:12px;border-radius:50%;background:#F6465D}
.reward{position:absolute;left:72px;right:72px;top:908px;height:200px;border-radius:28px;background:${LIME};color:${INK};display:flex;align-items:center;padding:0 40px;gap:30px}
.amt{font-weight:800;font-size:150px;letter-spacing:-6px;line-height:1}
.amt small{font-size:40px;letter-spacing:0;margin-left:8px;font-weight:700}
.rw{display:flex;flex-direction:column;gap:6px}
.rw b{font-size:36px;font-weight:700;letter-spacing:-.5px;line-height:1.1}
.rw span{font-size:24px;font-weight:600}
.rw em{font-style:normal;margin-top:6px;font-size:22px;font-weight:700;background:${INK};color:${LIME};border-radius:99px;padding:7px 14px;align-self:flex-start}
.hire{position:absolute;left:72px;right:72px;top:1136px;display:flex;align-items:center;gap:16px;font-size:24px;line-height:1.3;color:#fff;font-weight:600}
.hire i{flex:none;width:44px;height:44px;border-radius:50%;border:2px solid ${LIME};display:flex;align-items:center;justify-content:center;color:${LIME};font-style:normal;font-size:22px;font-weight:800}
.foot{position:absolute;left:72px;right:72px;bottom:58px;display:flex;justify-content:space-between;align-items:center;border-top:1.5px solid rgba(255,255,255,.18);padding-top:20px}
.foot b{font-size:26px;font-weight:700}
.foot span{font-size:22px;color:${LIME}}
</style></head><body class="${LANG}">
<div class="grain"></div><div class="glow"></div>
<div class="top"><img src="${LOGO}"><div class="kick m">${T.kick}</div></div>
<h1>${T.h1}</h1>
<div class="sub">${T.sub}</div>
<div class="fmt">${T.fmt.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
<div class="phone"><div class="screen">
  <div class="rec m"><i></i>REC</div>
  <div class="lab t m">${T.phTop}</div>
  <div class="safe"></div>
  <div class="person"><div class="h"></div><div class="s"></div></div>
  <div class="card"><b>9</b></div>
  <div class="you">${T.phYou}</div>
  <div class="lab b m">${T.phBot}</div>
</div></div>
<div class="reward"><div class="amt">${T.amt}<small>${T.unit}</small></div>
  <div class="rw"><b>${T.rw}</b><span>${T.cap}</span><em>${T.bonus}</em></div></div>
<div class="hire"><i>+</i><div>${T.hire}</div></div>
<div class="foot"><b>${T.cta}</b><span class="m">${T.date}</span></div>
</body></html>`;

const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const f = path.join(out, `_poster-${LANG}.html`);
fs.writeFileSync(f, html);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1800);
await pg.screenshot({path: path.join(out, `poster-${LANG}.png`)});
await b.close();
fs.unlinkSync(f);
console.log('done', LANG);
