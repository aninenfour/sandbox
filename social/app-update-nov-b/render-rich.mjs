// Hotcoin app update carousel, white "rich" version (Dec 15, 2026): 10 slides 1080x1350 @2x, EN + ZH.
// UI numbers rebased on BTC at about 44,600 USDT (Binance public ticker, Dec 15, 2026 05:25 UTC); add-position and TP/SL examples are internally consistent (20x long).
// Each slide: plain feature title, a realistic phone screen in the centre and an enlarged pop-out callout of the key UI.
// Content sources: see render.mjs header (release sync doc + PRDs). Welfare center left out (not switched on yet).
// UI numbers are illustrative examples, not market data. Icons: Phosphor Icons (MIT, unpkg @phosphor-icons/web 2.1.1).
// Bot mascot (slides 11 to 13): original AI renders made for Hotcoin on fal (google/nano-banana-3, then /edit with transparent background), Dec 15, 2026. Files in art/ai/.
// Coin logos: CoinGecko (copied from social/dips/assets and social/reserve-oct29/assets). Art: see FOOTAGE_CREDITS.md.
// Run: PW_PATH=$(npm root -g)/playwright node social/app-update-nov-b/render-rich.mjs [en|zh] [scale]
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const ROOT = DIR + '../../hotcoin-tradfi/public/';
const U = p => 'file://' + DIR + p;
const LOGO_B = 'file://' + ROOT + 'brand/logo-official-black.png';
const LOGO_W = 'file://' + ROOT + 'brand/logo-official-white.png';
const SYM_W = 'file://' + ROOT + 'brand/symbol-official-white.png';
const SC = 'file://' + ROOT + 'fonts/NotoSansSC-VF.ttf';
const COIN = s => U(`assets/coins/${s}.png`);
let L = 'en';
const t = (en, zh) => (L === 'zh' ? zh : en);
const F = () => (L === 'zh' ? "'SC'," : '');
const PH = 'https://unpkg.com/@phosphor-icons/web@2.1.1/src/';
const i = (n, st = '', w = 'ph') => `<i class="${w} ph-${n}" style="${st}"></i>`;
const fi = (n, st = '') => i(n, st, 'ph-fill');

const css = () => `<link rel="stylesheet" href="${PH}regular/style.css"><link rel="stylesheet" href="${PH}fill/style.css"><link rel="stylesheet" href="${PH}bold/style.css">
<style>@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700&family=Inter+Tight:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=block');
@font-face{font-family:'SC';src:url(${SC});font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}
:root{--ink:#0B0E11;--lime:#B8F26A;--green:#7EC25A;--dg:#3E7A22;--up:#2DBD85;--down:#F6465D;--m:#8A9097;--s1:#13171B;--s2:#1A1F24;--ln:#22282E}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#fff;color:var(--ink);font-family:'Inter Tight',${F()}sans-serif;-webkit-font-smoothing:antialiased}
.wash{position:absolute;inset:0;background:radial-gradient(55% 38% at 50% 66%,rgba(184,242,106,.24),rgba(184,242,106,0) 72%),radial-gradient(40% 30% at 12% 95%,rgba(126,194,90,.10),transparent 70%)}
canvas.orb{position:absolute;pointer-events:none;image-rendering:pixelated}
.logo{position:absolute;top:70px;left:80px;height:42px;z-index:9}
.tag{position:absolute;top:64px;right:80px;z-index:9;font:700 21px 'Unbounded',${F()}sans-serif;letter-spacing:.5px;background:var(--lime);color:var(--ink);padding:13px 20px 11px;border-radius:12px;transform:rotate(-3deg);box-shadow:0 10px 26px rgba(126,194,90,.35)}
.title{position:absolute;top:166px;left:70px;right:70px;text-align:center;z-index:9}
h1{font:700 ${L === 'zh' ? 64 : 58}px/1.12 'Unbounded',${F()}sans-serif;letter-spacing:${L === 'zh' ? 0 : -1.2}px}
.sub{margin-top:20px;font:500 29px/1.35 'Inter Tight',${F()}sans-serif;color:#6B7178}
/* phone */
.phone{position:absolute;width:470px;height:960px;border-radius:72px;padding:13px;z-index:4;
 background:linear-gradient(145deg,#3a4046,#15181b 30%,#0c0e10 60%,#2a2f34);box-shadow:0 80px 140px -30px rgba(11,14,17,.45),0 30px 60px -20px rgba(11,14,17,.35),inset 0 0 0 2px rgba(255,255,255,.08)}
.screen{position:relative;width:100%;height:100%;border-radius:60px;overflow:hidden;background:#0A0C0E;color:#fff;font-family:'Inter Tight',${F()}sans-serif}
.island{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:128px;height:36px;border-radius:20px;background:#000;z-index:5}
.sbar{height:60px;display:flex;justify-content:space-between;align-items:center;padding:8px 36px 0 44px;font:600 19px 'Inter Tight';color:#fff}
.sbar span:last-child{display:flex;gap:6px;font-size:20px}
.phone .ph,.phone .ph-fill,.phone .ph-bold{line-height:1}
.sx{padding:0 22px}
.row{display:flex;align-items:center}
.sm{font-size:15px;color:#7E858C}
.chip{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;font:600 15px 'Inter Tight',${F()}sans-serif}
.mono{font-family:'JetBrains Mono',monospace}
.hr{height:1px;background:var(--ln)}
.btn{border-radius:14px;text-align:center;font:700 19px 'Inter Tight',${F()}sans-serif;padding:15px}
.seg{display:flex;background:#06080A;border:1px solid var(--ln);border-radius:12px;padding:4px;gap:4px}
.seg div{flex:1;text-align:center;padding:9px 4px;border-radius:9px;font:600 14px 'Inter Tight',${F()}sans-serif;color:#7d848c}
.seg .on{background:#2A3036;color:#fff}
.inp{background:#06080A;border:1px solid var(--ln);border-radius:12px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center}
.tabbar{position:absolute;left:0;right:0;bottom:0;height:104px;background:rgba(14,17,20,.96);border-top:1px solid var(--ln);display:flex;justify-content:space-around;padding-top:14px}
.tabbar div{display:flex;flex-direction:column;align-items:center;gap:5px;font:500 13px 'Inter Tight',${F()}sans-serif;color:#6d747b}
.tabbar i{font-size:27px}
.sheet{position:absolute;left:0;right:0;bottom:0;background:#14181C;border-radius:30px 30px 0 0;border-top:1px solid #2a3036;padding:14px 22px 30px;box-shadow:0 -20px 60px rgba(0,0,0,.6)}
.grab{width:46px;height:5px;border-radius:3px;background:#3a4047;margin:0 auto 14px}
.dim{position:absolute;inset:0;background:rgba(0,0,0,.42)}
/* callouts */
.co{position:absolute;z-index:6;border-radius:34px;background:linear-gradient(180deg,#171B20,#0D1013);color:#fff;border:1px solid rgba(255,255,255,.10);
 box-shadow:0 60px 110px -25px rgba(11,14,17,.5),0 20px 40px -15px rgba(11,14,17,.3),inset 0 1px 0 rgba(255,255,255,.12)}
.co::after{content:'';position:absolute;inset:0;border-radius:34px;background:linear-gradient(130deg,rgba(255,255,255,.09),rgba(255,255,255,0) 32%);pointer-events:none}
.cow{position:absolute;z-index:6;border-radius:34px;background:rgba(255,255,255,.82);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);
 border:1px solid rgba(255,255,255,.95);box-shadow:0 50px 100px -25px rgba(11,14,17,.28),0 16px 34px -14px rgba(11,14,17,.18),inset 0 1px 0 #fff}
.layer{position:absolute;border-radius:48px;z-index:2}
.lg1{background:linear-gradient(140deg,rgba(184,242,106,.55),rgba(126,194,90,.18));border:1px solid rgba(255,255,255,.8)}
.lg2{background:rgba(255,255,255,.5);border:1px solid rgba(255,255,255,.95);backdrop-filter:blur(14px);box-shadow:0 30px 70px -25px rgba(62,122,34,.3)}
.lbl{font:700 17px 'JetBrains Mono';letter-spacing:1.5px;color:var(--lime);text-transform:uppercase}
.tile{flex:none;display:flex;align-items:center;justify-content:center;border-radius:20px}
</style>`;

const orb = (x, y, d, op = .5) => `<canvas class="orb" width="${d / 4}" height="${d / 4}" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;opacity:${op}"></canvas>`;
const orbJs = `<script>
const B=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
document.querySelectorAll('canvas.orb').forEach(c=>{const x=c.getContext('2d'),w=c.width,h=c.height;const im=x.createImageData(w,h);
for(let j=0;j<h;j++)for(let k=0;k<w;k++){const d=Math.hypot(k-w/2,j-h/2)/(w/2);if(d>1)continue;const dx=(k-w*.4)/(w*.5),dy=(j-h*.35)/(h*.5);
let v=Math.max(0,1-Math.hypot(dx,dy)*.9)*.8+(1-d)*.25;v=Math.min(1,v*(1-Math.pow(d,6)));if(v*64>B[j%8][k%8]){const q=(j*w+k)*4;im.data[q]=126;im.data[q+1]=194;im.data[q+2]=90;im.data[q+3]=255;}}x.putImageData(im,0,0);});
</script>`;

const page = (title, sub, stage, tag) => `<!doctype html><html><head><meta charset="utf-8">${css()}</head><body><div class="wash"></div>
<img class="logo" src="${LOGO_B}"><div class="tag">${tag || t('APP UPDATE', 'App 更新')}</div>
<div class="title"><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${stage}${orbJs}</body></html>`;

const phone = (x, y, inner, rot = 0, scale = 1) => `<div class="phone" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg) scale(${scale});transform-origin:center top">
<div class="screen"><div class="island"></div><div class="sbar"><span>9:41</span><span>${fi('cell-signal-full')}${fi('wifi-high')}${fi('battery-full')}</span></div>${inner}</div></div>`;

