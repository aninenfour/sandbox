// Hotcoin app update carousel, white version (owner picked white, Dec 15, 2026): 10 slides 1080x1350 @2x.
// One feature per slide, the title states the feature, the centre of the slide is the feature UI.
// Content: 11月-版本业务同步说明 + PRDs (TP/SL redesign, futures order panel, inbox categories). Sources in render.mjs header.
// Welfare center redesign left out (not switched on yet). UI numbers are examples, not market data.
// Art: art/column-light.png, art/justice-light.png (Unsplash, see FOOTAGE_CREDITS.md) + procedural dithered orbs.
// Run: PW_PATH=$(npm root -g)/playwright node social/app-update-nov-b/render-white.mjs [en|zh] [scale]
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const ROOT = DIR + '../../hotcoin-tradfi/public/';
const ART = f => 'file://' + DIR + 'art/' + f;
const LOGO_B = 'file://' + ROOT + 'brand/logo-official-black.png';
const LOGO_W = 'file://' + ROOT + 'brand/logo-official-white.png';
const SC = 'file://' + ROOT + 'fonts/NotoSansSC-VF.ttf';
let L = 'en';
const t = (en, zh) => (L === 'zh' ? zh : en);
const F = () => (L === 'zh' ? "'SC'," : '');

const ic = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', mkt: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  trade: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', tradfi: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h15"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0"/>',
  ruler: '<path d="M4 18L18 4l2 2L6 20z"/><path d="M8 14l2 2M11 11l2 2M14 8l2 2"/>', card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
  star: '<path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.5L12 16l-5 2.9 1.2-5.5L4 9.6l5.6-.6z"/>', inbox: '<path d="M4 13l2.5-7h11l2.5 7v5H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>',
  eye: '<path d="M3 3l18 18M10.5 6.2A9.6 9.6 0 0 1 12 6c5 0 8.5 6 8.5 6a14 14 0 0 1-2.6 3.3M6.4 7.9A14 14 0 0 0 3.5 12S7 18 12 18a8.6 8.6 0 0 0 3.6-.8"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5h4a1.8 1.8 0 0 1 0 3.6h-3a1.8 1.8 0 0 0 0 3.6h4M12 7.5v1.8M12 16.7v1.8"/>',
};
const svg = (p, c, s = 44, w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

const css = () => `<style>@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700;800&family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=block');
@font-face{font-family:'SC';src:url(${SC});font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#0B0E11;--lime:#B8F26A;--green:#7EC25A;--dg:#3E7A22;--up:#2DBD85;--down:#F6465D;--m:#8A9097}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#fff;color:var(--ink);font-family:'Inter Tight',${F()}sans-serif}
.bgwash{position:absolute;inset:0;background:radial-gradient(60% 42% at 50% 62%,rgba(184,242,106,.20),rgba(184,242,106,0) 70%)}
canvas.orb{position:absolute;pointer-events:none}
.art{position:absolute;image-rendering:pixelated;opacity:.32}
.logo{position:absolute;top:70px;left:80px;height:42px;z-index:5}
.tag{position:absolute;top:64px;right:80px;z-index:5;font:700 21px 'Unbounded',${F()}sans-serif;letter-spacing:.5px;background:var(--lime);color:var(--ink);padding:13px 20px 11px;border-radius:12px;transform:rotate(-3deg);box-shadow:0 10px 26px rgba(126,194,90,.35)}
.title{position:absolute;top:172px;left:80px;right:80px;text-align:center;z-index:5}
h1{font:700 ${L === 'zh' ? 66 : 60}px/1.12 'Unbounded',${F()}sans-serif;letter-spacing:${L === 'zh' ? 0 : -1.2}px;color:var(--ink)}
h1 b{color:var(--dg);font-weight:700}
.sub{margin-top:22px;font:500 30px/1.35 'Inter Tight',${F()}sans-serif;color:#6B7178}
.stage{position:absolute;left:0;right:0;top:440px;bottom:70px;display:flex;align-items:center;justify-content:center;z-index:3}
.ink{position:relative;background:linear-gradient(180deg,#161A1F,#0C0F12);color:#fff;border-radius:40px;border:1px solid rgba(255,255,255,.08);
 box-shadow:0 60px 120px -20px rgba(11,14,17,.35),0 24px 48px -12px rgba(11,14,17,.25),inset 0 1px 0 rgba(255,255,255,.10)}
.ink::after{content:'';position:absolute;inset:0;border-radius:40px;background:linear-gradient(130deg,rgba(255,255,255,.10),rgba(255,255,255,0) 35%);pointer-events:none}
.glass{position:absolute;border-radius:40px;background:rgba(255,255,255,.55);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 70px -20px rgba(62,122,34,.25)}
.lglass{position:absolute;border-radius:40px;background:linear-gradient(135deg,rgba(184,242,106,.55),rgba(126,194,90,.25));border:1px solid rgba(255,255,255,.7);backdrop-filter:blur(10px)}
.mono{font-family:'JetBrains Mono',monospace}
.lab{font:500 24px 'Inter Tight',${F()}sans-serif;color:#8A9097}
.seg{display:flex;background:#06080A;border:1px solid #23282E;border-radius:18px;padding:6px;gap:6px}
.seg div{flex:1;text-align:center;padding:17px 8px;border-radius:13px;font:600 24px 'Inter Tight',${F()}sans-serif;color:#7d848c}
.seg .on{background:var(--lime);color:var(--ink)}
.pill{display:inline-flex;align-items:center;padding:10px 18px;border-radius:999px;font:600 22px 'Inter Tight',${F()}sans-serif}
.hr{height:1px;background:#20252B}
</style>`;

// dithered orb painted at runtime (ordered Bayer dither, brand green dots)
const orb = (x, y, d, op = .55, col = '126,194,90') => `<canvas class="orb" width="${d / 4}" height="${d / 4}" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;image-rendering:pixelated;opacity:${op}"
data-c="${col}"></canvas>`;
const orbJs = `<script>
const B=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
document.querySelectorAll('canvas.orb').forEach(c=>{const x=c.getContext('2d'),w=c.width,h=c.height,col=c.dataset.c;const im=x.createImageData(w,h);const [r,g,b]=col.split(',').map(Number);
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(i-w*.42)/(w*.5),dy=(j-h*.38)/(h*.5);const d=Math.sqrt((i-w/2)**2+(j-h/2)**2)/(w/2);if(d>1)continue;
let v=Math.max(0,1-Math.sqrt(dx*dx+dy*dy)*.9)*.85+ (1-d)*.25; v=Math.min(1,v*(1-Math.pow(d,6)));
if(v*64>B[j%8][i%8]){const k=(j*w+i)*4;im.data[k]=r;im.data[k+1]=g;im.data[k+2]=b;im.data[k+3]=255;}}x.putImageData(im,0,0);});
</script>`;

const page = (title, sub, stage, extra = '') => `<!doctype html><html><head><meta charset="utf-8">${css()}</head><body>
<div class="bgwash"></div>${extra}
<img class="logo" src="${LOGO_B}"><div class="tag">${t('APP UPDATE', 'App 更新')}</div>
<div class="title"><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
<div class="stage">${stage}</div>${orbJs}</body></html>`;

const S = [];

// 1 cover
S.push(() => {
  const tiles = [['tradfi', t('TradFi tab', 'TradFi 入口')], ['target', t('Smarter TP/SL', '止盈止损')], ['calc', t('Add preview', '加仓预览')],
    ['ruler', t('Chart % gap', '价差比例')], ['card', t('Card 3.0', 'Card 3.0')], ['star', t('Lead traders', '带单设置')],
    ['eye', t('Privacy blur', '隐私遮罩')], ['inbox', t('Inbox sorted', '站内信分类')], ['coin', t('Cost value', '成本价值')]];
  return page(t('What\'s new in<br>the Hotcoin app', 'Hotcoin App<br>全新升级'), t('9 upgrades. Swipe to see each one.', '9 项升级，左滑逐一查看。'),
    `<div style="position:relative;width:900px;height:760px">
<div class="lglass" style="left:-28px;top:40px;right:-28px;bottom:-28px;transform:rotate(-3deg)"></div>
<div class="ink" style="position:absolute;inset:0;padding:44px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px">
${tiles.map(([i, n], k) => `<div style="background:${k === 0 ? 'var(--lime)' : 'rgba(255,255,255,.05)'};border:1px solid ${k === 0 ? 'transparent' : 'rgba(255,255,255,.08)'};border-radius:26px;display:flex;flex-direction:column;justify-content:space-between;padding:26px 24px">
${svg(ic[i], k === 0 ? '#0B0E11' : '#B8F26A', 50)}<span style="font:700 27px 'Inter Tight',${F()}sans-serif;color:${k === 0 ? '#0B0E11' : '#fff'}">${n}</span></div>`).join('')}
</div></div>`, orb(620, 420, 560, .5) + orb(-120, 980, 420, .35));
});

// 2 TradFi tab
S.push(() => {
  const tabs = [['home', t('Home', '首页')], ['mkt', t('Markets', '行情')], ['trade', t('Trade', '交易')], ['tradfi', 'TradFi'], ['wallet', t('Assets', '资产')]];
  const rows = [['Au', t('Gold', '黄金'), t('Commodity perp', '商品永续')], ['Ag', t('Silver', '白银'), t('Commodity perp', '商品永续')], ['Oil', t('Brent crude oil', '布伦特原油'), t('Commodity perp', '商品永续')], ['US', t('US stocks', '美股'), t('Stock perp', '股票永续')]];
  return page(t('TradFi now has<br>its own tab', 'TradFi 拥有<br>独立入口'), t('Spot and futures stay under Trade.', '数字资产现货和合约统一在「交易」。'),
    `<div style="position:relative;width:880px">
<div class="glass" style="left:40px;right:40px;top:-34px;height:200px"></div>
<div class="ink" style="padding:34px 36px 26px">
<div style="display:flex;gap:12px;margin-bottom:22px">${[t('Commodity perps', '商品永续'), t('Stock perps', '股票永续'), t('Stock spot', '股票现货')].map((x, k) => `<span class="pill" style="${k === 0 ? 'background:#fff;color:#0B0E11' : 'background:rgba(255,255,255,.06);color:#9aa1a8'}">${x}</span>`).join('')}</div>
${rows.map(([s, n, c]) => `<div style="display:flex;align-items:center;gap:22px;padding:18px 0;border-top:1px solid #20252B">
<div style="width:62px;height:62px;border-radius:50%;background:linear-gradient(135deg,#2a3036,#15191d);border:1px solid #333a41;display:flex;align-items:center;justify-content:center;font:700 20px 'JetBrains Mono';color:#B8F26A">${s}</div>
<span style="flex:1;font:600 31px 'Inter Tight',${F()}sans-serif">${n}</span><span class="lab" style="font-size:22px">${c}</span></div>`).join('')}
<div style="margin-top:18px;background:#06080A;border:1px solid #23282E;border-radius:28px;display:flex;justify-content:space-around;align-items:center;padding:16px 8px">
${tabs.map(([i, n]) => i === 'tradfi'
    ? `<div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div style="width:112px;height:72px;border-radius:22px;background:var(--lime);display:flex;align-items:center;justify-content:center;box-shadow:0 0 40px rgba(184,242,106,.55)">${svg(ic[i], '#0B0E11', 42)}</div><span style="font:700 21px 'Inter Tight';color:var(--lime)">${n}</span></div>`
    : `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;color:#6d747b"><div style="height:72px;display:flex;align-items:center">${svg(ic[i], '#6d747b', 38)}</div><span style="font:500 20px 'Inter Tight',${F()}sans-serif">${n}</span></div>`).join('')}
</div></div></div>`, `<img class="art" src="${ART('column-light.png')}" style="left:-60px;top:330px;height:1150px"><img class="art" src="${ART('column-light.png')}" style="right:-60px;top:330px;height:1150px;transform:scaleX(-1)">`);
});

// 3 TP/SL
S.push(() => page(t('Set TP/SL by PnL,<br>ROI or price change', '止盈止损可按盈亏、<br>收益率或涨跌幅设置'), t('For the full position or just part of it.', '全部仓位和部分仓位分别管理。'),
  `<div style="position:relative;width:860px">
<div class="lglass" style="left:-30px;right:60px;top:60px;bottom:-30px;transform:rotate(-3deg)"></div>
<div class="ink" style="padding:40px">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px"><span style="font:700 32px 'Inter Tight',${F()}sans-serif;color:var(--up)">${t('Take profit', '止盈')}</span><span class="lab">BTCUSDT ${t('Perp', '永续')} · 20x</span></div>
<div class="seg"><div>${t('PnL', '按盈亏')}</div><div class="on">${t('ROI', '按收益率')}</div><div>${t('Price %', '按涨跌幅')}</div></div>
<div style="display:flex;justify-content:space-between;align-items:baseline;padding:28px 6px 30px"><span class="lab">${t('Trigger at', '触发收益率')}</span><span class="mono" style="font-size:60px;font-weight:700;color:var(--up)">+25.00%</span></div>
<div class="hr"></div>
<div style="font:700 32px 'Inter Tight',${F()}sans-serif;color:var(--down);margin:30px 0 22px">${t('Stop loss', '止损')}</div>
<div class="seg"><div>${t('PnL', '按盈亏')}</div><div>${t('ROI', '按收益率')}</div><div class="on">${t('Price %', '按涨跌幅')}</div></div>
<div style="display:flex;justify-content:space-between;align-items:baseline;padding:28px 6px 8px"><span class="lab">${t('Trigger at', '触发涨跌幅')}</span><span class="mono" style="font-size:60px;font-weight:700;color:var(--down)">-3.00%</span></div>
</div>
<div style="position:absolute;right:-24px;bottom:-34px;display:flex;gap:12px"><span class="pill" style="background:var(--lime);color:#0B0E11;box-shadow:0 14px 30px rgba(126,194,90,.4)">${t('Full position', '全部仓位')}</span><span class="pill" style="background:#fff;color:#0B0E11;box-shadow:0 14px 30px rgba(11,14,17,.15)">${t('Partial position', '部分仓位')}</span></div>
</div>`, orb(560, 380, 620, .45) + orb(-160, 900, 460, .3)));

// 4 add preview
S.push(() => {
  const row = (k, a, b) => `<div style="padding:26px 0;border-top:1px solid #20252B"><div class="lab" style="margin-bottom:12px">${k}</div>
<div class="mono" style="display:flex;align-items:center;gap:18px;font-size:34px"><span style="color:#6d747b;text-decoration:line-through;text-decoration-color:#4a5057">${a}</span><span style="color:var(--lime)">→</span><b style="color:#fff;font-size:42px">${b}</b></div></div>`;
  return page(t('See your new entry and<br>liq. price before you add', '加仓前预览<br>开仓均价和强平价'), t('Type an amount, check the numbers, then confirm.', '输入数量，确认数据后再提交。'),
    `<div style="position:relative;width:820px">
<div class="glass" style="left:50px;right:50px;top:-36px;height:220px"></div>
<div class="ink" style="padding:40px 42px 36px">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 34px 'Inter Tight',${F()}sans-serif">${t('Add to position', '加仓')}</span><span class="lab">BTCUSDT · ${t('Long', '多')} · 20x</span></div>
<div style="margin:28px 0 12px;background:#06080A;border:1px solid #23282E;border-radius:18px;padding:22px 26px;display:flex;justify-content:space-between;align-items:center"><span class="lab">${t('Amount', '数量')}</span><span class="mono" style="font-size:36px">0.050 BTC</span></div>
${row(t('Est. avg entry price', '预估开仓均价'), '57,087.33', '56,742.10')}
${row(t('Est. liquidation price', '预估强平价'), '54,410.20', '54,066.85')}
<div style="margin-top:12px;background:var(--lime);color:#0B0E11;border-radius:18px;text-align:center;padding:24px;font:700 30px 'Inter Tight',${F()}sans-serif">${t('Confirm', '确认')}</div>
</div></div>`, orb(-140, 420, 600, .45) + orb(700, 1000, 420, .3));
});

// 5 chart gap
S.push(() => {
  let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const W = 760, H = 430, n = 26, cw = (W - 170) / n; let p = 200; const cs = [];
  for (let k = 0; k < n; k++) { const o = p; p += (rnd() - 0.4) * 30; const c = p; cs.push({o, c, hi: Math.max(o, c) + rnd() * 12, lo: Math.min(o, c) - rnd() * 12}); }
  const all = cs.flatMap(c => [c.hi, c.lo]); const mx = Math.max(...all) + 14, mn = Math.min(...all) - 8; const y = v => H - (v - mn) / (mx - mn) * H;
  const last = cs[n - 1].c, cross = mx - (mx - mn) * 0.2; const real = v => 86400 + (v - 200) * 38; const pct = (real(cross) - real(last)) / real(last) * 100;
  const fmt = v => real(v).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const cx = 15 * cw + cw / 2;
  const candles = cs.map((c, k) => { const x = k * cw + cw / 2, col = c.c >= c.o ? '#2DBD85' : '#F6465D';
    return `<line x1="${x}" x2="${x}" y1="${y(c.hi)}" y2="${y(c.lo)}" stroke="${col}" stroke-width="2.5"/><rect x="${x - cw * .34}" y="${Math.min(y(c.o), y(c.c))}" width="${cw * .68}" height="${Math.max(3, Math.abs(y(c.o) - y(c.c)))}" fill="${col}" rx="2"/>`; }).join('');
  return page(t('See how far any price is<br>from now, in %', '移动十字线<br>直接看价差比例'), t('Move the chart crosshair to any level.', '在 K 线上移动十字线即可查看。'),
    `<div style="position:relative;width:860px">
<div class="lglass" style="left:60px;right:-30px;top:-30px;bottom:60px;transform:rotate(3deg)"></div>
<div class="ink" style="padding:32px 34px 30px">
<div style="display:flex;justify-content:space-between;margin-bottom:16px"><span style="font:700 30px 'Inter Tight'">BTCUSDT</span><span class="lab">1H</span></div>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;overflow:visible">${candles}
<line x1="0" x2="${W}" y1="${y(last)}" y2="${y(last)}" stroke="#8C939B" stroke-dasharray="5 7" stroke-width="1.5"/>
<line x1="0" x2="${W}" y1="${y(cross)}" y2="${y(cross)}" stroke="#B8F26A" stroke-dasharray="6 6" stroke-width="2"/>
<line x1="${cx}" x2="${cx}" y1="0" y2="${H}" stroke="#B8F26A" stroke-dasharray="6 6" stroke-width="2" opacity=".55"/>
<circle cx="${cx}" cy="${y(cross)}" r="10" fill="#B8F26A"/>
<g transform="translate(${W - 160},${y(cross) - 22})"><rect width="160" height="44" rx="8" fill="#1E242A" stroke="#B8F26A"/><text x="80" y="30" text-anchor="middle" font-family="JetBrains Mono" font-size="20" fill="#B8F26A">${fmt(cross)}</text></g>
<g transform="translate(${W - 160},${y(last) - 22})"><rect width="160" height="44" rx="8" fill="#2a3036"/><text x="80" y="30" text-anchor="middle" font-family="JetBrains Mono" font-size="20" fill="#E9ECEF">${fmt(last)}</text></g>
</svg></div>
<div style="position:absolute;left:${34 + cx - 290}px;top:${88 + y(cross) - 38}px;background:var(--lime);color:#0B0E11;border-radius:20px;padding:16px 26px;font:700 44px 'JetBrains Mono';box-shadow:0 20px 40px rgba(126,194,90,.45)">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</div>
</div>`, orb(-180, 520, 560, .4) + orb(760, 1020, 400, .3));
});

// 6 Card 3.0
S.push(() => {
  const face = (bg, dark, net, via, rot, x, y, z) => `<div style="position:absolute;left:${x}px;top:${y}px;width:600px;height:378px;border-radius:34px;background:${bg};transform:rotate(${rot}deg);z-index:${z};overflow:hidden;
box-shadow:0 50px 90px -20px rgba(11,14,17,.45),inset 0 1px 0 rgba(255,255,255,.25)">
<div style="position:absolute;inset:0;background:linear-gradient(120deg,rgba(255,255,255,.28),rgba(255,255,255,0) 40%)"></div>
<img src="${dark ? LOGO_W : LOGO_B}" style="position:absolute;${dark ? 'left' : 'right'}:42px;top:40px;height:38px">
<div style="position:absolute;${dark ? 'left' : 'right'}:42px;top:150px;width:78px;height:58px;border-radius:12px;background:linear-gradient(135deg,#e5dcae,#a89c64)"></div>
<div style="position:absolute;right:42px;bottom:36px;text-align:right;color:${dark ? '#fff' : '#0B0E11'}"><div style="font:700 40px 'Inter Tight'">${net}</div><div style="font:500 20px 'Inter Tight';opacity:.7">${via}</div></div></div>`;
  const st = (net, on) => `<div style="flex:1"><div style="font:700 26px 'Inter Tight';margin-bottom:14px">${net}</div><div style="display:flex;gap:8px">${[t('Review', '审核'), t('Documents', '补件'), t('Activated', '开卡')].map((s, k) => `<div style="flex:1"><div style="height:9px;border-radius:5px;background:${k <= on ? 'var(--green)' : '#E3E6E9'}"></div><div style="margin-top:10px;font:500 19px 'Inter Tight',${F()}sans-serif;color:${k <= on ? '#0B0E11' : '#9aa0a6'}">${s}</div></div>`).join('')}</div></div>`;
  return page(t('Hotcoin Card 3.0:<br>Mastercard + Visa', 'Hotcoin Card 3.0<br>Mastercard + Visa'), t('Apply once, track each card\'s progress.', '共用申请入口，两张卡进度分别可查。'),
    `<div style="position:relative;width:920px;height:760px">
${face('linear-gradient(135deg,#C9F58C,#7EC25A)', false, 'Visa', 'by Wasabi', 8, 300, 40, 1)}
${face('linear-gradient(135deg,#20262c,#07090A 75%)', true, 'Mastercard', 'by Dogpay', -6, 20, 80, 2)}
<div class="glass" style="left:60px;right:60px;bottom:0;height:170px;z-index:3;padding:34px 40px;display:flex;gap:46px;background:rgba(255,255,255,.72)">${st('Mastercard', 0)}${st('Visa', 2)}</div>
</div>`, orb(560, 380, 600, .45) + orb(-160, 760, 480, .35));
});

// 7 lead traders
S.push(() => page(t('Lead traders: set your<br>profit share and pairs', '带单员可调整<br>分润比例和带单币对'), t('Pairs you lead are marked on trade and chart pages.', '交易页和 K 线页会标出正在带单的币对。'),
  `<div style="position:relative;width:820px">
<div class="glass" style="left:50px;right:50px;top:-36px;height:200px"></div>
<div class="ink" style="padding:40px">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 32px 'Inter Tight',${F()}sans-serif">${t('Profit share', '分润比例')}</span><span class="mono" style="font-size:46px;color:var(--lime);font-weight:700">10%</span></div>
<div style="position:relative;height:12px;border-radius:6px;background:#262B31;margin:30px 0 40px"><div style="width:33%;height:12px;border-radius:6px;background:var(--lime)"></div><div style="position:absolute;left:calc(33% - 18px);top:-12px;width:36px;height:36px;border-radius:50%;background:#fff;border:7px solid var(--lime)"></div></div>
<div style="font:700 30px 'Inter Tight',${F()}sans-serif;margin-bottom:14px">${t('Lead pairs', '带单币对')}</div>
${[['BTCUSDT', 1], ['ETHUSDT', 1], ['SOLUSDT', 0]].map(([p, on]) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:20px 0;border-top:1px solid #20252B"><span class="mono" style="font-size:30px">${p} <span style="color:#5d646c;font-size:24px">${t('Perp', '永续')}</span></span>
<span style="width:44px;height:44px;border-radius:12px;${on ? 'background:var(--lime)' : 'border:2px solid #3a4047'};display:flex;align-items:center;justify-content:center">${on ? svg(ic.check, '#0B0E11', 30, 2.4) : ''}</span></div>`).join('')}
</div>
<div style="position:absolute;right:-30px;bottom:-40px;background:#fff;border-radius:22px;padding:18px 24px;display:flex;align-items:center;gap:14px;box-shadow:0 20px 44px rgba(11,14,17,.18)"><span class="mono" style="font-size:26px;font-weight:700">BTCUSDT</span><span style="font:700 20px 'Inter Tight',${F()}sans-serif;background:var(--lime);border-radius:8px;padding:6px 12px">${t('Leading', '带单中')}</span></div>
</div>`, orb(-160, 440, 600, .45) + orb(720, 980, 440, .3)));

// 8 privacy
S.push(() => page(t('Blur your balance when<br>you switch apps', '切换 App 时<br>自动遮罩资产'), t('Hotcoin covers the screen in the app switcher.', '切到后台时自动遮住页面，余额不外露。'),
  `<div style="position:relative;width:900px;height:780px">
<div style="position:absolute;left:-150px;top:80px;width:300px;height:620px;border-radius:44px;background:linear-gradient(180deg,#f3f5f6,#e6e9eb);box-shadow:0 30px 60px -20px rgba(11,14,17,.2);opacity:.75"></div>
<div style="position:absolute;right:-150px;top:80px;width:300px;height:620px;border-radius:44px;background:linear-gradient(180deg,#f3f5f6,#e6e9eb);box-shadow:0 30px 60px -20px rgba(11,14,17,.2);opacity:.75"></div>
<div class="ink" style="position:absolute;left:220px;width:460px;top:0;height:780px;border-radius:52px;overflow:hidden">
<div style="position:absolute;inset:0;padding:60px 40px;filter:blur(16px)">
<div style="font:500 24px 'Inter Tight';color:#8A9097">${t('Total assets (USDT)', '总资产 (USDT)')}</div><div class="mono" style="font-size:54px;font-weight:700;margin-top:14px">128,406.52</div>
<div class="mono" style="font-size:26px;color:#2DBD85;margin-top:10px">+2,318.40</div>
${[1, 2, 3, 4, 5].map(() => `<div style="display:flex;justify-content:space-between;margin-top:42px"><div style="width:160px;height:26px;border-radius:8px;background:#2a3036"></div><div style="width:110px;height:26px;border-radius:8px;background:#2DBD85;opacity:.7"></div></div>`).join('')}
</div>
<div style="position:absolute;inset:0;background:rgba(11,14,17,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px">
<div style="width:130px;height:130px;border-radius:38px;background:var(--lime);display:flex;align-items:center;justify-content:center;box-shadow:0 0 70px rgba(184,242,106,.6)">${svg(ic.lock, '#0B0E11', 66, 2)}</div>
<img src="${LOGO_W}" style="height:40px"></div></div>
</div>`, `<img class="art" src="${ART('justice-light.png')}" style="left:-120px;top:360px;height:1050px;opacity:.22"><img class="art" src="${ART('justice-light.png')}" style="right:-120px;top:360px;height:1050px;opacity:.22;transform:scaleX(-1)">`));

// 9 inbox
S.push(() => {
  const msg = (h, b, tm, dot) => `<div style="padding:24px 0;border-top:1px solid #20252B;display:flex;gap:18px"><div style="width:12px;height:12px;border-radius:50%;background:${dot ? 'var(--lime)' : 'transparent'};margin-top:12px"></div>
<div style="flex:1"><div style="font:600 29px 'Inter Tight',${F()}sans-serif">${h}</div><div style="font:400 23px 'Inter Tight',${F()}sans-serif;color:#8A9097;margin-top:6px">${b}</div></div><span class="mono" style="font-size:19px;color:#5d646c">${tm}</span></div>`;
  return page(t('Your inbox,<br>now sorted', '站内信<br>分类更清晰'), t('Deposits and withdrawals now sit under Funds.', '充值提现统一归入「资金变动」。'),
    `<div style="position:relative;width:840px">
<div class="lglass" style="left:-30px;right:60px;top:60px;bottom:-30px;transform:rotate(-3deg)"></div>
<div class="ink" style="padding:36px 38px 20px">
<div style="font:700 34px 'Inter Tight',${F()}sans-serif;margin-bottom:22px">${t('Notifications', '消息中心')}</div>
<div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap">${[t('Security', '安全与认证'), t('Funds', '资金变动'), 'C2C', t('Rewards & perks', '奖励与权益')].map((x, k) => `<span class="pill" style="${k === 1 ? 'background:var(--lime);color:#0B0E11' : 'background:rgba(255,255,255,.06);color:#9aa1a8'}">${x}</span>`).join('')}</div>
${msg(t('Deposit successful', '充值成功'), '500.00 USDT · TRC20', '10:24', 1)}
${msg(t('Withdrawal completed', '提现完成'), '0.25 ETH · ERC20', t('Yesterday', '昨天'), 1)}
${msg(t('Deposit review completed', '充值风控处理完成'), t('Funds credited to your account', '资金已到账'), 'Dec 12', 0)}
</div></div>`, orb(560, 400, 600, .45) + orb(-160, 960, 440, .3));
});

// 10 cost value
S.push(() => page(t('"Margin" is now<br>"Cost value"', '「保证金」更名为<br>「成本价值」'), t('In the futures order panel. Units follow your order mode.', '合约下单面板，持仓量单位跟随下单方式。'),
  `<div style="position:relative;width:820px">
<div class="glass" style="left:50px;right:50px;top:-36px;height:200px"></div>
<div class="ink" style="padding:40px">
<div class="lab" style="margin-bottom:14px">${t('Order mode', '下单方式')}</div>
${[[t('Quantity (BTC)', '数量 (BTC)'), 0], [t('Contract value (USDT)', '合约价值 (USDT)'), 0], [t('Cost value (USDT)', '成本价值 (USDT)'), 1], [t('Quantity (Cont)', '数量 (张)'), 0]].map(([n, on]) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:20px 22px;margin-bottom:10px;border-radius:16px;${on ? 'background:rgba(184,242,106,.10);border:1.5px solid var(--lime)' : 'border:1px solid #23282E'}">
<span style="font:600 28px 'Inter Tight',${F()}sans-serif;color:${on ? '#fff' : '#8A9097'}">${n}</span>${on ? svg(ic.check, '#B8F26A', 34, 2.4) : ''}</div>`).join('')}
<div style="margin-top:22px;background:#06080A;border:1px solid #23282E;border-radius:18px;padding:22px 26px;display:flex;justify-content:space-between;align-items:center"><span class="lab">${t('Cost value', '成本价值')}</span><span class="mono" style="font-size:36px">1,000 USDT</span></div>
</div>
<div style="position:absolute;right:-30px;top:-50px;background:#fff;border-radius:20px;padding:16px 22px;display:flex;align-items:center;gap:14px;box-shadow:0 20px 44px rgba(11,14,17,.18)">
<span style="font:600 24px 'Inter Tight',${F()}sans-serif;color:#9aa0a6;text-decoration:line-through">${t('Margin', '保证金')}</span><span style="color:var(--dg);font-size:24px">→</span><span style="font:700 24px 'Inter Tight',${F()}sans-serif">${t('Cost value', '成本价值')}</span></div>
</div>`, orb(-160, 420, 600, .45) + orb(720, 1000, 420, .3)));

const [lang = 'en', scale = '2'] = process.argv.slice(2);
L = lang;
fs.mkdirSync(DIR + 'out', {recursive: true});
const outDir = DIR + `white-${L}/`;
fs.mkdirSync(outDir, {recursive: true});
const b = await chromium.launch();
for (let i = 0; i < S.length; i++) {
  const f = DIR + `out/w-${L}-${i + 1}.html`;
  fs.writeFileSync(f, S[i]());
  const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: Number(scale)});
  await p.goto('file://' + f, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({path: outDir + `hotcoin-app-update-${String(i + 1).padStart(2, '0')}.png`});
  await p.close();
}
await b.close();
console.log('ok', L, S.length);
