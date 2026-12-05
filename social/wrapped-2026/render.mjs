// "2026, Wrapped. The Bitcoin edition." 9-slide carousel, 4:5 (1080x1350 @2x).
// Look: film-photo grain and light (light leaks, bloom, halation, anamorphic lens flares), no film-frame elements.
// Type play: Unbounded (wide headlines), Bricolage Grotesque condensed (big numbers), Inter Tight (body), JetBrains Mono (tags);
//   outlined numbers, colour-split (chromatic) edges, gradient fills, glass panels.
// Every number is real. Source (kept off the graphics): Binance BTC/USDT and ETH/USDT, checked Dec 3, 2026:
//   2026 YTD (Dec 31, 2025 close 87,648.22 to Dec 1, 2026 close 59,696.32): BTC -31.9%; ETH (2,971.64 to 1,663.52) -44.0%.
//   All-time high 126,199.63 on Oct 6, 2025; 423 days to Dec 3, 2026 (no higher high since).
//   2026 high 97,924.49 (Jan 14), low 55,130.00 (Nov 21): -43.7%.
//   Monthly (open to close): best Aug +25.0%, worst Nov -23.2%; Jan to Nov: 6 red months, 5 green; Dec month to date.
//   Monthly closes under the 50-month SMA in 2026: Jun (58,624.71 vs 59,277.54) and Nov (59,612.76 vs 64,233.11); before
//   that, only Jun 2022 to Aug 2023. Background charts use data.json (same source).
// Slide 4 ("423 days") is only true on Dec 3, 2026: update DAYS if posted later. The quotes slide is a joke list, no numbers.
// Run: PW_PATH=$(npm root -g)/playwright node social/wrapped-2026/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const DATA = JSON.parse(fs.readFileSync(DIR + 'data.json', 'utf8'));
const DAYS = 423;
const LIME = '#B8F26A', GREEN = '#7EC25A', UP = '#17A86B', DOWN = '#E5484D', INK = '#07090A';
const W = 1080, H = 1350;

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.95' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0'/></filter><rect width='320' height='320' filter='url(#n)'/></svg>`);
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const blur = (id, sd) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-600" y="-600" width="2300" height="2600"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const svg = (inner, defs = '') => `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0"><defs>${blur('b60', 60)}${blur('b30', 30)}${blur('b10', 10)}${blur('b3', 3)}${defs}</defs>${inner}</svg>`;
// anamorphic lens flare: a long thin streak with a soft core
const flare = (y, x = 540, len = 900, col = '#E9FFD0', o = 0.8) => `
  <g filter="url(#b10)"><rect x="${x - len / 2}" y="${y - 5}" width="${len}" height="10" rx="5" fill="${col}" opacity="${o * 0.7}"/></g>
  <rect x="${x - len * 0.35}" y="${y - 1}" width="${len * 0.7}" height="2" rx="1" fill="#fff" opacity="${o * 0.8}"/>
  <g filter="url(#b30)"><ellipse cx="${x}" cy="${y}" rx="90" ry="40" fill="#fff" opacity="${o * 0.55}"/></g>`;
const linePath = (vals, x0, x1, y0, y1, lo, hi, log = false) => {
  const f = (v) => (log ? Math.log(v) : v);
  return vals.map((v, i) => `${i ? 'L' : 'M'}${(x0 + (x1 - x0) * i / (vals.length - 1)).toFixed(1)} ${(y1 - (f(v) - f(lo)) / (f(hi) - f(lo)) * (y1 - y0)).toFixed(1)}`).join(' ');
};

