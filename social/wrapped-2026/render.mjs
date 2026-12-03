// "2026, Wrapped. The Bitcoin edition." 9-slide carousel, 4:5 (1080x1350 @2x), film look: 35 mm frame with sprocket
//   holes and edge codes, heavy grain, halation glow, light leaks, dust, and a different art background per slide.
// Every number is real. Source: Binance BTC/USDT and ETH/USDT (data-api.binance.vision), checked Dec 3, 2026:
//   2026 YTD (Dec 31, 2025 close 87,648.22 to Dec 1, 2026 close 59,696.32): BTC -31.9%; ETH (2,971.64 to 1,663.52) -44.0%.
//   All-time high 126,199.63 on Oct 6, 2025; 423 days to Dec 3, 2026 (no higher high since).
//   2026 high 97,924.49 (Jan 14), low 55,130.00 (Nov 21): -43.7%.
//   Monthly (open to close): best Aug +25.0%, worst Nov -23.2%; Jan to Nov: 6 red months, 5 green; Dec month to date.
//   Monthly closes under the 50-month SMA in 2026: Jun (58,624.71 vs 59,277.54) and Nov (59,612.76 vs 64,233.11); before
//   that, only Jun 2022 to Aug 2023. Background charts use data.json (same source).
// The "lines you heard" slide is a joke list with no numbers.
// Run: PW_PATH=$(npm root -g)/playwright node social/wrapped-2026/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const DATA = JSON.parse(fs.readFileSync(DIR + 'data.json', 'utf8'));
const TOTAL = 9;
const LIME = '#B8F26A', GREEN = '#7EC25A', UP = '#17A86B', DOWN = '#E5484D', INK = '#07090A';

// ---------- film frame ----------
const FW = 1080, FH = 1350, SIDE = 64;                    // sprocket strips
const IX = SIDE, IW = FW - SIDE * 2;                         // image area
const holes = (x) => Array.from({length: 17}, (_, i) => `<rect x="${x}" y="${18 + i * 79}" width="26" height="40" rx="6" fill="#1c1d1b"/>`).join('');
const edge = (n) => `<svg width="${FW}" height="${FH}" style="position:absolute;inset:0;pointer-events:none">
  <rect x="0" y="0" width="${SIDE}" height="${FH}" fill="#030403"/><rect x="${FW - SIDE}" y="0" width="${SIDE}" height="${FH}" fill="#030403"/>
  ${holes(19)}${holes(FW - SIDE + 19)}
</svg>
<div class="edge l">HOTCOIN ▸ 2026 WRAPPED ▸ ${String(n).padStart(2, '0')}A ▸ BTC/USDT</div>
<div class="edge r">${String(n).padStart(2, '0')} ▸ 400 ▸ HOTCOIN SAFETY FILM ▸ ${String(n + 1).padStart(2, '0')}A</div>`;

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .2 0'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>`);
// seeded dust and scratches
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const dust = (seed) => {
  let s = '';
  for (let i = 0; i < 28; i++) s += `<circle cx="${IX + rnd(seed + i) * IW}" cy="${rnd(seed + i + 50) * FH}" r="${0.6 + rnd(seed + i + 90) * 2.2}" fill="#fff" opacity="${0.15 + rnd(seed + i + 7) * 0.35}"/>`;
  for (let i = 0; i < 3; i++) { const x = IX + rnd(seed + i + 200) * IW; s += `<line x1="${x}" x2="${x + (rnd(seed + i) - 0.5) * 8}" y1="${rnd(seed + i + 3) * 400}" y2="${700 + rnd(seed + i + 4) * 650}" stroke="#fff" stroke-width="1" opacity=".12"/>`; }
  return `<svg width="${FW}" height="${FH}" style="position:absolute;inset:0;pointer-events:none">${s}</svg>`;
};

// ---------- art backgrounds ----------
const blur = (id, sd) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-500" y="-500" width="2100" height="2400"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const svgWrap = (inner, defs = '') => `<svg width="${FW}" height="${FH}" viewBox="0 0 ${FW} ${FH}" style="position:absolute;inset:0"><defs>${blur('b40', 40)}${blur('b18', 18)}${blur('b6', 6)}${defs}</defs>${inner}</svg>`;

