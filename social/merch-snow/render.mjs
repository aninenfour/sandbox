// Hotcoin Snow, merch line drop 01: one concept design sheet (PNG + PDF).
// Product renders: fal-ai/nano-banana/edit (Dec 17, 2026), refs = official symbol SVG (rendered to PNG) and the
// Hotcoin 101 squish-ball dot (hotcoin-101/deliver/board/irl/hotcoin-dot-irl-squish-b.jpg). Total spend about $0.60.
// AI renders are concept mockups only: the marks in them are approximate. The pattern swatch and type stickers on this
// sheet are drawn in code from the official symbol paths (hotcoin-tradfi/public/brand/symbol-black.svg).
// Research notes (industry practice, see sheet + thread): Red Bull athlete-only helmets/caps (cyclingnews.com,
// essentiallysports.com); Burton x Zeb Powell capsule and Burton x UNDEFEATED (hypebeast.com, Jan 2026);
// 686 x Welcome Skateboards (themanual.com). Supreme free box-logo sticker, Vans checkerboard, Arc'teryx / Carhartt WIP
// icon-only branding are long-standing, well documented practices.
// Run: PW_PATH=$(npm root -g)/playwright node social/merch-snow/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = '/home/user/sandbox/social/merch-snow';
const OUT = DIR + '/out';
fs.mkdirSync(OUT, {recursive: true});
const G = (f) => 'file://' + DIR + '/gen/' + f;
const LOGO = 'file:///home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png';
const INK = '#0B0E11', GREEN = '#7EC25A', LIME = '#B8F26A', PAPER = '#F4F4F1', GREY = '#5B6168';

const HOOK = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const DOT = {cx: 19.58, cy: 19.79, r: 4.02};
const sym = (x, y, s, hook = '#fff', dot = GREEN) =>
  `<g transform="translate(${x},${y}) scale(${s / 23.8}) translate(-1.2,-1.2)"><path d="${HOOK}" fill="${hook}"/><circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r}" fill="${dot}"/></g>`;

// "Dot check": vans-style offset grid, symbol and plain dot alternating
function pattern(w, h) {
  const c = 74;
  let s = '';
  for (let r = -1; r * c < h + c; r++)
    for (let k = -1; k * c < w + c; k++) {
      const x = k * c + (r % 2 ? c / 2 : 0), y = r * c;
      s += (k + r) % 2 === 0 ? sym(x + 14, y + 14, 46) : `<circle cx="${x + 37}" cy="${y + 37}" r="13" fill="${GREEN}"/>`;
    }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${INK}"/>${s}</svg>`;
}

const typeSticker = (word, bg, fg, rot) =>
  `<div class="ts" style="background:${bg};color:${fg};transform:rotate(${rot}deg)">${word}<span class="tsdot"></span></div>`;

const ITEMS = [
  {img: '11.jpg', n: '01', name: 'The Line board', tier: 'SELL · 50 numbered',
    why: 'One giant mark, nothing else. The hook runs nose to tail, the dot sits at the tail like a full stop. Base is pure green: it is what people see on the chairlift.'},
  {img: '01.jpg', n: '02', name: 'Mirror Dot goggles', tier: 'SELL',
    why: 'The strap is the only billboard a rider wears all day. Jacquard symbol repeat, green mirror lens. No name on the frame.'},
  {img: '12.jpg', n: '03', name: 'Patch beanies', tier: 'GIVE + SELL',
    why: 'Carhartt-style square patch. Black wears the dot alone, green wears the mark. Cheapest item that still reads as a brand.'},
  {img: '04.jpg', n: '04', name: 'Fade gaiter', tier: 'GIVE',
    why: 'Halftone dots fading up the face. Recognisable from 50 m without a single letter. Best event giveaway: cheap, worn in every photo.'},
  {img: '07.jpg', n: '05', name: 'Squish 101', tier: 'GIVE · hero',
    why: 'The 101 dot as a real stress ball, now with goggles. Line: "squeeze it, don\u2019t sell it." The piece people film and post.'},
  {img: '13.jpg', n: '06', name: 'Squish sticker pack', tier: 'FREE in every order',
    why: 'Supreme rule: the free sticker travels furthest. Six moods of the dot for boards, helmets, laptops. Mouth and nubs to be cleaned in final art.'},
  {img: '06.jpg', n: '07', name: 'Squish stomp pad', tier: 'SELL',
    why: 'Snow-only object nobody else in crypto makes. Domed grip pad shaped like the dot, sits between the bindings, in every POV clip.'},
  {img: '09.jpg', n: '08', name: 'Lift-pass clip', tier: 'GIVE',
    why: 'Mini squish on a pass reel. Riders scan it 20 times a day, so the dot gets seen in every lift queue.'},
  {img: '08.jpg', n: '09', name: 'Riders Only helmet', tier: 'NOT FOR SALE',
    why: 'The Red Bull move: our team riders get it, nobody can buy it. Big green dot on the shell is the status symbol.'},
  {img: '02.jpg', n: '10', name: 'Dot shades', tier: 'SELL',
    why: 'Apr\u00e8s and city piece. One inlaid green dot on the temple, green mirror lens. The quietest branding in the line on purpose.'},
];

