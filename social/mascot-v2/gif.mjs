// Pip GIF set for GIPHY: 13 seamless loops, each as a transparent sticker GIF (white outline, tight crop)
// and as a reaction GIF on ink with a label. Code-made from pip.mjs, no AI. 480x480, 25 fps, 2.4 to 3.2 s.
// GIPHY sticker rules followed: GIF only, loops forever, >=20% transparent pixels in frame 1, white outline for contrast, under 6 s.
// Run: PW_PATH=$(npm root -g)/playwright node social/mascot-v2/gif.mjs [name]
import {createRequire} from 'module';
import fs from 'fs';
import {execSync} from 'child_process';
import {pip} from './pip.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const ROOT = '/home/user/sandbox', DIR = `${ROOT}/social/mascot-v2`, OUT = `${DIR}/gifs`, TMP = '/tmp/pip-gif';
const FONTS = fs.existsSync(`${ROOT}/brand-kit/v2/fonts/fonts.css`) ? `${ROOT}/brand-kit/v2/fonts` : '/tmp/signal-fonts'; // render.mjs pulls these
const INK = '#07090A', LIME = '#B8F26A', RED = '#F6465D';
const W = 480, FPS = 25;
fs.mkdirSync(`${OUT}/stickers`, {recursive: true}); fs.mkdirSync(`${OUT}/reactions`, {recursive: true});

const TAU = Math.PI * 2;
const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const bell = (t, a, b) => Math.sin(Math.PI * seg(t, a, b));
const blink = (t, at, base) => { const k = bell(t, at, at + .07); return k > .85 ? 1 : base + (1 - base) * k; };
const flick = (t, n = 3) => ({s: 1 + .08 * Math.sin(t * TAU * n), k: 5 * Math.sin(t * TAU * n + 1)});
// glyph: floating text prop next to Pip (props float; Pip has no hands)
const G = (txt, x, y, o = {}) => ({txt, x, y, size: o.size || 70, color: o.color || LIME, op: o.op ?? 1, rot: o.rot || 0});

