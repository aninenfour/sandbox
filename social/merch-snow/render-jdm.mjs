// Hotcoin Snow merch, panel 2 (JDM night run). Same brand rules and sources as render.mjs. Run: PW_PATH=$(npm root -g)/playwright node social/merch-snow/render-jdm.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = '/home/user/sandbox/social/merch-snow';
const OUT = DIR + '/out';
fs.mkdirSync(OUT, {recursive: true});
const G = (f) => 'file://' + DIR + '/gen-jdm/' + f;
const LOGO = 'file:///home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png';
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

// Panel 2 "夜场 Night run" (Alex, Dec 17): JDM / aura-farming take on the same system. Night flash, film grain,
// racing-number roundel (the mark reads like a race number), car livery dots. Renders 50 to 72 (nano-banana/edit).
const T = {give: ['送', 'GIVE'], sell: ['卖', 'SELL'], need: ['必备', 'SEASON ESSENTIAL'], nfs: ['非卖品', 'NOT FOR SALE']};
const ITEMS = [
  ['51.jpg', '赛车号T恤', 'Race-number tee', 'sell'],
  ['52.jpg', '拉花白T', 'Livery tee', 'sell'],
  ['63.jpg', '连帽卫衣', 'Hoodie', 'sell'],
  ['66.jpg', '车队夹克', 'Team jacket', 'nfs'],
  ['70.jpg', '羽绒服', 'Puffer', 'sell'],
  ['54.jpg', '面罩', 'Balaclava', 'give'],
  ['72.jpg', '号码毛线帽', 'Roundel beanie', 'give'],
  ['69.jpg', '五片帽', 'Five-panel cap', 'sell'],
  ['71.jpg', '围巾', 'Scarf', 'sell'],
  ['55.jpg', '帆布袋', 'Tote bag', 'give'],
  ['62.jpg', '连指手套', 'Mittens', 'need'],
  ['61.jpg', '雪镜 + 镜袋', 'Goggles + bag', 'need'],
  ['60.jpg', '充电暖手宝', 'Squish hand warmer', 'need'],
  ['59.jpg', '打蜡套装', 'Wax kit', 'need'],
  ['64.jpg', '防丢绳 + 钥匙扣', 'Leash + jet tag', 'need'],
  ['65.jpg', '保温瓶 + 杯', 'Bottle + mug', 'sell'],
  ['67.jpg', '车贴', 'Car decals', 'give'],
  ['68.jpg', '后视镜挂件', 'Mirror hanger', 'give'],
];
const tile = ([img, zh, en, t], i) => `
  <div class="tile">
    <div class="ph"><img src="${G(img)}"><span class="num">${String(i + 1).padStart(2, '0')}</span></div>
    <div class="meta"><b>${zh}</b><span class="en">${en}</span>
    <span class="tier ${t}">${T[t][0]} <i class="mono">${T[t][1]}</i></span></div>
  </div>`;
const roundel = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 2}" fill="#fff"/>${sym(s * 0.22, s * 0.22, s * 0.56, INK)}</svg>`;
const livery = `<svg width="500" height="340" viewBox="0 0 500 340"><rect width="500" height="340" fill="#121619"/>
  <path d="M0 250 L500 90 L500 130 L0 290 Z" fill="${GREEN}"/>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${70 + k * 40}" cy="${80}" r="12" fill="${GREEN}"/>`).join('')}
  ${sym(330, 175, 120, '#fff')}</svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Noto+Sans+SC:wght@500;700;900&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-style:normal}
