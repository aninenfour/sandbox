// "Your reds & greens will open doors" meme, v2: same photo, richer card. 4:5 (1080x1350 @2x).
// The card looks like a printed photo card (paper grain, slight tilt, real shadow). The key is a metal key drawn in SVG
//   (brushed nickel, bevelled flat bow, keyway grooves, V-cut bitting). Its bitting follows the same candle series as
//   the chart, and each tooth tip carries a red or green enamel cap like its candle.
// Photo: Unsplash 8frruN2Ugtg (see render.mjs and hotcoin-tradfi/FOOTAGE_CREDITS.md).
// Run: PW_PATH=$(npm root -g)/playwright node social/meme-ups-downs/render-v2.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const G = '#17A86B', R = '#E5484D';

const closes = [50, 64, 52, 70, 57, 49, 66, 74, 60, 78, 68, 84, 72, 90];
const candles = closes.slice(1).map((c, i) => {
  const o = closes[i];
  return {o, c, h: Math.max(o, c) + 4 + (i % 3) * 2, l: Math.min(o, c) - 4 - ((i + 1) % 3) * 2};
});
const vMin = Math.min(...candles.map(k => k.l)), vMax = Math.max(...candles.map(k => k.h));

function chart(w, h) {
  const step = (w - 44) / candles.length, bw = step * 0.58;
  const y = v => h - 18 - (v - vMin) / (vMax - vMin) * (h - 34);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>
  <linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#1fc07c"/><stop offset=".55" stop-color="${G}"/><stop offset="1" stop-color="#0f8a56"/></linearGradient>
  <linearGradient id="cr" x1="0" x2="1"><stop offset="0" stop-color="#f26a6f"/><stop offset=".55" stop-color="${R}"/><stop offset="1" stop-color="#bf353a"/></linearGradient></defs>`;
  for (let g = 1; g <= 3; g++) s += `<line x1="12" x2="${w - 4}" y1="${(h - 18) * g / 4}" y2="${(h - 18) * g / 4}" stroke="#0B0E11" stroke-opacity=".08" stroke-width="1.5" stroke-dasharray="3 5"/>`;
  s += `<path d="M10 4 V${h - 10} H${w - 2}" fill="none" stroke="#2a2d30" stroke-width="2.5" stroke-linecap="round"/>`;
  candles.forEach((k, i) => {
    const x = 34 + i * step, up = k.c >= k.o;
    s += `<line x1="${x}" x2="${x}" y1="${y(k.h)}" y2="${y(k.l)}" stroke="${up ? '#0f8a56' : '#bf353a'}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<rect x="${x - bw / 2}" y="${y(Math.max(k.o, k.c))}" width="${bw}" height="${Math.max(5, Math.abs(y(k.o) - y(k.c)))}" rx="2.5" fill="url(#${up ? 'cg' : 'cr'})"/>`;
  });
  return s + '</svg>';
}

