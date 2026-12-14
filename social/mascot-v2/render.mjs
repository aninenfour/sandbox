// Mascot v2 ("Pip", reconciled with Dot from PR #1) sample renders. Code-made, no AI generation.
// Type and colour: visual identity v2 "Signal" (brand-kit/v2, branch claude/project-thread-xiiokj): Mona Sans (variable width),
// JetBrains Mono labels (24px minimum on 1080), lime Square as the signature full stop, paper / ink palettes.
// Data: Crypto Fear & Greed Index, alternative.me API (api.alternative.me/fng/?limit=60), pulled 2026-12-14 (value 6, Extreme Fear;
// 32 straight days below 25, since Nov 13 2026).
// Run: PW_PATH=$(npm root -g)/playwright node social/mascot-v2/render.mjs [prefix]
import {createRequire} from 'module';
import fs from 'fs';
import {execSync} from 'child_process';
import {pip, MOODS} from './pip.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const ROOT = '/home/user/sandbox', DIR = `${ROOT}/social/mascot-v2`;
const B = `${ROOT}/hotcoin-tradfi/public/brand`;
const LOGO_W = `file://${B}/logo-official-white.png`, LOGO_K = `file://${B}/logo-official-black.png`;
const INK = '#07090A', INK2 = '#0F1316', LIME = '#B8F26A', GREEN = '#7EC25A', LOSS = '#E5484D', MUTE_P = '#5E6763', MUTE_I = '#A3ADA9', LINE_P = '#E3E6E3';
fs.mkdirSync(`${DIR}/renders`, {recursive: true}); fs.mkdirSync(`${DIR}/stickers`, {recursive: true});

// Signal fonts: use brand-kit/v2/fonts if merged, else pull them from the visual identity branch.
const SIG = 'claude/project-thread-xiiokj';
let FONTS = `${ROOT}/brand-kit/v2/fonts`;
if (!fs.existsSync(`${FONTS}/fonts.css`)) {
  FONTS = '/tmp/signal-fonts'; fs.mkdirSync(FONTS, {recursive: true});
  execSync(`git -C ${ROOT} fetch -q origin ${SIG}`);
  const files = execSync(`git -C ${ROOT} ls-tree --name-only FETCH_HEAD brand-kit/v2/fonts/`).toString().trim().split('\n');
  for (const f of files) execSync(`git -C ${ROOT} show FETCH_HEAD:${f} > ${FONTS}/${f.split('/').pop()}`);
}

const head = (w, h, bg, fg = INK) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file://${FONTS}/fonts.css"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;background:${bg};color:${fg};font-family:'Mona Sans',sans-serif;font-weight:500;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.lab{font-family:'JetBrains Mono',monospace;font-weight:600;font-size:24px;letter-spacing:.06em;text-transform:uppercase;line-height:1.2}
.disp{font-stretch:75%;font-weight:900;line-height:.88;letter-spacing:-.01em}
.num{font-stretch:87.5%;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.03em;line-height:.86}
.h2{font-weight:700;letter-spacing:-.02em;line-height:1.04}
.sq{display:inline-block;width:.42em;height:.42em;background:${LIME};margin-left:.06em}
.kick{display:flex;align-items:center;gap:14px}.kick::before{content:"";width:18px;height:18px;background:currentColor;flex:none}
.abs{position:absolute}
</style></head><body>`;

// official symbol paths (logo-v3.svg), dot removed so Pip can land in it
const STROKE = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const DOT = {cx: 19.5798, cy: 19.7892, r: 4.0201};
function landing(step) {
  const s = 9;
  const b = [
    {x: 33, y: 2, r: 7, mood: 'excited', t: -12}, {x: 27, y: 12, r: 5.6, mood: 'up', t: -6},
    {x: DOT.cx, y: DOT.cy, r: DOT.r * 1.12, mood: 'happy', t: 0, sq: .88}, {x: DOT.cx, y: DOT.cy, r: DOT.r, mood: 'stare', t: 0},
    {x: DOT.cx, y: DOT.cy, r: DOT.r, plain: true},
  ][step];
  const sz = b.r * 2 * s * 1.7;
  const p = b.plain ? `<circle cx="${DOT.cx * s}" cy="${DOT.cy * s}" r="${DOT.r * s}" fill="${GREEN}"/>` :
    `<foreignObject x="${b.x * s - sz / 2}" y="${b.y * s - sz / 2 - sz * .03}" width="${sz}" height="${sz}">${pip({mood: b.mood, size: sz, tuft: false, shadow: false, tilt: b.t, squash: b.sq || 1})}</foreignObject>`;
  return `<svg width="300" height="250" viewBox="-10 -120 300 370" style="overflow:visible"><path d="${STROKE}" transform="scale(${s})" fill="#fff"/>${p}</svg>`;
}

// ---------- 1. identity sheet 16:9 (ink) ----------
const identity = () => `${head(1920, 1080, INK, '#F4F6F5')}
<div class="abs" style="inset:0;background:radial-gradient(700px 620px at 1440px 470px, rgba(184,242,106,.13), transparent 70%)"></div>
<img class="abs" src="${LOGO_W}" style="left:96px;top:72px;height:40px">
<div class="abs lab" style="right:96px;top:80px;color:${MUTE_I}">Mascot v2 · character spec</div>
<div class="abs" style="left:96px;top:180px;width:980px">
  <div class="lab kick" style="color:${LIME}">Meet Pip</div>
  <div class="disp" style="font-size:132px;margin-top:24px">The dot in our logo, with one eye on the market<span class="sq"></span></div>
  <div style="font-size:32px;line-height:1.3;color:${MUTE_I};margin-top:28px;width:800px">A pip is the smallest move a price can make. Pip is the calm one in a panicking market: says nothing, misses nothing.</div>