// Each loop: frames, label, fn(t) -> {p: pip params, dx, dy, sc, g: glyphs}
const LOOPS = {
  gm: {sec: 2.8, label: 'gm', fn: t => {
    const up = ease(seg(t, 0, .22)) - ease(seg(t, .82, 1));
    return {p: {mood: 'happy', lid: blink(t, .55, .04), flame: flick(t, 4)}, dy: 60 * (1 - up) - 10 * bell(t, .2, .35), sc: 1,
      g: [G('gm', 385, 150, {size: 80, op: up, rot: -8})]}; }},
  wen: {sec: 3.2, label: 'wen listing?', fn: t => {
    const lx = [[0, 0], [.15, -.9], [.4, -.9], [.48, .9], [.75, .9], [.85, 0], [1, 0]];
    let x = 0; for (let i = 0; i < lx.length - 1; i++) if (t >= lx[i][0] && t <= lx[i + 1][0]) x = lx[i][1] + (lx[i + 1][1] - lx[i][1]) * ease(seg(t, lx[i][0], lx[i + 1][0]));
    return {p: {mood: 'skeptical', look: [x, 0], lid: blink(t, .9, .46), flame: flick(t, 2)}, tilt: x * 6,
      g: [G('?', 380, 110, {size: 110, op: .4 + .6 * bell(t, .1, .9), rot: 12 * Math.sin(t * TAU)})]}; }},
  bullish: {sec: 2.4, label: 'bullish', fn: t => {
    const hop = Math.abs(Math.sin(t * TAU + .9)); const land = 1 - hop;
    return {p: {mood: 'excited', flame: {s: 1 + .25 * hop, k: 0}, squash: 1 - .14 * Math.max(0, land - .75) * 4}, dy: -70 * hop,
      g: [0, 1, 2].map(i => { const k = (t + i / 3) % 1; return G('▲', 80 + i * 150, 420 - 360 * k, {size: 44, op: bell(k, 0, 1), color: '#2DBD85'}); })}; }},
  bearish: {sec: 3.2, label: 'bearish', fn: t => {
    const d = bell(t, 0, 1);
    return {p: {mood: 'worried', lid: blink(t, .62, .3), flame: {s: 1 - .35 * d, k: -4}}, dy: 40 * d, tilt: -4 * d,
      g: [0, 1].map(i => { const k = (t + i / 2) % 1; return G('▼', 90 + i * 300, 60 + 340 * k, {size: 44, op: bell(k, 0, 1), color: RED}); })}; }},
  rekt: {sec: 3.0, label: 'rekt', fn: t => {
    const a = t * TAU * 2, slump = bell((t * 2) % 1, .55, .85);
    return {p: {mood: 'rekt', look: [.45 * Math.cos(a), .35 + .35 * Math.sin(a)], squash: 1 - .12 * slump, flame: {s: .7, k: 14 * Math.sin(a)}}, tilt: -14 + 8 * Math.sin(t * TAU),
      g: [0, 1, 2].map(i => G('✦', 240 + 150 * Math.cos(a + i * 2.1), 105 + 28 * Math.sin(a + i * 2.1), {size: 36}))}; }},
  ser: {sec: 3.2, label: 'ser...', fn: t => {
    const l = .16 + .34 * ease(seg(t, .1, .45)) - .34 * ease(seg(t, .88, 1));
    return {p: {mood: 'stare', lid: blink(t, .7, l), flame: flick(t, 2)}, sc: 1 + .06 * ease(seg(t, .1, .45)) - .06 * ease(seg(t, .88, 1)), g: []}; }},
  wait: {sec: 2.4, label: 'wait what', fn: t => {
    const hit = seg(t, .25, .3) > 0 && t < .85; const pop = bell(t, .25, .4);
    return {p: {mood: hit ? 'shocked' : 'neutral', flame: {s: hit ? 1.3 : 1, k: hit ? 8 * Math.sin(t * 90) : 0}}, sc: 1 + .18 * pop, dx: hit ? 6 * Math.sin(t * 120) * (1 - seg(t, .3, .6)) : 0,
      g: hit ? [G('!', 385, 100, {size: 120, color: LIME, op: 1 - seg(t, .7, .85)})] : []}; }},
  toldyou: {sec: 3.2, label: 'told you', fn: t => {
    const s = Math.sin(t * TAU);
    return {p: {mood: 'smug', lid: blink(t, .45, .36), flame: flick(t, 2)}, tilt: 8 * s, dx: 10 * s,
      g: [G('✦', 380 + 10 * s, 110, {size: 46, op: bell((t * 2) % 1, 0, 1)}), G('✦', 95, 170, {size: 30, op: bell((t * 2 + .5) % 1, 0, 1)})]}; }},
  dyor: {sec: 3.2, label: 'dyor', fn: t => {
    const x = Math.sin(t * TAU * 2) * .8, y = -.1 + .3 * Math.floor(t * 4) / 3;
    return {p: {mood: 'focused', look: [x, y], lid: blink(t, .93, .4), flame: flick(t, 3)}, g: []}; }},
  uponly: {sec: 2.8, label: 'up only', fn: t => {
    const go = seg(t, .32, .48) ** 2, ret = ease(seg(t, .48, .72));
    return {p: {mood: 'up', squash: 1 + .16 * bell(t, .3, .46) - .12 * bell(t, .2, .3) - .1 * bell(t, .7, .8), flame: {s: 1 + .6 * bell(t, .25, .55), k: 0}},
      dy: t < .48 ? -560 * go : 560 * (1 - ret), g: []}; }},
  scam: {sec: 2.4, label: 'scam alert', fn: t => {
    const sh = Math.sin(t * TAU * 8) * (t < .6 ? 1 : 0);
    return {p: {mood: 'angry', flame: {s: 1.25, k: 10 * sh}}, dx: 9 * sh, tilt: 3 * sh,
      g: [G('!', 395, 105, {size: 120, color: RED, op: Math.floor(t * 6) % 2 ? 1 : .25})]}; }},
  itis: {sec: 3.2, label: 'it is what it is', fn: t => {
    const br = Math.sin(t * TAU);
    return {p: {mood: 'sleepy', lid: .62 + .12 * (br + 1) / 2, flame: {s: .85 + .05 * br, k: 2 * br}, squash: 1 - .03 * br}, g: [G('z', 360 + 30 * seg(t, 0, 1), 150 - 70 * t, {size: 40 + 30 * t, color: LIME, op: bell(t, 0, 1)})]}; }},
  hodl: {sec: 2.8, label: 'hodl', fn: t => {
    const s = Math.sin(t * TAU);
    return {p: {mood: 'focused', look: [0, .35], lid: blink(t, .5, .4), flame: flick(t, 3), squash: 1 - .04 * s}, dy: -62, coin: true, g: []}; }},
};