const tile = (it) => `
  <div class="tile">
    <div class="ph"><img src="${G(it.img)}"><span class="num">${it.n}</span></div>
    <div class="meta"><div class="row"><b>${it.name}</b><span class="tier ${it.tier.startsWith('NOT') ? 'red' : ''}">${it.tier}</span></div>
    <p>${it.why}</p></div>
  </div>`;

const RULES = [
  ['Red Bull', 'The best gear can\u2019t be bought. Athlete-only helmets turn a logo into status.', 'Riders Only tier'],
  ['Supreme', 'The free sticker in every bag is the most-seen thing the brand makes.', 'Free pack, every order'],
  ['Vans', 'A pattern people know without reading a word.', 'Dot check pattern'],
  ['Arc\u2019teryx · Carhartt WIP', 'Icon only, small, perfectly placed. The name never shows.', 'No wordmark anywhere'],
  ['Burton · 686', '2025/26 drops are rider and artist collabs, not logo tees.', 'Drop 02 = rider collab'],
];

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;background:${PAPER};font-family:'Inter Tight',sans-serif;color:${INK};font-style:normal}
.mono{font-family:'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase}
header{display:flex;justify-content:space-between;align-items:flex-end;padding:56px 64px 28px}
header img{height:38px}
.kick{font-size:15px;color:${GREY}}
.top{display:grid;grid-template-columns:1fr 640px;gap:40px;padding:0 64px}
h1{font-size:118px;line-height:.92;font-weight:900;letter-spacing:-.035em}
h1 .g{color:${GREEN}}
.lede{font-size:25px;line-height:1.38;margin-top:28px;max-width:780px;font-weight:500}
.lede b{font-weight:800}
.hero{position:relative;border-radius:22px;overflow:hidden;height:560px}
.hero img{width:100%;height:100%;object-fit:cover;object-position:center 30%}
.hero .cap{position:absolute;left:20px;bottom:18px;background:${INK};color:#fff;font-size:13px;padding:8px 12px;border-radius:8px}
.rules{margin:44px 64px 0;display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
.rule{background:#fff;border-radius:16px;padding:20px 20px 18px;border:1px solid #E3E3DE;display:flex;flex-direction:column}
.rule .who{font-size:13px;color:${GREY}}
.rule p{font-size:18px;line-height:1.3;font-weight:600;margin:10px 0 14px;flex:1}
.rule .so{font-size:13px;font-weight:700;background:${INK};color:${LIME};padding:7px 10px;border-radius:7px;align-self:flex-start}
.sec{display:flex;align-items:baseline;gap:18px;margin:52px 64px 20px}
.sec h2{font-size:40px;font-weight:800;letter-spacing:-.02em}
.sec span{font-size:14px;color:${GREY}}
.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:16px;padding:0 64px}
.tile{background:#fff;border-radius:16px;overflow:hidden;border:1px solid #E3E3DE}
.ph{position:relative;aspect-ratio:1/1;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.num{position:absolute;top:12px;left:12px;font-family:'JetBrains Mono';font-weight:700;font-size:14px;background:${INK};color:#fff;padding:5px 8px;border-radius:6px}
.meta{padding:14px 16px 18px}
.row{display:flex;flex-direction:column;gap:6px}
.row b{font-size:21px;font-weight:800;letter-spacing:-.01em}
.tier{font-family:'JetBrains Mono';font-size:11.5px;font-weight:700;color:#2F6B12;background:#E6F5DA;align-self:flex-start;padding:4px 7px;border-radius:5px}
.tier.red{color:#fff;background:${INK}}
.meta p{font-size:15.5px;line-height:1.36;margin-top:10px;color:#2A2E33}
.sys{display:grid;grid-template-columns:1fr 1fr 520px;gap:16px;padding:0 64px}
.card{border-radius:16px;overflow:hidden;background:#fff;border:1px solid #E3E3DE}
.card .body{padding:16px 18px 20px}
.card .body b{font-size:21px;font-weight:800}
.card .body p{font-size:15.5px;line-height:1.36;margin-top:8px;color:#2A2E33}
.sw{height:330px;overflow:hidden}
.stk{height:330px;background:${INK};display:grid;grid-template-columns:auto auto;align-content:center;justify-content:center;justify-items:center;gap:26px 22px;padding:20px;overflow:hidden}
.ts{font-weight:900;font-size:31px;letter-spacing:-.03em;padding:12px 20px 14px;border-radius:16px;border:5px solid #fff;display:inline-flex;align-items:baseline;line-height:1;white-space:nowrap}
.tsdot{display:inline-block;width:.27em;height:.27em;border-radius:50%;background:${GREEN};margin-left:.07em}
.flags{background:${INK};color:#fff;border-radius:16px;padding:24px 26px}
.flags h3{font-size:14px;color:${LIME};margin-bottom:14px}
.flags li{list-style:none;font-size:16px;line-height:1.38;margin-bottom:12px;padding-left:22px;position:relative}
.flags li:before{content:'';position:absolute;left:0;top:7px;width:10px;height:10px;border-radius:50%;background:${GREEN}}
.flags li b{color:${LIME}}
footer{display:flex;justify-content:space-between;align-items:center;padding:40px 64px 52px;font-size:14px;color:${GREY}}
.pal{display:flex;gap:10px;align-items:center}
.pal .c{width:26px;height:26px;border-radius:50%;display:inline-block;border:1px solid #ccc}
</style></head><body>
<header><img src="${LOGO}"><div class="kick mono">Hotcoin Snow · Merch drop 01 · Concept sheet · Dec 2026</div></header>
<section class="top">
  <div>
    <h1>The dot<br>is the logo<span class="g">.</span></h1>
    <p class="lede">A snow line that never writes <b>Hotcoin</b>. Every piece carries one of three things: <b>the mark</b>, <b>the green dot</b>, or <b>the 101 squish ball</b>. If you know, you know. Black, white and Hotcoin green only.</p>
    <p class="lede" style="font-size:20px;color:${GREY};margin-top:18px">Three tiers: <b style="color:${INK}">Give</b> (events, sign-ups), <b style="color:${INK}">Sell</b> (limited drops), <b style="color:${INK}">Riders Only</b> (never sold).</p>
  </div>
  <div class="hero"><img src="${G('14.jpg')}"><span class="cap mono">Full kit on the hill</span></div>
</section>
<section class="rules">
  ${RULES.map(([w, p, s]) => `<div class="rule"><span class="who mono">${w}</span><p>${p}</p><span class="so mono">\u2192 ${s}</span></div>`).join('')}
</section>
<div class="sec"><h2>The line</h2><span class="mono">10 pieces · concept renders</span></div>
<section class="grid">${ITEMS.map(tile).join('')}</section>
<div class="sec"><h2>The system</h2><span class="mono">drawn from the official vector mark</span></div>
<section class="sys">
  <div class="card"><div class="sw">${pattern(560, 330)}</div><div class="body"><b>Dot check pattern</b><p>Our checkerboard. Mark and dot on an offset grid for board bases, gaiters, linings, packaging. Owns a look without a word.</p></div></div>
  <div class="card"><div class="stk">
    ${typeSticker('SEND IT', '#fff', INK, -3)}${typeSticker('DROP IN', INK, '#fff', 2)}${typeSticker('NO BAILS', '#fff', INK, -1)}${typeSticker('HOLD', INK, '#fff', 3)}
  </div><div class="body"><b>Full-stop stickers</b><p>Snow slang that works for traders too, and the full stop is our green dot. The dot signs it, so the name never has to.</p></div></div>
  <div class="flags"><h3 class="mono">Before anything gets made</h3><ul>
    <li><b>IP check on the squish ball.</b> A one-eyed green ball with a brow sits close to a famous studio monster. Ours has no mouth or limbs. Get a trademark search before we sell it.</li>
    <li><b>Renders are concepts.</b> AI redraws the mark slightly wrong (helmet, board). Production files use the official vector only.</li>
    <li><b>Sticker pack needs final art.</b> Two stickers grew a mouth and nubs. Redraw from the 101 rig, not AI.</li>
    <li><b>Pick 4 to make first:</b> gaiter, beanies, stickers, squish ball. Cheapest, most photographed.</li>
    <li><b>Drop 02 idea:</b> co-sign one local rider for a pro-model board in the dot check pattern.</li>
  </ul></div>
</section>
<footer><div class="pal"><span class="c" style="background:${INK}"></span><span class="c" style="background:#fff"></span><span class="c" style="background:${GREEN}"></span><span class="c" style="background:${LIME}"></span><span class="mono" style="margin-left:8px">Ink · White · Green #7EC25A · Lime accent</span></div>
<span class="mono">No wordmark on product · Mark, dot or squish only</span></footer>
</body></html>`;

fs.writeFileSync(OUT + '/sheet.html', html);
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 2});
await page.goto('file://' + OUT + '/sheet.html', {waitUntil: 'networkidle'});
await page.evaluate(() => document.fonts.ready);
const h = await page.evaluate(() => document.body.scrollHeight);
await page.setViewportSize({width: 1600, height: h});
await page.screenshot({path: OUT + '/hotcoin-snow-merch-sheet.png', fullPage: true});
await page.pdf({path: OUT + '/hotcoin-snow-merch-sheet.pdf', width: '1600px', height: h + 'px', printBackground: true, pageRanges: '1'});
// QA: em dashes and italics
const bad = await page.evaluate(() => {
  const t = document.body.innerText;
  const it = [...document.querySelectorAll('*')].filter((e) => getComputedStyle(e).fontStyle === 'italic').length;
  return {emdash: t.includes('\u2014'), italic: it};
});
console.log('height', h, bad);
await browser.close();