const BG = {
  cover: () => svg(`
    <g filter="url(#b60)"><ellipse cx="120" cy="1200" rx="560" ry="300" fill="${LIME}" opacity=".6"/><ellipse cx="1040" cy="90" rx="380" ry="220" fill="${GREEN}" opacity=".45"/><ellipse cx="900" cy="760" rx="220" ry="160" fill="#F2FFE4" opacity=".12"/></g>
    ${[200, 290, 380, 470].map((r, i) => `<circle cx="820" cy="430" r="${r}" fill="none" stroke="${LIME}" stroke-opacity="${0.12 - i * 0.025}" stroke-width="2"/>`).join('')}
    ${flare(1010, 560, 1300, '#E9FFD0', 0.7)}`),
  beam: () => svg(`
    <g filter="url(#b60)"><polygon points="540,-80 80,1440 1000,1440" fill="${LIME}" opacity=".18"/><polygon points="540,-80 320,1440 760,1440" fill="#F2FFE4" opacity=".16"/></g>
    <g filter="url(#b3)">${Array.from({length: 70}, (_, i) => `<circle cx="${220 + rnd(i + 3) * 640}" cy="${100 + rnd(i + 40) * 1160}" r="${0.8 + rnd(i) * 2.4}" fill="#F2FFE4" opacity="${0.15 + rnd(i + 9) * 0.5}"/>`).join('')}</g>
    ${flare(250, 540, 700, '#F2FFE4', 0.6)}`),
  fall: () => {
    const v = DATA.daily.map((d) => d[1]);
    const d = linePath(v, 0, W, 930, 1300, 50000, 100000);
    return svg(`
      <g filter="url(#b60)"><ellipse cx="920" cy="1180" rx="460" ry="260" fill="${DOWN}" opacity=".45"/><ellipse cx="60" cy="120" rx="380" ry="220" fill="${GREEN}" opacity=".22"/></g>
      <g filter="url(#b30)"><path d="${d}" stroke="${DOWN}" stroke-width="22" fill="none" opacity=".5"/></g>
      <path d="${d}" stroke="#FFD9DA" stroke-width="2.5" fill="none" opacity=".6"/>
      ${flare(560, 760, 900, '#FFD3D5', 0.45)}`);
  },
  tally: () => {
    // a wall of 423 tally marks under the text: 85 groups (84 full + 3 marks)
    let s = '', n = 0;
    for (let row = 0; row < 5 && n < DAYS; row++) for (let col = 0; col < 18 && n < DAYS; col++) {
      const x = 84 + col * 52, y = 900 + row * 76, k = Math.min(5, DAYS - n);
      for (let j = 0; j < Math.min(4, k); j++) s += `<line x1="${x + j * 9}" y1="${y}" x2="${x + j * 9 + 1}" y2="${y + 40}" stroke="${LIME}" stroke-width="2.6" stroke-linecap="round"/>`;
      if (k === 5) s += `<line x1="${x - 6}" y1="${y + 32}" x2="${x + 34}" y2="${y + 8}" stroke="${LIME}" stroke-width="2.6" stroke-linecap="round"/>`;
      n += k;
    }
    return svg(`<g filter="url(#b60)"><ellipse cx="540" cy="1100" rx="560" ry="260" fill="${LIME}" opacity=".18"/><ellipse cx="980" cy="160" rx="320" ry="200" fill="${GREEN}" opacity=".25"/></g>
      <g filter="url(#b10)" opacity=".5">${s}</g><g opacity=".55">${s}</g>${flare(860, 540, 1000, '#E9FFD0', 0.45)}`);
  },
  split: () => svg(`
    <g filter="url(#b60)"><ellipse cx="260" cy="780" rx="330" ry="420" fill="${UP}" opacity=".5"/><ellipse cx="830" cy="780" rx="330" ry="420" fill="${DOWN}" opacity=".48"/></g>
    ${flare(470, 540, 1100, '#ffffff', 0.35)}`),
  range: () => svg(`
    <defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GREEN}"/><stop offset="1" stop-color="${DOWN}"/></linearGradient></defs>
    <g filter="url(#b60)"><rect x="800" y="360" width="170" height="820" rx="85" fill="url(#rg)" opacity=".5"/></g>
    <rect x="866" y="420" width="38" height="700" rx="19" fill="url(#rg)" opacity=".85"/>
    <circle cx="885" cy="420" r="16" fill="#fff"/><circle cx="885" cy="1120" r="16" fill="#fff"/>
    ${flare(420, 885, 500, '#E9FFD0', 0.5)}${flare(1120, 885, 500, '#FFD3D5', 0.5)}`),
  quotes: () => svg(`
    <g filter="url(#b60)"><ellipse cx="980" cy="640" rx="300" ry="560" fill="${LIME}" opacity=".22"/><ellipse cx="80" cy="1280" rx="360" ry="160" fill="${GREEN}" opacity=".3"/></g>
    <text x="1100" y="760" text-anchor="end" font-family="Unbounded" font-weight="900" font-size="900" fill="${LIME}" opacity=".07">”</text>`),
  avg: () => {
    const m = DATA.monthly.filter((r) => r[2] !== null && r[0] >= '2019-01' && r[0] <= '2026-11');
    const lo = 3000, hi = 130000;
    const p1 = linePath(m.map((r) => r[1]), 30, W - 30, 950, 1300, lo, hi, true), p2 = linePath(m.map((r) => r[2]), 30, W - 30, 950, 1300, lo, hi, true);
    return svg(`
      <g filter="url(#b60)"><ellipse cx="880" cy="1060" rx="400" ry="250" fill="${DOWN}" opacity=".32"/><ellipse cx="220" cy="300" rx="360" ry="220" fill="#2F6BFF" opacity=".3"/></g>
      <path d="${p1}" stroke="#ffffff" stroke-opacity=".38" stroke-width="3" fill="none"/>
      <g filter="url(#b10)"><path d="${p2}" stroke="#5D8BFF" stroke-width="12" fill="none" opacity=".75"/></g>
      <path d="${p2}" stroke="#B9CCFF" stroke-width="3" fill="none"/>
      ${flare(330, 300, 800, '#C9D8FF', 0.5)}`);
  },
  end: () => svg(`
    <g filter="url(#b60)"><ellipse cx="560" cy="620" rx="480" ry="320" fill="${LIME}" opacity=".32"/><ellipse cx="80" cy="1270" rx="420" ry="200" fill="#F2FFE4" opacity=".18"/><ellipse cx="1020" cy="80" rx="320" ry="200" fill="${GREEN}" opacity=".32"/></g>
    ${Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<line x1="560" y1="620" x2="${560 + Math.cos(a) * 1000}" y2="${620 + Math.sin(a) * 1000}" stroke="${LIME}" stroke-opacity=".045" stroke-width="44"/>`; }).join('')}
    ${flare(712, 560, 1300, '#F2FFE4', 0.75)}`),
};

// ---------- slides ----------
const S = [
  {bg: 'cover', html: `
    <p class="tag" style="top:170px">THE BITCOIN EDITION</p>
    <p class="year" style="top:200px"><span class="ol">2026</span><span class="fill">2026</span></p>
    <p class="wrap" style="top:640px">Wrapped.</p>
    <p class="body" style="top:810px">You had a year.<br>We kept the receipts.</p>
    <p class="hint" style="top:1170px">Swipe if you're ready&nbsp;&nbsp;→</p>`},
  {bg: 'beam', html: `
    <p class="card" style="top:420px">Based on<br><span>true events.</span></p>
    <div class="credits" style="top:760px">
      <p><i>STARRING</i>Bitcoin</p>
      <p><i>PRICES</i>100% real, sadly</p>
      <p><i>FEELINGS</i>Entirely your own</p>
    </div>`},
  {bg: 'fall', html: `
    <p class="lead" style="top:170px">Bitcoin in 2026.</p>
    <p class="num rgb down" style="top:250px">−31.9%</p>
    <p class="body" style="top:600px">Jan 1 to Dec 1. From $87,648 to $59,696.</p>
    <p class="punch" style="top:690px">Ethereum did −44.0%.<br>So, there's that.</p>`},
  {bg: 'tally', html: `
    <p class="lead" style="top:170px">Days since Bitcoin's<br>last all-time high.</p>
    <p class="num" style="top:310px"><span class="olg">${DAYS}</span></p>
    <p class="body" style="top:670px">The top: $126,199 on Oct 6, 2025.</p>
    <p class="punch" style="top:760px">Not that anyone's counting.</p>`},
  {bg: 'split', html: `
    <p class="lead" style="top:170px">Your mood swings,<br>by month.</p>
    <div class="duo" style="top:420px">
      <div><p class="tag2">BEST MONTH</p><p class="mid up">+25.0%</p><p class="sm">August</p></div>
      <div><p class="tag2">WORST MONTH</p><p class="mid down">−23.2%</p><p class="sm">November</p></div>
    </div>
    <p class="punch" style="top:860px">6 red months. 5 green.<br>December is still deciding.</p>`},
  {bg: 'range', html: `
    <p class="lead" style="top:170px">2026 high to 2026 low.</p>
    <p class="tag2" style="top:350px">JAN 14</p><p class="mid up" style="top:380px">$97,924</p>
    <p class="num ol-red" style="top:560px">−43.7%</p>
    <p class="punch" style="top:830px">Same coin.<br>Different person.</p>
    <p class="tag2" style="top:1050px">NOV 21</p><p class="mid down" style="top:1080px">$55,130</p>`},
  {bg: 'quotes', html: `
    <p class="lead" style="top:170px">Lines you heard<br>every single week.</p>
    <div class="list" style="top:420px">
      <p><b>01</b>“The bottom is in.”</p>
      <p><b>02</b>“Next leg up.”</p>
      <p><b>03</b>“Just zoom out.”</p>
      <p><b>04</b>“Altseason is close.”</p>
      <p><b>05</b>“This time it's different.”</p>
    </div>`},
  {bg: 'avg', html: `
    <p class="lead" style="top:170px">Monthly closes under the<br>50-month average.</p>
    <p class="num blue" style="top:290px">2</p>
    <p class="body" style="top:660px">June and November 2026.</p>
    <p class="punch" style="top:750px">Last time it happened: 2022.<br>You remember 2022.</p>`},
  {bg: 'end', html: `
    <p class="end" style="top:420px">To be<br><span>continued.</span></p>
    <p class="body" style="top:760px">2027 is loading. Same time next year?</p>
    <div class="cta" style="top:1080px">Trade every market on Hotcoin</div>`},
];