const head = (bg) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file://${FONTS}/fonts.css"><style>
*{margin:0;padding:0}body{width:${W}px;height:${W}px;background:${bg};overflow:hidden;position:relative;font-family:'Mona Sans',sans-serif}
.g{position:absolute;font-stretch:87.5%;font-weight:900;line-height:1;transform:translate(-50%,-50%)}
</style></head><body>`;
const coin = (sticker) => `<svg class="abs" width="${sticker ? 150 : 128}" height="${sticker ? 150 : 128}" viewBox="-60 -60 120 120" style="position:absolute;left:${W / 2 - (sticker ? 75 : 64)}px;top:${W - (sticker ? 165 : 212)}px">
  <circle r="50" fill="#F7C531" ${sticker ? 'stroke="#fff" stroke-width="8" paint-order="stroke"' : ''}/><circle r="38" fill="none" stroke="#C99A12" stroke-width="5"/>
  <text y="16" text-anchor="middle" font-family="Mona Sans" font-weight="900" font-size="46" fill="#C99A12">₿</text></svg>`;
function frame(loop, t, sticker) {
  const st = loop.fn(t); const sc = st.sc || 1, size = 400 * sc;
  const x = W / 2 + (st.dx || 0), y = W / 2 + 18 + (st.dy || 0);
  const p = pip({size, shadow: false, sticker, tilt: st.tilt || 0, ...st.p});
  const glyphs = (st.g || []).map(g => `<div class="g" style="left:${g.x}px;top:${g.y}px;font-size:${g.size}px;color:${g.color};opacity:${g.op};transform:translate(-50%,-50%) rotate(${g.rot}deg);${sticker ? `-webkit-text-stroke:${Math.max(6, g.size * .1)}px #fff;paint-order:stroke fill` : ''}">${g.txt}</div>`).join('');
  const label = sticker ? '' : `<div style="position:absolute;left:0;right:0;bottom:22px;text-align:center"><span style="background:${LIME};color:${INK};font-stretch:87.5%;font-weight:800;font-size:40px;padding:4px 16px;border-radius:12px">${loop.label}</span></div>`;
  const body = `<div style="position:absolute;left:${x - size / 2}px;top:${y - size * 180 / 340}px;opacity:${st.op ?? 1}">${p}</div>`;
  return `${head(sticker ? 'transparent' : INK)}${sticker ? '' : `<div style="position:absolute;inset:0;background:radial-gradient(300px 260px at 50% 50%,rgba(184,242,106,.12),transparent 70%)"></div>`}${body}${st.coin ? coin(sticker) : ''}${glyphs}${sticker ? '' : label}</body></html>`;
}

const only = process.argv[2];
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: W, height: W}});
const report = [];
for (const [name, loop] of Object.entries(LOOPS)) {
  if (only && name !== only) continue;
  const n = Math.round(loop.sec * FPS);
  for (const sticker of [true, false]) {
    const d = `${TMP}/${name}-${sticker ? 's' : 'r'}`; fs.rmSync(d, {recursive: true, force: true}); fs.mkdirSync(d, {recursive: true});
    for (let f = 0; f < n; f++) {
      fs.writeFileSync(`${TMP}/page.html`, frame(loop, f / n, sticker));
      await pg.goto(`file://${TMP}/page.html`); if (f === 0) await pg.evaluate(() => document.fonts.ready);
      await pg.screenshot({path: `${d}/f${String(f).padStart(3, '0')}.png`, omitBackground: sticker});
    }
    const out = `${OUT}/${sticker ? 'stickers' : 'reactions'}/pip-${name}.gif`;
    // stickers: crop to the union of all frames' opaque pixels (+8px), multiples of 4, so it doesn't look tiny on GIPHY
    const crop = sticker ? execSync(`python3 ${DIR}/bbox.py ${d} ${W}`).toString().trim() : '';
    const pal = sticker ? 'palettegen=reserve_transparent=1:max_colors=96[p];[b][p]paletteuse=alpha_threshold=128:dither=bayer:bayer_scale=4'
                        : 'palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4';
    execSync(`/usr/bin/ffmpeg -y -loglevel error -framerate ${FPS} -i ${d}/f%03d.png -filter_complex "[0:v]${crop}split[a][b];[a]${pal}" -loop 0 ${out}`);
    report.push(`${sticker ? 'sticker ' : 'reaction'} ${name.padEnd(8)} ${n} frames ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
  }
}
await b.close();
console.log(report.join('\n'));
