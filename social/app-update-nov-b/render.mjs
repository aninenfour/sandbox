// Hotcoin app update carousel (second November release), 9 slides, 1080x1350 @2x, dark product-drop style.
// Content: 11月-版本业务同步说明 (release sync doc) + PRDs: 止盈止损样式改版, 合约下单面板优化, 站内信分类优化 (shared Dec 15, 2026).
//   New: TradFi gets its own bottom-nav tab (spot + futures under Trade, top bar drag to reorder); add-position preview
//   (est. avg entry + est. liquidation price before submitting); chart crosshair shows % gap to current price;
//   Hotcoin Card 3.0 adds Dogpay Mastercard next to Wasabi Visa (one application entry, track review / documents / activation per card);
//   app privacy mask in background (iOS covers screen, Android on main tabs).
//   Improved: futures order panel "Margin" renamed "Cost value", position / order book units follow the order mode;
//   TP/SL by PnL, ROI or price change %, full vs partial position TP/SL; lead traders adjust profit share and lead pairs,
//   leading pairs marked on trade + chart pages; inbox: deposits/withdrawals -> Funds, platform events -> Promotions,
//   personal rewards -> Rewards & perks; Android push via Google with long-connection fallback; font scaling + foldables.
//   Left out on purpose: Welfare center redesign (in the app but not switched on until ops sign off).
// UI numbers on slides are illustrative examples, not market data.
// Run: PW_PATH=$(npm root -g)/playwright node social/app-update-nov-b/render.mjs [en|zh|en,zh]
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const ROOT = DIR + '../../hotcoin-tradfi/public/';
const LOGO = 'file://' + ROOT + 'brand/logo-official-white.png';
const SYM = 'file://' + ROOT + 'brand/symbol-official-white.png';
const SC = 'file://' + ROOT + 'fonts/NotoSansSC-VF.ttf';
const N = 9;
let L = 'en';
const t = (en, zh) => (L === 'zh' ? zh : en);

const css = () => `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Instrument+Serif:ital@1&display=block');
@font-face{font-family:'SC';src:url(${SC});font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#07090A;--card:#111417;--card2:#171B1F;--line:#23282E;--lime:#B8F26A;--green:#7EC25A;--up:#2DBD85;--down:#F6465D;--mut:#8C939B;--txt:#E9ECEF}
body{width:1080px;height:1350px;background:var(--ink);color:var(--txt);font-family:'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;overflow:hidden;position:relative}
.glow{position:absolute;width:900px;height:900px;border-radius:50%;background:radial-gradient(circle,rgba(184,242,106,.13),rgba(184,242,106,0) 62%);pointer-events:none}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);background-size:54px 54px;-webkit-mask-image:linear-gradient(#000,transparent 75%)}
.top{position:absolute;top:64px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;font:500 22px 'JetBrains Mono';letter-spacing:2px;color:var(--mut)}
.top .k{color:var(--lime)}
.head{position:absolute;top:150px;left:72px;right:72px}
h1{font:700 ${L === 'zh' ? 78 : 84}px/1.02 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;letter-spacing:${L === 'zh' ? 0 : -2.5}px;color:#fff}
h1 em{font-family:'Instrument Serif',${L === 'zh' ? "'SC'," : ''}serif;font-style:italic;font-weight:400;color:var(--lime);letter-spacing:0}
${L === 'zh' ? "h1 em{font-family:'SC';font-style:normal;font-weight:800}" : ''}
.sub{margin-top:26px;font:400 31px/1.38 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:#A9B0B8;max-width:900px}
.foot{position:absolute;bottom:58px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center}
.foot img{height:34px}
.foot span{font:500 20px 'JetBrains Mono';color:#5d646c;letter-spacing:1.5px}
.hero{position:absolute;left:72px;right:72px;bottom:150px}
.card{background:linear-gradient(180deg,#14181C,#0E1114);border:1px solid var(--line);border-radius:28px;box-shadow:0 40px 90px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04)}
.mono{font-family:'JetBrains Mono',monospace}
.lbl{font:500 22px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:var(--mut)}
.seg{display:flex;background:#0A0C0E;border:1px solid var(--line);border-radius:16px;padding:6px;gap:6px}
.seg div{flex:1;text-align:center;padding:16px 8px;border-radius:12px;font:600 23px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:var(--mut)}
.seg .on{background:var(--lime);color:#0B0E11}
.pill{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1px solid var(--line);background:#0E1114;font:600 22px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:#cfd4d9}
.new{font:700 15px 'JetBrains Mono';letter-spacing:1px;background:var(--lime);color:#0B0E11;border-radius:6px;padding:4px 7px}
</style>`;

