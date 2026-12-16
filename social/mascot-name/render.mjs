// "Name our mascot": 16:9 Christmas giveaway video (Dec 2026).
// Left 960x1080: giveaway panel (static HTML) + a thin animated footer where the green dot from Hotcoin 101
//   (hotcoin-101/src/design/Dot.tsx on branch claude/sharp-mendel-q4wxik, ported to plain SVG here) rolls around and
//   switches mood. Right 960x1080: the winter dance (social/rat-winter/out/hotcoin-dot-winter-dance.mp4, 9:16) cropped.
// A hand-drawn lime arrow runs from the headline across the split to the dancer.
// Names: Pip and Dot, the two working names from the mascot threads. Prize numbers: draft, Alex to approve.
// Music: the dance video's own track, cleared only for the IG fun account (rat-winter/post.md), so a silent cut is exported too.
// Run: node social/mascot-name/render.mjs   (needs /usr/bin/ffmpeg and the rat-winter mp4)
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), OUT = join(HERE, 'out'), FR = join(OUT, 'footer');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');
const SRC = join(ROOT, 'social/rat-winter/out/hotcoin-dot-winter-dance.mp4');
const LOGO = readFileSync(join(ROOT, 'brand-kit/logo/hotcoin-logo-white.svg'), 'utf8').replace(/fill="#ffffff"/gi, 'fill="currentColor"').replace('<svg', '<svg style="height:36px;width:auto"');
const lime = '#B8F26A', ink = '#07090A', FPS = 30, DUR = 15, FOOT = 150, TOP = 1080 - FOOT;
const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700&display=block">`;

let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const snow = Array.from({ length: 60 }, () => `<i style="left:${(rnd() * 960).toFixed(0)}px;top:${(rnd() * TOP).toFixed(0)}px;width:${(2 + rnd() * 5).toFixed(1)}px;height:${(2 + rnd() * 5).toFixed(1)}px;opacity:${(0.15 + rnd() * 0.35).toFixed(2)}"></i>`).join('');

const panel = `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{box-sizing:border-box;margin:0;padding:0} body{width:960px;height:${TOP}px;overflow:hidden}
#c{position:relative;width:960px;height:${TOP}px;background:radial-gradient(120% 80% at 100% 0%,#13233a 0%,${ink} 62%);color:#fff;font-family:'Inter Tight';-webkit-font-smoothing:antialiased;overflow:hidden}
i{position:absolute;border-radius:50%;background:#fff} .ab{position:absolute}
.pill{display:inline-block;font:700 20px 'JetBrains Mono';letter-spacing:2px;background:${lime};color:${ink};padding:10px 16px;border-radius:999px}
h1{font-weight:900;font-size:104px;line-height:.92;letter-spacing:-3px}
.share{font-weight:800;font-size:56px;letter-spacing:-1px;margin-top:34px;color:#fff} .share b{color:${lime};font-weight:900}
.btns{display:flex;gap:16px;margin-top:44px}
.btn{font-weight:800;font-size:38px;padding:20px 38px;border-radius:999px;background:linear-gradient(180deg,#2a2f36,#1a1e23);border:2px solid rgba(255,255,255,.28);box-shadow:0 6px 0 #000,0 10px 24px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.2);color:#fff}
.btn.new{background:linear-gradient(180deg,#cdf88f,${lime});color:${ink};border-color:${lime};box-shadow:0 6px 0 #6f9a3c,0 10px 24px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.6)} .btn.new span{margin-right:10px;font-weight:900}}
.cards{display:flex;gap:14px;margin-top:48px;width:600px}
.card{flex:1;height:120px;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25)}
.card b{font-weight:900;font-size:52px;line-height:1} .card span{font-weight:700;font-size:20px;color:rgba(255,255,255,.65);margin-top:6px}
.card.q{border:2px dashed ${lime};background:none} .card.q b{color:${lime}}
.prize{display:flex;align-items:baseline;gap:16px;margin-top:52px}
.prize b{font-weight:900;font-size:76px;color:${lime};letter-spacing:-2px;line-height:1}
.prize span{font-weight:700;font-size:24px;color:rgba(255,255,255,.75);line-height:1.15}
</style></head><body><div id="c">${snow}
<div class="ab" style="left:72px;top:64px;color:#fff;display:flex">${LOGO}</div>
<div class="ab" style="left:72px;top:330px">
 <h1>Name our<br>mascot</h1>
 <div class="share">Share <b>200 USDT</b></div>
 <div class="btns"><div class="btn">Pip</div><div class="btn">Dot</div><div class="btn new"><span>+</span>Your idea</div></div>
</div></div></body></html>`;

