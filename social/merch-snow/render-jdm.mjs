// Hotcoin Snow merch, panel 2 "气场全开 / Aura farming" (v2, Dec 17 2026). Same brand rules and sources as render.mjs.
// Alex rejected v1 (dark sheet, cars, roundel behind the logo, 18 items). v2: light lookbook, 8 pieces, bright overcast
// snow daylight, the mark printed straight on the fabric, no cars, no badge or circle behind the mark.
// Product shots: fal-ai/nano-banana/edit with the official symbol PNG as reference (renders 80, 82 to 89).
// AI redraws the mark slightly; production art must use the official SVG (hotcoin-tradfi/public/brand/).
// Run: PW_PATH=$(npm root -g)/playwright node social/merch-snow/render-jdm.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = '/home/user/sandbox/social/merch-snow';
const OUT = DIR + '/out';
fs.mkdirSync(OUT, {recursive: true});
const G = (f) => 'file://' + DIR + '/gen-jdm/' + f;
const LOGO = 'file:///home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png';
const INK = '#0B0E11', GREEN = '#7EC25A', PAPER = '#EFEFEC', GREY = '#7A8087';

const T = {give: '送', sell: '卖', need: '必备'};
const T_EN = {give: 'Give', sell: 'Sell', need: 'Essential'};
const ITEMS = [
  ['89.jpg', '领口标T恤', 'Back-collar tee', 'sell', 'big'],
  ['83.jpg', '羽绒服', 'Puffer', 'sell', 'big'],
  ['82.jpg', '袖点卫衣', 'Sleeve-dot hoodie', 'sell'],
  ['84.jpg', '面罩', 'Balaclava', 'give'],
  ['85.jpg', '帆布托特包', 'Canvas tote', 'give'],
  ['86.jpg', '绿点手套', 'Grip-dot mittens', 'need'],
  ['87.jpg', '捏捏暖手宝', 'Squish hand warmer', 'need'],
  ['88.jpg', '雪镜袋', 'Goggle bag', 'need'],
];
const tile = ([img, zh, en, tier, size], i) => `
<figure class="${size || ''}">
  <div class="ph"><img src="${G(img)}"></div>
  <figcaption><span class="n mono">${String(i + 1).padStart(2, '0')}</span><b>${zh}</b><span class="en">${en}</span>
  <span class="tag ${tier}">${T[tier]}<em>${T_EN[tier]}</em></span></figcaption>
</figure>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Noto+Sans+SC:wght@500;700;900&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;background:${PAPER};color:${INK};font-family:'Inter Tight',sans-serif;font-style:normal}
em{font-style:normal}
.mono{font-family:'JetBrains Mono',monospace;letter-spacing:.04em}
header{display:flex;justify-content:space-between;align-items:center;padding:44px 64px 28px}
header img{height:30px}
.kick{font-size:14px;font-weight:700;color:${GREY};text-transform:uppercase}
.hero{margin:0 64px;height:860px;border-radius:6px;overflow:hidden;position:relative}
.hero img{width:100%;height:100%;object-fit:cover;object-position:50% 45%}
.title{display:flex;justify-content:space-between;align-items:flex-end;padding:40px 64px 56px;border-bottom:2px solid ${INK};margin:0 64px;padding-left:0;padding-right:0}
h1{font-family:'Noto Sans SC';font-weight:900;font-size:168px;line-height:.9;letter-spacing:-.02em;display:flex;align-items:flex-end}
h1 .d{display:inline-block;width:34px;height:34px;border-radius:50%;background:${GREEN};margin:0 0 18px 14px}
.sub{text-align:right}
.sub p{font-size:40px;font-weight:800;letter-spacing:-.01em}
.sub .mono{font-size:14px;font-weight:700;color:${GREY};margin-top:10px;text-transform:uppercase}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:28px;padding:48px 64px 0}
figure{grid-column:span 2}
figure.big{grid-column:span 3}
.ph{aspect-ratio:1/1;overflow:hidden;border-radius:4px;background:#fff}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
figcaption{display:flex;align-items:baseline;gap:12px;padding:16px 2px 8px}
figcaption .n{font-size:13px;font-weight:700;color:${GREY}}
figcaption b{font-family:'Noto Sans SC';font-size:26px;font-weight:900;white-space:nowrap}
figure.big figcaption b{font-size:30px}
figcaption .en{font-size:16px;font-weight:600;color:${GREY};white-space:nowrap}
.tag{margin-left:auto;font-family:'Noto Sans SC';font-size:15px;font-weight:700;white-space:nowrap;display:flex;align-items:center;gap:6px}
.tag em{font-family:'JetBrains Mono';font-size:11px;font-weight:700;color:${GREY};text-transform:uppercase}
.tag::before{content:'';width:10px;height:10px;border-radius:50%;background:${INK}}
.tag.need::before{background:${GREEN}}
.tag.give::before{background:transparent;border:2px solid ${INK};width:6px;height:6px}
footer{display:flex;justify-content:space-between;align-items:center;margin:56px 64px 0;padding:28px 0 52px;border-top:2px solid ${INK};font-size:14px;font-weight:700;color:${GREY};text-transform:uppercase}
.pal{display:flex;gap:10px;align-items:center}
.pal .c{width:24px;height:24px;border-radius:50%;display:inline-block;border:1px solid #C9CBC8}
</style></head><body>
<header><img src="${LOGO}"><div class="kick mono">Hotcoin Snow · Drop 02 · Winter 2026</div></header>
<div class="hero"><img src="${G('80.jpg')}"></div>
<section class="title">
  <h1>气场全开<span class="d"></span></h1>
  <div class="sub"><p>Aura farming.</p><div class="mono">8 pieces · 送 Give · 卖 Sell · 必备 Essential</div></div>
</section>
<section class="grid">${ITEMS.map(tile).join('')}</section>
<footer><div class="pal"><span class="c" style="background:${INK}"></span><span class="c" style="background:#fff"></span><span class="c" style="background:${GREEN}"></span><span class="mono" style="margin-left:8px">Ink · White · Green</span></div>
<span class="mono">无字标 · Mark only, no wordmark</span></footer>
</body></html>`;

fs.writeFileSync(OUT + '/sheet-jdm.html', html);
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 2});
await page.goto('file://' + OUT + '/sheet-jdm.html', {waitUntil: 'networkidle'});
await page.evaluate(() => document.fonts.ready);
const h = await page.evaluate(() => document.body.scrollHeight);
await page.setViewportSize({width: 1600, height: h});
await page.screenshot({path: OUT + '/hotcoin-snow-merch-sheet-jdm.png', fullPage: true});
await page.pdf({path: OUT + '/hotcoin-snow-merch-sheet-jdm.pdf', width: '1600px', height: h + 'px', printBackground: true, pageRanges: '1'});
const qa = await page.evaluate(() => ({
  emdash: document.body.innerText.includes('\u2014'),
  italic: [...document.querySelectorAll('*')].filter(e => getComputedStyle(e).fontStyle === 'italic').length,
  overflow: [...document.querySelectorAll('figcaption')].filter(e => e.scrollWidth > e.clientWidth + 1).length,
}));
console.log('height', h, JSON.stringify(qa));
await browser.close();
