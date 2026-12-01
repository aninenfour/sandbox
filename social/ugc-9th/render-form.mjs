// Hotcoin 9th Anniversary UGC: Google Form header image (1600x400) and a preview of the form as it will look.
// Questions match create-form.gs. Photo: owner's guy + 9 balloon (assets/user/guy-only*.png).
// Run: PW_PATH=$(npm root -g)/playwright node social/ugc-9th/render-form.mjs
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const A = (f) => 'file://' + path.resolve(DIR, f);
const INK = '#0B0E11', LIME = '#B8F26A', DOT = '#7EC25A';
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;900&family=Roboto:wght@400;500&display=block');`;
const header = `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;height:400px;position:relative;overflow:hidden;font-family:'Inter Tight',sans-serif;color:${INK};
  background:radial-gradient(circle at 78% 70%, #F4FFE0 0%, #D9F8A6 24%, ${LIME} 52%, #9CD94F 100%)}
.bands{position:absolute;inset:0;background:linear-gradient(118deg, transparent 0 40%, rgba(255,255,255,.22) 40% 52%, transparent 52% 62%, rgba(255,255,255,.14) 62% 70%, transparent 70%)}
.panel{position:absolute;inset:0;background:linear-gradient(200deg,#1A2025,${INK} 60%);clip-path:polygon(84% 0,100% 0,100% 100%,74% 100%)}
.panel2{position:absolute;inset:0;background:${DOT};clip-path:polygon(82.6% 0,84% 0,74% 100%,72.6% 100%)}
.logo{position:absolute;left:72px;top:54px;height:40px}
.k{position:absolute;left:72px;top:128px;background:#fff;padding:8px 14px;font-weight:900;font-size:26px}
h1{position:absolute;left:66px;top:178px;font-weight:900;font-size:84px;line-height:.92;letter-spacing:-3px}
.guy{position:absolute;left:1000px;top:40px;width:640px;height:1502px;background:url(${A('assets/user/guy-only.png')}) left top/100% auto no-repeat;filter:drop-shadow(0 14px 24px rgba(0,0,0,.25))}
.ball{position:absolute;left:850px;top:70px;width:160px;height:258px;background:url(${A('assets/user/guy-only-balloon.png')}) center/contain no-repeat;filter:drop-shadow(0 12px 20px rgba(0,0,0,.3))}
</style></head><body><div class="bands"></div><div class="panel2"></div><div class="panel"></div>
<div class="guy"></div><div class="ball"></div>
<img class="logo" src="${A('../../hotcoin-tradfi/public/brand/logo-official-black.png')}">
<div class="k">9TH ANNIVERSARY</div><h1>VIDEO CHALLENGE<br>WIN 30 USDT</h1></body></html>`;

