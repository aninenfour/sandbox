// Mascot v2 ("Pip") sample renders. Code-made, no AI generation.
// Data: Crypto Fear & Greed Index, alternative.me API (api.alternative.me/fng/?limit=60), pulled 2026-12-14 (value 6, Extreme Fear;
// 32 straight days below 25, since Nov 13 2026). BTC price not shown on graphics.
// Run: PW_PATH=$(npm root -g)/playwright node social/mascot-v2/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
import {execSync} from 'child_process';
import {pip, MOODS} from './pip.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/mascot-v2';
const B = '/home/user/sandbox/hotcoin-tradfi/public/brand';
const LOGO_W = `file://${B}/logo-official-white.png`, LOGO_K = `file://${B}/logo-official-black.png`;
const INK = '#0B0E11', LIME = '#B8F26A', GREEN = '#7EC25A', RED = '#E5484D', GRAY = '#6B7280', LINE = '#E6E8EB';
fs.mkdirSync(`${DIR}/renders`, {recursive: true}); fs.mkdirSync(`${DIR}/stickers`, {recursive: true});

const head = (w, h, bg, fg = INK) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;background:${bg};color:${fg};font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.m{font-family:'JetBrains Mono',monospace;letter-spacing:2.5px;text-transform:uppercase}
.s{font-family:'Instrument Serif',serif;font-style:italic;font-weight:400}
.abs{position:absolute}
</style></head><body>`;

// official symbol paths (logo-v3.svg), dot removed so Pip can land in it
const STROKE = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const DOT = {cx: 19.5798, cy: 19.7892, r: 4.0201};

// ---------- 1. identity sheet 16:9 ----------
function landing(step) { // 5 beats of the signature ending, symbol only
  const s = 9; // px per svg unit
  const beats = [
    {x: 33, y: 2, r: 7, mood: 'excited', t: -12},
    {x: 27, y: 12, r: 5.6, mood: 'happy', t: -6},
    {x: DOT.cx, y: DOT.cy, r: DOT.r * 1.12, mood: 'happy', t: 0, sq: .88},
    {x: DOT.cx, y: DOT.cy, r: DOT.r, mood: 'stare', t: 0},
    {x: DOT.cx, y: DOT.cy, r: DOT.r, plain: true},
  ][step];
  const sz = beats.r * 2 * s * 1.7;
  const p = beats.plain ? `<circle cx="${DOT.cx * s}" cy="${DOT.cy * s}" r="${DOT.r * s}" fill="${GREEN}"/>` :
    `<foreignObject x="${beats.x * s - sz / 2}" y="${beats.y * s - sz / 2 - sz * .03}" width="${sz}" height="${sz}">${pip({mood: beats.mood, size: sz, tuft: false, shadow: false, tilt: beats.t, squash: beats.sq || 1})}</foreignObject>`;
  return `<svg width="300" height="250" viewBox="-10 -120 300 370" style="overflow:visible"><path d="${STROKE}" transform="scale(${s})" fill="#fff"/>${p}</svg>`;
}
const identity = () => `${head(1920, 1080, INK, '#fff')}
<div class="abs" style="inset:0;background:radial-gradient(800px 700px at 1420px 470px, rgba(184,242,106,.16), transparent 70%)"></div>
<img class="abs" src="${LOGO_W}" style="left:96px;top:72px;height:40px">
<div class="abs m" style="right:96px;top:80px;font-size:18px;color:${LIME}">Mascot v2 · character spec</div>
<div class="abs" style="left:96px;top:190px;width:900px">
  <div class="m" style="font-size:20px;color:${LIME}">Meet Pip</div>
  <div style="font-weight:800;font-size:104px;letter-spacing:-4px;line-height:.95;margin-top:18px">The dot in our logo,<br><span class="s" style="font-size:118px;letter-spacing:-2px;color:${LIME}">with one eye</span><br>on the market.</div>
  <div style="font-size:30px;line-height:1.35;color:#C9CED6;margin-top:30px;width:720px;font-size:27px">A pip is the smallest move a price can make. Pip is the calm one in a panicking market: says nothing, misses nothing.</div>