</div>
<div class="abs" style="left:1110px;top:150px">${pip({mood: 'stare', size: 700, onDark: true})}</div>
<div class="abs" style="left:96px;right:96px;bottom:64px;display:flex;align-items:flex-end;border-top:2px solid rgba(255,255,255,.14);padding-top:26px">
  <div style="width:560px;display:flex;gap:34px;font-size:26px;line-height:1.3">
    <div><b style="font-weight:700">Body</b><br><span style="color:${MUTE_I}">${GREEN}</span></div>
    <div><b style="font-weight:700">Flame</b><br><span style="color:${MUTE_I}">${LIME}</span></div>
    <div><b style="font-weight:700">One eye</b><br><span style="color:${MUTE_I}">No mouth</span></div>
  </div>
  <div style="flex:1;display:flex;justify-content:space-between;align-items:flex-end;padding-left:30px">
    ${[0, 1, 2, 3, 4].map(i => `<div style="text-align:center;width:180px"><div style="height:140px;display:flex;align-items:flex-end;justify-content:center"><div style="transform:scale(.5);transform-origin:bottom center">${landing(i)}</div></div><div class="lab" style="color:${MUTE_I};margin-top:10px">${['Flies in', 'Eyes it', 'Lands', 'Looks', 'Logo'][i]}</div></div>`).join('')}
  </div>
</div>
</body></html>`;

// ---------- 2. mood sheet 16:9 (paper) ----------
const moodNotes = {
  neutral: 'Default, listening', stare: 'Signature: seen it before', happy: 'A point lands', excited: 'Big green day',
  shocked: 'Wait, really?', skeptical: 'Too-good APYs', smug: 'Called it, quietly', worried: 'Extreme Fear weeks', angry: 'Scams, fake news',
  focused: 'Reading a chart', sleepy: 'Sideways, low volume', rekt: 'Empathy, never mockery', up: 'Headlines, spikes', closed: 'Blink, calm',
};
const moods = () => `${head(1920, 1080, '#F3F4F1')}
<img class="abs" src="${LOGO_K}" style="left:96px;top:72px;height:40px">
<div class="abs lab" style="right:96px;top:80px;color:${MUTE_P}">Pip · 14 moods</div>
<div class="abs disp" style="left:96px;top:150px;font-size:96px">The eye does all the acting<span class="sq" style="background:${INK}"></span></div>
<div class="abs" style="left:66px;right:66px;top:300px;display:grid;grid-template-columns:repeat(7,1fr);row-gap:26px">
  ${Object.keys(moodNotes).map(k => `<div style="text-align:center">
    <div style="display:flex;justify-content:center">${pip({mood: k, size: 230})}</div>
    <div style="font-weight:700;font-size:28px;margin-top:2px;text-transform:capitalize">${k}</div>
    <div style="font-size:21px;color:${MUTE_P};margin-top:2px">${moodNotes[k]}</div></div>`).join('')}
