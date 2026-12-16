// Christmas x TaskOn giveaway, two 2:1 graphics (1600x800 CSS, rendered at 2x = 3200x1600).
//   main: Ronaldinho key visual (adapted from the approved square "XMAS" TaskOn poster, Dec 10, in TaskOn_圣诞活动_预算申请.docx).
//   site: website gift, adapted from the Lucky Draw "Shoot to Win" video (hotcoin-tradfi/src/luckyshot/LuckyShot.tsx).
// Sources / facts:
//   - $1,500 in rewards: owner brief Dec 15, 2026; TaskOn budget doc (Dec 10): 1,000 USDT event pool + 500 USDT Taskmas joint pool.
//   - Website gift = 9th anniversary Lucky Draw at hotcoin.com/en_US/campaign/anniversary9. Register = +1 shot, grand prizes Porsche 911,
//     Rolex Datejust 41, 1 BTC (only 1 of each), plus a Hotcoin Christmas Gift Box among the prizes: campaign page + recording, checked Dec 8, 2026.
// Art: Ronaldinho official studio photo 10 (social/brand-assets/r10 on branch claude/beautiful-noether-8uelys), rembg cut (cut.py),
//   signature from the official Spot #25 art. Ambassador layout follows the owner's Dec 6 rule (kv.mjs): waist crop dissolving into the
//   dark base, giant word behind him, lime light + slash strokes, signature + name + title, one offer block.
//   TaskOn icon: taskon.xyz/favicon-512.png (official). Lucky Draw art: Hotcoin's own campaign files (hotcoin-tradfi/public/luckyshot).
// Usage: PW_PATH=$(npm root -g)/playwright node social/events/2026-12-xmas-taskon/render.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = DIR + '/../../..';
const LS = ROOT + '/hotcoin-tradfi/public/luckyshot';
const b64 = (f) => `data:image/${f.endsWith('.jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(f).toString('base64');
const INK = '#07090A', LIME = '#B8F26A', G = '#7EC25A', WHITE = '#F5F7F2';
const LOGO = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`);
const SYM = b64(`${ROOT}/hotcoin-tradfi/public/brand/symbol-official-white.png`);
const TASKON = b64(`${DIR}/art/taskon-icon.png`);
const W = 1600, H = 800;