// Hand-drawn arrow over the full 1920x1080 frame: from the end of "name" across the split to the dancer.
const arrow = `<!doctype html><html><body style="margin:0;background:transparent"><svg width="1920" height="1080" viewBox="0 0 1920 1080">
<path d="M560 400 C 700 320, 860 290, 1000 370 S 1140 490, 1175 525" fill="none" stroke="${lime}" stroke-width="7" stroke-linecap="round"/>
<path d="M1140 522 L1178 528 L1168 490" fill="none" stroke="${lime}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</svg></body></html>`;

// The current 101 narrator ("Companion", hotcoin-101/src/companion/Companion.tsx + moods.ts, branch claude/sharp-mendel-q4wxik,
// as used in FILE 023), ported to plain SVG: glossy green body, one eye with real lids, brow, pupil with catch-lights,
// blinks, mood blends, hop squash. Moods cycle while it hops back and forth along the footer.
const MOODS = {
  happy: {upper: 0.96, upperTilt: 0, lower: 0.36, lowerCurve: 0.9, pupil: 1.08, sclera: 1, browL: 0.08, browR: 0.08, browArch: 0.12, tilt: -4, tremble: 0, squint: 0},
  delight: {upper: 0.9, upperTilt: 0, lower: 0.62, lowerCurve: 1.5, pupil: 1, sclera: 1, browL: 0.14, browR: 0.14, browArch: 0.16, tilt: -6, tremble: 0, squint: 0},
  curious: {upper: 1, upperTilt: -0.12, lower: 0.06, lowerCurve: 0.1, pupil: 1.18, sclera: 1.04, browL: 0.02, browR: 0.22, browArch: 0.1, tilt: 9, tremble: 0, squint: 0},
  skeptical: {upper: 0.56, upperTilt: 0.28, lower: 0.2, lowerCurve: -0.1, pupil: 0.9, sclera: 1, browL: -0.1, browR: 0.14, browArch: -0.02, tilt: -5, tremble: 0, squint: 0.04},
  surprised: {upper: 1.08, upperTilt: 0, lower: 0, lowerCurve: 0, pupil: 0.68, sclera: 1.1, browL: 0.26, browR: 0.26, browArch: 0.18, tilt: 0, tremble: 0, squint: -0.04},
  worried: {upper: 0.84, upperTilt: -0.22, lower: 0.12, lowerCurve: -0.2, pupil: 1.12, sclera: 1.02, browL: 0.2, browR: -0.04, browArch: -0.1, tilt: 4, tremble: 1, squint: 0},
  focused: {upper: 0.58, upperTilt: 0, lower: 0.22, lowerCurve: 0.05, pupil: 0.84, sclera: 0.98, browL: -0.1, browR: -0.1, browArch: -0.04, tilt: 0, tremble: 0, squint: 0.06},
  excited: {upper: 1.02, upperTilt: 0, lower: 0.28, lowerCurve: 1, pupil: 1.32, sclera: 1.06, browL: 0.2, browR: 0.2, browArch: 0.16, tilt: -3, tremble: 0, squint: 0},
};
const SEQ = ['happy', 'curious', 'excited', 'skeptical', 'surprised', 'delight', 'focused', 'worried', 'happy', 'excited'];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { const c = clamp(t); return c * c * (3 - 2 * c); };
const blend = (A, B, t) => Object.fromEntries(Object.keys(A).map(k => [k, A[k] + (B[k] - A[k]) * t]));
const BLINKS = [20, 95, 103, 180, 260, 335, 343, 410];
const blinkAmt = (dt) => dt < 0 || dt > 7 ? 0 : dt < 2 ? smooth(dt / 2) : dt < 3 ? 1 : 1 - smooth((dt - 3) / 3.5);
function dotSVG(f) {
  const G = '#7EC25A', GD = '#4E8A33', INK = '#15171A', SCL = '#FBFBF7';
  const seg = (FPS * DUR) / SEQ.length, i = Math.min(SEQ.length - 1, Math.floor(f / seg));
  const face = blend(MOODS[SEQ[Math.max(0, i - 1)]], MOODS[SEQ[i]], smooth((f - i * seg) / 7));
  const R = 44, t = f / FPS, ph = (t / 7.5) * Math.PI, moving = Math.abs(Math.sin(ph));
  const x = 90 + (960 - 180) * (0.5 - 0.5 * Math.cos(ph));
  const hp = (t * 2.2) % 1, hop = 4 * hp * (1 - hp) * 16 * moving;           // parabolic hops
  const land = hp < 0.12 ? (1 - hp / 0.12) * 0.12 * moving : 0;            // squash right after touch-down
  const sqY = 1 - land, sqX = 1 + land * 0.85;
  const floorY = FOOT - 18, y = floorY - R - hop;
  const dir = Math.sin(ph) >= 0 ? 1 : -1;
  const blink = Math.max(...BLINKS.map(b => blinkAmt(f - b)));
  const lx = clamp(0.55 * dir * moving + face.tremble * 0.05 * Math.sin(f * 2.3), -1, 1), ly = clamp(-0.1 + face.tremble * 0.04 * Math.cos(f * 3.1), -1, 1);
  const Wx = R * 0.5 * face.sclera * (1 + face.squint), Hy = R * 0.54 * face.sclera * (1 - face.squint);
  const ex = lx * R * 0.1, ey = ly * R * 0.08 - R * 0.02, pr = R * 0.25 * face.pupil, px = lx * (Wx - pr * 1.05), py = ly * (Hy - pr * 1.1);
  const lr = clamp(face.lower);
  const lowerMid = lerp(Hy, -Hy * 0.05, lr) - face.lowerCurve * Hy * 0.3 * (0.3 + lr), lowerEnd = lerp(Hy, -Hy * 0.05, lr) + Hy * 0.1;
  const open = clamp(face.upper * (1 - blink), 0, 1.2), upperMid = lerp(lowerMid + Hy * 0.04, -Hy * 1.02, open);
  const tiltY = face.upperTilt * Hy * 0.4 * open, bulge = Hy * 0.18, uL = upperMid - tiltY - bulge, uR = upperMid + tiltY - bulge, uC = 2 * upperMid - (uL + uR) / 2, lC = 2 * lowerMid - lowerEnd, pad = R * 0.2;
  const upperPath = `M ${-Wx - pad} ${-Hy - pad} L ${-Wx - pad} ${uL} Q 0 ${uC} ${Wx + pad} ${uR} L ${Wx + pad} ${-Hy - pad} Z`, upperEdge = `M ${-Wx - pad} ${uL} Q 0 ${uC} ${Wx + pad} ${uR}`;
  const lowerPath = `M ${-Wx - pad} ${Hy + pad} L ${-Wx - pad} ${lowerEnd} Q 0 ${lC} ${Wx + pad} ${lowerEnd} L ${Wx + pad} ${Hy + pad} Z`, lowerEdge = `M ${-Wx - pad} ${lowerEnd} Q 0 ${lC} ${Wx + pad} ${lowerEnd}`;
  const by = -R * 0.76 + blink * R * 0.04, bL = by - face.browL * R, bR = by - face.browR * R, bC = 2 * ((bL + bR) / 2 - face.browArch * R) - (bL + bR) / 2, bx = lx * R * 0.12;
  const browPath = `M ${bx - R * 0.3} ${bL} Q ${bx} ${bC} ${bx + R * 0.3} ${bR}`;
  const shadowK = 1 - clamp(hop / (R * 7));
  return `<svg width="960" height="${FOOT}" viewBox="0 0 960 ${FOOT}"><defs>
<radialGradient id="bd" gradientUnits="userSpaceOnUse" cx="${-R * 0.28}" cy="${-R * 0.4}" r="${R * 1.5}"><stop offset="0%" stop-color="#A6DA86"/><stop offset="45%" stop-color="${G}"/><stop offset="100%" stop-color="#62A542"/></radialGradient>
<linearGradient id="wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D9DCD2"/><stop offset="32%" stop-color="${SCL}"/><stop offset="100%" stop-color="${SCL}"/></linearGradient>
<clipPath id="ey"><ellipse rx="${Wx}" ry="${Hy}"/></clipPath></defs>
<rect width="960" height="${FOOT}" fill="${ink}"/><line x1="0" y1="0.5" x2="960" y2="0.5" stroke="rgba(255,255,255,.12)"/>
<ellipse cx="${x}" cy="${floorY + 3}" rx="${R * (0.35 + 0.6 * shadowK) * sqX}" ry="${R * 0.1}" fill="#7EC25A" opacity="${0.22 * shadowK}"/>
<g transform="translate(${x} ${y + R * (1 - sqY)}) scale(${sqX} ${sqY})">
<circle r="${R}" fill="url(#bd)"/>
<g transform="rotate(${face.tilt})">
<path d="${browPath}" stroke="${GD}" stroke-width="${R * 0.1}" stroke-linecap="round" fill="none"/>
<g transform="translate(${ex} ${ey})"><g clip-path="url(#ey)">
<rect x="${-Wx}" y="${-Hy}" width="${Wx * 2}" height="${Hy * 2}" fill="url(#wh)"/>
<g transform="translate(${px} ${py})"><circle r="${pr + R * 0.055}" fill="${GD}"/><circle r="${pr}" fill="${INK}"/><circle cx="${-pr * 0.36}" cy="${-pr * 0.4}" r="${R * 0.075}" fill="#fff"/><circle cx="${pr * 0.34}" cy="${pr * 0.32}" r="${R * 0.032}" fill="#fff" opacity=".85"/></g>
<path d="${upperEdge}" transform="translate(0 ${R * 0.05})" stroke="#000" stroke-opacity=".13" stroke-width="${R * 0.09}" fill="none"/>
<path d="${lowerPath}" fill="url(#bd)"/><path d="${upperPath}" fill="url(#bd)"/>
<path d="${upperEdge}" stroke="${GD}" stroke-width="${R * 0.05}" fill="none" stroke-linecap="round"/>
<path d="${lowerEdge}" stroke="${GD}" stroke-width="${R * (0.03 + 0.03 * lr)}" fill="none" stroke-linecap="round" opacity="${clamp(lr * 4) * 0.85}"/>
</g><ellipse rx="${Wx}" ry="${Hy}" fill="none" stroke="${GD}" stroke-width="${R * 0.03}" opacity=".55"/></g></g>
<path d="M ${-R * 0.72} ${-R * 0.34} A ${R * 0.8} ${R * 0.8} 0 0 1 ${-R * 0.3} ${-R * 0.74}" stroke="#fff" stroke-opacity=".4" stroke-width="${R * 0.07}" stroke-linecap="round" fill="none"/>
</g></svg>`;
}

