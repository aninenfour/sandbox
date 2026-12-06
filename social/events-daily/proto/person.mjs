// Person-led event posters (owner, Dec 6): the ambassador big and grounded, never floating. Layout options A-D for review.
// Uses the official studio photos (art/r10/cut-NN.png from proto/person-cut.py). Same grain palette as grain.mjs.
// A: close-up hero, torso bleeds off the bottom/right, headline stacked left.
// B: full body standing on a floor shadow, text column left.
// C: pointing at you, cropped at the knees and bled off the bottom, centre-right.
// D: arms up, giant amount BEHIND him (depth), cropped at the thighs.
// Usage: PW_PATH=... node proto/person.mjs <slug> [dark|lime]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname) + '/..', ROOT = DIR + '/../..';
const DATA = JSON.parse(fs.readFileSync(`${DIR}/events.json`, 'utf8'));
const [slug = 'spot-all-round-challenge-25', theme = 'dark'] = process.argv.slice(2);
const c = DATA[slug];
const b64 = (f, t = 'image/png') => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const T = theme === 'dark'
  ? {bg: '#07090A', b1: '#163F26', b2: '#0E2A19', acc: '#B8F26A', title: 'rgba(255,255,255,.92)', head: '#B8F26A', ink: '#fff', wm: b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`), grain: .22}
  : {bg: '#B8F26A', b1: '#7EC25A', b2: '#0B0E11', acc: '#0B0E11', title: '#0B0E11', head: '#0B0E11', ink: '#0B0E11', wm: b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`), grain: .18};
const P = n => b64(`${DIR}/art/r10/cut-${n}.png`);
const amount = (c.headline.match(/[\d,]+\s*USDT/) || [c.headline])[0];
const chr = `<defs><linearGradient id="chr" x1="0" x2="1"><stop offset="0" stop-color="#8d9196"/><stop offset=".35" stop-color="#f4f6f7"/><stop offset=".6" stop-color="#b9bdc1"/><stop offset="1" stop-color="#6f7378"/></linearGradient></defs>`;
const candle = (x, y, h) => `<g transform="translate(${x} ${y})"><rect x="13" y="-30" width="4" height="${h + 60}" fill="url(#chr)"/><rect width="30" height="${h}" rx="3" fill="url(#chr)"/></g>`;
const base = (inner) => `<!doctype html><html><head><meta charset="utf-8"><style>@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;background:${T.bg};font-family:'Inter Tight';overflow:hidden;position:relative}img,svg,body>div{position:absolute}</style></head><body>
${inner}
<svg width="1080" height="1350" style="left:0;top:0;mix-blend-mode:overlay;opacity:${T.grain}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1 0"/></filter><rect width="1080" height="1350" filter="url(#n)"/></svg>
<img src="${T.wm}" style="left:72px;top:68px;height:40px"></body></html>`;
const titleBlock = (top, w, size = 118) => `<div style="left:72px;top:${top}px;width:${w}px">
 <div style="font-weight:600;font-size:44px;letter-spacing:-1px;color:${T.title};line-height:1.1">${c.short}</div>
 <div style="font-weight:800;font-size:${size}px;letter-spacing:-4px;line-height:.95;color:${T.head};margin-top:16px">${c.headline.replace(/ (\d)/, '<br>$1').replace(/ USDT/, '<br>USDT')}</div></div>`;