</div>
<div class="abs" style="left:1060px;top:150px">${pip({tier: 'gloss', mood: 'stare', size: 760, onDark: true})}</div>
<div class="abs" style="left:96px;right:96px;bottom:72px;display:flex;align-items:flex-end;gap:0;border-top:1px solid #252A30;padding-top:28px">
  <div style="width:520px">
    <div class="m" style="font-size:15px;color:#8A919B">Fixed parts</div>
    <div style="display:flex;gap:26px;margin-top:16px;font-size:21px;line-height:1.35">
      <div><b>Body</b><br><span style="color:#8A919B">Logo dot ${GREEN}</span></div>
      <div><b>Flame tuft</b><br><span style="color:#8A919B">Lime ${LIME}</span></div>
      <div><b>One eye</b><br><span style="color:#8A919B">No mouth, ever</span></div>
    </div>
  </div>
  <div style="flex:1;display:flex;justify-content:space-between;align-items:flex-end;padding-left:40px">
    ${[0, 1, 2, 3, 4].map(i => `<div style="text-align:center;width:170px"><div style="height:150px;display:flex;align-items:flex-end;justify-content:center"><div style="transform:scale(.52);transform-origin:bottom center">${landing(i)}</div></div><div class="m" style="font-size:13px;color:#8A919B;margin-top:10px">${['flies in', 'eyes the slot', 'lands, squash', 'one last look', 'becomes the logo'][i]}</div></div>`).join('')}
  </div>
</div>
</body></html>`;

// ---------- 2. mood sheet 16:9 ----------
const moodNotes = {
  neutral: 'Default. Listening.', stare: 'Signature. "Seen this chart before."', happy: 'A good point lands.', excited: 'Big green day, launches.',
  surprised: '"Wait, really?" news.', skeptical: 'Hype, myths, too-good APYs.', worried: 'Risk. Extreme Fear weeks.', focused: 'Reading a chart.',
  sleepy: 'Sideways, low volume.', rekt: 'Liquidation memes. Empathy, never mockery.'
};
const moods = () => `${head(1920, 1080, '#F4F4EF')}
<img class="abs" src="${LOGO_K}" style="left:96px;top:72px;height:40px">
<div class="abs m" style="right:96px;top:80px;font-size:18px;color:${GRAY}">Pip · 10 moods, one eye</div>
<div class="abs" style="left:96px;top:150px;font-weight:800;font-size:68px;letter-spacing:-2.5px">The eye does all the acting. <span class="s" style="font-weight:400;color:#4C8A2F">No mouth, no words.</span></div>
<div class="abs" style="left:96px;right:96px;top:300px;display:grid;grid-template-columns:repeat(5,1fr);row-gap:34px">
  ${Object.keys(moodNotes).map(k => `<div style="text-align:center">
    <div style="display:flex;justify-content:center">${pip({mood: k, size: 250})}</div>
    <div style="font-weight:700;font-size:28px;margin-top:4px;text-transform:capitalize">${k}</div>
    <div style="font-size:19px;color:${GRAY};margin-top:4px">${moodNotes[k]}</div></div>`).join('')}
</div>
</body></html>`;

// ---------- 3. Pip's Eye, weekly market mood (white data post 4:5) ----------
const fng = JSON.parse(fs.readFileSync(`${DIR}/fng.json`, 'utf8')).data.map(d => ({t: +d.timestamp, v: +d.value})).reverse();
const last30 = fng.slice(-30), now = fng[fng.length - 1];
let streak = 0; for (let i = fng.length - 1; i >= 0 && fng[i].v < 25; i--) streak++;
const dfmt = (t) => new Date(t * 1000).toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});
function chart(w, h) {
  const X = (i) => i / (last30.length - 1) * w, Y = (v) => h - v / 100 * h;
  const pts = last30.map((d, i) => `${X(i)},${Y(d.v)}`).join(' L');
  const band = (a, b, c, o) => `<rect x="0" y="${Y(b)}" width="${w}" height="${Y(a) - Y(b)}" fill="${c}" opacity="${o}"/>`;
  return `<svg width="${w}" height="${h + 40}" style="overflow:visible">
    ${band(0, 25, RED, .07)}
    ${[0, 25, 50, 75, 100].map(v => `<line x1="0" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="${LINE}" stroke-width="1.5"/><text x="${w + 14}" y="${Y(v) + 6}" font-family="JetBrains Mono" font-size="16" fill="${GRAY}">${v}</text>`).join('')}
    <text x="10" y="${Y(25) + 24}" font-family="JetBrains Mono" font-size="15" letter-spacing="2" fill="${RED}">EXTREME FEAR</text>
    <path d="M${pts}" fill="none" stroke="${RED}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(last30.length - 1)}" cy="${Y(now.v)}" r="9" fill="${RED}" stroke="#fff" stroke-width="4"/>
    <text x="0" y="${h + 34}" font-family="JetBrains Mono" font-size="16" fill="${GRAY}">${dfmt(last30[0].t).toUpperCase()}</text>
    <text x="${w}" y="${h + 34}" text-anchor="end" font-family="JetBrains Mono" font-size="16" fill="${GRAY}">${dfmt(now.t).toUpperCase()}</text>
  </svg>`;
}
const scale = [[0, 24, 'worried', 'Extreme fear'], [25, 44, 'focused', 'Fear'], [45, 55, 'stare', 'Neutral'], [56, 74, 'happy', 'Greed'], [75, 100, 'excited', 'Ext. greed']];
const eyePost = () => `${head(1080, 1350, '#fff')}
<svg class="abs" width="1080" height="1350" style="left:0;top:0"><defs><pattern id="dt" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="6.5" cy="6.5" r="2.4" fill="${INK}"/></pattern>
<radialGradient id="fd"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="mk"><circle cx="820" cy="380" r="330" fill="url(#fd)"/></mask></defs>
<rect width="1080" height="1350" fill="url(#dt)" mask="url(#mk)" opacity=".06"/></svg>
<div class="abs" style="left:72px;right:72px;top:68px;display:flex;justify-content:space-between;align-items:center">
  <img src="${LOGO_K}" style="height:40px">
  <div class="m" style="font-size:17px;border:1.5px solid ${INK};border-radius:999px;padding:9px 18px;background:#fff">Pip's Eye · ${dfmt(now.t)}, 2026</div>
