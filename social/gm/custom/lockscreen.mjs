// GM "lock screen" set: a film GM photo at half opacity as the phone wallpaper, big clock + date, and ONE notification:
// "Hotcoin followed you". Generic lock-screen look drawn in code (official Hotcoin mark as avatar; no platform logos).
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/lockscreen.mjs ["Monday, December 14"] [10:00]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [DATE = 'Monday, December 14', TIME = '10:00'] = process.argv.slice(2);
const b64 = (f, t = 'jpeg') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const SYM = b64(`${DIR}/../../../hotcoin-tradfi/public/brand/symbol-official-white.png`, 'png');
const LIME = '#B8F26A', INK = '#0B0E11';
const JOBS = [
  {name: 'neon', src: 'inbox/spare/film-neon-rain.branded.jpg', op: .55, pos: 'center'},
  {name: 'cabin', src: 'inbox/spare/film-cabin-mug.branded.jpg', op: .5, pos: 'center'},
  {name: 'crosswalk', src: 'inbox/spare/film-crosswalk-chill.jpg', op: .5, pos: 'center'},
];
const lock = `<svg width="30" height="38" viewBox="0 0 30 38"><rect x="3" y="16" width="24" height="20" rx="5" fill="#fff"/><path d="M8 17 V11 a7 7 0 0 1 14 0 V17" fill="none" stroke="#fff" stroke-width="3.4"/></svg>`;
const torch = `<svg width="26" height="40" viewBox="0 0 26 40"><path d="M2 2h22v6l-5 8v20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V16L2 8z" fill="#fff"/><rect x="11.5" y="20" width="3" height="7" rx="1.5" fill="#3a3a3a"/></svg>`;
const cam = `<svg width="38" height="34" viewBox="0 0 26 22"><path d="M3 6h5l2-3h6l2 3h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="#fff"/><circle cx="13" cy="13" r="4.2" fill="#3a3a3a"/></svg>`;
const round = (x, icon) => `<div style="position:absolute;bottom:92px;${x};width:104px;height:104px;border-radius:50%;background:rgba(40,40,40,.55);backdrop-filter:blur(20px);display:flex;align-items:center;justify-content:center">${icon}</div>`;
const br = await chromium.launch();
fs.mkdirSync(`${DIR}/../out/dec13`, {recursive: true});
for (const j of JOBS) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden;background:#000;font-family:'Inter Tight';color:#fff}</style></head><body>
<div style="position:absolute;inset:-20px;background:url(${b64(`${DIR}/../${j.src}`)}) ${j.pos}/cover;opacity:${j.op};filter:blur(1.5px) saturate(1.1)"></div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 40%,rgba(0,0,0,.35))"></div>
<div style="position:absolute;top:70px;left:0;right:0;display:flex;justify-content:center">${lock}</div>
<div style="position:absolute;top:150px;left:0;right:0;text-align:center;font-weight:600;font-size:40px;letter-spacing:.2px;opacity:.92">${DATE}</div>
<div style="position:absolute;top:196px;left:0;right:0;text-align:center;font-weight:700;font-size:236px;letter-spacing:-8px;line-height:1">${TIME}</div>
<div style="position:absolute;top:560px;left:60px;right:60px;border-radius:40px;background:rgba(250,250,245,.80);backdrop-filter:blur(26px) saturate(1.4);
  box-shadow:0 0 0 1px rgba(184,242,106,.35),0 0 60px rgba(184,242,106,.28),0 24px 60px rgba(0,0,0,.35);padding:28px 32px;display:flex;align-items:center;gap:26px;color:${INK}">
 <div style="flex:0 0 100px;height:100px;border-radius:24px;background:${INK};display:flex;align-items:center;justify-content:center"><img src="${SYM}" style="width:58px"></div>
 <div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:baseline">
   <span style="font-weight:800;font-size:40px;letter-spacing:-.5px">Hotcoin</span><span style="font-size:28px;font-weight:600;color:rgba(11,14,17,.5)">now</span></div>
  <div style="font-size:38px;font-weight:600;margin-top:4px;color:rgba(11,14,17,.85)">followed you</div></div></div>
${round('left:80px', torch)}${round('right:80px', cam)}
<div style="position:absolute;bottom:30px;left:50%;transform:translateX(-50%);width:300px;height:10px;border-radius:6px;background:#fff;opacity:.9"></div>
</body></html>`;
  const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
  await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
  const out = `${DIR}/../out/dec13/lock-${j.name}.jpg`; await p.screenshot({path: out, type: 'jpeg', quality: 92}); await p.close(); console.log(out);
}
await br.close();