// seeded snow: small sharp flakes plus a few soft bokeh ones
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const snow = (n, xs = [0, W]) => Array.from({length: n}, () => {
  const big = rnd() < .14, r = big ? 5 + rnd() * 6 : 1.2 + rnd() * 2.4, x = xs[0] + rnd() * (xs[1] - xs[0]), y = rnd() * H;
  return `<div style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#fff;opacity:${big ? .16 : .35 + rnd() * .4};${big ? 'filter:blur(3px)' : ''}"></div>`;
}).join('');
// hanging bauble with the Hotcoin symbol (from the v1 square poster)
const bauble = (x, len, r, kind) => {
  const fill = kind === 'lime' ? `radial-gradient(circle at 35% 30%,#E4FFB8 0%,${LIME} 30%,#5E9A2F 100%)`
    : kind === 'white' ? 'radial-gradient(circle at 35% 30%,#fff 0%,#D9DDD6 45%,#8C918A 100%)'
    : 'radial-gradient(circle at 35% 30%,#4A5249 0%,#1A1F1C 55%,#070908 100%)';
  return `<div style="left:${x - 1}px;top:0;width:2px;height:${len}px;background:linear-gradient(rgba(255,255,255,.1),rgba(255,255,255,.55))"></div>
  <div style="left:${x - 9}px;top:${len - 4}px;width:18px;height:12px;border-radius:3px;background:linear-gradient(#cfd3cc,#7b807a)"></div>
  <div style="left:${x - r}px;top:${len + 6}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:${fill};box-shadow:0 18px 40px rgba(0,0,0,.55)${kind === 'lime' ? ',0 0 50px rgba(184,242,106,.35)' : ''};display:flex;align-items:center;justify-content:center">
   <img src="${SYM}" style="width:${r * .9}px;${kind === 'dark' ? '' : 'filter:invert(1) brightness(.15)'};opacity:${kind === 'dark' ? .9 : .8}"></div>`;
};
const head = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;background:${INK};font-family:'Inter Tight';color:${WHITE};overflow:hidden;position:relative}
body>*{position:absolute}.m{font-family:'JetBrains Mono';font-weight:700}.s{font-family:'Instrument Serif';font-style:italic;font-weight:400}
.lock{display:flex;align-items:center;gap:18px}.lock .x{font-family:'JetBrains Mono';font-size:20px;opacity:.6}
.tk{display:flex;align-items:center;gap:10px;font-weight:800;font-size:31px;letter-spacing:-.5px}</style></head><body>`;
const lockup = (top) => `<div class="lock" style="left:72px;top:${top}px"><img src="${LOGO}" style="height:36px"><span class="x">×</span>
 <span class="tk"><img src="${TASKON}" style="height:36px;border-radius:50%">TaskOn</span></div>`;

// ---------- 1. main: Ronaldinho KV ----------
const strokes = Array.from({length: 30}, (_, i) => { const x = 200 + i * 62; return `<line x1="${x}" y1="${H}" x2="${x + 560}" y2="0" stroke="${G}" stroke-width="${i % 3 === 0 ? 5 : 2}" stroke-opacity=".3"/>`; }).join('');
const main = head + `
<div style="inset:0;background:radial-gradient(ellipse 40% 62% at 70% 46%,rgba(126,194,90,.42),transparent 70%)"></div>
<svg width="${W}" height="${H}" style="left:0;top:0;-webkit-mask-image:radial-gradient(ellipse 36% 60% at 71% 45%,#000 30%,transparent 75%)">${strokes}</svg>
${snow(110, [560, W])}
<div style="left:660px;width:920px;top:50px;text-align:center;font-weight:900;font-size:300px;letter-spacing:-12px;line-height:.82;
 background:linear-gradient(180deg,${LIME} 0%,rgba(184,242,106,.1) 80%);-webkit-background-clip:text;color:transparent">XMAS</div>
${bauble(700, 70, 34, 'white')}${bauble(1505, 120, 44, 'lime')}${bauble(1408, 40, 26, 'dark')}
<img src="${b64(DIR + '/art/cut-10.png')}" style="left:1120px;transform:translateX(-50%);top:118px;height:900px;filter:drop-shadow(0 0 60px rgba(126,194,90,.28)) drop-shadow(0 30px 40px rgba(0,0,0,.5))">
<div style="left:560px;right:0;bottom:0;height:300px;background:linear-gradient(180deg,rgba(7,9,10,0) 0%,${INK} 70%)"></div>
<div style="left:0;top:0;bottom:0;width:760px;background:linear-gradient(90deg,${INK} 0%,${INK} 62%,rgba(7,9,10,0) 100%)"></div>
${lockup(56)}
<div style="right:64px;bottom:52px;text-align:right">
 <img src="${b64(DIR + '/art/signature.png')}" style="position:relative;display:block;height:70px;margin-left:auto">
 <div style="position:relative;font-weight:700;font-size:24px;margin-top:4px">Ronaldinho</div>
 <div class="m" style="position:relative;font-size:13px;letter-spacing:2px;opacity:.7;margin-top:4px">HOTCOIN AMBASSADOR</div></div>