const spark = (seed, up, w = 90, h = 34) => { let s = seed, p = 50; const pts = []; for (let k = 0; k < 18; k++) { s = (s * 9301 + 49297) % 233280; p += (s / 233280 - (up ? .4 : .6)) * 9; pts.push(p); }
  const mx = Math.max(...pts), mn = Math.min(...pts); const d = pts.map((v, k) => `${(k / 17 * w).toFixed(1)},${(h - (v - mn) / (mx - mn || 1) * h).toFixed(1)}`).join(' ');
  return `<svg width="${w}" height="${h}"><polyline points="${d}" fill="none" stroke="${up ? '#2DBD85' : '#F6465D'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };

const tabbar = (active) => `<div class="tabbar">${[['house', t('Home', '首页')], ['chart-line-up', t('Markets', '行情')], ['arrows-left-right', t('Trade', '交易')], ['globe-hemisphere-west', 'TradFi'], ['wallet', t('Assets', '资产')]]
  .map(([ic, n]) => `<div style="${n === active ? 'color:#B8F26A' : ''}">${n === active ? fi(ic) : i(ic)}<span>${n}</span></div>`).join('')}</div>`;

const pairHead = (lead) => `<div class="sx row" style="justify-content:space-between;margin:6px 0 14px"><div class="row" style="gap:10px"><img src="${COIN('btc')}" style="width:34px;height:34px">
<div><div style="font:700 22px 'Inter Tight'">BTCUSDT ${i('caret-down', 'font-size:15px;color:#7E858C')}</div><div class="row" style="gap:6px;margin-top:3px"><span class="chip" style="padding:3px 7px;font-size:12px;background:#1e2429;color:#9aa1a8">${t('Perp', '永续')}</span><span class="mono" style="font-size:14px;color:#2DBD85">+2.14%</span>${lead ? `<span class="chip" style="padding:3px 8px;font-size:12px;background:rgba(184,242,106,.14);color:#B8F26A">${fi('crown-simple')} ${t('Leading', '带单中')}</span>` : ''}</div></div></div>
<div class="row" style="gap:16px;font-size:24px;color:#9aa1a8">${i('chart-line')}${i('star')}${i('dots-three')}</div></div>`;

const area = (W, H, seed = 5) => { let s2 = seed, p = 50; const pts = []; for (let k = 0; k < 40; k++) { s2 = (s2 * 9301 + 49297) % 233280; p += (s2 / 233280 - .42) * 6; pts.push(p); }
  const mx = Math.max(...pts), mn = Math.min(...pts); const xy = pts.map((v, k) => [k / 39 * W, 8 + (H - 16) - (v - mn) / (mx - mn) * (H - 16)]);
  const d = xy.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  return `<svg width="${W}" height="${H}" style="display:block"><defs><linearGradient id="ag${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2DBD85" stop-opacity=".35"/><stop offset="1" stop-color="#2DBD85" stop-opacity="0"/></linearGradient></defs>
<path d="${d}L${W},${H}L0,${H}Z" fill="url(#ag${seed})"/><path d="${d}" fill="none" stroke="#2DBD85" stroke-width="2.4"/><circle cx="${xy[39][0] - 3}" cy="${xy[39][1]}" r="5" fill="#2DBD85"/></svg>`; };
const book = () => { const asks = [['44,618.5', '0.842'], ['44,617.0', '1.205'], ['44,615.2', '0.318'], ['44,614.0', '2.611'], ['44,613.1', '0.957']];
  const bids = [['44,612.6', '1.774'], ['44,611.3', '0.462'], ['44,610.0', '3.108'], ['44,608.7', '0.889'], ['44,607.2', '1.530']];
  const r = (a, c, w) => `<div style="position:relative;display:flex;justify-content:space-between;padding:5px 6px;font:500 14px 'JetBrains Mono'"><span style="position:absolute;right:0;top:2px;bottom:2px;width:${w}%;background:${c}1f;border-radius:3px"></span><span style="color:${c};position:relative">${a[0]}</span><span style="color:#c9ced3;position:relative">${a[1]}</span></div>`;
  return `<div class="sx row" style="gap:14px;margin-top:12px;align-items:flex-start"><div style="flex:1">${bids.map((a, k) => r(a, '#2DBD85', [62, 30, 88, 41, 70][k])).join('')}</div><div style="flex:1">${asks.map((a, k) => r(a, '#F6465D', [38, 66, 22, 91, 47][k])).join('')}</div></div>`; };
const priceLine = () => `<div class="sx row" style="justify-content:space-between;align-items:flex-end;margin-bottom:8px"><div><div class="mono" style="font-size:34px;font-weight:700;color:#2DBD85">44,612.6</div><div class="sm">≈ $44,612.6</div></div><div class="sm" style="text-align:right">${t('Funding', '资金费率')} <span class="mono" style="color:#fff">0.0100%</span><br>${t('Countdown', '倒计时')} <span class="mono" style="color:#fff">03:41:22</span></div></div>`;
const fillBg = () => `<div style="padding:4px 22px 0">${area(398, 160, 9)}</div><div class="sx row sm" style="justify-content:space-between;margin-top:12px"><span>${t('Bids', '买盘')}</span><span>${t('Asks', '卖盘')}</span></div>${book()}`;

const S = [];

// ---------- screens ----------
const tradfiScreen = () => {
  const rows = [['gold', 'Au', t('Gold', '黄金'), 'XAUUSDT', '+0.84%', 1, '#E8C45A,#9B7A1E'], ['silver', 'Ag', t('Silver', '白银'), 'XAGUSDT', '+1.26%', 1, '#E6E9EC,#8D949B'],
    ['oil', '', t('Brent crude oil', '布伦特原油'), 'UKOILUSDT', '-0.42%', 0, '#2b3137,#0f1214'], ['copper', 'Cu', t('Copper', '铜'), 'COPPERUSDT', '+0.31%', 1, '#E08A5B,#8A4520'],
    ['gas', '', t('Natural gas', '天然气'), 'NGASUSDT', '-1.08%', 0, '#2b3137,#0f1214'], ['plat', 'Pt', t('Platinum', '铂金'), 'XPTUSDT', '+0.57%', 1, '#D9DDE1,#7A8188'],
    ['oil', '', t('WTI crude oil', 'WTI 原油'), 'USOILUSDT', '+0.18%', 1, '#2b3137,#0f1214'], ['pd', 'Pd', t('Palladium', '钯金'), 'XPDUSDT', '-0.66%', 0, '#C9CED3,#6E757C']];
  return `<div class="sx row" style="justify-content:space-between;margin:10px 0 16px"><span style="font:800 32px 'Inter Tight'">TradFi</span><span class="row" style="gap:16px;font-size:26px;color:#9aa1a8">${i('magnifying-glass')}${i('star')}</span></div>
<div class="sx row" style="gap:22px;font:600 17px 'Inter Tight',${F()}sans-serif;color:#7E858C;border-bottom:1px solid var(--ln);padding-bottom:12px">
<span style="color:#fff;position:relative">${t('Commodity perps', '商品永续')}<span style="position:absolute;left:0;right:0;bottom:-13px;height:3px;border-radius:2px;background:#B8F26A"></span></span><span>${t('Stock perps', '股票永续')}</span><span>${t('Stock spot', '股票现货')}</span></div>
<div class="sx row" style="justify-content:space-between;padding:12px 0 4px" ><span class="sm">${t('Name', '名称')}</span><span class="sm">24h</span></div>
${rows.map(([k, s, n, sym, ch, up, g], q) => `<div class="sx row" style="gap:14px;padding:13px 22px">
<div style="width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,${g});display:flex;align-items:center;justify-content:center;font:800 15px 'Inter Tight';color:#0B0E11;box-shadow:inset 0 1px 0 rgba(255,255,255,.4)">${s || (k === 'oil' ? fi('drop', 'font-size:22px;color:#B8F26A') : fi('flame', 'font-size:22px;color:#B8F26A'))}</div>
<div style="flex:1"><div style="font:600 19px 'Inter Tight',${F()}sans-serif">${n}</div><div class="sm" style="margin-top:2px">${sym} · ${t('Perp', '永续')}</div></div>
${spark(q * 77 + 13, up, 70, 28)}<span class="chip mono" style="width:86px;justify-content:center;background:${up ? 'rgba(45,189,133,.14)' : 'rgba(246,70,93,.14)'};color:${up ? '#2DBD85' : '#F6465D'}">${ch}</span></div>`).join('')}
${tabbar('TradFi')}`;
};

const tpslScreen = () => `${pairHead()}${priceLine()}${fillBg()}
<div class="dim"></div><div class="sheet"><div class="grab"></div>
<div class="row" style="justify-content:space-between;margin-bottom:12px"><span style="font:700 22px 'Inter Tight',${F()}sans-serif">${t('TP/SL', '止盈止损')}</span><span class="chip" style="background:rgba(45,189,133,.14);color:#2DBD85">${t('Long', '多')} 20x</span></div>
<div class="row" style="justify-content:space-between;margin-bottom:16px">${[[t('Entry', '开仓价'), '44,380.0'], [t('Mark', '标记价'), '44,612.6'], [t('Liq.', '强平价'), '42,338.5']].map(([a, b]) => `<div><div class="sm">${a}</div><div class="mono" style="font-size:16px;margin-top:4px">${b}</div></div>`).join('')}</div>
<div class="seg" style="margin-bottom:14px"><div class="on">${t('Full position', '全部仓位')}</div><div>${t('Partial', '部分仓位')}</div></div>
${[[t('Take profit', '止盈'), '#2DBD85', 1, '+25.00 %', '+55.48'], [t('Stop loss', '止损'), '#F6465D', 2, '-3.00 %', '-133.14']].map(([n, c, on, v, pnl]) => `
<div class="row" style="justify-content:space-between;margin:6px 0 8px"><span style="font:700 17px 'Inter Tight',${F()}sans-serif;color:${c}">${n}</span><span class="sm">${t('Market', '市价')} ${i('caret-down', 'font-size:12px')}</span></div>
<div class="seg" style="margin-bottom:8px">${[t('PnL', '盈亏'), t('ROI', '收益率'), t('Price %', '涨跌幅')].map((x, k) => `<div class="${k === on ? 'on' : ''}" style="${k === on ? `background:${c}22;color:${c}` : ''}">${x}</div>`).join('')}</div>
<div class="inp" style="margin-bottom:6px"><span class="sm">${t('Trigger', '触发')}</span><span class="mono" style="font-size:20px;color:${c}">${v}</span></div>
<div class="sm" style="margin-bottom:10px">${t('Est. PnL', '预估盈亏')} <span class="mono" style="color:${c}">${pnl} USDT</span></div>`).join('')}
<div class="btn" style="background:#B8F26A;color:#0B0E11;margin-top:6px">${t('Confirm', '确认')}</div></div>`;

const addScreen = () => `${pairHead()}
<div class="sx"><div style="background:var(--s1);border:1px solid var(--ln);border-radius:18px;padding:16px">
<div class="row" style="justify-content:space-between"><span class="row" style="gap:8px;font:700 17px 'Inter Tight'">BTCUSDT <span class="chip" style="padding:3px 7px;background:rgba(45,189,133,.14);color:#2DBD85;font-size:12px">${t('Long', '多')} 20x</span></span><span class="mono" style="color:#F6465D;font-size:16px">-40.74</span></div>
<div class="row" style="justify-content:space-between;margin-top:12px">${[[t('Size', '持仓量'), '0.100 BTC'], [t('Entry', '开仓价'), '45,020.0'], [t('Liq.', '强平价'), '42,949.1']].map(([a, b]) => `<div><div class="sm">${a}</div><div class="mono" style="font-size:15px;margin-top:3px">${b}</div></div>`).join('')}</div></div></div>
${fillBg()}<div class="dim"></div><div class="sheet"><div class="grab"></div>
<div style="font:700 22px 'Inter Tight',${F()}sans-serif;margin-bottom:14px">${t('Add to position', '加仓')}</div>
<div class="inp" style="margin-bottom:12px"><span class="sm">${t('Amount', '数量')}</span><span class="mono" style="font-size:20px">0.050 <span style="color:#7E858C">BTC</span></span></div>
<div class="row" style="gap:8px;margin-bottom:16px">${['25%', '50%', '75%', '100%'].map((x, k) => `<span class="chip" style="flex:1;justify-content:center;background:${k === 1 ? 'rgba(184,242,106,.14)' : '#1e2429'};color:${k === 1 ? '#B8F26A' : '#9aa1a8'}">${x}</span>`).join('')}</div>
${[[t('Est. avg entry', '预估开仓均价'), '45,020.0', '44,884.2'], [t('Est. liq. price', '预估强平价'), '42,949.1', '42,819.5']].map(([a, b, c]) => `<div class="row" style="justify-content:space-between;padding:12px 0;border-top:1px solid var(--ln)"><span class="sm" style="font-size:16px">${a}</span><span class="mono" style="font-size:16px"><span style="color:#6d747b">${b}</span> <span style="color:#B8F26A">→</span> ${c}</span></div>`).join('')}
<div class="btn" style="background:#B8F26A;color:#0B0E11;margin-top:12px">${t('Confirm', '确认')}</div></div>`;

const chartData = () => { let s = 21; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; let p = 200; const cs = [];
  for (let k = 0; k < 30; k++) { const o = p; p += (rnd() - .42) * 22; cs.push({o, c: p, hi: Math.max(o, p) + rnd() * 9, lo: Math.min(o, p) - rnd() * 9}); } return cs; };
const chartSvg = (W, H, crossF, cxIdx) => { const cs = chartData(); const n = cs.length, cw = (W - 110) / n; const all = cs.flatMap(c => [c.hi, c.lo]); const mx = Math.max(...all) + 10, mn = Math.min(...all) - 6;
  const y = v => H - (v - mn) / (mx - mn) * H; const last = cs[n - 1].c, cross = mx - (mx - mn) * crossF; const real = v => 44400 + (v - 200) * 16; const pct = (real(cross) - real(last)) / real(last) * 100;
  const fmt = v => real(v).toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}); const cx = cxIdx * cw + cw / 2;
  const svg = `<svg width="${W}" height="${H}" style="display:block;overflow:visible">${[.2, .4, .6, .8].map(f => `<line x1="0" x2="${W - 100}" y1="${H * f}" y2="${H * f}" stroke="#1b2025"/>`).join('')}
${cs.map((c, k) => { const x = k * cw + cw / 2, col = c.c >= c.o ? '#2DBD85' : '#F6465D'; return `<line x1="${x}" x2="${x}" y1="${y(c.hi)}" y2="${y(c.lo)}" stroke="${col}" stroke-width="1.6"/><rect x="${x - cw * .33}" y="${Math.min(y(c.o), y(c.c))}" width="${cw * .66}" height="${Math.max(2, Math.abs(y(c.o) - y(c.c)))}" fill="${col}" rx="1.5"/>`; }).join('')}
<line x1="0" x2="${W - 100}" y1="${y(last)}" y2="${y(last)}" stroke="#8C939B" stroke-dasharray="4 5"/>
<line x1="0" x2="${W - 100}" y1="${y(cross)}" y2="${y(cross)}" stroke="#B8F26A" stroke-dasharray="5 5" stroke-width="1.6"/><line x1="${cx}" x2="${cx}" y1="0" y2="${H}" stroke="#B8F26A" stroke-dasharray="5 5" stroke-width="1.6" opacity=".6"/>
<circle cx="${cx}" cy="${y(cross)}" r="6" fill="#B8F26A"/>
<g transform="translate(${W - 96},${y(cross) - 15})"><rect width="96" height="30" rx="6" fill="#B8F26A"/><text x="48" y="20" text-anchor="middle" font-family="JetBrains Mono" font-size="13" font-weight="700" fill="#0B0E11">${fmt(cross)}</text></g>
<g transform="translate(${W - 96},${y(last) - 15})"><rect width="96" height="30" rx="6" fill="#2a3036"/><text x="48" y="20" text-anchor="middle" font-family="JetBrains Mono" font-size="13" fill="#E9ECEF">${fmt(last)}</text></g>
<g transform="translate(${cx - 100},${y(cross) - 52})"><rect width="88" height="30" rx="8" fill="#B8F26A"/><text x="44" y="20" text-anchor="middle" font-family="JetBrains Mono" font-size="14" font-weight="700" fill="#0B0E11">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</text></g></svg>`;
  return {svg, pct, fmt: fmt(cross), last: fmt(last)}; };
const chartScreen = () => { const c = chartSvg(420, 440, .16, 17);
  return `${pairHead()}<div class="sx row" style="justify-content:space-between;align-items:flex-end;margin-bottom:12px"><div><div class="mono" style="font-size:34px;font-weight:700;color:#2DBD85">${c.last}</div><div class="sm">≈ $${c.last}</div></div>
<div style="text-align:right" class="sm"><div>${t('24h high', '24h 最高')} <span class="mono" style="color:#fff">45,920.4</span></div><div>${t('24h low', '24h 最低')} <span class="mono" style="color:#fff">43,980.6</span></div></div></div>
<div class="sx row" style="gap:16px;font:600 15px 'Inter Tight';color:#7E858C;margin-bottom:12px">${['15m', '1H', '4H', '1D', '1W'].map(x => `<span style="${x === '1H' ? 'color:#fff;background:#1e2429;padding:4px 10px;border-radius:8px' : 'padding:4px 0'}">${x}</span>`).join('')}<span style="margin-left:auto">${i('crosshair-simple', 'font-size:20px;color:#B8F26A')}</span></div>
<div style="padding-left:12px">${c.svg}</div>
<div style="padding:10px 22px 0"><svg width="320" height="60">${Array.from({length: 30}, (_, k) => { const h = 12 + ((k * 37) % 41) + (k % 5) * 3; return `<rect x="${k * 10.6}" y="${60 - h}" width="7" height="${h}" rx="1.5" fill="${k % 3 === 1 ? '#F6465D' : '#2DBD85'}" opacity=".55"/>`; }).join('')}</svg><div class="sm" style="margin-top:4px">${t('Vol', '成交量')} <span class="mono" style="color:#fff">12,408 BTC</span></div></div>
<div class="sx row" style="gap:10px;position:absolute;bottom:34px;left:0;right:0"><div class="btn" style="flex:1;background:#2DBD85;color:#fff">${t('Buy / Long', '买入/做多')}</div><div class="btn" style="flex:1;background:#F6465D;color:#fff">${t('Sell / Short', '卖出/做空')}</div></div>`; };

const leadScreen = () => `<div class="sx row" style="gap:14px;margin:10px 0 18px">${i('caret-left', 'font-size:26px')}<span style="font:700 24px 'Inter Tight',${F()}sans-serif">${t('Lead trading settings', '带单设置')}</span></div>
<div class="sx"><div style="background:var(--s1);border:1px solid var(--ln);border-radius:18px;padding:18px;display:flex;align-items:center;gap:14px">
<div style="width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#B8F26A,#3E7A22);display:flex;align-items:center;justify-content:center">${fi('user', 'font-size:30px;color:#0B0E11')}</div>
<div style="flex:1"><div style="font:700 19px 'Inter Tight'">TraderAlpha</div><div class="sm" style="margin-top:3px">${t('Lead trader', '带单员')} · 1,284 ${t('copiers', '跟单人')}</div></div><span class="chip" style="background:rgba(184,242,106,.14);color:#B8F26A">${fi('crown-simple')} ${t('Active', '带单中')}</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">${[[t('30D ROI', '30日收益率'), '+48.2%', '#2DBD85'], [t('Win rate', '胜率'), '71.4%', '#fff'], [t('Copiers', '跟单人数'), '1,284', '#fff'], [t('Copier PnL', '跟单收益'), '+86,120', '#2DBD85']].map(([a, b, c]) => `<div style="background:var(--s1);border:1px solid var(--ln);border-radius:14px;padding:12px 14px"><div class="sm">${a}</div><div class="mono" style="font-size:20px;font-weight:700;color:${c};margin-top:4px">${b}</div></div>`).join('')}</div>
<div style="margin-top:22px;font:700 18px 'Inter Tight',${F()}sans-serif" class="row">${t('Profit share', '分润比例')}<span class="mono" style="margin-left:auto;color:#B8F26A;font-size:20px">10%</span></div>
<div style="position:relative;height:8px;border-radius:4px;background:#262B31;margin:18px 0 8px"><div style="width:33%;height:8px;border-radius:4px;background:#B8F26A"></div><div style="position:absolute;left:calc(33% - 12px);top:-8px;width:24px;height:24px;border-radius:50%;background:#fff;border:5px solid #B8F26A"></div></div>

<div style="margin-top:22px;font:700 18px 'Inter Tight',${F()}sans-serif">${t('Lead pairs', '带单币对')}</div>
${[['btc', 'BTCUSDT', 1], ['eth', 'ETHUSDT', 1], ['sol', 'SOLUSDT', 0]].map(([c, p, on]) => `<div class="row" style="gap:12px;padding:14px 0;border-bottom:1px solid var(--ln)"><img src="${COIN(c)}" style="width:32px;height:32px"><span class="mono" style="flex:1;font-size:17px">${p} <span style="color:#6d747b;font-size:13px">${t('Perp', '永续')}</span></span>
<span style="width:52px;height:30px;border-radius:15px;background:${on ? '#B8F26A' : '#2a3036'};position:relative"><span style="position:absolute;top:3px;${on ? 'right:3px' : 'left:3px'};width:24px;height:24px;border-radius:50%;background:${on ? '#0B0E11' : '#8a9097'}"></span></span></div>`).join('')}
<div class="btn" style="background:#B8F26A;color:#0B0E11;margin-top:20px">${t('Save', '保存')}</div></div>`;

const inboxScreen = () => `<div class="sx row" style="gap:14px;margin:10px 0 14px">${i('caret-left', 'font-size:26px')}<span style="font:700 24px 'Inter Tight',${F()}sans-serif">${t('Notifications', '消息中心')}</span><span style="margin-left:auto;font-size:24px;color:#9aa1a8">${i('checks')}</span></div>
<div class="sx row" style="gap:22px;font:600 17px 'Inter Tight',${F()}sans-serif;color:#7E858C;border-bottom:1px solid var(--ln);padding-bottom:12px">${[t('Announcements', '公告'), t('System', '系统'), t('Market', '行情'), t('Trade', '交易')].map((x, k) => `<span style="position:relative;${k === 1 ? 'color:#fff' : ''}">${x}${k === 1 ? '<span style="position:absolute;left:0;right:0;bottom:-13px;height:3px;border-radius:2px;background:#B8F26A"></span>' : ''}</span>`).join('')}</div>
<div class="sx row" style="gap:8px;margin:14px 0 6px;flex-wrap:nowrap;overflow:hidden">${[t('All', '全部'), t('Security', '安全与认证'), t('Funds', '资金变动'), 'C2C', t('Rewards', '奖励与权益')].map((x, k) => `<span class="chip" style="white-space:nowrap;background:${k === 2 ? '#B8F26A' : '#1a1f24'};color:${k === 2 ? '#0B0E11' : '#9aa1a8'}">${x}</span>`).join('')}</div>
${[['arrow-down-left', '#2DBD85', t('Deposit successful', '充值成功'), '500.00 USDT · TRC20', '10:24', 1], ['arrow-up-right', '#B8F26A', t('Withdrawal completed', '提现完成'), '0.25 ETH · ERC20', '09:02', 1],
  ['shield-check', '#7EC25A', t('Deposit review completed', '充值风控处理完成'), t('Funds credited to your account', '资金已到账'), t('Yesterday', '昨天'), 0], ['arrow-down-left', '#2DBD85', t('Deposit successful', '充值成功'), '0.015 BTC · Bitcoin', 'Dec 12', 0],
  ['arrow-up-right', '#B8F26A', t('Withdrawal completed', '提现完成'), '1,200.00 USDT · TRC20', 'Dec 11', 0], ['arrow-down-left', '#2DBD85', t('Deposit successful', '充值成功'), '2.50 SOL · Solana', 'Dec 10', 0],
  ['shield-check', '#7EC25A', t('Deposit review completed', '充值风控处理完成'), t('Funds credited to your account', '资金已到账'), 'Dec 9', 0]]
  .map(([ic, c, h, b, tm, un]) => `<div class="sx row" style="gap:14px;padding:16px 22px;border-bottom:1px solid var(--ln);align-items:flex-start"><div style="width:44px;height:44px;border-radius:14px;background:${c}1f;display:flex;align-items:center;justify-content:center">${i(ic, `font-size:24px;color:${c}`, 'ph-bold')}</div>
<div style="flex:1"><div class="row" style="gap:8px;font:600 18px 'Inter Tight',${F()}sans-serif">${h}${un ? '<span style="width:8px;height:8px;border-radius:50%;background:#B8F26A"></span>' : ''}</div><div class="sm" style="margin-top:4px">${b}</div></div><span class="sm mono" style="font-size:13px">${tm}</span></div>`).join('')}`;

const orderScreen = () => `${pairHead()}<div class="sx">
<div class="seg" style="margin-bottom:12px"><div class="on" style="background:#2DBD85;color:#fff">${t('Open', '开仓')}</div><div>${t('Close', '平仓')}</div></div>
<div class="row" style="gap:8px;margin-bottom:12px"><span class="chip" style="background:#1e2429;color:#fff">${t('Cross', '全仓')}</span><span class="chip" style="background:#1e2429;color:#fff">20x</span><span class="chip" style="background:#1e2429;color:#fff;margin-left:auto">${t('Limit', '限价')} ${i('caret-down')}</span></div>
<div class="inp" style="margin-bottom:10px"><span class="sm">${t('Price', '价格')}</span><span class="mono" style="font-size:18px">44,600.0</span></div>
<div class="inp" style="margin-bottom:10px;border-color:#B8F26A;background:rgba(184,242,106,.06)"><span class="sm" style="color:#B8F26A">${t('Cost value', '成本价值')}</span><span class="mono" style="font-size:18px">1,000 <span style="color:#7E858C">USDT</span></span></div>
<div style="position:relative;height:6px;border-radius:3px;background:#262B31;margin:16px 0 18px"><div style="width:40%;height:6px;border-radius:3px;background:#B8F26A"></div>${[0, 25, 50, 75, 100].map(p => `<span style="position:absolute;left:calc(${p}% - 6px);top:-4px;width:14px;height:14px;border-radius:4px;transform:rotate(45deg);background:${p <= 40 ? '#B8F26A' : '#262B31'};border:2px solid #0A0C0E"></span>`).join('')}</div>
<div class="row" style="justify-content:space-between" ><span class="sm">${t('Position size', '持仓量')}</span><span class="mono" style="font-size:15px">20,000 USDT</span></div>
<div class="row" style="justify-content:space-between;margin:8px 0 16px"><span class="sm">${t('Available', '可用')}</span><span class="mono" style="font-size:15px">4,812.33 USDT</span></div>
<div class="btn" style="background:#2DBD85;color:#fff;margin-bottom:10px">${t('Buy / Long', '买入/做多')}</div><div class="btn" style="background:#F6465D;color:#fff">${t('Sell / Short', '卖出/做空')}</div>
<div class="row" style="gap:20px;margin:20px 0 12px;font:600 16px 'Inter Tight',${F()}sans-serif;color:#7E858C"><span style="color:#fff">${t('Positions', '持仓')} (1)</span><span>${t('Orders', '委托')} (0)</span><span>${t('Assets', '资产')}</span></div>
<div style="background:var(--s1);border:1px solid var(--ln);border-radius:16px;padding:14px"><div class="row" style="justify-content:space-between"><span class="row" style="gap:8px;font:700 16px 'Inter Tight'">BTCUSDT <span class="chip" style="padding:3px 7px;font-size:12px;background:rgba(45,189,133,.14);color:#2DBD85">${t('Long', '多')} 20x</span></span><span class="mono" style="color:#2DBD85;font-size:15px">+23.26 USDT</span></div>
<div class="row" style="justify-content:space-between;margin-top:10px">${[[t('Size', '持仓量'), '4,438 USDT'], [t('Entry', '开仓价'), '44,380.0'], [t('Liq.', '强平价'), '42,338.5']].map(([a, b]) => `<div><div class="sm" style="font-size:13px">${a}</div><div class="mono" style="font-size:14px;margin-top:3px">${b}</div></div>`).join('')}</div></div></div>
${tabbar(t('Trade', '交易'))}`;

// ---------- slides ----------
// 1 cover
S.push(() => page(t('What\'s new in<br>the Hotcoin app', 'Hotcoin App<br>全新升级'), t('9 upgrades. Swipe through each one.', '9 项升级，左滑逐一查看。'),
  `${orb(-120, 760, 520, .45)}${orb(720, 520, 520, .45)}
<div class="layer lg1" style="left:150px;top:520px;width:780px;height:900px;transform:rotate(-4deg)"></div>
${phone(40, 470, tradfiScreen(), -9, .9)}${phone(570, 470, chartScreen(), 9, .9)}${phone(305, 430, tpslScreen())}`));

// 2 TradFi
S.push(() => page(t('TradFi now has<br>its own tab', 'TradFi 拥有<br>独立入口'), t('Spot and futures stay together under Trade.', '数字资产现货和合约统一在「交易」。'),
  `${orb(-140, 640, 560, .45)}<div class="layer lg2" style="left:120px;top:470px;width:560px;height:900px;transform:rotate(-5deg)"></div>
${phone(170, 430, tradfiScreen())}
<div class="co" style="left:520px;top:1030px;width:500px;padding:22px 26px;display:flex;justify-content:space-between;align-items:center">
${[['arrows-left-right', t('Trade', '交易')], ['globe-hemisphere-west', 'TradFi'], ['wallet', t('Assets', '资产')]].map(([ic, n]) => n === 'TradFi'
    ? `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;position:relative"><span style="position:absolute;top:-16px;right:-26px;font:700 13px 'JetBrains Mono';background:#B8F26A;color:#0B0E11;border-radius:6px;padding:3px 7px">NEW</span><div style="width:116px;height:76px;border-radius:24px;background:#B8F26A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 50px rgba(184,242,106,.55)">${fi(ic, 'font-size:44px;color:#0B0E11')}</div><span style="font:700 22px 'Inter Tight';color:#B8F26A">${n}</span></div>`
    : `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;color:#7d848c">${i(ic, 'font-size:40px;height:76px;display:flex;align-items:center')}<span style="font:500 20px 'Inter Tight',${F()}sans-serif">${n}</span></div>`).join('')}</div>
<div class="cow" style="left:590px;top:540px;width:440px;padding:24px 26px 12px">
<div class="lbl" style="color:#3E7A22;margin-bottom:4px">${t('TradFi markets', 'TradFi 市场')}</div>
${[['coins', t('Commodity perps', '商品永续'), t('Gold, silver, oil and more', '黄金、白银、原油等')], ['buildings', t('Stock perps', '股票永续'), t('Stock futures', '股票合约')], ['chart-line-up', t('Stock spot', '股票现货'), t('Stocks on spot', '股票现货交易')]]
  .map(([ic, n, d], k) => `<div class="row" style="gap:18px;padding:14px 0;${k ? 'border-top:1px solid rgba(11,14,17,.07)' : ''}"><div class="tile" style="width:68px;height:68px;background:#0B0E11">${fi(ic, 'font-size:36px;color:#B8F26A')}</div>
<div><div style="font:700 26px 'Inter Tight',${F()}sans-serif">${n}</div><div style="font:500 18px 'Inter Tight',${F()}sans-serif;color:#6B7178;margin-top:3px">${d}</div></div></div>`).join('')}</div>`));

// 3 TP/SL
S.push(() => page(t('Set TP/SL by PnL,<br>ROI or price change', '止盈止损可按盈亏、<br>收益率或涨跌幅设置'), t('For the full position or just part of it.', '全部仓位和部分仓位分别管理。'),
  `${orb(700, 560, 520, .45)}${orb(-160, 1000, 420, .35)}<div class="layer lg1" style="left:110px;top:480px;width:560px;height:900px;transform:rotate(-5deg)"></div>
${phone(110, 430, tpslScreen())}
<div class="co" style="left:470px;top:640px;width:540px;padding:28px 28px 30px">
<div class="lbl">${t('Take profit by', '止盈方式')}</div>
<div style="display:flex;gap:8px;margin-top:16px;background:#06080A;border:1px solid #23282E;border-radius:18px;padding:6px">${[['currency-dollar', t('PnL', '盈亏')], ['percent', t('ROI', '收益率')], ['trend-up', t('Price %', '涨跌幅')]].map(([ic, n], k) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 4px;border-radius:13px;${k === 1 ? 'background:#B8F26A;color:#0B0E11' : 'color:#8a9097'}">${(k === 1 ? fi : i)(ic, 'font-size:38px')}<span style="font:700 21px 'Inter Tight',${F()}sans-serif">${n}</span></div>`).join('')}</div>
<div class="row" style="justify-content:space-between;margin-top:20px"><span style="font:500 20px 'Inter Tight',${F()}sans-serif;color:#8a9097">${t('Trigger at', '触发收益率')}</span><span class="mono" style="font-size:48px;font-weight:700;color:#2DBD85">+25%</span></div></div>
<div class="cow" style="left:540px;top:1000px;width:460px;padding:22px">
<div class="lbl" style="color:#3E7A22;margin:0 0 14px 4px">${t('Applies to', '适用于')}</div>
<div class="row" style="gap:12px">${[['stack', t('Full position', '全部仓位'), 1], ['stack-minus', t('Partial position', '部分仓位'), 0]].map(([ic, n, on]) => `<div style="flex:1;border-radius:20px;padding:18px 16px;${on ? 'background:#0B0E11;color:#fff' : 'background:rgba(11,14,17,.05);color:#0B0E11'}">
${fi(ic, `font-size:38px;color:${on ? '#B8F26A' : '#3E7A22'}`)}<div style="font:700 22px 'Inter Tight',${F()}sans-serif;margin-top:10px">${n}</div></div>`).join('')}</div></div>`));

// 4 Add preview
S.push(() => page(t('See your new entry and<br>liq. price before you add', '加仓前预览<br>开仓均价和强平价'), t('Type an amount, check the numbers, then confirm.', '输入数量，确认数据后再提交。'),
  `${orb(-140, 560, 540, .45)}${orb(760, 1020, 400, .35)}<div class="layer lg2" style="left:410px;top:480px;width:560px;height:900px;transform:rotate(5deg)"></div>
${phone(440, 430, addScreen())}
<div class="co" style="left:60px;top:700px;width:560px;padding:28px 30px">
<div class="row" style="gap:16px"><div class="tile" style="width:60px;height:60px;border-radius:18px;background:#B8F26A">${fi('calculator', 'font-size:34px;color:#0B0E11')}</div><span class="lbl">${t('Preview before you add', '加仓预览')}</span></div>
${[[t('Avg entry price', '开仓均价'), '45,020.0', '44,884.2'], [t('Liquidation price', '强平价'), '42,949.1', '42,819.5']].map(([a, b, c]) => `<div style="padding:20px 0 4px"><div style="font:500 20px 'Inter Tight',${F()}sans-serif;color:#8a9097;margin-bottom:8px">${a}</div>
<div class="row mono" style="gap:14px;font-size:26px"><span style="color:#6d747b;text-decoration:line-through">${b}</span>${i('arrow-right', 'color:#B8F26A;font-size:26px', 'ph-bold')}<b style="font-size:38px;color:#fff">${c}</b></div></div>`).join('')}</div>`));

// 5 chart gap
S.push(() => { const c = chartSvg(420, 440, .16, 17);
  return page(t('See how far any price is<br>from now, in %', '移动十字线<br>直接看价差比例'), t('Move the chart crosshair to any level.', '在 K 线上移动十字线即可查看。'),
    `${orb(-140, 600, 540, .45)}${orb(760, 1040, 400, .35)}<div class="layer lg1" style="left:420px;top:480px;width:560px;height:900px;transform:rotate(5deg)"></div>
${phone(440, 430, chartScreen())}
<div class="co" style="left:60px;top:760px;width:500px;padding:30px">
<div class="row" style="gap:16px"><div class="tile" style="width:60px;height:60px;border-radius:18px;background:#B8F26A">${i('crosshair-simple', 'font-size:34px;color:#0B0E11', 'ph-bold')}</div><span class="lbl">${t('Crosshair at', '十字线价格')} ${c.fmt}</span></div>
<div class="mono" style="font-size:88px;font-weight:700;color:#B8F26A;margin-top:12px;letter-spacing:-2px">${c.pct >= 0 ? '+' : ''}${c.pct.toFixed(2)}%</div>
<div style="font:500 22px 'Inter Tight',${F()}sans-serif;color:#8a9097">${t('from the current price', '相对当前价格')} <span class="mono" style="color:#fff">${c.last}</span></div></div>`); });

// 6 Card 3.0
S.push(() => {
  const face = (dark, net, via, rot, x, y, z) => `<div style="position:absolute;left:${x}px;top:${y}px;width:620px;height:390px;border-radius:34px;transform:rotate(${rot}deg);z-index:${z};overflow:hidden;
background:${dark ? 'linear-gradient(140deg,#262c32,#0B0E11 60%,#15191c)' : 'linear-gradient(140deg,#D6F99F,#9BDB62 55%,#6FB44B)'};box-shadow:0 60px 100px -25px rgba(11,14,17,.5),inset 0 1px 0 rgba(255,255,255,.3)">
<canvas class="orb" width="120" height="120" style="right:-120px;top:-150px;width:480px;height:480px;opacity:${dark ? .35 : .4}"></canvas>
<div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.30),rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,.12))"></div>
<img src="${dark ? LOGO_W : LOGO_B}" style="position:absolute;${dark ? 'left' : 'right'}:42px;top:40px;height:38px">
${dark ? fi('contactless-payment', 'position:absolute;right:44px;top:38px;font-size:44px;color:#B8F26A') : ''}
<div style="position:absolute;${dark ? 'left' : 'right'}:42px;top:150px;width:82px;height:62px;border-radius:12px;background:linear-gradient(135deg,#efe6b8,#b3a465 55%,#d8cc8e);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)"><div style="position:absolute;inset:14px 0;border-top:1px solid rgba(0,0,0,.25);border-bottom:1px solid rgba(0,0,0,.25)"></div><div style="position:absolute;left:30px;top:0;bottom:0;border-left:1px solid rgba(0,0,0,.25)"></div></div>
${dark ? '<div class="mono" style="position:absolute;left:42px;bottom:44px;font-size:24px;letter-spacing:3px;color:rgba(255,255,255,.75)">•••• 2026</div>' : ''}
<div style="position:absolute;right:42px;bottom:34px;text-align:right;color:${dark ? '#fff' : '#0B0E11'}"><div style="font:800 38px 'Inter Tight'">${net}</div><div style="font:500 18px 'Inter Tight';opacity:.7">${via}</div></div></div>`;
  const st = (net, via, on, dark, k) => `<div class="row" style="gap:20px;padding:20px 0;${k ? 'border-top:1px solid rgba(11,14,17,.07)' : ''}">
