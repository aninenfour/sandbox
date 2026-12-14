// Pip signature ending: flies in, lands in the logo's dot, goes plain. 1080x1080, 5 s, 30 fps. Code-made, silent.
// Logo paths: hotcoin-tradfi/public/brand/logo-v3.svg (official vectors). Final frames show the exact logo.
// Run: PW_PATH=$(npm root -g)/playwright node social/mascot-v2/landing.mjs
import {createRequire} from 'module';
import fs from 'fs';
import {execSync} from 'child_process';
import {pip} from './pip.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/mascot-v2', TMP = '/tmp/pip-frames';
fs.rmSync(TMP, {recursive: true, force: true}); fs.mkdirSync(TMP, {recursive: true});
const svg = fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-v3.svg', 'utf8');
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<path d="M23\.6 19\.7892[^>]*>/, '');
const S = 6.6, W = 139 * S, OX = (1080 - W) / 2, OY = 540 - 14 * S;
const DOT = {x: OX + 19.5798 * S, y: OY + 19.7892 * S, r: 4.0201 * S};
const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
function frame(f) {
  let x = 760, y = 250, r = 120, mood = 'stare', look = [0, 2], tilt = 0, sq = 1, face = 1;
  y += Math.sin(f / 9) * 6 * (f < 34 ? 1 : 0);
  if (f >= 14 && f < 34) { mood = 'focused'; look = [-14, 14]; }                       // eyes the slot first
  if (f >= 34 && f < 78) {                                                           // arc in, shrink
    const t = ease((f - 34) / 44);
    x = lerp(760, DOT.x, t); y = lerp(250, DOT.y, t) - Math.sin(t * Math.PI) * 120;
    r = lerp(120, DOT.r * 1.05, t); mood = 'excited'; look = [-10, 10]; tilt = -18 * Math.sin(t * Math.PI);
  }
  if (f >= 78) { x = DOT.x; y = DOT.y; r = DOT.r; mood = 'happy'; look = [0, 0]; }
  if (f >= 78 && f < 90) { const k = (f - 78) / 12; sq = 1 - .28 * Math.sin(k * Math.PI) * (1 - k * .4); }
  if (f >= 92 && f < 112) mood = 'stare';
  if (f >= 100 && f < 104) mood = 'closed';                                          // one blink
  if (f >= 112) face = 1 - ease((f - 112) / 18);
  const size = r * 3.4, top = y - size * 180 / 340 - (sq < 1 ? 0 : 0);
  const p = face > 0 ? `<div style="position:absolute;left:${x - size / 2}px;top:${top}px;opacity:${face}">${pip({mood, look, tilt, squash: sq, size, tier: 'gloss', onDark: true, shadow: false, tuft: r > DOT.r * 1.6 || f < 80})}</div>` : '';
  return `<!doctype html><html><body style="margin:0;width:1080px;height:1080px;background:#0B0E11;overflow:hidden;position:relative">
    <div style="position:absolute;inset:0;background:radial-gradient(560px 460px at ${x}px ${y}px, rgba(184,242,106,${.14 * face}), transparent 70%)"></div>
    <svg style="position:absolute;left:${OX}px;top:${OY}px" width="${W}" height="${28 * S}" viewBox="0 0 139 28">${inner}<circle cx="19.5798" cy="19.7892" r="4.0201" fill="#7EC25A" opacity="${1 - face}"/></svg>
    ${p}</body></html>`;
}
const b = await chromium.launch(); const pg = await b.newPage({viewport: {width: 1080, height: 1080}});
for (let f = 0; f < 150; f++) {
  await pg.setContent(frame(f));
  await pg.screenshot({path: `${TMP}/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92});
}
await b.close();
execSync(`/usr/bin/ffmpeg -y -loglevel error -framerate 30 -i ${TMP}/f%04d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart ${DIR}/renders/06-landing.mp4`);
console.log('done');