mkdirSync(OUT, { recursive: true }); rmSync(FR, { recursive: true, force: true }); mkdirSync(FR);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 960, height: TOP } });
await p.setContent(panel, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
const over = await p.evaluate(() => [...document.querySelectorAll('#c *')].filter(e => e.getBoundingClientRect().right > 910 && e.textContent.trim()).map(e => e.textContent.trim().slice(0, 20)));
console.log('panel QA', over.length ? over : 'ok');
await p.screenshot({ path: join(OUT, 'panel.png') });
const a = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await a.setContent(arrow); await a.screenshot({ path: join(OUT, 'arrow.png'), omitBackground: true });
const fp = await b.newPage({ viewport: { width: 960, height: FOOT } });
await fp.setContent(`<body style="margin:0"><div id="d"></div></body>`);
for (let f = 0; f < FPS * DUR; f++) {
  await fp.evaluate((svg) => { document.getElementById('d').innerHTML = svg; }, dotSVG(f));
  await fp.screenshot({ path: join(FR, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
}
await b.close();
const Y = +process.env.CROPY || 300;
const vf = `[0:v]scale=960:-2,crop=960:1080:0:${Y},setsar=1[v];[2:v]format=yuv420p[ft];[1:v][ft]vstack=inputs=2[l];[l][v]hstack=inputs=2[m];[m][3:v]overlay=0:0,format=yuv420p[o]`;
const common = ['-y', '-v', 'error', '-i', SRC, '-loop', '1', '-i', join(OUT, 'panel.png'), '-framerate', String(FPS), '-i', join(FR, 'f%04d.jpg'), '-loop', '1', '-i', join(OUT, 'arrow.png'),
  '-filter_complex', vf, '-map', '[o]', '-t', String(DUR), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-r', String(FPS), '-movflags', '+faststart'];
execFileSync('/usr/bin/ffmpeg', [...common, '-map', '0:a', '-c:a', 'aac', '-b:a', '192k', join(OUT, 'hotcoin-name-our-mascot-16x9.mp4')]);
execFileSync('/usr/bin/ffmpeg', [...common, '-an', join(OUT, 'hotcoin-name-our-mascot-16x9-silent.mp4')]);
console.log('done');