<div style="width:92px;height:60px;border-radius:12px;flex:none;position:relative;overflow:hidden;background:${dark ? 'linear-gradient(140deg,#2a3036,#0B0E11)' : 'linear-gradient(140deg,#D6F99F,#7EC25A)'};box-shadow:0 8px 18px -6px rgba(11,14,17,.35)"><div style="position:absolute;left:10px;top:20px;width:20px;height:15px;border-radius:4px;background:linear-gradient(135deg,#efe6b8,#b3a465)"></div></div>
<div style="width:190px;flex:none"><div style="font:800 26px 'Inter Tight'">${net}</div><div style="font:500 17px 'Inter Tight';color:#6B7178;margin-top:2px">${via}</div></div>
<div style="flex:1"><div class="row" style="gap:6px">${[0, 1, 2].map(q => `<div style="flex:1;height:12px;border-radius:6px;background:${q <= on ? '#7EC25A' : '#E4E7EA'}"></div>`).join('')}</div>
<div class="row" style="justify-content:space-between;margin-top:10px;font:600 17px 'Inter Tight',${F()}sans-serif">${[t('Review', '审核'), t('Documents', '补件'), t('Activated', '开卡')].map((x, q) => `<span style="color:${q <= on ? '#0B0E11' : '#A0A6AC'}">${x}</span>`).join('')}</div></div>
<span style="flex:none;display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:12px;font:700 18px 'Inter Tight',${F()}sans-serif;${on === 2 ? 'background:#B8F26A;color:#0B0E11' : 'background:#FFF4DC;color:#9A6A00'}">${on === 2 ? fi('check-circle', 'font-size:22px') : fi('clock', 'font-size:22px')}${on === 2 ? t('Active', '已开卡') : t('In review', '审核中')}</span></div>`;
  return page(t('Hotcoin Card 3.0:<br>Mastercard + Visa', 'Hotcoin Card 3.0<br>Mastercard + Visa'), t('One application. Track each card\'s progress.', '共用申请入口，两张卡进度分别可查。'),
    `${orb(640, 440, 560, .45)}${orb(-160, 800, 460, .35)}
