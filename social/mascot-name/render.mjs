// "Name our mascot": 16:9 Christmas giveaway video (Dec 2026). Left: giveaway panel (HTML, Playwright, rendered once).
// Right: the existing winter dance (social/rat-winter/out/hotcoin-dot-winter-dance.mp4, 9:16), scaled and cropped to 960x1080.
// Names on the card: Pip and Dot, the two working names from the mascot threads (mascot.md). Prize numbers: draft, Alex to approve.
// Music: the dance video's own track. post.md in rat-winter says it is cleared only for the IG fun account, so we also export
// a silent cut (-silent.mp4) for the main accounts until Alex confirms.
// Run: node social/mascot-name/render.mjs   (needs /usr/bin/ffmpeg and the rat-winter mp4)
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', '..'), OUT = join(HERE, 'out');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');
const SRC = join(ROOT, 'social/rat-winter/out/hotcoin-dot-winter-dance.mp4');
const LOGO = readFileSync(join(ROOT, 'brand-kit/logo/hotcoin-logo-white.svg'), 'utf8').replace(/fill="#ffffff"/gi, 'fill="currentColor"').replace('<svg', '<svg style="height:40px;width:auto"');
const lime = '#B8F26A', ink = '#07090A';
// deterministic snow dots
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const snow = Array.from({ length: 70 }, () => `<i style="left:${(rnd() * 960).toFixed(0)}px;top:${(rnd() * 1080).toFixed(0)}px;width:${(2 + rnd() * 5).toFixed(1)}px;height:${(2 + rnd() * 5).toFixed(1)}px;opacity:${(0.15 + rnd() * 0.35).toFixed(2)}"></i>`).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700&display=block"><style>
*{box-sizing:border-box;margin:0;padding:0} body{width:960px;height:1080px;overflow:hidden}
#c{position:relative;width:960px;height:1080px;background:radial-gradient(120% 80% at 100% 0%,#13233a 0%,${ink} 60%);color:#fff;font-family:'Inter Tight';-webkit-font-smoothing:antialiased;overflow:hidden}
i{position:absolute;border-radius:50%;background:#fff}
.ab{position:absolute}
.pill{display:inline-block;font:700 24px 'JetBrains Mono';letter-spacing:2px;background:${lime};color:${ink};padding:12px 20px;border-radius:999px}
h1{font-weight:900;font-size:88px;line-height:.95;letter-spacing:-2.5px;margin-top:36px}
.cards{display:flex;gap:18px;margin-top:60px}
.card{flex:1;height:168px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.25)}
.card b{font-weight:900;font-size:76px;letter-spacing:-1px;line-height:1}
.card span{font-weight:700;font-size:24px;color:rgba(255,255,255,.65);margin-top:8px}
.card.q{border:2px dashed ${lime};background:none} .card.q b{color:${lime}}
.prize{display:flex;align-items:baseline;gap:20px;margin-top:64px}
.prize b{font-weight:900;font-size:100px;color:${lime};letter-spacing:-3px;line-height:1}
.prize span{font-weight:700;font-size:30px;color:rgba(255,255,255,.75);line-height:1.15}
.line{font-weight:600;font-size:34px;color:rgba(255,255,255,.85);margin-top:30px;line-height:1.3}
</style></head><body><div id="c">${snow}
<div class="ab" style="left:72px;top:64px;color:#fff;display:flex">${LOGO}</div>
<div class="ab" style="left:72px;right:72px;top:230px">
 <div class="pill">NAME OUR MASCOT</div>
 <h1>He needs a name<br>before Christmas</h1>
 <div class="cards"><div class="card"><b>Pip</b><span>Vote A</span></div><div class="card"><b>Dot</b><span>Vote B</span></div><div class="card q"><b>?</b><span>Your idea</span></div></div>
 <div class="prize"><b>200 USDT</b><span>in futures<br>trial funds</span></div>
 <div class="line">Reply with a name. Big reveal on Dec 25.</div>
</div></div></body></html>`;
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 1080 } });
await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
const over = await p.evaluate(() => [...document.querySelectorAll('#c *')].filter(e => e.getBoundingClientRect().right > 900 && e.textContent.trim()).map(e => e.textContent.trim().slice(0, 20)));
console.log('panel QA', over.length ? over : 'ok');
await p.screenshot({ path: join(OUT, 'panel.png') }); await b.close();
const Y = +process.env.CROPY || 300;
const vf = `[0:v]scale=960:-2,crop=960:1080:0:${Y},setsar=1[v];[1:v][v]hstack=inputs=2,format=yuv420p[o]`;
const common = ['-y', '-v', 'error', '-i', SRC, '-loop', '1', '-i', join(OUT, 'panel.png'), '-filter_complex', vf, '-map', '[o]', '-t', '15', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-r', '30', '-movflags', '+faststart'];
execFileSync('/usr/bin/ffmpeg', [...common, '-map', '0:a', '-c:a', 'aac', '-b:a', '192k', join(OUT, 'hotcoin-name-our-mascot-16x9.mp4')]);
execFileSync('/usr/bin/ffmpeg', [...common, '-an', join(OUT, 'hotcoin-name-our-mascot-16x9-silent.mp4')]);
console.log('done');