const frame = (i, body, kicker) => `<!doctype html><html><head><meta charset="utf-8"><style>${css()}</head><body class="${L}">
<div class="grid"></div>${body}
<div class="top"><span class="k">${kicker || t('APP UPDATE', 'App 版本更新')}</span><span>${String(i).padStart(2, '0')} / ${String(N).padStart(2, '0')}</span></div>
<div class="foot"><img src="${LOGO}"><span>${t('UPDATE YOUR APP', '立即更新 APP')}</span></div></body></html>`;
const head = (h, s) => `<div class="head"><h1>${h}</h1>${s ? `<div class="sub">${s}</div>` : ''}</div>`;

// simple line icons
const ic = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  mkt: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  trade: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
  tradfi: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h15"/>',
};
const svg = (p, c = 'currentColor', s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

const slides = [];

// 1 cover
slides.push(() => {
  const items = [
    [t('TradFi gets its own tab', 'TradFi 独立入口'), t('NEW', '新')],
    [t('TP/SL by PnL, ROI or % change', '止盈止损：按盈亏、收益率、涨跌幅'), ''],
    [t('Preview before you add to a position', '加仓前预览均价与强平价'), t('NEW', '新')],
    [t('Chart crosshair shows % to price', 'K 线十字线显示价差比例'), t('NEW', '新')],
    [t('Hotcoin Card 3.0: Mastercard + Visa', 'Hotcoin Card 3.0：Mastercard + Visa'), t('NEW', '新')],
    [t('Lead trader settings', '带单设置优化'), ''],
    [t('Cleaner inbox, privacy blur and more', '站内信分类、后台隐私遮罩等'), ''],
  ];
  return frame(1, `<div class="glow" style="right:-380px;top:-260px"></div>
${head(t('The app just got<br><em>sharper.</em>', 'App 全新升级<br><em>交易更顺手</em>'), t('Seven upgrades in this release. Swipe through.', '本次版本 7 项升级，左滑查看。'))}
<div class="hero card" style="padding:16px 40px">
${items.map(([a, b], k) => `<div style="display:flex;align-items:center;gap:26px;padding:25px 0;${k ? 'border-top:1px solid #1E2328' : ''}">
<span class="mono" style="font-size:22px;color:var(--lime);width:40px">0${k + 1}</span><span style="font-size:33px;font-weight:600;color:#F1F3F5;flex:1">${a}</span>${b ? `<span class="new">${b}</span>` : ''}</div>`).join('')}
</div>`);
});

// 2 TradFi tab
slides.push(() => {
  const tabs = [['home', t('Home', '首页')], ['mkt', t('Markets', '行情')], ['trade', t('Trade', '交易')], ['tradfi', 'TradFi'], ['wallet', t('Assets', '资产')]];
  const chips = [t('Gold', '黄金'), t('Silver', '白银'), t('Brent oil', '布伦特原油'), t('Copper', '铜'), t('US stocks', '美股'), t('Indices', '指数')];
  return frame(2, `<div class="glow" style="left:-300px;bottom:-420px"></div>
${head(t('TradFi gets<br>its <em>own tab.</em>', 'TradFi<br><em>独立入口</em>'), t('Spot and futures now live together under Trade. Gold, oil, stocks and indices get a home of their own.', '数字资产现货和合约统一从「交易」进入，黄金、原油、美股和指数等传统金融品种拥有独立的 TradFi 入口。'))}
<div class="hero">
<div class="card" style="padding:26px 30px;margin-bottom:30px"><div class="lbl" style="font-size:20px;margin-bottom:18px">${t('TRADFI TOP BAR · DRAG TO REORDER', 'TradFi 顶部导航 · 拖动排序')}</div>
<div style="display:flex;gap:12px;align-items:center">${[t('Stock perps', '股票永续'), t('Commodity perps', '商品永续'), t('Stock spot', '股票现货')].map((x, k) => `<span style="flex:1;text-align:center;padding:18px 10px;border-radius:14px;font:700 25px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;${k === 0 ? 'background:#1E242A;color:#fff' : 'color:#8C939B;border:1px dashed #2f363d'}">${x}</span>`).join('')}
<span style="color:#5d646c">${svg('<path d="M4 8h16M4 12h16M4 16h16"/>', '#5d646c', 36)}</span></div></div>
<div style="display:flex;flex-wrap:wrap;gap:14px;margin-bottom:30px">${chips.map(c => `<span class="pill">${c}</span>`).join('')}</div>
<div class="card" style="display:flex;justify-content:space-around;align-items:flex-end;padding:30px 20px 26px">
${tabs.map(([k, n]) => k === 'tradfi'
    ? `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;position:relative">
<span class="new" style="position:absolute;top:-30px;right:-30px">${t('NEW', '新')}</span>
<div style="width:118px;height:84px;border-radius:24px;background:var(--lime);display:flex;align-items:center;justify-content:center;box-shadow:0 0 60px rgba(184,242,106,.45)">${svg(ic[k], '#0B0E11', 48)}</div>
<span style="font:700 24px 'Inter Tight';color:var(--lime)">${n}</span></div>`
    : `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;color:#7a828a"><div style="height:84px;display:flex;align-items:center">${svg(ic[k], '#7a828a', 44)}</div><span style="font:500 23px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif">${n}</span></div>`).join('')}
</div>
</div>`);
});

// 3 TP/SL
slides.push(() => frame(3, `<div class="glow" style="right:-360px;bottom:-300px"></div>
${head(t('Set TP/SL<br><em>your way.</em>', '止盈止损<br><em>随心设置</em>'), t('Pick a target by PnL, ROI or price change. Protect the whole position, or only part of it.', '可按盈亏、收益率或涨跌幅设置，全部仓位和部分仓位分别管理。'))}
<div class="hero card" style="padding:38px 40px">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px"><span style="font:700 30px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:var(--up)">${t('Take profit', '止盈')}</span><span class="lbl">BTCUSDT ${t('Perp', '永续')} · 20x</span></div>
<div class="seg"><div>${t('PnL', '按盈亏')}</div><div class="on">${t('ROI', '按收益率')}</div><div>${t('Price %', '按涨跌幅')}</div></div>
<div style="display:flex;justify-content:space-between;align-items:baseline;padding:24px 6px 30px;border-bottom:1px solid #1E2328"><span class="lbl">${t('Trigger at', '触发收益率')}</span><span class="mono" style="font-size:52px;font-weight:700;color:var(--up)">+25.00%</span></div>
<div style="display:flex;justify-content:space-between;align-items:center;margin:28px 0 20px"><span style="font:700 30px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:var(--down)">${t('Stop loss', '止损')}</span></div>
<div class="seg"><div>${t('PnL', '按盈亏')}</div><div>${t('ROI', '按收益率')}</div><div class="on">${t('Price %', '按涨跌幅')}</div></div>
<div style="display:flex;justify-content:space-between;align-items:baseline;padding:24px 6px 6px"><span class="lbl">${t('Trigger at', '触发涨跌幅')}</span><span class="mono" style="font-size:52px;font-weight:700;color:var(--down)">-3.00%</span></div>
<div style="display:flex;gap:14px;margin-top:26px"><span class="pill" style="border-color:var(--lime);color:var(--lime)">${t('Full position', '全部仓位')}</span><span class="pill">${t('Partial position', '部分仓位')}</span></div>
</div>`));

// 4 add-position preview
slides.push(() => {
  const row = (k, a, b) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:26px 0;border-top:1px solid #1E2328">
<span class="lbl" style="font-size:25px">${k}</span><span class="mono" style="font-size:31px;color:#8C939B">${a}<span style="color:var(--lime);margin:0 14px">→</span><b style="color:#fff">${b}</b></span></div>`;
  return frame(4, `<div class="glow" style="left:-320px;top:380px"></div>
${head(t('Know the numbers<br><em>before you add.</em>', '加仓之前<br><em>心中有数</em>'), t('Type an amount and see your new average entry and liquidation price before you submit.', '输入加仓数量，提交委托前即可查看加仓后的预估开仓均价和预估强平价。'))}
<div class="hero card" style="padding:36px 40px 20px">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 32px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif">${t('Add to position', '加仓')}</span><span class="lbl">BTCUSDT ${t('Perp', '永续')} · ${t('Long', '多')} · 20x</span></div>
<div style="margin:28px 0 26px;background:#0A0C0E;border:1px solid var(--line);border-radius:16px;padding:22px 24px;display:flex;justify-content:space-between;align-items:center"><span class="lbl">${t('Amount', '数量')}</span><span class="mono" style="font-size:34px;color:#fff">0.050 BTC</span></div>
${row(t('Est. avg entry', '预估开仓均价'), '57,087.33', '56,742.10')}
${row(t('Est. liq. price', '预估强平价'), '54,410.20', '54,066.85')}
<div style="margin:12px 0 14px;background:var(--lime);color:#0B0E11;border-radius:16px;text-align:center;padding:24px;font:700 28px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif">${t('Confirm', '确认')}</div>
</div>`);
});

// 5 chart crosshair %
slides.push(() => {
  // deterministic candles
  let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const W = 936, H = 470, n = 30, cw = (W - 205) / n; let p = 200; const cs = [];
  for (let k = 0; k < n; k++) { const o = p; p += (rnd() - 0.42) * 30; const c = p; const hi = Math.max(o, c) + rnd() * 12; const lo = Math.min(o, c) - rnd() * 12; cs.push({o, c, hi, lo}); }
  const all = cs.flatMap(c => [c.hi, c.lo]); const mx = Math.max(...all) + 14, mn = Math.min(...all) - 8; const y = v => H - (v - mn) / (mx - mn) * H;
  const last = cs[n - 1].c, cross = mx - (mx - mn) * 0.06;
  const real = v => 86400 + (v - 200) * 38; const pct = ((real(cross) - real(last)) / real(last) * 100);
  const fmt = v => real(v).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const candles = cs.map((c, k) => { const x = k * cw + cw / 2, col = c.c >= c.o ? '#2DBD85' : '#F6465D';
    return `<line x1="${x}" x2="${x}" y1="${y(c.hi)}" y2="${y(c.lo)}" stroke="${col}" stroke-width="2.5"/><rect x="${x - cw * 0.34}" y="${Math.min(y(c.o), y(c.c))}" width="${cw * 0.68}" height="${Math.max(3, Math.abs(y(c.o) - y(c.c)))}" fill="${col}" rx="2"/>`; }).join('');
  const cx = 17 * cw + cw / 2;
  return frame(5, `<div class="glow" style="right:-340px;top:300px"></div>
${head(t('See the gap<br><em>at a glance.</em>', '价差比例<br><em>一眼看清</em>'), t('Move the chart crosshair to any price and see how far it is from the current price, in %.', '移动 K 线十字线，即可查看所选价格与当前价格相差百分之几。'))}
<div class="hero card" style="padding:30px 30px 26px">
<div style="display:flex;justify-content:space-between;margin-bottom:12px"><span style="font:700 28px 'Inter Tight'">BTCUSDT</span><span class="lbl">1H</span></div>
<svg width="${W - 60}" height="${Math.round(H * (W - 60) / W)}" viewBox="0 0 ${W} ${H}" style="display:block;overflow:visible">
${candles}
<line x1="0" x2="${W}" y1="${y(last)}" y2="${y(last)}" stroke="#8C939B" stroke-dasharray="5 7" stroke-width="1.5"/>
<line x1="0" x2="${W}" y1="${y(cross)}" y2="${y(cross)}" stroke="#B8F26A" stroke-dasharray="6 6" stroke-width="2"/>
<line x1="${cx}" x2="${cx}" y1="0" y2="${H}" stroke="#B8F26A" stroke-dasharray="6 6" stroke-width="2" opacity=".6"/>
<circle cx="${cx}" cy="${y(cross)}" r="9" fill="#B8F26A"/>
<g transform="translate(${cx - 330},${y(cross) - 34})"><rect width="300" height="68" rx="14" fill="#B8F26A"/><text x="150" y="46" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="32" fill="#0B0E11">${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%</text></g>
<g transform="translate(${W - 190},${y(cross) - 22})"><rect width="190" height="44" rx="8" fill="#1E242A" stroke="#B8F26A"/><text x="95" y="30" text-anchor="middle" font-family="JetBrains Mono" font-size="21" fill="#B8F26A">${fmt(cross)}</text></g>
<g transform="translate(${W - 190},${y(last) - 22})"><rect width="190" height="44" rx="8" fill="#2a3036"/><text x="95" y="30" text-anchor="middle" font-family="JetBrains Mono" font-size="21" fill="#E9ECEF">${fmt(last)}</text></g>
</svg>
<div class="lbl" style="margin-top:16px;font-size:20px">${t('Illustrative chart', '示意图')}</div>
</div>`);
});

// 6 Hotcoin Card 3.0
slides.push(() => {
  const cardFace = (bg, fg, net, via, rot, x, y, z) => `<div style="position:absolute;left:${x}px;top:${y}px;width:520px;height:328px;border-radius:30px;background:${bg};transform:rotate(${rot}deg);box-shadow:0 40px 80px rgba(0,0,0,.6);z-index:${z};padding:36px 40px;color:${fg};overflow:hidden">
<img src="${fg === '#fff' ? LOGO : 'file://' + ROOT + 'brand/logo-official-black.png'}" style="height:34px;${fg === '#fff' ? '' : 'position:absolute;right:40px;top:36px'}">
<div style="position:absolute;${fg === '#fff' ? 'left' : 'right'}:40px;top:128px;width:70px;height:52px;border-radius:10px;background:linear-gradient(135deg,#d9d2a8,#a89c64)"></div>
${fg === '#fff' ? '<div class="mono" style="position:absolute;left:40px;bottom:36px;font-size:22px;opacity:.8">•••• 2026</div>' : ''}
<div style="position:absolute;right:40px;bottom:30px;text-align:right"><div style="font:700 34px 'Inter Tight'">${net}</div><div style="font:500 18px 'Inter Tight';opacity:.7">${via}</div></div></div>`;
  const st = (net, steps, on) => `<div style="flex:1"><div style="font:700 24px 'Inter Tight';margin-bottom:14px">${net}</div><div style="display:flex;gap:8px">${steps.map((s, k) => `<div style="flex:1"><div style="height:8px;border-radius:4px;background:${k <= on ? 'var(--lime)' : '#262B31'}"></div><div style="margin-top:10px;font:500 18px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:${k <= on ? '#cfd4d9' : '#5d646c'}">${s}</div></div>`).join('')}</div></div>`;
  const steps = [t('Review', '审核'), t('Documents', '补件'), t('Activated', '开卡')];
  return frame(6, `<div class="glow" style="left:80px;top:500px;width:1000px;height:1000px"></div>
${head(t('Hotcoin Card 3.0:<br><em>two cards, one entry.</em>', 'Hotcoin Card 3.0<br><em>两张卡 一个入口</em>'), t('Dogpay Mastercard joins Wasabi Visa. Apply in one place and track each card.', '新增 Dogpay Mastercard，与 Wasabi Visa 共用申请入口，可分别查看两张卡的审核、补件和开卡进度。'))}
<div style="position:absolute;left:0;right:0;top:560px;height:420px">
${cardFace('linear-gradient(135deg,#B8F26A,#7EC25A)', '#0B0E11', 'Visa', 'by Wasabi', 7, 470, 40, 1)}
${cardFace('linear-gradient(135deg,#1C2126,#07090A 70%)', '#fff', 'Mastercard', 'by Dogpay', -6, 90, 10, 2)}
</div>
<div class="hero card" style="padding:28px 36px;display:flex;gap:44px">${st('Mastercard', steps, 0)}${st('Visa', steps, 2)}</div>`);
});

// 7 lead traders
slides.push(() => frame(7, `<div class="glow" style="right:-300px;top:420px"></div>
${head(t('More control<br>for <em>lead traders.</em>', '带单员<br><em>掌控更多</em>'), t('Adjust your profit share and lead pairs in settings. Pairs you lead are marked on the trade and chart pages.', '带单员可在设置中调整分润比例和带单币对，交易页和 K 线页会标出正在带单的币对。'))}
<div class="hero card" style="padding:36px 40px">
<div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 30px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif">${t('Profit share', '分润比例')}</span><span class="mono" style="font-size:40px;color:var(--lime);font-weight:700">10%</span></div>
<div style="position:relative;height:10px;border-radius:5px;background:#262B31;margin:28px 0 40px"><div style="width:33%;height:10px;border-radius:5px;background:var(--lime)"></div><div style="position:absolute;left:calc(33% - 16px);top:-11px;width:32px;height:32px;border-radius:50%;background:#fff;border:6px solid var(--lime)"></div></div>
<div style="font:700 30px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;margin-bottom:20px">${t('Lead pairs', '带单币对')}</div>
${[['BTCUSDT', 1], ['ETHUSDT', 1], ['SOLUSDT', 0]].map(([p, on]) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:20px 0;border-top:1px solid #1E2328"><span class="mono" style="font-size:28px">${p} <span style="color:#5d646c">${t('Perp', '永续')}</span></span>
<span style="width:40px;height:40px;border-radius:10px;${on ? 'background:var(--lime)' : 'border:2px solid #3a4047'};display:flex;align-items:center;justify-content:center">${on ? svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', '#0B0E11', 28) : ''}</span></div>`).join('')}
<div style="margin-top:22px;display:flex;align-items:center;gap:16px"><span class="mono" style="font-size:28px">BTCUSDT</span><span style="font:700 19px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;background:rgba(184,242,106,.14);color:var(--lime);border:1px solid rgba(184,242,106,.5);border-radius:8px;padding:6px 12px">${t('Leading', '带单中')}</span><span class="lbl" style="font-size:20px">${t('shown on trade + chart pages', '交易页与 K 线页标注')}</span></div>
</div>`));

// 8 small upgrades
slides.push(() => {
  const tile = (title, body, vis) => `<div class="card" style="padding:30px 30px 32px;display:flex;flex-direction:column;gap:18px;height:100%">
<div style="min-height:78px;display:flex;align-items:center;flex-wrap:wrap;gap:10px">${vis}</div>
<div style="font:700 30px/1.15 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:#fff">${title}</div><div style="font:400 23px/1.38 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:#9aa1a9">${body}</div></div>`;
  return frame(8, `<div class="glow" style="left:-360px;top:200px"></div>
${head(t('Small fixes,<br><em>smoother days.</em>', '细节优化<br><em>体验更顺</em>'))}
<div style="position:absolute;left:72px;right:72px;top:420px;bottom:150px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:24px">
${tile(t('"Margin" is now "Cost value"', '保证金改名成本价值'), t('In the futures order panel. Position size and order book units follow your order mode.', '合约下单面板文案更新，持仓量和盘口数量单位跟随下单方式。'),
    `<span class="mono" style="font-size:26px;color:#5d646c;text-decoration:line-through">${t('Margin', '保证金')}</span><span style="color:var(--lime);font-size:28px">→</span><span class="mono" style="font-size:26px;color:var(--lime)">${t('Cost value', '成本价值')}</span>`)}
${tile(t('A tidier inbox', '站内信分类更清晰'), t('Deposits and withdrawals sit under Funds. Events and personal rewards get their own folders.', '充值提现统一归入「资金变动」，活动和个人奖励各有分类。'),
    [t('Funds', '资金变动'), t('Promotions', '活动福利'), t('Rewards', '奖励与权益')].map(x => `<span class="pill" style="font-size:19px;padding:7px 12px">${x}</span>`).join(''))}
${tile(t('Privacy blur', '后台隐私保护'), t('Switch away from the app and your screen is covered, so balances stay private.', '切换到后台时自动遮罩页面，资产信息不外露。'),
    `<div style="position:relative;width:170px;height:78px"><div style="position:absolute;inset:0;border-radius:14px;background:repeating-linear-gradient(90deg,#3a4047 0 30px,#1a1e22 30px 44px);filter:blur(7px);opacity:.9"></div><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', '#B8F26A', 46)}</div></div>`)}
${tile(t('Faster Android alerts', 'Android 推送更稳'), t('Google push first, with a backup channel. Better on big fonts and foldables.', '优先使用 Google 推送并有备用通道，并优化大字体和折叠屏显示。'),
    svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>', '#B8F26A', 52))}
</div>`);
});

// 9 CTA
slides.push(() => frame(9, `<div class="glow" style="left:90px;top:330px;width:900px;height:900px"></div>
<div style="position:absolute;left:0;right:0;top:390px;text-align:center">
<img src="${SYM}" style="height:150px;filter:drop-shadow(0 0 60px rgba(184,242,106,.35))">
<h1 style="margin-top:60px;font-size:${L === 'zh' ? 88 : 100}px">${t('Update your app.<br><em>Trade sharper.</em>', '立即更新 App<br><em>交易更顺手</em>')}</h1>
<div class="mono" style="margin-top:46px;font-size:30px;color:var(--lime);letter-spacing:2px">${t('hotcoin.com', 'hotcoinv5.com')}</div>
<div style="margin-top:22px;font:400 26px 'Inter Tight',${L === 'zh' ? "'SC'," : ''}sans-serif;color:#8C939B">${t('App Store · Google Play', 'App Store · Google Play')}</div>
</div>`, t('APP UPDATE', 'App 版本更新')));

const langs = (process.argv[2] || 'en').split(',');
fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
for (L of langs) {
  fs.mkdirSync(DIR + L, {recursive: true});
  for (let i = 0; i < slides.length; i++) {
    const f = DIR + `out/${L}-${i + 1}.html`;
    fs.writeFileSync(f, slides[i]());
    const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
    await p.goto('file://' + f, {waitUntil: 'networkidle'});
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(250);
    await p.screenshot({path: DIR + `${L}/hotcoin-app-update-${String(i + 1).padStart(2, '0')}.png`});
    await p.close();
  }
}
await b.close();
console.log('ok', langs);
