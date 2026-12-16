// THE WEEKLY DROP: Hotcoin's weekly interactive futures giveaway (100 to 200 USDT a week, 3 rotating mechanics).
// v2 (Dec 16, after Alex: "not readable for a simple user, must be visual and clean ... not this mysterious stuff"):
// one funny, memeable photo that shows the game at a glance, then a short headline, the prize and 3 chips. Nothing else.
// Prize split, rules and dates beyond the end day live in the post copy (PROGRAM.md), not on the graphic.
//
// Images: generated with fal (google/nano-banana-3, Dec 16 2026, prompts in assets/ai/PROMPTS.md), Alex approved fal use
// for these backgrounds in the thread. The Bitcoin coin inside the crystal ball is AI-drawn: swap in the CoinGecko logo if
// the team wants the exact mark.
// Numbers on the graphics: prize pools and end dates from PROGRAM.md (draft, Alex to approve).
//
// Run:  node social/weekly-drop/render.mjs [close|caption|sprint|all]   (Playwright via PW_PATH or global install)
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const OUT = join(HERE, 'out');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const C = { ink: '#07090A', paper: '#FFFFFF', lime: '#B8F26A', dim: 'rgba(255,255,255,.72)' };
const LOGO = readFileSync(join(ROOT, 'brand-kit', 'logo', 'hotcoin-logo-white.svg'), 'utf8').replace(/fill="#ffffff"/gi, 'fill="currentColor"');
const logo = (h) => `<div style="height:${h}px;color:#fff;display:flex">${LOGO.replace('<svg', `<svg style="height:${h}px;width:auto"`)}</div>`;
const img = (f) => 'data:image/jpeg;base64,' + readFileSync(join(HERE, 'assets', 'ai', f)).toString('base64');

const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700&display=block">`;

function frame(d) {
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{box-sizing:border-box;margin:0;padding:0} body{width:1080px;height:1350px;overflow:hidden}
#canvas{position:relative;width:1080px;height:1350px;overflow:hidden;background:${C.ink};color:#fff;font-family:'Inter Tight',sans-serif;-webkit-font-smoothing:antialiased}
.ab{position:absolute}
.photo{inset:0;background:url(${img(d.img)}) center ${d.imgY || '0px'}/cover no-repeat}
.fade{left:0;right:0;bottom:0;height:720px;background:linear-gradient(180deg,rgba(7,9,10,0) 0%,rgba(7,9,10,.85) 38%,${C.ink} 60%)}
.pill{font:700 26px 'JetBrains Mono';letter-spacing:2px;text-transform:uppercase;background:${C.lime};color:${C.ink};padding:12px 20px;border-radius:999px}
h1{font-weight:900;font-size:${d.h1Size || 104}px;line-height:.92;letter-spacing:-3px;text-transform:uppercase}
.prize{display:flex;align-items:baseline;gap:22px;margin-top:26px}
.prize b{font-weight:900;font-size:112px;letter-spacing:-4px;color:${C.lime};line-height:1}
.prize span{font-weight:700;font-size:34px;color:${C.dim};line-height:1.15}
.chips{display:flex;gap:14px;margin-top:34px;flex-wrap:nowrap}
.chip{font-weight:700;font-size:30px;padding:16px 22px;border-radius:16px;background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.22);white-space:nowrap}
.line{font-weight:600;font-size:36px;color:rgba(255,255,255,.8);margin-top:30px;line-height:1.3}
.chip.hl{background:${C.lime};color:${C.ink};border-color:${C.lime}}
</style></head><body><div id="canvas">
<div class="ab photo"></div><div class="ab fade"></div>
<div class="ab" style="left:56px;top:52px">${logo(40)}</div>
<div class="ab pill" style="right:56px;top:48px">${d.pill}</div>
<div class="ab" style="left:56px;right:56px;bottom:64px">
  <h1>${d.h1}</h1>
  <div class="prize"><b>${d.prize}</b><span>${d.prizeNote}</span></div>
  ${d.line ? `<div class="line">${d.line}</div>` : `<div class="chips">${d.chips.map((c, i) => `<div class="chip${i === d.chips.length - 1 ? ' hl' : ''}">${c}</div>`).join('')}</div>`}
</div></div></body></html>`;
}

const JOBS = {
  close: { name: 'w01-call-the-close', img: 'close.jpg', imgY: '-40px', pill: 'Weekly Drop #1',
    h1: 'Guess Sunday’s<br>$BTC price', prize: '200 USDT', prizeNote: '10 closest guesses<br>win futures trial funds',
    line: 'Reply with your price. Entries close Sat, Dec 19.' },
  caption: { name: 'tpl-caption-this', img: 'caption.jpg', imgY: '-20px', pill: 'Weekly Drop #2',
    h1: 'Caption this<br>hedgehog', prize: '150 USDT', prizeNote: 'in futures<br>trial funds',
    chips: ['Quote with a caption', 'Funniest 3 win', 'Ends Dec 26'] },
  sprint: { name: 'tpl-volume-sprint', img: 'sprint.jpg', imgY: '-30px', pill: 'Weekly Drop #3',
    h1: 'Trade the most<br>futures', prize: '200 USDT', prizeNote: 'in futures<br>trial funds',
    chips: ['Top 10 win', 'Min. 10K USDT volume', 'Ends Jan 3'] },
};

const which = process.argv[2] || 'all';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
for (const [k, j] of Object.entries(JOBS)) {
  if (which !== 'all' && which !== k) continue;
  const html = frame(j);
  const p = await ctx.newPage();
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const qa = await p.evaluate(() => {
    const bad = []; const W = document.querySelector('#canvas').getBoundingClientRect();
    for (const el of document.querySelectorAll('#canvas *')) {
      const r = el.getBoundingClientRect();
      if (el.textContent.trim() && !el.childElementCount && (r.right > W.right - 40 || r.left < 40 || el.scrollWidth > el.clientWidth + 1)) bad.push('clipped: ' + el.textContent.trim().slice(0, 30));
    }
    return bad;
  });
  if (/—/.test(html.replace(/<[^>]+>/g, ''))) qa.push('em dash');
  await p.screenshot({ path: join(OUT, `${j.name}.png`) });
  writeFileSync(join(OUT, `${j.name}.html`), html);
  console.log(j.name, qa.length ? 'QA: ' + qa.join(' | ') : 'QA ok');
  await p.close();
}
await browser.close();
