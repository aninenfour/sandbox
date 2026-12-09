// Ambassador key visual (owner, Dec 6: "redraw from scratch"), 1080x1350. Built on how premium ambassador KVs work:
// one studio-lit hero cropped at the waist and dissolving into a dark base, a giant word BEHIND him for depth, one brand
// graphic system (lime light + diagonal strokes taken from the Hotcoin mark's slash), signature + name + title, one offer block.
// Inspired by the genre; layout, graphics and type are our own. Person: official studio photo art/r10/cut-NN.png.
// Usage: PW_PATH=... node proto/kv.mjs <slug> <variant: win|amount|lime> [photo NN]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname) + '/..', ROOT = DIR + '/../..';
const DATA = JSON.parse(fs.readFileSync(`${DIR}/events.json`, 'utf8'));
const [slug = 'spot-all-round-challenge-25', variant = 'win', photo = '10'] = process.argv.slice(2);
const c = DATA[slug];
const b64 = (f, t = 'image/png') => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const lime = variant === 'lime';
const INK = '#07090A', LIME = '#B8F26A', G = '#7EC25A';
const bg = lime ? LIME : INK, fg = lime ? INK : '#F2F0E8', acc = lime ? INK : LIME;
const WM = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-${lime ? 'black' : 'white'}.png`);
// defringed cut (proto/defringe.py) when present: no white studio halo on the lime variant (Dec 8)
const PERSON = b64(fs.existsSync(`${DIR}/art/r10/cut-${photo}-df.png`) ? `${DIR}/art/r10/cut-${photo}-df.png` : `${DIR}/art/r10/cut-${photo}.png`)
// per-photo framing: waist-up shots use their full height, full-body shots are scaled so the upper body fills the frame
const FR = {'10': [250, 1500, 42], '09': [300, 2350, 46], '08': [400, 1900, 50], '02': [300, 2350, 46], '06': [300, 2300, 48], '04': [300, 2300, 50], '07': [290, 2350, 48], '05': [300, 2300, 50], '01': [300, 2300, 50], '03': [300, 2300, 44]}[photo] || [300, 2300, 48], SIG = b64(`${DIR}/../brand-assets/r10/signature.png`);
const amount = (c.headline.match(/[\d,]+/) || ['8,888'])[0];
const giant = variant === 'amount' ? amount : 'WIN';
// diagonal strokes (the slash of the Hotcoin "7"), fanned behind the hero, fading out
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
 <div class="m" style="position:relative;font-size:14px;letter-spacing:2px;opacity:.7;margin-top:4px">HOTCOIN AMBASSADOR</div></div>
<div style="left:64px;right:64px;bottom:64px">
 <div class="m" style="position:relative;font-size:20px;letter-spacing:4px;color:${acc};font-weight:700">${c.short.toUpperCase()}</div>
 <div style="position:relative;font-weight:800;font-size:112px;letter-spacing:-4px;line-height:.95;margin-top:14px">${c.headline}</div>
 <div style="position:relative;display:flex;gap:28px;margin-top:22px;font-size:26px;font-weight:600;opacity:.85">
  <span>${(c.headSub || '').replace(/^for /, 'For ')}</span></div></div>
</body></html>`;
const out = `${DIR}/out/kv`; fs.mkdirSync(out, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
await p.screenshot({path: `${out}/${slug}-${variant}-${photo}.png`}); await br.close(); console.log('ok');