</div>
</body></html>`;

// ---------- 3. Pip's Eye, weekly market mood (paper data post 4:5) ----------
const fng = JSON.parse(fs.readFileSync(`${DIR}/fng.json`, 'utf8')).data.map(d => ({t: +d.timestamp, v: +d.value})).reverse();
const last30 = fng.slice(-30), now = fng[fng.length - 1];
let streak = 0; for (let i = fng.length - 1; i >= 0 && fng[i].v < 25; i--) streak++;
const dfmt = (t) => new Date(t * 1000).toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'});
function chart(w, h) {
  const X = (i) => i / (last30.length - 1) * w, Y = (v) => h - v / 100 * h;
  const pts = last30.map((d, i) => `${X(i)},${Y(d.v)}`).join(' L');
  return `<svg width="${w + 60}" height="${h + 50}" style="overflow:visible">
    <rect x="0" y="${Y(25)}" width="${w}" height="${Y(0) - Y(25)}" fill="${LOSS}" opacity=".07"/>
    ${[0, 25, 50, 75, 100].map(v => `<line x1="0" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="${LINE_P}" stroke-width="2"/><text x="${w + 16}" y="${Y(v) + 8}" font-family="JetBrains Mono" font-weight="600" font-size="24" fill="${MUTE_P}">${v}</text>`).join('')}
    <path d="M${pts}" fill="none" stroke="${LOSS}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(last30.length - 1)}" cy="${Y(now.v)}" r="11" fill="${LOSS}" stroke="#fff" stroke-width="5"/>
    <text x="0" y="${h + 44}" font-family="JetBrains Mono" font-weight="600" font-size="24" fill="${MUTE_P}">${dfmt(last30[0].t).toUpperCase()}</text>
    <text x="${w}" y="${h + 44}" text-anchor="end" font-family="JetBrains Mono" font-weight="600" font-size="24" fill="${MUTE_P}">${dfmt(now.t).toUpperCase()}</text>
  </svg>`;
}
const scale = [[0, 24, 'worried', 'Ext. fear'], [25, 44, 'focused', 'Fear'], [45, 55, 'stare', 'Neutral'], [56, 74, 'happy', 'Greed'], [75, 100, 'excited', 'Ext. greed']];
const eyePost = () => `${head(1080, 1350, '#fff')}
<div class="abs" style="left:72px;right:72px;top:72px;display:flex;justify-content:space-between;align-items:center">
  <img src="${LOGO_K}" style="height:40px">
  <div class="lab" style="border:2px solid ${INK};border-radius:999px;padding:8px 18px">Pip's Eye · ${dfmt(now.t)}</div>
</div>
<div class="abs" style="left:72px;top:190px;width:560px">
  <div class="lab kick">Fear &amp; Greed Index</div>
  <div class="num" style="font-size:300px;color:${LOSS};margin-top:18px">${now.v}</div>
  <div class="h2" style="font-size:60px;margin-top:26px">${streak} days of<br>Extreme Fear.<br><span style="color:${MUTE_P}">Pip hasn't blinked.</span></div>
</div>
<div class="abs" style="left:590px;top:170px">${pip({mood: 'shocked', size: 480, look: [-.3, .2]})}</div>
<div class="abs" style="left:72px;top:800px">${chart(850, 270)}</div>
<div class="abs" style="left:72px;right:72px;bottom:72px;display:flex;border-top:2px solid ${LINE_P};padding-top:20px">
  ${scale.map(([a, b, m, l]) => { const on = now.v >= a && now.v <= b; return `<div style="flex:1;display:flex;align-items:center;gap:6px;opacity:${on ? 1 : .35}">
    <div style="width:62px;height:62px;display:flex;align-items:center;justify-content:center">${pip({mood: m, size: 78, tuft: false, shadow: false})}</div>
    <div style="font-weight:700;font-size:24px;white-space:nowrap;${on ? `color:${LOSS}` : ''}">${l}</div></div>`; }).join('')}