const linePath = (vals, x0, x1, y0, y1, lo, hi, log = false) => {
  const f = (v) => (log ? Math.log(v) : v);
  return vals.map((v, i) => `${i ? 'L' : 'M'}${(x0 + (x1 - x0) * i / (vals.length - 1)).toFixed(1)} ${(y1 - (f(v) - f(lo)) / (f(hi) - f(lo)) * (y1 - y0)).toFixed(1)}`).join(' ');
};

const BG = {
  cover: () => svgWrap(`
    <g filter="url(#b40)"><ellipse cx="180" cy="1180" rx="520" ry="260" fill="${LIME}" opacity=".55"/><ellipse cx="1000" cy="120" rx="300" ry="180" fill="${GREEN}" opacity=".35"/></g>
    ${[180, 260, 340, 420, 500].map((r, i) => `<circle cx="760" cy="430" r="${r}" fill="none" stroke="${LIME}" stroke-opacity="${0.16 - i * 0.025}" stroke-width="2"/>`).join('')}
    <g filter="url(#b18)"><path d="M-80 1010 C 300 880, 700 960, 1180 820" stroke="#F2FFE4" stroke-width="10" fill="none" opacity=".7"/></g>`),
  beam: () => svgWrap(`
    <g filter="url(#b40)"><polygon points="540,-60 120,1400 960,1400" fill="${LIME}" opacity=".16"/><polygon points="540,-60 330,1400 750,1400" fill="#F2FFE4" opacity=".14"/></g>
    <g filter="url(#b6)">${Array.from({length: 60}, (_, i) => `<circle cx="${250 + rnd(i + 3) * 580}" cy="${120 + rnd(i + 40) * 1100}" r="${1 + rnd(i) * 2.5}" fill="#F2FFE4" opacity="${0.2 + rnd(i + 9) * 0.5}"/>`).join('')}</g>`),
  fall: () => {
    const v = DATA.daily.map((d) => d[1]);
    return svgWrap(`
      <g filter="url(#b40)"><ellipse cx="900" cy="1150" rx="420" ry="240" fill="${DOWN}" opacity=".38"/><ellipse cx="120" cy="160" rx="360" ry="200" fill="${GREEN}" opacity=".25"/></g>
      <g filter="url(#b18)"><path d="${linePath(v, IX, IX + IW, 900, 1280, 50000, 100000)}" stroke="${DOWN}" stroke-width="16" fill="none" opacity=".55"/></g>
      <path d="${linePath(v, IX, IX + IW, 900, 1280, 50000, 100000)}" stroke="#FFD9DA" stroke-width="2.5" fill="none" opacity=".55"/>`);
  },
  tally: () => {
    let s = '';
    let n = 0;
    for (let row = 0; row < 26 && n < 423; row++) for (let col = 0; col < 17 && n < 423; col++) {
      const x = IX + 34 + col * 54, y = 60 + row * 50;
      const k = Math.min(5, 423 - n);
      for (let j = 0; j < Math.min(4, k); j++) s += `<line x1="${x + j * 9}" y1="${y}" x2="${x + j * 9 + 1}" y2="${y + 30}" stroke="${LIME}" stroke-width="2.4" stroke-linecap="round"/>`;
      if (k === 5) s += `<line x1="${x - 5}" y1="${y + 24}" x2="${x + 33}" y2="${y + 6}" stroke="${LIME}" stroke-width="2.4" stroke-linecap="round"/>`;
      n += k;
    }
    return svgWrap(`<g opacity=".26">${s}</g><rect x="0" y="0" width="${FW}" height="${FH}" fill="url(#tf)"/><g filter="url(#b40)"><ellipse cx="180" cy="1260" rx="380" ry="150" fill="${LIME}" opacity=".35"/></g>`, `<radialGradient id="tf" cx=".3" cy=".4" r=".42"><stop offset="0" stop-color="#090b09" stop-opacity=".9"/><stop offset=".7" stop-color="#090b09" stop-opacity=".4"/><stop offset="1" stop-color="#090b09" stop-opacity="0"/></radialGradient>`);
  },
  split: () => svgWrap(`
    <g filter="url(#b40)"><ellipse cx="300" cy="760" rx="300" ry="360" fill="${UP}" opacity=".42"/><ellipse cx="800" cy="760" rx="300" ry="360" fill="${DOWN}" opacity=".40"/></g>
    <line x1="540" y1="430" x2="540" y2="1150" stroke="#fff" stroke-opacity=".12" stroke-width="2" stroke-dasharray="6 10"/>`),
  range: () => svgWrap(`
    <defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GREEN}"/><stop offset="1" stop-color="${DOWN}"/></linearGradient></defs>
    <g filter="url(#b40)"><rect x="760" y="380" width="140" height="760" rx="70" fill="url(#rg)" opacity=".42"/></g>
    <rect x="812" y="420" width="36" height="680" rx="18" fill="url(#rg)" opacity=".75"/>
    <line x1="${IX + 40}" x2="${IX + IW - 40}" y1="420" y2="420" stroke="${GREEN}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 8"/>
    <line x1="${IX + 40}" x2="${IX + IW - 40}" y1="1100" y2="1100" stroke="${DOWN}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="4 8"/>`),
  strip: () => svgWrap(`
    <g filter="url(#b40)"><ellipse cx="960" cy="660" rx="260" ry="520" fill="${LIME}" opacity=".22"/></g>
    <g transform="rotate(8 880 680)" opacity=".5">
      <rect x="790" y="-80" width="190" height="1600" fill="#0b0d0b" stroke="#222" />
      ${Array.from({length: 7}, (_, i) => `<rect x="812" y="${-40 + i * 220}" width="146" height="190" rx="6" fill="${i % 2 ? '#141a12' : '#1b2616'}" stroke="${LIME}" stroke-opacity=".25"/>`).join('')}
      ${Array.from({length: 40}, (_, i) => `<rect x="796" y="${-70 + i * 40}" width="9" height="16" rx="2" fill="#2a2d29"/><rect x="965" y="${-70 + i * 40}" width="9" height="16" rx="2" fill="#2a2d29"/>`).join('')}
    </g>`),
  avg: () => {
    const m = DATA.monthly.filter((r) => r[2] !== null && r[0] >= '2019-01' && r[0] <= '2026-11');
    const lo = 3000, hi = 130000;
    return svgWrap(`
      <g filter="url(#b40)"><ellipse cx="860" cy="1020" rx="380" ry="240" fill="${DOWN}" opacity=".30"/><ellipse cx="200" cy="300" rx="320" ry="200" fill="#2F6BFF" opacity=".22"/></g>
      <path d="${linePath(m.map((r) => r[1]), IX + 30, IX + IW - 30, 930, 1290, lo, hi, true)}" stroke="#ffffff" stroke-opacity=".35" stroke-width="3" fill="none"/>
      <g filter="url(#b6)"><path d="${linePath(m.map((r) => r[2]), IX + 30, IX + IW - 30, 930, 1290, lo, hi, true)}" stroke="#5D8BFF" stroke-width="9" fill="none" opacity=".7"/></g>
      <path d="${linePath(m.map((r) => r[2]), IX + 30, IX + IW - 30, 930, 1290, lo, hi, true)}" stroke="#A9C1FF" stroke-width="3" fill="none" opacity=".85"/>`);
  },
  end: () => svgWrap(`
    <g filter="url(#b40)"><ellipse cx="540" cy="640" rx="460" ry="300" fill="${LIME}" opacity=".30"/><ellipse cx="100" cy="1250" rx="400" ry="200" fill="#F2FFE4" opacity=".20"/><ellipse cx="1000" cy="80" rx="300" ry="180" fill="${GREEN}" opacity=".30"/></g>
    ${Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<line x1="540" y1="640" x2="${540 + Math.cos(a) * 900}" y2="${640 + Math.sin(a) * 900}" stroke="${LIME}" stroke-opacity=".05" stroke-width="40"/>`; }).join('')}`),
};

// ---------- slides ----------
const S = [
  {bg: 'cover', html: `
    <p class="kick">THE BITCOIN EDITION</p>
    <p class="mega glow" style="top:300px">2026</p>
    <p class="title" style="top:660px">Wrapped.</p>
    <p class="body" style="top:820px">You had a year. We kept the receipts.</p>
    <p class="hint" style="top:1150px">Swipe if you're ready →</p>`},
  {bg: 'beam', html: `
    <p class="kick">A TRUE STORY</p>
    <p class="card" style="top:430px">Based on<br>true events.</p>
    <div class="rule" style="top:760px"></div>
    <p class="credit" style="top:800px"><span>PRICES</span> Binance BTC/USDT</p>
    <p class="credit" style="top:850px"><span>FEELINGS</span> Entirely your own</p>`},
  {bg: 'fall', html: `
    <p class="kick">CHAPTER ONE · THE YEAR</p>
    <p class="lead" style="top:240px">Bitcoin in 2026.</p>
    <p class="big down" style="top:330px">−31.9%</p>
    <p class="body" style="top:610px">Jan 1 to Dec 1. From $87,648 to $59,696.</p>
    <p class="punch" style="top:700px">Ethereum did −44.0%.<br>So, there's that.</p>`},
  {bg: 'tally', html: `
    <p class="kick">CHAPTER TWO · THE WAIT</p>
    <p class="lead" style="top:240px">Days since Bitcoin's<br>last all-time high.</p>
    <p class="big glow" style="top:400px">423</p>
    <p class="body" style="top:700px">The top: $126,199 on Oct 6, 2025.</p>
    <p class="punch" style="top:790px">Not that anyone's counting.</p>`},
  {bg: 'split', html: `
    <p class="kick">CHAPTER THREE · THE MOOD</p>
    <p class="lead" style="top:240px">Your mood swings,<br>by month.</p>
    <div class="duo" style="top:470px">
      <div><p class="tag">BEST MONTH</p><p class="mid up">+25.0%</p><p class="sm">August</p></div>
      <div><p class="tag">WORST MONTH</p><p class="mid down">−23.2%</p><p class="sm">November</p></div>
    </div>
    <p class="punch" style="top:880px">6 red months. 5 green.<br>December is still deciding.</p>`},
  {bg: 'range', html: `
    <p class="kick">CHAPTER FOUR · THE RIDE</p>
    <p class="lead" style="top:240px">2026 high to 2026 low.</p>
    <p class="tag" style="top:410px;left:70px">JAN 14</p><p class="mid up" style="top:440px;left:70px">$97,924</p>
    <p class="tag" style="top:1010px;left:70px">NOV 21</p><p class="mid down" style="top:1040px;left:70px">$55,130</p>
    <p class="big" style="top:640px;font-size:150px">−43.7%</p>
    <p class="punch" style="top:830px;right:340px">Same coin.<br>Different person.</p>`},
  {bg: 'strip', html: `
    <p class="kick">CHAPTER FIVE · THE QUOTES</p>
    <p class="lead" style="top:240px">Lines you heard<br>every single week.</p>
    <div class="list" style="top:470px">
      <p><b>01</b>“The bottom is in.”</p>
      <p><b>02</b>“Next leg up.”</p>
      <p><b>03</b>“Just zoom out.”</p>
      <p><b>04</b>“Altseason is close.”</p>
      <p><b>05</b>“This time it's different.”</p>
    </div>`},
  {bg: 'avg', html: `
    <p class="kick">CHAPTER SIX · THE PLOT TWIST</p>
    <p class="lead" style="top:240px">Monthly closes under the<br>50-month average.</p>
    <p class="big glowblue" style="top:400px">2</p>
    <p class="body" style="top:700px">June and November 2026.</p>
    <p class="punch" style="top:790px">Last time it happened: 2022.<br>You remember 2022.</p>`},
  {bg: 'end', html: `
    <p class="kick">FIN?</p>
    <p class="title" style="top:430px">To be<br>continued.</p>
    <p class="body" style="top:760px">2027 is loading. Same time next year?</p>
    <div class="cta" style="top:1060px">Trade every market on Hotcoin</div>`},
];

