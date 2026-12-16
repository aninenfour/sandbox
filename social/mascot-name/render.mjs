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
h1{font-weight:900;font-size:60px;line-height:1;letter-spacing:-1.5px;margin-top:26px}
.cards{display:flex;gap:14px;margin-top:48px;width:600px}
.card{flex:1;height:120px;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25)}
.card b{font-weight:900;font-size:52px;line-height:1} .card span{font-weight:700;font-size:20px;color:rgba(255,255,255,.65);margin-top:6px}
.card.q{border:2px dashed ${lime};background:none} .card.q b{color:${lime}}
.prize{display:flex;align-items:baseline;gap:16px;margin-top:52px}
.prize b{font-weight:900;font-size:76px;color:${lime};letter-spacing:-2px;line-height:1}
.prize span{font-weight:700;font-size:24px;color:rgba(255,255,255,.75);line-height:1.15}
</style></head><body><div id="c">${snow}
<div class="ab" style="left:72px;top:64px;color:#fff;display:flex">${LOGO}</div>
<div class="ab" style="left:72px;top:300px">
 <div class="pill">NAME OUR MASCOT</div>
 <h1>He needs a name<br>before Christmas</h1>
 <div class="cards"><div class="card"><b>Pip</b><span>Vote A</span></div><div class="card"><b>Dot</b><span>Vote B</span></div><div class="card q"><b>?</b><span>Your idea</span></div></div>
 <div class="prize"><b>200 USDT</b><span>in futures<br>trial funds</span></div>
</div></div></body></html>`;

// Hand-drawn arrow over the full 1920x1080 frame: from the end of "name" across the split to the dancer.
const arrow = `<!doctype html><html><body style="margin:0;background:transparent"><svg width="1920" height="1080" viewBox="0 0 1920 1080">
<path d="M560 392 C 700 320, 860 290, 1000 370 S 1140 490, 1175 525" fill="none" stroke="${lime}" stroke-width="7" stroke-linecap="round"/>
<path d="M1140 522 L1178 528 L1168 490" fill="none" stroke="${lime}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
</svg></body></html>`;

// The 101 dot, ported from Dot.tsx (brow in paper white here, since the footer is ink, not the 101 paper): green disc, ink pupil, ink brow, darker-green blink lid, arc eye when pleased.
const MOODS = {
  neutral: { brow: 0, lift: 0, look: [0, 0], pupil: 0.35 }, curious: { brow: -14, lift: -0.05, look: [0.1, -0.11], pupil: 0.38 },
  thinking: { brow: -9, lift: -0.02, look: [-0.13, -0.13], pupil: 0.33 }, alert: { brow: 16, lift: 0.03, look: [0, 0.05], pupil: 0.28 },
  pleased: { brow: -8, lift: -0.07, look: [0, 0], pupil: 0.35, arc: true }, aside: { brow: 3, lift: 0, look: [-0.22, 0.03], pupil: 0.35 },
};
const SEQ = ['curious', 'pleased', 'thinking', 'alert', 'aside', 'pleased', 'curious', 'thinking', 'pleased', 'alert'];
function dotSVG(f) {
  const t = f / FPS, seg = DUR / SEQ.length, i = Math.min(SEQ.length - 1, Math.floor(t / seg)), m = MOODS[SEQ[i]];
  const R = 44, travel = 960 - 2 * 90;                                 // rolls left and right across the footer
  const ph = (t / 7.5) * Math.PI;                                     // one round trip every 15 s
  const x = 90 + travel * (0.5 - 0.5 * Math.cos(ph));
  const moving = Math.abs(Math.sin(ph));
  const hop = Math.abs(Math.sin(t * Math.PI * 2.2)) * 12 * moving;    // little hops while moving
  const y = FOOT - 22 - R - hop;
  const dir = Math.sin(ph) >= 0 ? 1 : -1;
  const look = [m.look[0] + 0.12 * dir * moving, m.look[1]];
  const bp = f % 104, blink = m.arc ? 0 : bp < 7 ? Math.sin((bp / 7) * Math.PI) : 0, lidY = -104 + blink * 208;
  const squash = hop < 2 && moving > 0.3 ? 0.06 : 0;
  const k = R / 100;
  const eye = m.arc ? `<path d="M-52 22 q52 -62 104 0" stroke="#0B0E11" stroke-width="20" stroke-linecap="round" fill="none"/>`
    : `<circle cx="${look[0] * 100}" cy="${look[1] * 100}" r="${m.pupil * 100}" fill="#0B0E11"/>`;
  const dots = SEQ[i] === 'thinking' ? [0, 1, 2].map(j => { const p = ((f - j * 9) % 54 + 54) % 54; const o = p < 8 ? p / 8 : p < 26 ? 1 : p < 34 ? 1 - (p - 26) / 8 : 0; return `<circle cx="${118 + j * 22}" cy="${-40 - j * 22}" r="${9 + j * 4}" fill="#7EC25A" opacity="${(o * 0.75).toFixed(2)}"/>`; }).join('') : '';
  return `<svg width="960" height="${FOOT}" viewBox="0 0 960 ${FOOT}"><rect width="960" height="${FOOT}" fill="${ink}"/>
<line x1="0" y1="0.5" x2="960" y2="0.5" stroke="rgba(255,255,255,.12)"/>
<ellipse cx="${x}" cy="${FOOT - 20}" rx="${R * (0.9 - hop / 60)}" ry="5" fill="rgba(126,194,90,.25)"/>
<g transform="translate(${x} ${y}) scale(${k * (1 + squash)} ${k * (1 - squash)})">
<circle r="100" fill="#7EC25A"/>${eye}
<clipPath id="cl"><circle r="101"/></clipPath><g clip-path="url(#cl)"><rect x="-104" y="-104" width="208" height="${Math.max(0, lidY + 104)}" fill="#63A344"/>${blink > 0.06 ? `<line x1="-104" y1="${lidY}" x2="104" y2="${lidY}" stroke="#0B0E11" stroke-width="11" stroke-linecap="round" opacity=".85"/>` : ''}</g>
<g transform="rotate(${m.brow} 0 -124)"><path d="M-72 ${-124 + m.lift * 100} q72 -30 144 0" stroke="#F2F0E8" stroke-width="15" stroke-linecap="round" fill="none"/></g>${dots}</g></svg>`;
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
