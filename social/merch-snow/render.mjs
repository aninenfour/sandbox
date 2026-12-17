// Hotcoin Snow, merch line drop 01: one concept design sheet (PNG + PDF).
// Product renders: fal-ai/nano-banana/edit (Dec 17, 2026), refs = official symbol SVG (rendered to PNG) and the
// Hotcoin 101 squish-ball dot (hotcoin-101/deliver/board/irl/hotcoin-dot-irl-squish-b.jpg). Total spend about $0.60.
// AI renders are concept mockups only: the marks in them are approximate. The pattern swatch and type stickers on this
// sheet are drawn in code from the official symbol paths (hotcoin-tradfi/public/brand/symbol-black.svg).
// Research notes (industry practice, see sheet + thread): Red Bull athlete-only helmets/caps (cyclingnews.com,
// essentiallysports.com); Burton x Zeb Powell capsule and Burton x UNDEFEATED (hypebeast.com, Jan 2026);
// 686 x Welcome Skateboards (themanual.com). Supreme free box-logo sticker, Vans checkerboard, Arc'teryx / Carhartt WIP
// icon-only branding are long-standing, well documented practices.
// v2 renders (pattern refs = pat-ink/pat-white drawn from the same vector pattern): 20 to 33, about $0.56 more.
// v3 (Alex, Dec 17 pm): bigger stickers, large-scale pattern refs (pat-*-L, cell 220px), fade-dot gaiter back, hip flask. Renders 40 to 48.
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
function pattern(w, h, bg = INK, hk = '#fff') {
  const c = 110;
  let s = '';
  for (let r = -1; r * c < h + c; r++)
    for (let k = -1; k * c < w + c; k++) {
      const x = k * c + (r % 2 ? c / 2 : 0), y = r * c;
      s += (k + r) % 2 === 0 ? sym(x + 21, y + 21, 68, hk) : `<circle cx="${x + 55}" cy="${y + 55}" r="19" fill="${GREEN}"/>`;
    }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${s}</svg>`;
}

const typeSticker = (word, en, bg, fg, rot) =>
  `<div class="tsw" style="transform:rotate(${rot}deg)"><div class="ts" style="background:${bg};color:${fg}">${word}<span class="tsdot"></span></div><span class="tsen mono">${en}</span></div>`;

// v2 (Alex, Dec 17): Chinese main / English sub, no body copy on the sheet (rationale lives in RATIONALE.md),
// smaller marks, no green hats (white instead), more Dot check pattern, + flask, washed cap, Taobao-ready items.
const T = {give: ['送', 'GIVE'], sell: ['卖', 'SELL'], free: ['随单送', 'FREE'], nfs: ['非卖品', 'NOT FOR SALE']};
const ITEMS = [
  ['40.jpg', '雪板贴纸套装', 'Board sticker kit', 'free'],
  ['01.jpg', '雪镜', 'Goggles', 'sell'],
  ['22.jpg', '毛线帽', 'Beanies', 'give'],
  ['25.jpg', '水洗棒球帽', 'Washed caps', 'sell'],
  ['04.jpg', '渐变点脖套', 'Fade-dot gaiter', 'give'],
  ['46.jpg', '随身酒壶', 'Hip flask', 'sell'],
  ['07.jpg', '小绿点解压球', 'Squish 101', 'give'],
  ['13.jpg', '小绿点贴纸', 'Squish stickers', 'free'],
  ['06.jpg', '止滑垫', 'Stomp pad', 'sell'],
  ['09.jpg', '雪卡套', 'Lift-pass clip', 'give'],
  ['23.jpg', '骑手头盔', 'Riders Only helmet', 'nfs'],
  ['02.jpg', '墨镜', 'Shades', 'sell'],
  ['42.jpg', '滑雪袜', 'Snow socks', 'sell'],
  ['27.jpg', '徽章', 'Enamel pins', 'give'],
  ['48.jpg', '手机壳', 'Phone case', 'sell'],
  ['43.jpg', '暖宝宝', 'Hand warmers', 'give'],
  ['44.jpg', '挂绳', 'Lanyard', 'give'],
  ['47.jpg', '雪板包', 'Board bag', 'sell'],
];

const tile = ([img, zh, en, t], i) => `
  <div class="tile">
    <div class="ph"><img src="${G(img)}"><span class="num">${String(i + 1).padStart(2, '0')}</span></div>
    <div class="meta"><b>${zh}</b><span class="en">${en}</span>
    <span class="tier ${t === 'nfs' ? 'dark' : ''}">${T[t][0]} <i class="mono">${T[t][1]}</i></span></div>
  </div>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Noto+Sans+SC:wght@500;700;900&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-style:normal}