${face(false, 'Visa', 'by Wasabi', 7, 380, 520, 2)}${face(true, 'Mastercard', 'by Dogpay', -6, 80, 600, 3)}
<div class="cow" style="left:70px;right:70px;top:1060px;padding:6px 32px;z-index:5">${st('Mastercard', 'by Dogpay', 0, 1, 0)}${st('Visa', 'by Wasabi', 2, 0, 1)}</div>`);
});

// 7 lead traders
S.push(() => page(t('Lead traders: set your<br>profit share and pairs', '带单员可调整<br>分润比例和带单币对'), t('Pairs you lead get a badge on trade and chart pages.', '交易页和 K 线页会标出正在带单的币对。'),
  `${orb(-140, 560, 540, .45)}${orb(760, 1040, 400, .35)}<div class="layer lg1" style="left:410px;top:480px;width:560px;height:900px;transform:rotate(5deg)"></div>
${phone(440, 590, leadScreen())}
<div class="co" style="left:60px;top:540px;width:520px;padding:26px 28px">
<div class="lbl" style="margin-bottom:16px">${t('On the trade page', '交易页')}</div>
<div class="row" style="gap:18px"><img src="${COIN('btc')}" style="width:72px;height:72px"><div><div style="font:800 34px 'Inter Tight'">BTCUSDT</div><div class="row" style="gap:8px;margin-top:8px"><span style="font:600 16px 'Inter Tight',${F()}sans-serif;background:#1e2429;color:#9aa1a8;border-radius:8px;padding:5px 10px">${t('Perp', '永续')}</span>
<span style="font:700 18px 'Inter Tight',${F()}sans-serif;background:#B8F26A;color:#0B0E11;border-radius:8px;padding:5px 12px;display:inline-flex;gap:6px;align-items:center">${fi('crown-simple')} ${t('Leading', '带单中')}</span></div></div></div></div>
<div class="cow" style="left:80px;top:1000px;width:440px;padding:24px 28px 30px">
<div class="row" style="gap:16px"><div class="tile" style="width:64px;height:64px;background:#0B0E11">${fi('hand-coins', 'font-size:34px;color:#B8F26A')}</div><div><div class="lbl" style="color:#3E7A22">${t('Profit share', '分润比例')}</div><div class="mono" style="font-size:52px;font-weight:700;line-height:1.05">10%</div></div></div>
<div style="position:relative;height:12px;border-radius:6px;background:#E4E7EA;margin-top:22px"><div style="width:33%;height:12px;border-radius:6px;background:#7EC25A"></div><div style="position:absolute;left:calc(33% - 16px);top:-10px;width:32px;height:32px;border-radius:50%;background:#fff;border:7px solid #7EC25A;box-shadow:0 4px 10px rgba(11,14,17,.2)"></div></div></div>`));

// 8 privacy
S.push(() => {
  const ghost = (x, rot, ic, name) => `<div style="position:absolute;left:${x}px;top:560px;width:360px;height:720px;transform:rotate(${rot}deg);z-index:2">