body{width:1600px;background:#07090A;font-family:'Inter Tight','Noto Sans SC',sans-serif;color:#fff;position:relative}
body:after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.07;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")}
.mono{font-family:'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase;font-style:normal}
header{display:flex;justify-content:space-between;align-items:flex-end;padding:56px 64px 28px}
header img{height:38px}
.kick{font-size:15px;color:#8A9096}
.top{display:grid;grid-template-columns:560px 1fr;gap:36px;padding:0 64px;align-items:center}
h1{font-family:'Noto Sans SC';font-size:150px;line-height:1.02;font-weight:900;letter-spacing:-.02em}
h1 .d{display:inline-block;width:.24em;height:.24em;border-radius:50%;background:${GREEN};margin-left:.04em}
.h1en{font-size:34px;font-weight:700;margin-top:18px;color:#8A9096}
.h1en .g{color:${GREEN}}
.tiers{display:flex;flex-wrap:wrap;gap:10px;margin-top:36px}
.tiers span{font-family:'Noto Sans SC';font-weight:700;font-size:20px;background:#14181B;border:1px solid #23292E;border-radius:12px;padding:11px 16px}
.tiers span i{font-family:'JetBrains Mono';font-size:11px;color:#8A9096;margin-left:8px}
.hero{border-radius:22px;overflow:hidden;height:560px;border:1px solid #23292E}
.hero img{width:100%;height:100%;object-fit:cover}
.sec{display:flex;align-items:baseline;gap:16px;margin:56px 64px 20px}
.sec h2{font-family:'Noto Sans SC';font-size:44px;font-weight:900}
.sec span{font-size:22px;font-weight:700;color:#8A9096}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;padding:0 64px}
.tile{background:#101315;border-radius:14px;overflow:hidden;border:1px solid #23292E}
.ph{position:relative;aspect-ratio:1/1;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;display:block}
.num{position:absolute;top:10px;left:10px;font-family:'JetBrains Mono';font-weight:700;font-size:13px;background:#fff;color:${INK};padding:4px 7px;border-radius:6px}
.meta{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px}
.meta b{font-family:'Noto Sans SC';font-size:21px;font-weight:900}
.meta .en{font-size:14px;font-weight:600;color:#8A9096}
.tier{font-family:'Noto Sans SC';font-size:13px;font-weight:700;color:${INK};background:${GREEN};align-self:flex-start;padding:3px 8px;border-radius:5px;margin-top:6px}
.tier i{font-size:10px;margin-left:4px}
.tier.need{background:#fff}
.tier.nfs{background:#2A3035;color:#fff}
.sys{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;padding:0 64px}
.card{border-radius:16px;overflow:hidden;background:#101315;border:1px solid #23292E}
.card .body{padding:16px 18px 18px;display:flex;align-items:baseline;gap:12px}
.card .body b{font-family:'Noto Sans SC';font-size:24px;font-weight:900}
.card .body span{font-size:15px;font-weight:600;color:#8A9096}
.sw{height:340px;overflow:hidden;display:flex;align-items:center;justify-content:center}
footer{display:flex;justify-content:space-between;align-items:center;padding:40px 64px 52px;font-size:14px;color:#8A9096}
.pal{display:flex;gap:10px;align-items:center}
.pal .c{width:26px;height:26px;border-radius:50%;display:inline-block;border:1px solid #333}
</style></head><body>
<header><img src="${LOGO}"><div class="kick mono">Hotcoin Snow · 夜场 Drop 02 · Dec 2026</div></header>
<section class="top">
  <div>
    <h1>气场<br>全开<span class="d"></span></h1>
    <p class="h1en">Aura farming. Night run<span class="g">.</span></p>
    <div class="tiers"><span>送<i>GIVE</i></span><span>卖<i>SELL</i></span><span>必备<i>ESSENTIAL</i></span><span>非卖品<i>TEAM ONLY</i></span></div>
  </div>
  <div class="hero"><img src="${G('50.jpg')}"></div>
</section>
<div class="sec"><h2>单品</h2><span>The line · 18</span></div>
<section class="grid">${ITEMS.map(tile).join('')}</section>
<div class="sec"><h2>车队系统</h2><span>Team system</span></div>
<section class="sys">
  <div class="card"><div class="sw" style="background:#121619">${roundel(240)}</div><div class="body"><b>赛车号</b><span>Race-number roundel</span></div></div>
  <div class="card"><div class="sw">${livery}</div><div class="body"><b>车身拉花</b><span>Livery: stripe + five dots</span></div></div>
  <div class="card"><div class="sw">${pattern(500, 340)}</div><div class="body"><b>点格纹</b><span>Dot check, from Drop 01</span></div></div>
</section>
<footer><div class="pal"><span class="c" style="background:${INK}"></span><span class="c" style="background:#fff"></span><span class="c" style="background:${GREEN}"></span><span class="mono" style="margin-left:8px">Ink · White · Green #7EC25A</span></div>
<span class="mono">无字标 · No wordmark on product</span></footer>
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
console.log('height', h);
await browser.close();