const page = (s, n) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800;900&family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:${FW}px;height:${FH}px;overflow:hidden;position:relative;background:${INK};color:#F3F6EE;font-family:'Inter Tight'}
.img{position:absolute;left:${IX}px;top:0;width:${IW}px;height:${FH}px;overflow:hidden;background:#090b09}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse 75% 70% at 50% 48%,rgba(0,0,0,0) 55%,rgba(0,0,0,.7) 100%)}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay}
.edge{position:absolute;top:0;width:${FH}px;height:${SIDE}px;line-height:${SIDE}px;font:700 13px 'JetBrains Mono';letter-spacing:4px;color:rgba(184,242,106,.55);white-space:nowrap;text-align:center}
.edge.l{left:0;transform-origin:0 0;transform:rotate(90deg) translate(0,-${SIDE}px);}
.edge.r{left:${FW}px;transform-origin:0 0;transform:rotate(90deg) translate(0,0);}
.c{position:absolute;inset:0}
.c > *{position:absolute;left:70px;right:70px}
.top{position:absolute;left:70px;right:70px;top:58px;display:flex;justify-content:space-between;align-items:center}
.top img{height:24px}.top span{font:700 15px 'JetBrains Mono';letter-spacing:3px;color:rgba(243,246,238,.6)}
.kick{top:128px;font:700 17px 'JetBrains Mono';letter-spacing:5px;color:${LIME}}
.lead{font:800 50px/1.08 'Unbounded';letter-spacing:-1.5px;color:#F3F6EE}
.mega{font:900 250px/1 'Unbounded';letter-spacing:-14px}
.title{font:900 120px/0.98 'Unbounded';letter-spacing:-6px;color:#F3F6EE;text-shadow:0 0 28px rgba(184,242,106,.35)}
.big{font:900 200px/1 'Unbounded';letter-spacing:-11px;color:#F3F6EE;white-space:nowrap}
.mid{font:900 64px/1 'Unbounded';letter-spacing:-3px;margin-top:12px;white-space:nowrap}
.sm{font:700 30px 'Inter Tight';color:rgba(243,246,238,.82);margin-top:10px}
.tag{font:700 16px 'JetBrains Mono';letter-spacing:4px;color:rgba(243,246,238,.6)}
.body{font:600 34px/1.3 'Inter Tight';color:rgba(243,246,238,.86);letter-spacing:-.3px}
.punch{font:800 42px/1.18 'Unbounded';letter-spacing:-1.2px;color:${LIME};text-shadow:0 0 22px rgba(184,242,106,.35)}
.hint{font:700 22px 'JetBrains Mono';letter-spacing:3px;color:rgba(243,246,238,.7)}
.card{font:900 104px/1 'Unbounded';letter-spacing:-5px;text-align:center;color:#F3F6EE;text-shadow:0 0 30px rgba(242,255,228,.35)}
.rule{height:2px;left:300px!important;right:300px!important;background:rgba(243,246,238,.35)}
.credit{text-align:center;font:600 30px 'Inter Tight';color:rgba(243,246,238,.85)}
.credit span{font:700 17px 'JetBrains Mono';letter-spacing:4px;color:${LIME};margin-right:16px}
.glow{background:linear-gradient(180deg,#E3FFB8,${LIME} 50%,${GREEN});-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 26px rgba(184,242,106,.5))}
.glowblue{background:linear-gradient(180deg,#E2EAFF,#8FB0FF 55%,#5D8BFF);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 26px rgba(93,139,255,.55))}
.up{color:#3BE39B;text-shadow:0 0 26px rgba(23,168,107,.55)}
.down{color:#FF6B70;text-shadow:0 0 30px rgba(229,72,77,.6)}
.duo{display:flex;gap:40px}.duo > div{flex:1;padding:34px 32px;border:1.5px solid rgba(243,246,238,.16);border-radius:22px;background:rgba(7,9,10,.45)}
.list p{font:700 44px 'Inter Tight';letter-spacing:-.8px;padding:22px 0;border-bottom:1.5px solid rgba(243,246,238,.14);width:640px}
.list b{font:700 18px 'JetBrains Mono';letter-spacing:3px;color:${LIME};margin-right:26px;vertical-align:middle}
.cta{left:70px!important;right:auto!important;font:800 30px 'Inter Tight';padding:20px 34px;border-radius:99px;background:${LIME};color:${INK};box-shadow:0 0 50px rgba(184,242,106,.4)}
</style></head><body>
<div class="img">${BG[s.bg]()}<div class="vig"></div></div>
<div class="c" style="left:${IX}px;width:${IW}px">
  <div class="top"><img src="file://${BRAND}logo-official-white.png"><span>${String(n).padStart(2, '0')} / ${String(TOTAL).padStart(2, '0')}</span></div>
  ${s.html}
</div>
<div class="grain" style="left:${IX}px;width:${IW}px"></div>
${dust(n * 31)}
${edge(n)}
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: FW, height: FH}, deviceScaleFactor: 2});
for (let i = 0; i < S.length; i++) {
  const n = i + 1, file = DIR + `out/s${n}.html`;
  fs.writeFileSync(file, page(S[i], n));
  await p.goto('file://' + file);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.screenshot({path: DIR + `hotcoin-wrapped-2026-${String(n).padStart(2, '0')}.png`});
}
await b.close();
console.log('done');