<div class="row" style="gap:10px;margin-bottom:14px;font:600 22px 'Inter Tight';color:#6B7178"><div style="width:40px;height:40px;border-radius:11px;background:#E7EAEC;display:flex;align-items:center;justify-content:center">${fi(ic, 'font-size:24px;color:#9aa0a6')}</div>${name}</div>
<div style="height:640px;border-radius:44px;background:linear-gradient(180deg,#F5F6F7,#E9ECEE);border:1px solid #fff;box-shadow:0 40px 70px -30px rgba(11,14,17,.25);padding:40px 30px">
${[1, 2, 3, 4, 5, 6].map(k => `<div style="height:${k === 1 ? 26 : 16}px;width:${[70, 90, 60, 85, 50, 75][k - 1]}%;border-radius:8px;background:#DADEE1;margin-bottom:26px"></div>`).join('')}</div></div>`;
  return page(t('Blur your balance when<br>you switch apps', '切换 App 时<br>自动遮罩资产'), t('Hotcoin hides your screen in the app switcher.', '切到后台时自动遮住页面，余额不外露。'),
    `${orb(-160, 520, 520, .4)}${orb(760, 520, 480, .4)}
${ghost(-170, -2, 'note', t('Notes', '备忘录'))}${ghost(890, 2, 'camera', t('Camera', '相机'))}
<div style="position:absolute;left:300px;top:470px;width:480px;z-index:4">
<div class="row" style="gap:12px;margin-bottom:16px;justify-content:center;font:700 26px 'Inter Tight'"><div style="width:48px;height:48px;border-radius:13px;background:#0B0E11;display:flex;align-items:center;justify-content:center"><img src="${SYM_W}" style="height:26px"></div>Hotcoin</div>
<div style="position:relative;height:800px;border-radius:52px;overflow:hidden;background:#0A0C0E;box-shadow:0 70px 120px -30px rgba(11,14,17,.5),0 0 0 1px rgba(11,14,17,.1)">
<div style="position:absolute;inset:0;padding:70px 34px;filter:blur(11px) brightness(1.25);color:#fff;background:linear-gradient(180deg,#111519,#0A0C0E)">
<div style="font:500 22px 'Inter Tight';color:#8A9097">${t('Total assets (USDT)', '总资产 (USDT)')}</div><div class="mono" style="font-size:54px;font-weight:700;margin-top:12px">128,406.52</div><div class="mono" style="font-size:24px;color:#2DBD85;margin-top:8px">+2,318.40</div>
<div style="margin:26px -10px 0">${area(420, 170, 3)}</div>
<div class="row" style="gap:10px;margin-top:22px">${['#B8F26A', '#2a3036', '#2a3036', '#2a3036'].map(c => `<div style="flex:1;height:46px;border-radius:12px;background:${c}"></div>`).join('')}</div>
${['btc', 'eth', 'sol', 'usdt'].map((c, k) => `<div class="row" style="gap:14px;margin-top:30px"><img src="${COIN(c)}" style="width:46px;height:46px"><div style="flex:1"><div style="width:${[60, 70, 50, 65][k]}%;height:20px;border-radius:6px;background:#3a4047"></div><div style="width:40%;height:14px;border-radius:5px;background:#2a3036;margin-top:8px"></div></div><div style="width:110px;height:22px;border-radius:6px;background:${k === 2 ? '#F6465D' : '#2DBD85'};opacity:.8"></div></div>`).join('')}</div>
<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,14,17,0),rgba(11,14,17,.25));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px">
<div style="width:140px;height:140px;border-radius:42px;background:#B8F26A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 80px rgba(184,242,106,.6)">${fi('lock-simple', 'font-size:70px;color:#0B0E11')}</div>
<div class="row" style="gap:10px;font:700 26px 'Inter Tight',${F()}sans-serif;color:#fff">${i('eye-slash', 'font-size:30px;color:#B8F26A', 'ph-bold')}${t('Balance hidden', '资产已隐藏')}</div></div></div></div>`);
});

// 9 inbox
S.push(() => page(t('Your inbox,<br>now sorted', '站内信<br>分类更清晰'), t('Deposits and withdrawals now sit under Funds.', '充值提现统一归入「资金变动」。'),
  `${orb(700, 560, 520, .45)}${orb(-160, 1000, 420, .35)}<div class="layer lg2" style="left:110px;top:480px;width:560px;height:900px;transform:rotate(-5deg)"></div>