</div>
</body></html>`;

// ---------- 4. sticker pack: one merged set (Dot's 12 reply stickers + Pip's) ----------
export const STICKERS = [
  ['gm', 'happy', {}], ['wen listing?', 'skeptical', {}], ['bullish', 'excited', {}], ['bearish', 'worried', {}],
  ['rekt', 'rekt', {tilt: -14}], ['ser...', 'stare', {}], ['wait what', 'shocked', {}], ['told you', 'smug', {}],
  ['dyor', 'focused', {}], ['up only', 'up', {}], ['scam alert', 'angry', {}], ['it is what it is', 'sleepy', {}],
];
const stickerHtml = (label, mood, o, size) => `<div style="width:${size}px;height:${size}px;position:relative;display:flex;align-items:center;justify-content:center">
  <div style="filter:drop-shadow(0 8px 14px rgba(0,0,0,.4));margin-top:-${size * .06}px">${pip({mood, size: size * .84, shadow: false, sticker: true, ...o})}</div>
  <div style="position:absolute;bottom:${size * .03}px;left:0;right:0;text-align:center"><span style="background:${INK};color:${LIME};font-stretch:87.5%;font-weight:800;font-size:${size * .1}px;padding:${size * .012}px ${size * .04}px;border-radius:${size * .03}px;border:${Math.max(3, size * .009)}px solid #fff;white-space:nowrap">${label}</span></div></div>`;
const stickerSheet = () => `${head(1080, 1350, INK, '#F4F6F5')}
<img class="abs" src="${LOGO_W}" style="left:72px;top:72px;height:38px">
<div class="abs lab" style="right:72px;top:78px;color:${MUTE_I}">Telegram pack v2</div>
<div class="abs disp" style="left:72px;top:150px;font-size:96px">One character, every chat<span class="sq"></span></div>
<div class="abs" style="left:42px;top:290px;display:grid;grid-template-columns:repeat(4,249px);gap:62px 0">${STICKERS.map(([l, m, o]) => stickerHtml(l, m, o, 249)).join('')}</div>
</body></html>`;

// ---------- 5. audit ----------
const V1 = '/tmp/pip-v1'; fs.mkdirSync(V1, {recursive: true});
for (const f of ['tg/tg-pack.jpg', 'memes/hotcoin-dot-shades1-a.jpg', 'alt/alt-1.jpg']) {
  const to = `${V1}/${f.split('/').pop()}`; if (fs.existsSync(to)) continue;
  try { execSync(`git -C ${ROOT} fetch -q origin claude/sharp-mendel-q4wxik && git -C ${ROOT} show FETCH_HEAD:hotcoin-101/deliver/board/${f} > ${to}`); } catch (e) { console.warn('missing v1 asset', f); }
}
const before = [`${ROOT}/brand-kit/mascot/mascot-101-reference.png`, `${ROOT}/brand-kit/mascot/mascot-approved-solo.png`, `${V1}/tg-pack.jpg`, `${V1}/hotcoin-dot-shades1-a.jpg`, `${V1}/alt-1.jpg`];
const labels = ['101 videos, flat', 'Discord 3D, loop, limbs', 'Telegram, two eyes', 'Memes, teeth, gloves', 'CN social, logo body'];
const audit = () => `${head(1920, 1080, INK, '#F4F6F5')}
<img class="abs" src="${LOGO_W}" style="left:96px;top:72px;height:40px">
<div class="abs lab" style="right:96px;top:80px;color:#F6465D">Audit · Dec 14, 2026</div>
<div class="abs disp" style="left:96px;top:160px;font-size:120px">Five mascots in six weeks<span class="sq" style="background:#F6465D"></span></div>
<div class="abs" style="left:96px;right:96px;top:340px;display:flex;gap:22px">
  ${before.map((f, i) => `<div style="flex:1"><div style="height:320px;border-radius:16px;overflow:hidden;background:#171C20"><img src="file://${f}" style="width:100%;height:100%;object-fit:cover;${i == 2 ? 'object-position:top' : ''}"></div>
  <div style="font-size:26px;margin-top:14px;color:${MUTE_I}">${labels[i]}</div></div>`).join('')}
</div>
<div class="abs" style="left:96px;right:96px;top:780px;display:flex;align-items:center;gap:40px;border-top:2px solid rgba(255,255,255,.14);padding-top:30px">
  <div style="display:flex">${['stare', 'happy', 'skeptical'].map((m, i) => `<div style="margin-left:${i ? -24 : 0}px">${pip({mood: m, size: 210, onDark: true, shadow: false})}</div>`).join('')}</div>
  <div style="font-size:34px;line-height:1.3;color:${MUTE_I};width:900px"><b style="color:#F4F6F5;font-weight:700">v2: one.</b> Logo-dot green, one eye, a lime flame, no mouth. Built in code, so every render is on-model.</div>