<div style="left:72px;top:176px;width:600px">
 <div class="m" style="position:relative;font-size:18px;letter-spacing:4px;color:${LIME}">CHRISTMAS QUEST · 9TH ANNIVERSARY</div>
 <div style="position:relative;font-weight:900;font-size:150px;letter-spacing:-7px;line-height:.9;margin-top:18px;color:${LIME}">$1,500</div>
 <div style="position:relative;font-weight:800;font-size:54px;letter-spacing:-2px;line-height:1;margin-top:8px">in Christmas rewards</div>
 <div style="position:relative;font-weight:500;font-size:23px;line-height:1.35;margin-top:20px;opacity:.82">Celebrate a legendary Christmas with Ronaldinho. Complete quests on TaskOn and unwrap rewards.</div>
 <div style="position:relative;display:flex;align-items:center;gap:14px;margin-top:24px;padding:14px 18px;border-radius:16px;background:rgba(184,242,106,.08);box-shadow:inset 0 0 0 1.5px rgba(184,242,106,.35)">
  <img src="${b64(LS + '/giftbox.png')}" style="height:52px;border-radius:8px">
  <div style="font-weight:700;font-size:21px;line-height:1.25">Plus a free shot at a gift for<br>every new user on hotcoin.com</div></div>
 <div style="position:relative;display:flex;align-items:center;gap:22px;margin-top:28px">
  <div class="m" style="background:${LIME};color:${INK};font-size:21px;letter-spacing:2px;padding:16px 26px;border-radius:12px">LIVE ON TASKON</div>
  <div style="font-weight:600;font-size:20px;opacity:.7">Play your way. Make it magic.</div></div>