${phone(110, 590, inboxScreen())}
<div class="co" style="left:500px;top:560px;width:510px;padding:26px 28px">
<div class="lbl" style="margin-bottom:6px">${t('New folders', '新分类')}</div>
${[['shield-check', t('Security & verification', '安全与认证'), t('Logins, KYC, 2FA', '登录、KYC、双重验证')], ['arrows-down-up', t('Funds', '资金变动'), t('Deposits and withdrawals', '充值与提现')], ['gift', t('Rewards & perks', '奖励与权益'), t('Vouchers, airdrops, VIP', '卡券、空投、VIP')], ['megaphone', t('Promotions', '活动福利'), t('Events and campaigns', '活动与福利')]]
  .map(([ic, n, d], k) => `<div class="row" style="gap:18px;padding:15px 0;${k ? 'border-top:1px solid #20252B' : ''}"><div class="tile" style="width:64px;height:64px;background:${k === 1 ? '#B8F26A' : 'rgba(184,242,106,.12)'}">${fi(ic, `font-size:34px;color:${k === 1 ? '#0B0E11' : '#B8F26A'}`)}</div>
<div><div style="font:700 25px 'Inter Tight',${F()}sans-serif">${n}</div><div style="font:500 18px 'Inter Tight',${F()}sans-serif;color:#8a9097;margin-top:3px">${d}</div></div></div>`).join('')}</div>`));

// 10 cost value
S.push(() => page(t('"Margin" is now<br>"Cost value"', '「保证金」更名为<br>「成本价值」'), t('In the futures order panel. Units follow your order mode.', '合约下单面板，持仓量单位跟随下单方式。'),
  `${orb(-140, 560, 540, .45)}${orb(760, 1040, 400, .35)}<div class="layer lg1" style="left:410px;top:480px;width:560px;height:900px;transform:rotate(5deg)"></div>