</div>
<div class="abs" style="left:72px;top:190px;width:560px">
  <div class="m" style="font-size:19px;color:${GRAY}">Crypto Fear &amp; Greed Index</div>
  <div style="font-weight:800;font-size:250px;letter-spacing:-12px;line-height:.86;color:${RED};margin-top:14px">${now.v}</div>
  <div style="font-weight:700;font-size:48px;letter-spacing:-1.5px;line-height:1.08;margin-top:26px">${streak} days of<br>Extreme Fear.<br><span style="color:${GRAY}">Pip hasn't blinked.</span></div>
</div>
<div class="abs" style="left:560px;top:150px">${pip({mood: 'worried', size: 520, look: [-8, 8]})}</div>
<div class="abs" style="left:72px;top:740px;width:860px">${chart(860, 320)}</div>
<div class="abs" style="left:72px;right:72px;bottom:66px;display:flex;border-top:1.5px solid ${LINE};padding-top:18px">
  ${scale.map(([a, b, m, l]) => { const on = now.v >= a && now.v <= b; return `<div style="flex:1;display:flex;align-items:center;gap:10px;opacity:${on ? 1 : .38}">
    <div style="width:64px;height:64px;display:flex;align-items:center;justify-content:center">${pip({mood: m, size: 76, tuft: false, shadow: false})}</div>
    <div><div style="font-weight:700;font-size:18px;white-space:nowrap;${on ? `color:${RED}` : ''}">${l}</div><div class="m" style="font-size:13px;letter-spacing:1px;color:${GRAY}">${a} to ${b}</div></div></div>`; }).join('')}