const L = {
  A: base(`<svg width="1080" height="1350" style="left:0;top:0">${chr}<circle cx="820" cy="760" r="470" fill="${T.b1}"/><circle cx="1010" cy="300" r="150" fill="${T.b2}"/>${candle(90, 900, 140)}${candle(160, 990, 90)}${candle(1000, 520, 110)}</svg>
   ${titleBlock(160, 620)}
   <img src="${P('10')}" style="right:-120px;bottom:-40px;height:1080px;filter:drop-shadow(0 30px 50px rgba(0,0,0,.45))">`),
  B: base(`<svg width="1080" height="1350" style="left:0;top:0">${chr}<circle cx="760" cy="1350" r="420" fill="${T.b1}"/><circle cx="980" cy="420" r="130" fill="${T.b2}"/>${candle(960, 640, 140)}${candle(1020, 720, 80)}</svg>
   ${titleBlock(160, 600, 104)}
   <div style="left:72px;top:700px;width:440px;color:${T.ink};font-size:28px;line-height:1.55;font-weight:600">${c.rows.map(r => `<div style="position:relative;border-top:1px solid ${theme === 'dark' ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.2)'};padding:12px 0"><span style="opacity:.7;font-weight:500">${r[0]}</span><br>${r[1]}</div>`).join('')}</div>
   <div style="left:540px;top:1250px;width:440px;height:60px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent)"></div>
   <img src="${P('06')}" style="left:520px;bottom:68px;height:1110px">`),
  C: base(`<svg width="1080" height="1350" style="left:0;top:0">${chr}<circle cx="300" cy="1250" r="380" fill="${T.b1}"/><circle cx="1000" cy="560" r="300" fill="${T.b2}"/>${candle(940, 260, 120)}${candle(1010, 330, 80)}</svg>
   ${titleBlock(160, 600, 110)}
   <div style="left:420px;top:440px;width:760px;height:1100px;overflow:hidden;filter:drop-shadow(0 30px 50px rgba(0,0,0,.45))"><img src="${P('09')}" style="left:0;top:0;height:1560px"></div>`),
  D: base(`<svg width="1080" height="1350" style="left:0;top:0">${chr}<circle cx="540" cy="1400" r="560" fill="${T.b1}"/>${candle(80, 700, 150)}${candle(150, 780, 90)}${candle(960, 640, 140)}${candle(1020, 720, 80)}</svg>
   <div style="left:72px;top:160px;font-weight:600;font-size:44px;letter-spacing:-1px;color:${T.title}">${c.short}</div>
   <div style="left:0;right:0;top:300px;text-align:center;font-weight:900;font-size:230px;letter-spacing:-5px;line-height:1;color:${T.head}">${amount.replace(' USDT', '')}<div style="position:relative;font-size:110px;letter-spacing:-3px;margin-top:22px">USDT</div></div>
   <div style="left:0;right:0;top:236px;text-align:center;font-weight:700;font-size:46px;color:${T.title}">Up to</div>
   <div style="left:140px;top:660px;width:800px;height:690px;overflow:hidden;filter:drop-shadow(0 30px 50px rgba(0,0,0,.5))"><img src="${P('08')}" style="left:50%;transform:translateX(-50%);top:0;height:1220px"></div>`),
};

const paper = (n, rot, h, right, bottom) => `<img src="${b64(`${DIR}/art/r10/paper-${n}.png`)}" style="right:${right}px;bottom:${bottom}px;height:${h}px;transform:rotate(${rot}deg);transform-origin:bottom center;filter:drop-shadow(0 18px 26px rgba(0,0,0,.45))">`;
const bgShapes = `<svg width="1080" height="1350" style="left:0;top:0">${chr}<circle cx="820" cy="900" r="460" fill="${T.b1}"/><circle cx="1010" cy="330" r="140" fill="${T.b2}"/>${candle(90, 860, 140)}${candle(160, 950, 90)}</svg>`;
Object.assign(L, {
  P10: base(`${bgShapes}${titleBlock(160, 620)}${paper('10', -3, 820, 20, 70)}`),
  P09: base(`${bgShapes}${titleBlock(160, 620)}${paper('09', 2.5, 860, 70, 70)}`),
  P08: base(`${bgShapes}${titleBlock(160, 620)}${paper('08', -2.5, 700, 50, 80)}`),
  P02: base(`${bgShapes}${titleBlock(160, 620)}${paper('02', 3, 820, 50, 70)}`),
});
for (const k of ['A', 'B', 'C', 'D']) if (!process.env.ALL) delete L[k];
const out = `${DIR}/out/person`; fs.mkdirSync(out, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [k, h] of Object.entries(L)) { await p.setContent(h, {waitUntil: 'networkidle'}); await p.waitForTimeout(300); await p.screenshot({path: `${out}/${slug}-${theme}-${k}.png`}); }
await br.close(); console.log('ok');