${phone(440, 560, orderScreen())}
<div class="co" style="left:60px;top:560px;width:520px;padding:26px 26px 20px">
<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="lbl">${t('Order mode', '下单方式')}</span><span class="row" style="gap:8px;font:600 17px 'Inter Tight',${F()}sans-serif"><span style="color:#6d747b;text-decoration:line-through">${t('Margin', '保证金')}</span>${i('arrow-right', 'color:#B8F26A', 'ph-bold')}<span style="color:#B8F26A">${t('Cost value', '成本价值')}</span></span></div>
${[['coin', t('Quantity (BTC)', '数量 (BTC)'), '0.448 BTC'], ['scales', t('Contract value', '合约价值'), '20,000 USDT'], ['wallet', t('Cost value', '成本价值'), '1,000 USDT'], ['stack', t('Quantity (Cont)', '数量 (张)'), '448 Cont']]
  .map(([ic, n, ex], k) => `<div class="row" style="gap:14px;padding:16px 16px;margin-top:8px;border-radius:16px;${k === 2 ? 'background:rgba(184,242,106,.10);border:1.5px solid #B8F26A' : 'border:1px solid #20252B'}"><div class="tile" style="width:52px;height:52px;border-radius:15px;background:${k === 2 ? '#B8F26A' : 'rgba(255,255,255,.05)'}">${(k === 2 ? fi : i)(ic, `font-size:30px;color:${k === 2 ? '#0B0E11' : '#8a9097'}`)}</div>
<span style="flex:1;font:${k === 2 ? 700 : 600} 22px 'Inter Tight',${F()}sans-serif;color:${k === 2 ? '#fff' : '#9aa1a8'}">${n}</span><span class="mono" style="font-size:16px;color:#6d747b">${ex}</span>${k === 2 ? fi('check-circle', 'font-size:28px;color:#B8F26A') : ''}</div>`).join('')}</div>`));

// ---------- trading bots (Post 4): futures Martingale, from the 合约马丁格尔机器人 PRD ----------
// Defaults from the PRD: add every 0.5% adverse move, 1% take profit per round, 5x leverage, 8 max adds, infinite cycles,
// start immediately, stop loss optional (1 to 99%). USDT perps only. Leverage colours: <=5x green, 6-20x yellow, >20x red.
const BOTTAG = () => t('TRADING BOTS', '交易机器人');
const field = (label, val, unit, hi) => `<div class="inp" style="margin-bottom:9px;${hi ? 'border-color:#B8F26A;background:rgba(184,242,106,.06)' : ''}"><span class="sm" style="${hi ? 'color:#B8F26A' : ''}">${label}</span><span class="mono" style="font-size:18px">${val} <span style="color:#7E858C">${unit}</span></span></div>`;
const botScreen = () => `<div class="sx row" style="gap:14px;margin:10px 0 14px">${i('caret-left', 'font-size:26px')}<span style="font:700 24px 'Inter Tight',${F()}sans-serif">${t('Trading bots', '交易机器人')}</span><span style="margin-left:auto;font-size:24px;color:#9aa1a8">${i('question')}</span></div>
<div class="sx row" style="gap:22px;font:600 17px 'Inter Tight',${F()}sans-serif;color:#7E858C;border-bottom:1px solid var(--ln);padding-bottom:12px"><span>${t('Futures grid', '合约网格')}</span>
<span style="position:relative;color:#fff">${t('Futures Martingale', '合约马丁格尔')}<span style="position:absolute;right:-34px;top:-12px;font:700 10px 'JetBrains Mono';background:#B8F26A;color:#0B0E11;border-radius:4px;padding:2px 4px">NEW</span><span style="position:absolute;left:0;right:0;bottom:-13px;height:3px;border-radius:2px;background:#B8F26A"></span></span></div>
<div class="sx row" style="gap:10px;margin:14px 0 12px"><img src="${COIN('btc')}" style="width:30px;height:30px"><span style="font:700 19px 'Inter Tight'">BTCUSDT</span><span class="chip" style="padding:3px 7px;font-size:12px;background:#1e2429;color:#9aa1a8">${t('Perp', '永续')}</span><span class="mono" style="margin-left:auto;font-size:16px">44,612.6</span></div>
<div class="sx"><div class="seg" style="margin-bottom:12px"><div class="on" style="background:#2DBD85;color:#fff">${t('Long', '做多')}</div><div>${t('Short', '做空')}</div></div>
${field(t('Add every (drop)', '跌多少加仓'), '0.5', '%', 1)}${field(t('Take profit per round', '单周期止盈目标'), '1', '%', 1)}
<div class="row" style="gap:9px;margin-bottom:9px"><div class="inp" style="flex:1"><span class="sm">${t('Leverage', '杠杆')}</span><span class="chip" style="background:rgba(45,189,133,.16);color:#2DBD85">5x</span></div><div class="inp" style="flex:1"><span class="sm">${t('Max adds', '最大加仓次数')}</span><span class="mono" style="font-size:18px">8</span></div></div>
${field(t('Initial order margin', '初始订单保证金'), '20', 'USDT')}${field(t('Add order margin', '加仓单保证金'), '20', 'USDT')}
<div style="background:var(--s1);border:1px solid var(--ln);border-radius:14px;padding:6px 14px;margin:4px 0 10px">${[[t('Cycles', '循环次数'), t('Infinite', '无限循环')], [t('Start', '开始条件'), t('Immediately', '立即触发')], [t('Stop loss', '止损条件'), t('Not set', '未设置')]].map(([a, b], k) => `<div class="row" style="justify-content:space-between;padding:9px 0;${k ? 'border-top:1px solid var(--ln)' : ''}"><span class="sm">${a}</span><span style="font:600 15px 'Inter Tight',${F()}sans-serif">${b} ${i('caret-right', 'font-size:13px;color:#7E858C')}</span></div>`).join('')}</div>
<div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="sm">${t('Total margin', '总保证金')}</span><span class="mono" style="font-size:16px">180 USDT</span></div>
<div class="btn" style="background:#B8F26A;color:#0B0E11">${t('Preview orders', '预览订单')}</div></div>`;

// 11 bot hero: ASCII-art robot (original drawing, rasterised in the page and converted to characters)
const robotAscii = (cols = 112, fs = 12) => `<div style="position:relative;display:inline-block"><canvas id="rb" width="600" height="640" style="display:none"></canvas><canvas id="rm" width="600" height="640" style="display:none"></canvas>
<pre id="ascii" style="margin:0;font:800 ${fs}px/${fs}px 'JetBrains Mono',monospace;letter-spacing:0;white-space:pre"></pre></div>
<script>(function(){
const c=document.getElementById('rb').getContext('2d'),m=document.getElementById('rm').getContext('2d');
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
const shade=(x,y,w,h,a='#d8d8d8',b='#4a4a4a')=>{const g=c.createLinearGradient(x,y,x+w*.9,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
const glow=(f)=>{m.fillStyle='#fff';f(m);};
// antenna
c.strokeStyle='#6a6a6a';c.lineWidth=14;c.beginPath();c.moveTo(300,105);c.lineTo(300,40);c.stroke();
c.fillStyle='#fff';c.beginPath();c.arc(300,34,24,0,7);c.fill();glow(g=>{g.beginPath();g.arc(300,34,24,0,7);g.fill();});
// ears
c.fillStyle=shade(118,150,40,110);rr(c,118,160,44,100,16);c.fill();c.fillStyle=shade(438,150,40,110,'#cfcfcf','#444');rr(c,438,160,44,100,16);c.fill();
// head
c.fillStyle=shade(150,100,300,230);rr(c,150,100,300,230,70);c.fill();
// visor
c.fillStyle='#161616';rr(c,182,150,236,120,52);c.fill();
// eyes
[[245,210],[355,210]].forEach(([x,y])=>{c.fillStyle='#fff';rr(c,x-30,y-24,60,48,22);c.fill();glow(g=>{rr(g,x-30,y-24,60,48,22);g.fill();});});
// neck
c.fillStyle=shade(255,325,90,40,'#bdbdbd','#555');rr(c,255,322,90,44,14);c.fill();
// body
c.fillStyle=shade(140,360,320,270);rr(c,140,360,320,270,60);c.fill();
// chest screen with chart
c.fillStyle='#161616';rr(c,195,410,210,140,28);c.fill();
const pts=[[215,520],[250,500],[278,512],[310,470],[340,484],[385,430]];
c.strokeStyle='#fff';c.lineWidth=12;c.lineJoin='round';c.beginPath();pts.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
m.strokeStyle='#fff';m.lineWidth=12;m.lineJoin='round';m.beginPath();pts.forEach(([x,y],k)=>k?m.lineTo(x,y):m.moveTo(x,y));m.stroke();
// arms
c.fillStyle=shade(70,380,70,200);rr(c,72,385,62,200,31);c.fill();c.fillStyle=shade(466,380,70,200,'#d6d6d6','#444');rr(c,466,385,62,200,31);c.fill();
// buttons
[[230,590],[300,590],[370,590]].forEach(([x,y],k)=>{c.fillStyle=k===1?'#fff':'#3a3a3a';c.beginPath();c.arc(x,y,13,0,7);c.fill();if(k===1)glow(g=>{g.beginPath();g.arc(x,y,13,0,7);g.fill();});});
const W=600,H=640,cols=${cols},cw=W/cols,ch=cw*(1/0.6),rows=Math.floor(H/ch);
const im=c.getImageData(0,0,W,H).data,mm=m.getImageData(0,0,W,H).data;
const ramp=' .:-=+*#%@';const pal=['#6FB84C','#5AA63A','#46902C','#347420','#235614','#0B0E11'];
let html='';
for(let r=0;r<rows;r++){let line='';for(let k=0;k<cols;k++){let a=0,l=0,e=0,n=0;
 for(let yy=Math.floor(r*ch);yy<Math.floor((r+1)*ch);yy+=2)for(let xx=Math.floor(k*cw);xx<Math.floor((k+1)*cw);xx+=2){const q=(yy*W+xx)*4;a+=im[q+3]/255;l+=(im[q]+im[q+1]+im[q+2])/765;e+=mm[q+3]/255;n++;}
 a/=n;l/=n;e/=n;
 if(a<.35){line+=' ';continue;}
 if(e>.35){line+='<b style="color:#B8F26A;text-shadow:0 0 6px rgba(184,242,106,.9)">'+'@#%*'[(r+k)%4]+'</b>';continue;}
 const lum=l/a;const d=.5+.5*(1-lum);const chx=ramp[Math.min(9,Math.max(1,Math.round(d*9)))];
 const col=pal[Math.min(5,Math.floor((1-lum)*6))];line+='<span style="color:'+col+'">'+chx+'</span>';}
 html+=line+'\\n';}
document.getElementById('ascii').innerHTML=html;})();</script>`;
S.push(() => page(t('Futures Martingale bot:<br>set the rules, it trades', '合约马丁格尔机器人<br>设好规则，自动执行'), t('Now in Trading bots, next to Futures grid.', '现已上线交易机器人，与合约网格并列。'),
  `${orb(-160, 600, 560, .4)}${orb(720, 980, 460, .4)}
<img src="${U('art/ai/bot-wave-trim.png')}" style="position:absolute;left:50%;top:362px;height:425px;transform:translateX(-50%);z-index:3;filter:drop-shadow(0 30px 40px rgba(11,14,17,.18))">
${(() => {
  const G = '#2DBD85', L = '#B8F26A', INK = '#0B0E11', M = '#8A9097', DG = '#3E7A22';
  const mono = (x, y, txt, c = M, sz = 15, anc = 'middle', w = 600) => `<text x="${x}" y="${y}" text-anchor="${anc}" font-family="JetBrains Mono" font-weight="${w}" font-size="${sz}" fill="${c}">${txt}</text>`;
  // 1 adds on dips: price stepping down, an add at each -0.5%
  const dips = (() => { const pts = [[10, 18], [70, 30], [100, 24], [160, 46], [190, 40], [250, 64], [280, 58], [340, 84], [400, 80]]; const adds = [[70, 30, '-0.5%'], [160, 46, '-1.0%'], [250, 64, '-1.5%'], [340, 84, '-2.0%']];
    return `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${adds.map(([x, y, l]) => `<circle cx="${x}" cy="${y}" r="9" fill="${G}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Inter Tight" font-weight="800" font-size="15" fill="#fff">+</text>${mono(x, y - 16, l, DG, 13)}`).join('')}`; })();
  // 2 takes profit: dip then rise to dashed +1% target
  const tp = `<line x1="0" x2="410" y1="22" y2="22" stroke="${G}" stroke-width="2" stroke-dasharray="6 5"/>${mono(6, 16, t('TAKE PROFIT +1%', '止盈 +1%'), DG, 13, 'start', 700)}
<line x1="0" x2="410" y1="62" y2="62" stroke="${M}" stroke-width="1.5" stroke-dasharray="4 5"/>${mono(6, 80, t('avg entry', '开仓均价'), M, 13, 'start')}
<polyline points="10,48 70,66 120,84 170,90 230,70 290,48 350,22" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="350" cy="22" r="12" fill="${L}" stroke="${INK}" stroke-width="2"/><path d="M344 22l4 4 8-8" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
<rect x="364" y="34" width="44" height="24" rx="6" fill="${INK}"/>${mono(386, 51, t('SELL', '平仓'), L, 12, 'middle', 700)}`;
  // 3 runs on repeat: three rounds in a row, each closing at the target
  const loop = [0, 1, 2].map(k => { const x = k * 138; return `<polyline points="${x + 6},30 ${x + 40},70 ${x + 70},78 ${x + 104},30" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x + 104}" cy="30" r="8" fill="${L}" stroke="${INK}" stroke-width="2"/>${mono(x + 55, 100, t('ROUND ', '第 ') + (k + 1) + t('', ' 轮'), DG, 13, 'middle', 700)}${k < 2 ? `<path d="M${x + 114} 30 h16 m-6 -6 l6 6 l-6 6" fill="none" stroke="${M}" stroke-width="2.2"/>` : `<text x="${x + 126}" y="40" font-family="Inter Tight" font-weight="800" font-size="30" fill="${DG}">∞</text>`}`; }).join('');
  // 4 stays in limits: leverage gauge, add counter, stop loss line
  const lim = `<g><path d="M20 78 A42 42 0 0 1 104 78" fill="none" stroke="#E4E7EA" stroke-width="10" stroke-linecap="round"/><path d="M20 78 A42 42 0 0 1 50 41" fill="none" stroke="${G}" stroke-width="10" stroke-linecap="round"/><line x1="62" y1="78" x2="44" y2="50" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><circle cx="62" cy="78" r="6" fill="${INK}"/>${mono(62, 104, '5x', INK, 17, 'middle', 800)}</g>
<g transform="translate(150,0)">${Array.from({length: 8}, (_, k) => `<rect x="${k * 15}" y="${78 - (k + 1) * 6}" width="11" height="${(k + 1) * 6}" rx="2" fill="${k < 5 ? G : '#D5DADF'}"/>`).join('')}${mono(58, 104, t('MAX 8 ADDS', '最多 8 次'), INK, 13, 'middle', 700)}</g>
<g transform="translate(300,0)"><polyline points="0,30 30,44 60,40 100,66" fill="none" stroke="${INK}" stroke-width="3"/><line x1="0" x2="110" y1="74" y2="74" stroke="#F6465D" stroke-width="2.5" stroke-dasharray="6 4"/>${mono(55, 104, t('STOP LOSS', '止损'), '#F6465D', 13, 'middle', 700)}</g>`;
  const plates = [[dips, 'arrow-down-right', t('Adds on dips', '回调加仓'), t('Adds every 0.5% the price moves against you', '价格每反向波动 0.5%，自动加仓')],
    [tp, 'target', t('Takes profit', '自动止盈'), t('Closes the whole round once it is up 1%', '整轮收益达到 1%，自动全部平仓')],
    [loop, 'arrows-clockwise', t('Runs on repeat', '循环运行'), t('Starts a new round after every close', '每轮平仓后，自动开始下一轮')],
    [lim, 'shield-check', t('Stays in limits', '风险可控'), t('5x leverage, max 8 adds, optional stop loss', '5x 杠杆、最多加仓 8 次、可设止损')]];
  return plates.map(([g, ic, h, d], k) => `<div class="cow" style="left:${k % 2 ? 552 : 60}px;top:${k < 2 ? 790 : 1062}px;width:468px;height:252px;padding:18px 22px 18px;border-radius:30px">
<div style="background:linear-gradient(180deg,#F4F8EF,#EDF4E6);border-radius:18px;height:118px;padding:6px 8px"><svg width="410" height="108" style="display:block;overflow:visible">${g}</svg></div>
<div class="row" style="gap:12px;margin-top:14px"><div class="tile" style="width:44px;height:44px;border-radius:13px;background:#0B0E11">${i(ic, 'font-size:24px;color:#B8F26A', 'ph-bold')}</div><div style="font:800 25px 'Inter Tight',${F()}sans-serif">${h}</div></div>
<div style="font:500 17px/1.35 'Inter Tight',${F()}sans-serif;color:#5F656C;margin-top:8px">${d}</div></div>`).join('');
})()}`, BOTTAG()));

// 12 how a round works
S.push(() => {
  const P0 = 44600, step = .005, adds = 3; const P = [P0, ...Array.from({length: adds}, (_, k) => P0 * (1 - step * (k + 1)))];
  const avg = (n) => n / P.slice(0, n).reduce((a, p) => a + 1 / p, 0); const A = avg(P.length), TP = A * 1.01;
  const fmt = v => v.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const W = 840, H = 610, mn = 43700, mx = 44950; const y = v => 20 + (H - 40) * (1 - (v - mn) / (mx - mn));
  // price path: start at P0, dip through the add levels, rebound to TP
  const path = [[0, P0 + 40], [60, P0], [150, P[1] + 60], [200, P[1]], [260, P[1] + 90], [330, P[2]], [380, P[2] + 70], [450, P[3]], [490, P[3] - 60], [560, P[3] + 120], [640, A], [720, TP - 60], [770, TP]];
  const d = path.map(([x, v], k) => `${k ? 'L' : 'M'}${x},${y(v).toFixed(1)}`).join('');
  const marks = [[60, P[0], t('First order', '首单')], [200, P[1], t('Add 1', '加仓 1')], [330, P[2], t('Add 2', '加仓 2')], [450, P[3], t('Add 3', '加仓 3')]];
  return page(t('It adds as price dips<br>and exits at your target', '下跌时自动加仓<br>到达目标自动止盈'), t('Each add pulls your average entry closer to the price.', '每次加仓，开仓均价都更接近市价。'),
    `${orb(-160, 560, 520, .45)}${orb(760, 1000, 420, .35)}<div class="layer lg2" style="left:90px;top:470px;width:900px;height:800px;transform:rotate(-3deg)"></div>
<div class="ink" style="position:absolute;left:60px;top:450px;width:960px;height:820px;padding:36px 40px;z-index:4;border-radius:40px;background:linear-gradient(180deg,#161A1F,#0C0F12);box-shadow:0 60px 120px -20px rgba(11,14,17,.35)">
<div class="row" style="justify-content:space-between;margin-bottom:18px"><div class="row" style="gap:12px"><img src="${COIN('btc')}" style="width:40px;height:40px"><span style="font:700 26px 'Inter Tight';color:#fff">BTCUSDT · ${t('Long', '做多')} · 5x</span></div></div>
<svg width="${W + 40}" height="${H}" style="display:block;overflow:visible">
<line x1="0" x2="${W}" y1="${y(TP)}" y2="${y(TP)}" stroke="#B8F26A" stroke-width="2" stroke-dasharray="8 6"/><line x1="0" x2="${W}" y1="${y(A)}" y2="${y(A)}" stroke="#8C939B" stroke-width="1.6" stroke-dasharray="5 6"/>
<path d="${d}" fill="none" stroke="#E9ECEF" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
${marks.map(([x, v, l], k) => `<circle cx="${x}" cy="${y(v)}" r="11" fill="#2DBD85" stroke="#0C0F12" stroke-width="4"/><text x="${k ? x : x + 6}" y="${y(v) + 44}" text-anchor="${k ? 'middle' : 'end'}" font-family="Inter Tight" font-weight="700" font-size="19" fill="#2DBD85">${l}</text><text x="${k ? x : x + 6}" y="${y(v) + 68}" text-anchor="${k ? 'middle' : 'end'}" font-family="JetBrains Mono" font-size="16" fill="#8C939B">${fmt(v)}</text>`).join('')}
<circle cx="770" cy="${y(TP)}" r="13" fill="#B8F26A"/>
<text x="560" y="${y(TP) - 14}" text-anchor="end" font-family="JetBrains Mono" font-size="17" fill="#B8F26A">${t('Take profit', '止盈价')} ${fmt(TP)}</text>
<text x="560" y="${y(A) - 14}" text-anchor="end" font-family="JetBrains Mono" font-size="17" fill="#8C939B">${t('Avg entry', '开仓均价')} ${fmt(A)}</text>
</svg>
<div class="row" style="gap:14px;margin-top:8px;color:#8a9097;font:500 20px 'Inter Tight',${F()}sans-serif">${i('arrows-clockwise', 'font-size:26px;color:#B8F26A', 'ph-bold')}${t('With infinite cycles on, the next round starts after each close.', '开启无限循环时，每轮平仓后自动开启下一轮。')}</div>
<div style="font:500 16px 'Inter Tight',${F()}sans-serif;color:#5d646c;margin-top:8px">${t('Illustration with default settings (0.5% steps, equal margin per order).', '示意图，按默认参数（0.5% 间隔、每笔保证金相同）。')}</div></div>
<img src="${U('art/ai/bot-flag-trim.png')}" style="position:absolute;left:745px;top:880px;height:420px;z-index:6;filter:drop-shadow(0 30px 40px rgba(11,14,17,.18))">`, BOTTAG());
});

// 13 risk controls
const advScreen = () => `${botScreen()}<div class="dim"></div><div class="sheet"><div class="grab"></div>
<div style="font:700 22px 'Inter Tight',${F()}sans-serif;margin-bottom:14px">${t('Advanced settings', '高级设置')}</div>
${[[t('Cycles', '循环次数'), [t('Infinite', '无限循环'), t('Custom (1 to 999)', '自定义 (1~999)')], 0], [t('Start condition', '开始条件'), [t('Immediately', '立即触发'), t('Price trigger', '价格触发')], 0]].map(([h, opts, on]) => `<div class="sm" style="margin:6px 0 8px">${h}</div><div class="seg" style="margin-bottom:12px">${opts.map((o, k) => `<div class="${k === on ? 'on' : ''}">${o}</div>`).join('')}</div>`).join('')}
<div class="sm" style="margin:6px 0 8px">${t('Stop loss (1 to 99%)', '止损条件 (1~99%)')}</div>${field(t('Close the round at', '触发亏损'), '-8', '%', 1)}
<div class="btn" style="background:#B8F26A;color:#0B0E11;margin-top:8px">${t('Confirm', '确定')}</div></div>`;
S.push(() => page(t('Stop loss, cycles and<br>leverage warnings built in', '止损、循环次数<br>杠杆风险提示齐全'), t('Preview every order and the liquidation price first.', '提交前可预览全部订单和预估强平价。'),
  `${orb(700, 560, 520, .45)}${orb(-160, 1000, 420, .35)}<div class="layer lg1" style="left:110px;top:480px;width:560px;height:900px;transform:rotate(-5deg)"></div>
${phone(110, 430, advScreen())}
<div class="co" style="left:480px;top:560px;width:540px;padding:26px 28px">
<div class="row" style="gap:16px;margin-bottom:14px"><div class="tile" style="width:60px;height:60px;border-radius:18px;background:#B8F26A">${fi('gauge', 'font-size:36px;color:#0B0E11')}</div><span class="lbl">${t('Leverage check', '杠杆提示')}</span></div>
${[['#2DBD85', '≤ 5x', t('Default zone', '默认区间')], ['#F0B90B', '6 to 20x', t('"Leverage is high"', '「当前杠杆偏高」')], ['#F6465D', '> 20x', t('"Liquidation risk"', '「强平风险」')]].map(([c, a, b], k) => `<div class="row" style="gap:16px;padding:14px 0;${k ? 'border-top:1px solid #20252B' : ''}"><span style="width:16px;height:16px;border-radius:50%;background:${c};box-shadow:0 0 16px ${c}"></span><span class="mono" style="font-size:28px;font-weight:700;width:150px;color:${c}">${a}</span><span style="font:600 21px 'Inter Tight',${F()}sans-serif;color:#cfd4d9">${b}</span></div>`).join('')}</div>
<img src="${U('art/ai/bot-shield-trim.png')}" style="position:absolute;right:14px;top:900px;height:430px;z-index:7;filter:drop-shadow(0 30px 40px rgba(11,14,17,.18))">
<div class="cow" style="left:70px;top:1150px;width:500px;padding:22px 24px;z-index:8">
<div class="row" style="gap:16px"><div class="tile" style="width:64px;height:64px;background:#0B0E11">${fi('shield-warning', 'font-size:36px;color:#B8F26A')}</div><div><div class="lbl" style="color:#3E7A22">${t('Stop loss', '止损')}</div><div style="font:700 24px/1.25 'Inter Tight',${F()}sans-serif;margin-top:4px">${t('Closes the round at your limit, before take profit', '达到止损即平仓，优先于止盈')}</div></div></div></div>`, BOTTAG()));

const [lang = 'en', scale = '2', only] = process.argv.slice(2);
L = lang;
fs.mkdirSync(DIR + 'out', {recursive: true});
const outDir = DIR + `rich-${L}/`;
fs.mkdirSync(outDir, {recursive: true});
const b = await chromium.launch();
for (let k = 0; k < S.length; k++) {
  if (only && !only.split(',').includes(String(k + 1))) continue;
  const f = DIR + `out/r-${L}-${k + 1}.html`;
  fs.writeFileSync(f, S[k]());
  const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: Number(scale)});
  await p.goto('file://' + f, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({path: outDir + `hotcoin-app-update-${String(k + 1).padStart(2, '0')}.png`});
  await p.close();
}
await b.close();
console.log('ok', L);