body{width:1600px;background:${PAPER};font-family:'Inter Tight','Noto Sans SC',sans-serif;color:${INK}}
.zh{font-family:'Noto Sans SC',sans-serif}
.mono{font-family:'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase;font-style:normal}
header{display:flex;justify-content:space-between;align-items:flex-end;padding:56px 64px 28px}
header img{height:38px}
.kick{font-size:15px;color:${GREY}}
.top{display:grid;grid-template-columns:1fr 600px;gap:40px;padding:0 64px;align-items:center}
h1{font-family:'Noto Sans SC';font-size:150px;line-height:1.02;font-weight:900;letter-spacing:-.02em}
h1 .d{display:inline-block;width:.24em;height:.24em;border-radius:50%;background:${GREEN};margin-left:.04em}
.h1en{font-size:34px;font-weight:700;margin-top:18px;letter-spacing:-.01em;color:${GREY}}
.h1en .g{color:${GREEN}}
.tiers{display:flex;gap:12px;margin-top:40px}
.tiers span{font-family:'Noto Sans SC';font-weight:700;font-size:22px;background:#fff;border:1px solid #E3E3DE;border-radius:12px;padding:12px 18px}
.tiers span i{font-family:'JetBrains Mono';font-size:12px;color:${GREY};margin-left:8px;letter-spacing:.06em}
.hero{border-radius:22px;overflow:hidden;height:600px}
.hero img{width:100%;height:100%;object-fit:cover;object-position:center 40%}
.sec{display:flex;align-items:baseline;gap:16px;margin:56px 64px 20px}
.sec h2{font-family:'Noto Sans SC';font-size:44px;font-weight:900}
.sec span{font-size:22px;font-weight:700;color:${GREY}}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;padding:0 64px}
.tile{background:#fff;border-radius:14px;overflow:hidden;border:1px solid #E3E3DE}
.ph{position:relative;aspect-ratio:1/1;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.num{position:absolute;top:10px;left:10px;font-family:'JetBrains Mono';font-weight:700;font-size:13px;background:${INK};color:#fff;padding:4px 7px;border-radius:6px}
.meta{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px}
.meta b{font-family:'Noto Sans SC';font-size:22px;font-weight:900}
.meta .en{font-size:14px;font-weight:600;color:${GREY}}
.tier{font-family:'Noto Sans SC';font-size:13px;font-weight:700;color:#2F6B12;background:#E6F5DA;align-self:flex-start;padding:3px 8px;border-radius:5px;margin-top:6px}
.tier i{font-size:10px;margin-left:4px}
.tier.dark{color:#fff;background:${INK}}
.sys{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;padding:0 64px}
.card{border-radius:16px;overflow:hidden;background:#fff;border:1px solid #E3E3DE}
.card .body{padding:16px 18px 18px;display:flex;align-items:baseline;gap:12px}
.card .body b{font-family:'Noto Sans SC';font-size:24px;font-weight:900}
.card .body span{font-size:15px;font-weight:600;color:${GREY}}
.sw{height:340px;overflow:hidden}
.stk{height:340px;background:${INK};display:grid;grid-template-columns:auto auto;align-content:center;justify-content:center;justify-items:center;gap:26px 30px;padding:20px;overflow:hidden}
.tsw{display:flex;flex-direction:column;align-items:center;gap:8px}
.ts{font-family:'Noto Sans SC';font-weight:900;font-size:46px;padding:10px 22px 12px;border-radius:16px;border:5px solid #fff;display:inline-flex;align-items:baseline;line-height:1.1;white-space:nowrap}
.tsdot{display:inline-block;width:.3em;height:.3em;border-radius:50%;background:${GREEN};margin-left:.08em}
.tsen{font-size:11px;color:#9AA0A6}
footer{display:flex;justify-content:space-between;align-items:center;padding:40px 64px 52px;font-size:14px;color:${GREY}}
.pal{display:flex;gap:10px;align-items:center}
.pal .c{width:26px;height:26px;border-radius:50%;display:inline-block;border:1px solid #ccc}
</style></head><body>
<header><img src="${LOGO}"><div class="kick mono">Hotcoin Snow · 周边 Drop 01 · Dec 2026</div></header>
<section class="top">
  <div>
    <h1>一个点<br>就够了<span class="d"></span></h1>
    <p class="h1en">The dot is the logo<span class="g">.</span></p>
    <div class="tiers"><span>送<i>GIVE</i></span><span>卖<i>SELL</i></span><span>非卖品<i>RIDERS ONLY</i></span></div>
  </div>
  <div class="hero"><img src="${G('20.jpg')}"></div>
</section>
<div class="sec"><h2>单品</h2><span>The line · 18</span></div>
<section class="grid">${ITEMS.map(tile).join('')}</section>
<div class="sec"><h2>图案与贴纸</h2><span>Pattern & stickers</span></div>
<section class="sys">
  <div class="card"><div class="sw">${pattern(500, 340)}</div><div class="body"><b>点格纹 · 黑</b><span>Dot check, ink</span></div></div>
  <div class="card"><div class="sw">${pattern(500, 340, '#fff', INK)}</div><div class="body"><b>点格纹 · 白</b><span>Dot check, white</span></div></div>
  <div class="card"><div class="stk">
    ${typeSticker('冲', 'Send it', '#fff', INK, -3)}${typeSticker('上车', 'Get on', INK, '#fff', 2)}${typeSticker('稳住', 'Hold', INK, '#fff', -1)}${typeSticker('别慌', 'No panic', '#fff', INK, 3)}
  </div><div class="body"><b>句号贴纸</b><span>Full-stop stickers</span></div></div>
</section>
<footer><div class="pal"><span class="c" style="background:${INK}"></span><span class="c" style="background:#fff"></span><span class="c" style="background:${GREEN}"></span><span class="mono" style="margin-left:8px">Ink · White · Green #7EC25A</span></div>
<span class="mono">无字标 · No wordmark on product</span></footer>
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