const Q = [
  ['Hotcoin UID', 'Find it in your Hotcoin profile. New to Hotcoin? Sign up at hotcoin.com first.', 'text', true],
  ['Name or nickname', '', 'text', true],
  ['X or Telegram handle', 'For example @yourname. We use it to contact winners.', 'text', true],
  ['Link to your video', 'Upload your video to Google Drive, Dropbox, iCloud or OneDrive and paste the link here. Set sharing to "Anyone with the link can view". Vertical 9:16, 15 to 60 seconds.', 'text', true],
  ['Link to your public post (optional)', 'Posted it on X, TikTok or Instagram with #Hotcoin9? Paste the link.', 'text', false],
  ['What is your video about?', '', ['My 9th anniversary wish', 'My Hotcoin story', 'What Hotcoin means to me', 'Other:'], true],
  ['Video language', 'For example English, Portuguese, Vietnamese.', 'text', false],
  ['Would you like to create videos with Hotcoin?', '', ['Yes, full-time', 'Yes, part-time or freelance', 'Not right now'], true],
  ['Portfolio or social profile', 'Optional. A link to your other videos.', 'text', false],
  ['Confirm', '', {check: ['This video is my own. No AI-generated people, faces or voices.', 'Hotcoin may use my video in the 9th anniversary recap and on its official channels.', 'I have read the rules: first 50 valid videos, one entry per person.']}, true],
];
const card = ([t, h, type, req]) => {
  let body;
  if (type === 'text') body = `<div class="line">Your answer</div>`;
  else if (type === 'upload') body = `<div class="up"><span>&#8679;</span> Add file</div>`;
  else if (Array.isArray(type)) body = type.map((o) => `<div class="opt"><i class="r"></i>${o}${o === 'Other:' ? '<span class="ol"></span>' : ''}</div>`).join('');
  else body = type.check.map((o) => `<div class="opt"><i class="c"></i>${o}</div>`).join('');
  return `<div class="card"><div class="qt">${t}${req ? ' <b>*</b>' : ''}</div>${h ? `<div class="help">${h}</div>` : ''}${body}</div>`;
};
const preview = `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
body{width:900px;background:#EEF6E4;font-family:Roboto,sans-serif;color:#202124;padding:24px 70px 48px}
.hdr{width:760px;height:190px;border-radius:8px;background:url(form-header.jpg) center/cover}
.card{width:760px;background:#fff;border-radius:8px;border:1px solid #DADCE0;margin-top:12px;padding:24px}
.title{border-top:10px solid ${DOT};padding-top:22px}
.title h1{font-size:30px;font-weight:400;margin-bottom:12px}
.title p{font-size:14px;line-height:1.5;margin-bottom:10px}
.title .acc{border-top:1px solid #DADCE0;margin:16px -24px 0;padding:14px 24px 0;font-size:14px;color:#5F6368}
.title .req{color:#D93025;font-size:14px;margin-top:10px}
.qt{font-size:16px;font-weight:400;margin-bottom:6px}.qt b{color:#D93025;font-weight:400}
.help{font-size:12px;color:#5F6368;margin-bottom:14px}
.line{width:50%;border-bottom:1px solid #DADCE0;padding:10px 0 6px;color:#70757A;font-size:14px;margin-top:14px}
.up{display:inline-flex;gap:8px;align-items:center;border:1px solid #DADCE0;border-radius:4px;padding:8px 16px;color:#3E7E1E;font-weight:500;font-size:14px;margin-top:8px}
.opt{display:flex;align-items:center;gap:14px;font-size:14px;padding:9px 0}
.r,.c{flex:none;width:20px;height:20px;border:2px solid #5F6368}.r{border-radius:50%}.c{border-radius:2px}
.ol{display:inline-block;width:240px;border-bottom:1px solid #DADCE0;margin-left:8px}
.foot{width:760px;display:flex;justify-content:space-between;align-items:center;margin-top:18px}
.btn{background:${DOT};color:#fff;font-weight:500;font-size:14px;padding:10px 24px;border-radius:4px}
.clr{color:#3E7E1E;font-size:14px;font-weight:500}
</style></head><body><div class="hdr"></div>
<div class="card title"><h1>Hotcoin 9th Anniversary Video Challenge</h1>
<p>Film a vertical video for Hotcoin's 9th anniversary: your wish, your Hotcoin story, or what Hotcoin means to you. Show a 9 in it.</p>
<p>30 USDT in futures trial vouchers for each of the first 50 valid videos.<br>+20 USDT in futures trial vouchers for the most original and clear video.</p>
<p>Dec 3 to 14, 2026 (UTC+8). One entry per person and per UID. Full rules: <u style="color:#1A73E8">docs.google.com/document/d/1FNI4…</u></p>
<p>We are also looking for video creators to join our team. New to Hotcoin? Submit anyway.</p>
<p>Futures trading is high risk.</p>
<div class="req">* Indicates required question</div></div>
<div class="card"><div class="qt">Email <b>*</b></div><div class="line">Your email</div></div>
${Q.map(card).join('')}
<div class="foot"><span class="btn">Submit</span><span class="clr">Clear form</span></div>
</body></html>`;

const out = path.join(DIR, 'out');
fs.mkdirSync(out, {recursive: true});
const b = await chromium.launch();
let f = path.join(DIR, '_form-header.html');
fs.writeFileSync(f, header);
let pg = await b.newPage({viewport: {width: 1600, height: 400}, deviceScaleFactor: 1});
await pg.goto('file://' + f);
await pg.waitForTimeout(1500);
await pg.screenshot({path: path.join(out, 'form-header.png')});
fs.unlinkSync(f);
const {execSync} = await import('child_process');
execSync(`python3 -c "from PIL import Image; Image.open('${path.join(out, 'form-header.png')}').convert('RGB').save('${path.join(DIR, 'form-header.jpg')}', quality=92)"`);
f = path.join(DIR, '_form-preview.html');
fs.writeFileSync(f, preview);
pg = await b.newPage({viewport: {width: 900, height: 1000}, deviceScaleFactor: 2});
await pg.goto('file://' + f);
await pg.waitForTimeout(1500);
await pg.screenshot({path: path.join(DIR, 'form-preview.png'), fullPage: true});
fs.unlinkSync(f);
await b.close();
console.log('done');