function key(w, h) {
  const cy = 96, top = 66, root = 112;
  const x0 = 214, x1 = w - 44;
  const n = candles.length, step = (x1 - 14 - x0) / n, flat = step * 0.34;
  const tooth = k => root + 8 + (Math.max(k.o, k.c) - vMin) / (vMax - vMin) * 58; // higher price, longer tooth
  const prof = [];
  for (let i = n - 1; i >= 0; i--) {
    const xc = x0 + 14 + step * (i + 0.5), y = tooth(candles[i]);
    prof.push([xc + flat / 2, y], [xc - flat / 2, y]);
  }
  const P = pts => pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  const blade = `M${x0} ${top} L${x1} ${top} L${w - 8} ${cy - 6} L${x1 + 6} ${root} L${x1 - 4} ${root + 6} L${P(prof)} L${x0 + 6} ${root + 8} L${x0} ${root + 8} Z`;
  // V-cut bevel shading on each tooth, plus a red/green enamel cap on its tip
  let bands = '';
  for (let i = 0; i < n; i++) {
    const k = candles[i], up = k.c >= k.o, xc = x0 + 14 + step * (i + 0.5), y = tooth(k);
    bands += `<rect x="${xc - step / 2}" y="${root + 2}" width="${step / 2}" height="80" fill="#ffffff" opacity=".22"/>`;
    bands += `<rect x="${xc}" y="${root + 2}" width="${step / 2}" height="80" fill="#000000" opacity=".12"/>`;
    bands += `<rect x="${xc - step / 2}" y="${y - 11}" width="${step}" height="14" fill="url(#${up ? 'ag' : 'ar'})"/>`;
  }
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
   <stop offset="0" stop-color="#fbfbfa"/><stop offset=".18" stop-color="#d9dcda"/><stop offset=".42" stop-color="#a7aba9"/>
   <stop offset=".55" stop-color="#eef0ee"/><stop offset=".78" stop-color="#9a9e9c"/><stop offset="1" stop-color="#6f7472"/></linearGradient>
  <linearGradient id="metalH" x1="0" y1="0" x2="1" y2="1">
   <stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#cfd2d0"/><stop offset=".6" stop-color="#9ea2a0"/><stop offset="1" stop-color="#5f6462"/></linearGradient>
  <linearGradient id="bowG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ebea"/><stop offset=".3" stop-color="#c3c6c4"/><stop offset=".5" stop-color="#eef0ef"/><stop offset=".72" stop-color="#b4b8b6"/><stop offset="1" stop-color="#8c908f"/></linearGradient>
  <linearGradient id="ag" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d7a4b"/><stop offset=".45" stop-color="#2ad08a"/><stop offset="1" stop-color="#0b6a41"/></linearGradient>
  <linearGradient id="ar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a92a2f"/><stop offset=".45" stop-color="#ff7378"/><stop offset="1" stop-color="#962227"/></linearGradient>
  <filter id="brush"><feTurbulence type="fractalNoise" baseFrequency=".02 .9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  <clipPath id="bladeClip"><path d="${blade}"/></clipPath>
  <filter id="sh" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="3" dy="10" stdDeviation="7" flood-color="#000" flood-opacity=".35"/></filter>
  </defs><g filter="url(#sh)">`;
  s += `<rect x="168" y="${cy - 24}" width="${x0 - 166}" height="48" rx="6" fill="url(#metal)" stroke="#5d6261" stroke-width="1.5"/>`;
  s += `<rect x="186" y="${cy - 30}" width="12" height="60" rx="4" fill="url(#metalH)" stroke="#5d6261" stroke-width="1.5"/>`;
  s += `<path d="${blade}" fill="url(#metal)" stroke="#555a59" stroke-width="1.6" stroke-linejoin="round"/>`;
  s += `<g clip-path="url(#bladeClip)">${bands}<rect x="${x0}" y="${root + 2}" width="${x1 - x0 + 40}" height="4" fill="#000" opacity=".18"/><rect x="${x0}" y="${top}" width="${w}" height="120" fill="#000" filter="url(#brush)"/></g>`;
  s += `<path d="M${x0 + 8} ${top + 14} H${x1 + 4}" stroke="#7b807e" stroke-width="5" stroke-linecap="round"/><path d="M${x0 + 8} ${top + 17} H${x1 + 4}" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.5" stroke-linecap="round"/>`;
  s += `<path d="M${x0 + 8} ${top + 32} H${x1 - 8}" stroke="#7b807e" stroke-width="4" stroke-linecap="round"/><path d="M${x0 + 8} ${top + 35} H${x1 - 8}" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>`;
  s += `<path d="M${x0 + 4} ${top + 3} H${x1}" stroke="#ffffff" stroke-opacity=".9" stroke-width="2"/>`;
  s += `<circle cx="104" cy="${cy}" r="86" fill="url(#metalH)" stroke="#555a59" stroke-width="1.6"/>`;
  s += `<circle cx="104" cy="${cy}" r="74" fill="url(#bowG)"/>`;
  s += `<circle cx="104" cy="${cy}" r="74" fill="#000" filter="url(#brush)"/>`;
  s += `<circle cx="104" cy="${cy}" r="74" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="2"/><circle cx="104" cy="${cy}" r="80" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
  s += `<circle cx="58" cy="${cy}" r="17" fill="#3c4140" stroke="#2a2e2d" stroke-width="1.5"/><circle cx="58" cy="${cy}" r="17" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="40 200" transform="rotate(120 58 ${cy})"/>`;
  s += `</g>`;
  return s + '</svg>';
}

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>`);

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=JetBrains+Mono:wght@600;700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#14181a}
.photo{position:absolute;left:-330px;top:-330px;width:1440px}
.wrap{position:absolute;left:506px;top:318px;width:540px;height:730px;transform:rotate(2.2deg)}
.card{position:absolute;inset:0;background:#f6f5f1;border-radius:6px;
 box-shadow:0 2px 3px rgba(0,0,0,.25),0 18px 30px rgba(0,0,0,.35),0 50px 90px rgba(0,0,0,.45);
 display:flex;flex-direction:column;align-items:center;padding:58px 30px 0;overflow:hidden}
.card::before{content:'';position:absolute;inset:0;background:url("${grain}");pointer-events:none}
.card::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 38%,rgba(0,0,0,0) 70%,rgba(0,0,0,.07) 100%);pointer-events:none}
.t{position:relative;font:900 34px 'Inter Tight';letter-spacing:1.5px;color:#111416;text-align:center}
.t span{color:${G}} .t i{font-style:normal;color:${R}}
.lab{position:relative;align-self:flex-start;margin:4px 0 0 26px;font:700 14px 'JetBrains Mono';letter-spacing:2px;color:#8f908c}
.sig{position:absolute;left:0;right:0;bottom:24px;text-align:center;font:700 13px 'JetBrains Mono';letter-spacing:1px;color:#8a8b88}
</style></head><body>
<img class="photo" src="file://${DIR}guy.jpg">
<div class="wrap"><div class="card">
 <p class="t">YOUR <i>REDS</i> &amp; <span>GREENS</span></p>
 <div style="height:30px;position:relative"></div>
 <div style="position:relative">${chart(470, 170)}</div>
 <p class="lab">PNL</p>
 <div style="height:44px"></div>
 <p class="t">WILL OPEN DOORS</p>
 <div style="height:18px"></div>
 <div style="position:relative">${key(480, 220)}</div>
 <p class="sig">@HotcoinGlobal</p>
</div></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/meme-v2.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + DIR + 'out/meme-v2.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(800);
await p.screenshot({path: DIR + 'hotcoin-meme-reds-greens-v2.png'});
await b.close();
console.log('done');