</div></body></html>`;

// ---------- 2. site: Lucky Draw gift ----------
const card = (img, t, s, w, h, fit, only1, feat) => `<div style="position:relative;width:${w}px;height:${h}px;border-radius:${feat ? 26 : 22}px;padding:12px;display:flex;flex-direction:column;align-items:center;flex:none;
  background:linear-gradient(170deg,#1A1F1C 0%,#0D100E 60%,#0A0C0B 100%);box-shadow:0 24px 50px rgba(0,0,0,.6),inset 0 0 0 1.5px rgba(184,242,106,${feat ? .8 : .2})${feat ? ',0 0 60px rgba(184,242,106,.45)' : ''}">
  <div style="position:relative;width:100%;height:${h * .6}px;border-radius:18px;overflow:hidden;background:radial-gradient(circle at 50% 38%,#34531D 0%,#253A14 62%,#1C2D0F 100%);box-shadow:inset 0 0 0 2.5px ${LIME}">
   <img src="${img}" style="position:absolute;inset:0;width:100%;height:100%;${fit}"></div>
  <div style="margin-top:12px;font-weight:800;font-size:${feat ? 27 : 22}px;letter-spacing:-.3px;text-align:center;line-height:1.05">${t}</div>
  <div style="margin-top:5px;font-weight:600;font-size:${feat ? 15 : 13}px;opacity:.55;text-align:center">${s}</div>
  ${only1 ? `<div class="m" style="position:absolute;top:20px;right:20px;font-size:11px;letter-spacing:1.5px;color:${INK};background:${LIME};padding:4px 7px;border-radius:6px">ONLY 1</div>` : ''}</div>`;
const contain = (p) => `object-fit:contain;padding:${p}px;filter:drop-shadow(0 10px 14px rgba(0,0,0,.55))`;
const site = head + `
<img src="${b64(LS + '/site/goal.jpg')}" style="left:430px;top:-190px;width:1300px">
<div style="left:0;right:0;top:0;height:200px;background:linear-gradient(${INK},rgba(7,9,10,0))"></div>
<div style="left:0;top:0;bottom:0;width:900px;background:linear-gradient(90deg,${INK} 0%,${INK} 50%,rgba(7,9,10,0) 100%)"></div>
<div style="left:0;right:0;bottom:0;height:160px;background:linear-gradient(rgba(7,9,10,0),rgba(7,9,10,.6))"></div>
${snow(140, [500, W])}
${bauble(1520, 90, 36, 'lime')}${bauble(1440, 36, 22, 'white')}
<div style="left:1145px;top:360px;transform:translate(-50%,-50%);width:900px;height:520px;border-radius:50%;background:radial-gradient(ellipse,rgba(184,242,106,.28),rgba(184,242,106,0) 65%)"></div>
<div style="left:1145px;top:368px;transform:translate(-50%,-50%) scale(.9);display:flex;align-items:center;gap:14px">
 ${card(b64(LS + '/site/prize-porsche.png'), 'Porsche 911', 'Carrera GTS', 160, 236, 'object-fit:cover;object-position:30% 50%;transform:scale(1.35);transform-origin:22% 58%', true)}
 ${card(b64(LS + '/site/prize-rolex.png'), 'Rolex', 'Datejust 41', 172, 252, contain(10), true)}
 ${card(b64(LS + '/giftbox.png'), 'Christmas Gift Box', 'Hotcoin merch', 236, 326, 'object-fit:cover;-webkit-mask-image:radial-gradient(ellipse 72% 72% at 50% 50%,#000 62%,transparent 100%)', false, true)}
 ${card(b64(LS + '/site/prize-btc.png'), '1 BTC', 'Spot Token', 172, 252, contain(14), true)}
 ${card(b64(LS + '/site/icon-open-ticket.png'), '500 USDT', 'Futures Position Voucher', 160, 236, contain(12))}
</div>
<div style="left:1145px;top:660px;transform:translateX(-50%);width:150px;height:30px;border-radius:50%;background:rgba(0,0,0,.55);filter:blur(6px)"></div>
<img src="${b64(LS + '/site/ball.png')}" style="left:1145px;top:574px;transform:translateX(-50%);width:104px;filter:drop-shadow(0 0 18px rgba(184,242,106,.35))">
${lockup(56)}
<div style="left:72px;top:176px;width:600px">
 <div class="m" style="position:relative;font-size:17px;letter-spacing:4px;color:${LIME}">9TH ANNIVERSARY · LUCKY DRAW</div>
 <div style="position:relative;font-weight:800;font-size:60px;letter-spacing:-2.5px;line-height:1;margin-top:22px;white-space:nowrap">Come take your shot</div>
 <div class="s" style="position:relative;font-size:80px;line-height:1;color:${LIME};margin-top:6px;white-space:nowrap">at a Christmas gift</div>
 <div style="position:relative;font-weight:500;font-size:24px;line-height:1.38;margin-top:24px;opacity:.85;width:540px">Every new user gets a free shot. Sign up on Hotcoin, kick the ball and unwrap a prize.</div>
 <div style="position:relative;display:flex;align-items:center;gap:18px;margin-top:34px">
  <div style="font-weight:800;font-size:26px;color:${INK};background:linear-gradient(180deg,#D4FF92,${LIME} 55%,#8FD04A);padding:16px 40px;border-radius:40px;white-space:nowrap;box-shadow:0 10px 30px rgba(184,242,106,.35)">Shoot Now</div>
  ${process.env.NOLINK ? `<div style="font-weight:600;font-size:20px;opacity:.75;white-space:nowrap">Visit hotcoin.com to claim yours</div>` : `<div class="m" style="font-size:15px;white-space:nowrap;padding:12px 14px;border-radius:12px;background:rgba(7,9,10,.6);box-shadow:inset 0 0 0 1.5px ${LIME}">hotcoin.com/en_US/campaign/anniversary9</div>`}</div>
</div></body></html>`;

// lockup on graphic 2 is Hotcoin only (website campaign, not TaskOn)
const siteHtml = site.replace(/<div class="lock"[\s\S]*?TaskOn<\/span><\/div>/, `<div class="lock" style="left:72px;top:56px"><img src="${LOGO}" style="height:36px"></div>`);

const out = `${DIR}/out`; fs.mkdirSync(out, {recursive: true});
const br = await chromium.launch();
for (const [name, html] of [['hotcoin-xmas-taskon-main-2x1', main], [process.env.NOLINK ? 'hotcoin-xmas-website-gift-nolink-2x1' : 'hotcoin-xmas-website-gift-2x1', siteHtml]]) {
  const p = await br.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 2});
  await p.setContent(html, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({path: `${out}/${name}.png`}); await p.close(); console.log(name);
}
await br.close();