</div>
</body></html>`;

// ---------- 4. sticker pack v2 (Telegram 512px each) ----------
const stickers = [
  ['gm', 'happy', {}], ['wen listing?', 'skeptical', {}], ['rekt', 'rekt', {tilt: -14}], ['hodl', 'focused', {}],
  ['up only', 'excited', {pupilGlyph: '↑'}], ['ser...', 'stare', {}], ['it is what it is', 'sleepy', {}], ['wait what', 'surprised', {}], ['airdrop?', 'excited', {look: [0, -14]}],
];
const stickerHtml = (label, mood, o, size) => `<div style="width:${size}px;height:${size}px;position:relative;display:flex;align-items:center;justify-content:center">
  <div style="filter:drop-shadow(0 0 0 #fff) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 8px 14px rgba(0,0,0,.45))">${pip({mood, size: size * .86, shadow: false, ...o})}</div>
  <div style="position:absolute;bottom:${size * .02}px;left:0;right:0;text-align:center"><span style="background:${INK};color:${LIME};font-weight:800;font-size:${size * .1}px;letter-spacing:-.5px;padding:${size * .012}px ${size * .04}px;border-radius:${size * .03}px;border:3px solid #fff;white-space:nowrap">${label}</span></div></div>`;
const stickerSheet = () => `${head(1080, 1350, '#17191C', '#fff')}
<img class="abs" src="${LOGO_W}" style="left:72px;top:68px;height:38px">
<div class="abs m" style="right:72px;top:76px;font-size:16px;color:${LIME}">Telegram pack v2 · preview</div>
<div class="abs" style="left:72px;top:150px;font-weight:800;font-size:58px;letter-spacing:-2px;line-height:1.02">One character, <span class="s" style="font-weight:400;color:${LIME}">every chat.</span></div>
<div class="abs" style="left:46px;top:260px;display:grid;grid-template-columns:repeat(3,330px);gap:4px 0">${stickers.map(([l, m, o]) => stickerHtml(l, m, o, 330)).join('')}</div>
</body></html>`;

// ---------- 5. before / after ----------
// v1 assets live on branch claude/sharp-mendel-q4wxik (hotcoin-101/deliver/board); pull them out for the audit sheet.
const V1 = '/tmp/pip-v1'; fs.mkdirSync(V1, {recursive: true});
for (const f of ['tg/tg-pack.jpg', 'memes/hotcoin-dot-shades1-a.jpg', 'alt/alt-1.jpg']) {
  try { execSync(`git -C /home/user/sandbox fetch -q origin claude/sharp-mendel-q4wxik 2>/dev/null; git -C /home/user/sandbox show FETCH_HEAD:hotcoin-101/deliver/board/${f} > ${V1}/${f.split('/').pop()}`); } catch (e) { console.warn('missing v1 asset', f); }
}
const before = ['brand-kit/mascot/mascot-101-reference.png', 'brand-kit/mascot/mascot-approved-solo.png', `${V1}/tg-pack.jpg`, `${V1}/hotcoin-dot-shades1-a.jpg`, `${V1}/alt-1.jpg`];
const labels = ['101 videos, flat, #7EC25A', 'Discord 3D, lime, loop + limbs', 'Telegram pack, two eyes', 'Meme pack, teeth + gloves', 'CN social, full-logo body'];
const beforeAfter = () => `${head(1920, 1080, INK, '#fff')}
<img class="abs" src="${LOGO_W}" style="left:96px;top:72px;height:40px">
<div class="abs m" style="right:96px;top:80px;font-size:18px;color:${RED}">Audit · Dec 14, 2026</div>
<div class="abs" style="left:96px;top:160px;font-weight:800;font-size:76px;letter-spacing:-3px;line-height:1">Today: five mascots. <span class="s" style="font-weight:400;color:${LIME}">v2: one.</span></div>
<div class="abs" style="left:96px;right:96px;top:330px;display:flex;gap:22px">
  ${before.map((f, i) => `<div style="flex:1"><div style="height:300px;border-radius:14px;overflow:hidden;background:#1A1E23"><img src="file://${f.startsWith('/') ? f : '/home/user/sandbox/' + f}" style="width:100%;height:100%;object-fit:cover;${i == 2 ? 'object-position:top' : ''}"></div>
  <div style="font-size:21px;margin-top:14px;color:#C9CED6">${labels[i]}</div></div>`).join('')}
</div>
<div class="abs" style="left:96px;right:96px;top:740px;display:flex;align-items:center;gap:40px;border-top:1px solid #252A30;padding-top:34px">
  <div style="display:flex">${['stare', 'happy', 'skeptical'].map((m, i) => `<div style="margin-left:${i ? -30 : 0}px">${pip({mood: m, size: 230, tier: i == 0 ? 'gloss' : 'flat', onDark: true, shadow: false})}</div>`).join('')}</div>
  <div style="font-size:30px;line-height:1.4;color:#C9CED6;width:880px"><b style="color:#fff">v2:</b> one body green (the logo dot), one eye, one flame tuft, no mouth. Same geometry in flat and gloss, built in code, so every render is on-model.</div>
</div>
</body></html>`;

const pages = [['01-identity', 1920, 1080, identity], ['02-moods', 1920, 1080, moods], ['03-pips-eye-2026-12-14', 1080, 1350, eyePost], ['04-stickers', 1080, 1350, stickerSheet], ['05-audit', 1920, 1080, beforeAfter]];
const only = process.argv[2];
const browser = await chromium.launch();
for (const [name, w, h, fn] of pages) {
  if (only && !name.startsWith(only)) continue;
  const p = await browser.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 2});
  fs.writeFileSync(`${DIR}/renders/_page.html`, fn()); await p.goto(`file://${DIR}/renders/_page.html`, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({path: `${DIR}/renders/${name}.png`});
  await p.close(); console.log('rendered', name);
}
// sticker PNGs 512x512 transparent, for the actual pack
if (!only || only === 'st') {
  for (const [l, m, o] of stickers) {
    const p = await browser.newPage({viewport: {width: 512, height: 512}});
    fs.writeFileSync(`${DIR}/renders/_page.html`, `${head(512, 512, 'transparent')}${stickerHtml(l, m, o, 512)}</body></html>`); await p.goto(`file://${DIR}/renders/_page.html`, {waitUntil: 'networkidle'});
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({path: `${DIR}/stickers/sticker-${l.replace(/[^a-z]+/g, '-').replace(/-+$/, '')}.png`, omitBackground: true}); await p.close();
  }
  console.log('stickers done');
}
await browser.close();
fs.rmSync(`${DIR}/renders/_page.html`, {force: true});