</div>
</body></html>`;

// ---------- 7. reconcile: Dot (PR #1) + Pip draft = final Pip ----------
async function reconcile() {
  // Dot from the visual identity branch, Pip draft 1 from commit f73f8644 on this branch.
  fs.mkdirSync('/tmp/pip-cmp', {recursive: true});
  execSync(`git -C ${ROOT} fetch -q origin ${SIG} && git -C ${ROOT} show FETCH_HEAD:brand-kit/v2/kit/mascot.mjs > /tmp/pip-cmp/dot.mjs`);
  execSync(`git -C ${ROOT} show f73f8644:social/mascot-v2/pip.mjs > /tmp/pip-cmp/pip-draft1.mjs`);
  const {mascot} = await import('/tmp/pip-cmp/dot.mjs');
  const {pip: pipDraft} = await import('/tmp/pip-cmp/pip-draft1.mjs');
  const col = (title, svg, keep, drop) => `<div style="flex:1;background:${INK2};border-radius:22px;padding:34px 34px 30px">
    <div class="lab" style="color:${MUTE_I}">${title}</div>
    <div style="height:380px;display:flex;align-items:center;justify-content:center">${svg}</div>
    ${keep.map(k => `<div style="font-size:26px;line-height:1.35;margin-top:6px"><span style="color:${LIME};font-weight:700">+</span> ${k}</div>`).join('')}
    ${drop.map(k => `<div style="font-size:26px;line-height:1.35;margin-top:6px;color:${MUTE_I}"><span style="color:#F6465D;font-weight:700">−</span> ${k}</div>`).join('')}</div>`;
  return `${head(1920, 1080, INK, '#F4F6F5')}
<img class="abs" src="${LOGO_W}" style="left:96px;top:72px;height:40px">
<div class="abs lab" style="right:96px;top:80px;color:${MUTE_I}">Two drafts, one mascot</div>
<div class="abs disp" style="left:96px;top:150px;font-size:110px">Dot’s eye, Pip’s silhouette<span class="sq"></span></div>
<div class="abs" style="left:96px;right:96px;top:310px;display:flex;gap:24px">
  ${col('Dot · visual identity draft', mascot ? mascot({expr: 'sideeye', pose: 'shrug', size: 300, sticker: false}) : '', ['Lid system: tilt and curve, no brows', 'Soft shading, sticker outline'], ['Hanging loop, arms, legs', 'Eye at 64% of the body'])}
  ${col('Pip · mascot draft', pipDraft ? pipDraft({mood: 'stare', size: 330, tier: 'gloss'}) : '', ['Lime flame tuft, name, logo landing', 'Data series: Pip’s Eye'], ['Eyebrow, glossy second tier'])}
  ${col('Final · Pip', pip({mood: 'stare', size: 330, glow: true}), ['One body, one eye, one flame', '14 moods, 12 stickers, one file'], ['No mouth, limbs, loop or brows'])}
</div>
</body></html>`;
}

const pages = [['01-identity', 1920, 1080, identity], ['02-moods', 1920, 1080, moods], ['03-pips-eye-2026-12-14', 1080, 1350, eyePost],
  ['04-stickers', 1080, 1350, stickerSheet], ['05-audit', 1920, 1080, audit], ['07-reconcile', 1920, 1080, reconcile]];
const only = process.argv[2];
const browser = await chromium.launch();
const TMPH = `${DIR}/renders/_page.html`;
for (const [name, w, h, fn] of pages) {
  if (only && !name.startsWith(only)) continue;
  const p = await browser.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 2});
  fs.writeFileSync(TMPH, await fn()); await p.goto(`file://${TMPH}`, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  const fallback = await p.evaluate(() => [...document.fonts].filter(f => f.status === 'error').map(f => f.family));
  if (fallback.length) console.warn('font errors', name, fallback);
  await p.screenshot({path: `${DIR}/renders/${name}.png`});
  await p.close(); console.log('rendered', name);
}
if (!only || only === 'st') {
  fs.rmSync(`${DIR}/stickers`, {recursive: true, force: true}); fs.mkdirSync(`${DIR}/stickers`);
  for (const [l, m, o] of STICKERS) {
    const p = await browser.newPage({viewport: {width: 512, height: 512}});
    fs.writeFileSync(TMPH, `${head(512, 512, 'transparent')}${stickerHtml(l, m, o, 512)}</body></html>`); await p.goto(`file://${TMPH}`, {waitUntil: 'networkidle'});
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({path: `${DIR}/stickers/pip-${l.replace(/[^a-z]+/g, '-').replace(/^-+|-+$/g, '')}.png`, omitBackground: true}); await p.close();
  }
  console.log('stickers done');
}
await browser.close();
fs.rmSync(TMPH, {force: true});
