// Ambassador key visual for PT (owner, Dec 6, shared with the EN events channel: "from now on only like that").
// Same template as social/events-daily/proto/kv.mjs on branch claude/beautiful-noether-8uelys: studio-lit hero cropped at
// the waist and dissolving into the dark base, giant word BEHIND him, lime light + diagonal strokes from the slash of the
// Hotcoin mark, signature + name + title, ONE offer block. Never full body, never floating, no glass panels or podium.
// Usage (repo root): python3 social/pt/r10_cut.py <NN>; PW_PATH=$(npm root -g)/playwright node social/pt/kv_ambassador.mjs <config.json>
// config: {"kicker","headline","sub","giant","theme":"dark|lime","photo":"10","title","out"}  (see kv_ambassador_example.json)
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = HERE + '/../..';
const C = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const photo = C.photo || '10', lime = C.theme === 'lime';
const b64 = (f, t = 'image/png') => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const INK = '#07090A', LIME = '#B8F26A', G = '#7EC25A';
const bg = lime ? LIME : INK, fg = lime ? INK : '#F2F0E8', acc = lime ? INK : LIME;
const WM = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-${lime ? 'black' : 'white'}.png`);
const PERSON = b64(`${HERE}/art/r10/cut-${photo}.png`), SIG = b64(`${ROOT}/social/brand-assets/r10/signature.png`);
// framing per photo: [top px, height px, translateX %]; 10 is waist-up, the rest are full body scaled to the upper body
const FR = {'10': [250, 1500, 42], '09': [300, 2350, 46], '08': [330, 2300, 50], '02': [300, 2350, 46], '07': [290, 2350, 48]}[photo] || [300, 2300, 48];
const giant = C.giant || 'WIN';
const strokes = Array.from({length: 26}, (_, i) => { const x = -300 + i * 62; return `<line x1="${x}" y1="1350" x2="${x + 900}" y2="0" stroke="${lime ? INK : G}" stroke-width="${i % 3 === 0 ? 5 : 2}" stroke-opacity="${lime ? .14 : .32}"/>`; }).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;background:${bg};font-family:'Inter Tight';color:${fg};overflow:hidden;position:relative}
body>*{position:absolute}.m{font-family:'JetBrains Mono'}</style></head><body>
<div style="inset:0;background:radial-gradient(ellipse 62% 48% at 62% 46%,${lime ? 'rgba(255,255,255,.55)' : 'rgba(126,194,90,.42)'},transparent 70%)"></div>
<svg width="1080" height="1350" style="left:0;top:0;-webkit-mask-image:radial-gradient(ellipse 55% 50% at 64% 45%,#000 30%,transparent 75%)">${strokes}</svg>
<div style="left:0;right:0;top:120px;text-align:center;font-weight:900;font-size:${giant.length > 3 ? 360 : 470}px;letter-spacing:-${giant.length > 3 ? 16 : 20}px;line-height:.82;
 background:linear-gradient(180deg,${lime ? 'rgba(11,14,17,.9)' : LIME} 0%,${lime ? 'rgba(11,14,17,.15)' : 'rgba(184,242,106,.12)'} 78%);-webkit-background-clip:text;color:transparent">${giant}</div>
<img src="${PERSON}" style="left:50%;transform:translateX(-${FR[2]}%);top:${FR[0]}px;height:${FR[1]}px;filter:drop-shadow(0 0 60px ${lime ? 'rgba(0,0,0,.25)' : 'rgba(126,194,90,.28)'}) drop-shadow(0 30px 40px rgba(0,0,0,.5))">
<div style="left:0;right:0;bottom:0;height:560px;background:linear-gradient(180deg,${lime ? 'rgba(184,242,106,0)' : 'rgba(7,9,10,0)'} 0%,${bg} 52%)"></div>
<img src="${WM}" style="left:64px;top:60px;height:38px">
<div style="left:64px;bottom:316px;text-align:left">
 <img src="${SIG}" style="position:relative;display:block;height:80px;${lime ? 'filter:invert(1)' : ''}">
 <div style="position:relative;font-weight:700;font-size:26px;margin-top:6px">Ronaldinho</div>
 <div class="m" style="position:relative;font-size:14px;letter-spacing:2px;opacity:.7;margin-top:4px">${C.title || 'EMBAIXADOR HOTCOIN'}</div></div>
<div style="left:64px;right:64px;bottom:64px">
 <div class="m" style="position:relative;font-size:20px;letter-spacing:4px;color:${acc};font-weight:700">${C.kicker}</div>
 <div style="position:relative;font-weight:800;font-size:${C.headline.length > 16 ? 96 : 112}px;letter-spacing:-4px;line-height:.95;margin-top:14px">${C.headline}</div>
 <div style="position:relative;margin-top:22px;font-size:26px;font-weight:600;opacity:.85">${C.sub || ''}</div></div>
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
await p.screenshot({path: C.out || `${HERE}/kv-ambassador-preview.png`}); await br.close(); console.log('ok', C.out || 'preview');