const page = (s) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800;900&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800&family=Inter+Tight:ital,wght@0,500;0,600;0,700;0,800;1,700;1,800&family=JetBrains+Mono:wght@500;700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#080a08;color:#F3F6EE;font-family:'Inter Tight'}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse 80% 75% at 50% 46%,rgba(0,0,0,0) 55%,rgba(0,0,0,.72) 100%)}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay}
.grain2{position:absolute;inset:0;background:url("${grain}");background-size:640px;opacity:.35;mix-blend-mode:soft-light}
.c{position:absolute;inset:0}
.c > *{position:absolute;left:84px;right:84px}
.logo{position:absolute;left:84px;top:72px;height:24px;opacity:.95}
.tag{font:700 18px 'JetBrains Mono';letter-spacing:6px;color:${LIME}}
.tag2{font:700 16px 'JetBrains Mono';letter-spacing:4px;color:rgba(243,246,238,.62)}
.lead{font:800 52px/1.08 'Unbounded';letter-spacing:-1.6px;color:#F3F6EE}
.year{font:800 360px/1 'Bricolage Grotesque';font-stretch:75%;letter-spacing:-10px;height:380px}
.year span{position:absolute;left:0;top:0}
.year .ol{color:transparent;-webkit-text-stroke:2.5px rgba(184,242,106,.7);transform:translate(14px,14px)}
.year .fill{background:linear-gradient(180deg,#F2FFE0,${LIME} 55%,${GREEN});-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 30px rgba(184,242,106,.45))}
.wrap{font:900 128px/1 'Unbounded';letter-spacing:-6px;color:#F3F6EE;text-shadow:-3px 0 rgba(255,60,90,.35),3px 0 rgba(60,255,220,.3),0 0 30px rgba(184,242,106,.35)}
.num{font:800 300px/1 'Bricolage Grotesque';font-stretch:75%;letter-spacing:-6px;white-space:nowrap;color:#F3F6EE}
.rgb{text-shadow:-6px 0 rgba(255,40,80,.55),6px 0 rgba(40,230,255,.45),0 0 40px rgba(229,72,77,.6)}
.olg{color:transparent;-webkit-text-stroke:4px ${LIME};filter:drop-shadow(0 0 22px rgba(184,242,106,.6))}
.ol-red{color:transparent;-webkit-text-stroke:4px #FF6B70;filter:drop-shadow(0 0 24px rgba(229,72,77,.6));font-size:240px}
.blue{font-size:420px;background:linear-gradient(180deg,#EEF3FF,#9DB9FF 50%,#5D8BFF);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 36px rgba(93,139,255,.6))}
.mid{font:800 96px/1 'Bricolage Grotesque';font-stretch:75%;letter-spacing:-2px;margin-top:10px;white-space:nowrap}
.sm{font:700 30px 'Inter Tight';color:rgba(243,246,238,.85);margin-top:12px}
.body{font:600 34px/1.32 'Inter Tight';color:rgba(243,246,238,.88);letter-spacing:-.3px}
.punch{font:800 italic 46px/1.15 'Inter Tight';letter-spacing:-1px;color:${LIME};text-shadow:0 0 24px rgba(184,242,106,.4)}
.hint{font:700 22px 'JetBrains Mono';letter-spacing:4px;color:rgba(243,246,238,.75)}
.card{font:900 112px/1 'Unbounded';letter-spacing:-6px;text-align:center;color:#F3F6EE;text-shadow:0 0 34px rgba(242,255,228,.35)}
.card span{color:transparent;-webkit-text-stroke:3px #F2FFE4;filter:drop-shadow(0 0 16px rgba(242,255,228,.35))}
.credits p{text-align:center;font:800 40px 'Bricolage Grotesque';font-stretch:75%;letter-spacing:.5px;text-transform:uppercase;color:#F3F6EE;margin-bottom:14px}
.credits i{font:700 16px 'JetBrains Mono';font-style:normal;letter-spacing:5px;color:${LIME};margin-right:22px;vertical-align:middle}
.up{color:#3BE39B;text-shadow:0 0 28px rgba(23,168,107,.6)}
.down{color:#FF6B70}
.duo{display:flex;gap:36px}.duo > div{flex:1;padding:36px 34px;border:1.5px solid rgba(243,246,238,.2);border-radius:26px;background:rgba(10,12,10,.35);backdrop-filter:blur(18px);box-shadow:inset 0 1px 0 rgba(255,255,255,.15)}
.list p{font:800 italic 50px 'Inter Tight';letter-spacing:-1px;padding:24px 0;border-bottom:1.5px solid rgba(243,246,238,.14);width:760px}
.list b{font:700 18px 'JetBrains Mono';font-style:normal;letter-spacing:3px;color:${LIME};margin-right:28px;vertical-align:middle}
.end{font:900 124px/0.98 'Unbounded';letter-spacing:-6px;color:#F3F6EE;text-shadow:0 0 32px rgba(184,242,106,.4)}
.end span{background:linear-gradient(90deg,#F2FFE0,${LIME});-webkit-background-clip:text;background-clip:text;color:transparent}
.cta{left:84px!important;right:auto!important;font:800 30px 'Inter Tight';padding:20px 36px;border-radius:99px;background:${LIME};color:${INK};box-shadow:0 0 60px rgba(184,242,106,.45)}
</style></head><body>
${BG[s.bg]()}<div class="vig"></div>
<div class="c"><img class="logo" src="file://${BRAND}logo-official-white.png">${s.html}</div>
<div class="grain"></div><div class="grain2"></div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: W, height: H}, deviceScaleFactor: 2});
for (let i = 0; i < S.length; i++) {
  const n = i + 1, file = DIR + `out/s${n}.html`;
  fs.writeFileSync(file, page(S[i]));
  await p.goto('file://' + file);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.screenshot({path: DIR + `hotcoin-wrapped-2026-${String(n).padStart(2, '0')}.png`});
}
await b.close();
console.log('done');
