// Hotcoin Academy news cards: three test templates for the news desk, 1080x1350 @2x.
//   A "white"  : white data post with the person cut out over a faint line drawing of the place, intraday chart below.
//   B "ink"    : black card, black-and-white cutout over a white line drawing, big uppercase headline, one data line.
//   C "paper"  : warm paper collage, ink drawing + colour cutout, serif accent, NVDA close + Hotcoin 24/7 price strip.
// Every story lives in stories/<slug>/story.json (sources listed in its "_sources"). The person is shown as news, never as
// endorsing Hotcoin: no CTA on the card, the Hotcoin trade link goes in the reply post.
// Run: PW_PATH=/Users/al/hotcoin-studio/social/dot-3d/node_modules/playwright node social/news-desk/render.mjs stories/2026-12-04-huang-senate
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || '/Users/al/hotcoin-studio/social/dot-3d/node_modules/playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const STORY = path.resolve(DIR, process.argv[2] || 'stories/2026-12-04-huang-senate');
const S = JSON.parse(fs.readFileSync(path.join(STORY, 'story.json'), 'utf8'));
const SER = S.series ? JSON.parse(fs.readFileSync(path.join(STORY, S.series), 'utf8')) : null;
const ONLY = process.argv[3];
const F = (p) => 'file://' + path.join(DIR, p);
const LOGO_B = 'file:///Users/al/hotcoin-studio/hotcoin-tradfi/public/brand/logo-official-black.png';
const LOGO_W = 'file:///Users/al/hotcoin-studio/hotcoin-tradfi/public/brand/logo-official-white.png';
const INK = '#0B0E11', LIME = '#B8F26A', GREEN = '#7EC25A', RED = '#E5484D', UP = '#17A86B', GRAY = '#6B7280', LINE = '#E6E8EB';
const pct = (v) => ((v / S.prevClose - 1) * 100).toFixed(1).replace('-', '−') + '%';
const hl = (t, cls) => t.replace(S.accent, `<span class="${cls}">${S.accent}</span>`);

const FONTS = `
@font-face{font-family:'Inter Tight';src:url('${F('assets/fonts/InterTight.ttf')}');font-weight:100 900}
@font-face{font-family:'JetBrains Mono';src:url('${F('assets/fonts/JetBrainsMono.ttf')}');font-weight:100 800}
@font-face{font-family:'Instrument Serif';src:url('${F('assets/fonts/InstrumentSerif-Italic.ttf')}');font-style:italic}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Inter Tight';-webkit-font-smoothing:antialiased;position:relative}
.mono{font-family:'JetBrains Mono';letter-spacing:.04em}
.abs{position:absolute}`;

// Intraday chart: prev close dashed, low and close marked. dark=true for the ink card.
function chart(w, h, dark) {
  const rows = SER.rows, lo = 145.4, hi = 153.2;
  const X = (i) => (i / (rows.length - 1)) * w, Y = (v) => h - ((v - lo) / (hi - lo)) * h;
  const line = rows.map((r, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(r[1]).toFixed(1)}`).join('');
  const li = rows.reduce((b, r, i) => (r[2] < rows[b][2] ? i : b), 0), ci = rows.length - 1;
  const fg = dark ? '#fff' : INK, mute = dark ? 'rgba(255,255,255,.45)' : GRAY, grid = dark ? 'rgba(255,255,255,.12)' : LINE;
  const area = line + ` L${w},${h} L0,${h}Z`;
  return `<svg width="${w}" height="${h + 40}" style="overflow:visible;display:block">
    <defs><linearGradient id="ar${dark ? 1 : 0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? LIME : INK}" stop-opacity="${dark ? .16 : .07}"/><stop offset="1" stop-color="${dark ? LIME : INK}" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${w}" y1="${Y(S.prevClose)}" y2="${Y(S.prevClose)}" stroke="${mute}" stroke-width="2" stroke-dasharray="7 7"/>
    <text x="${w}" y="${Y(S.prevClose) - 12}" text-anchor="end" font-family="JetBrains Mono" font-size="17" fill="${mute}">PREV CLOSE $${S.prevClose}</text>
    <path d="${area}" fill="url(#ar${dark ? 1 : 0})"/>
    <path d="${line}" fill="none" stroke="${dark ? LIME : INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <line x1="${X(li)}" x2="${X(li)}" y1="${Y(rows[li][1])}" y2="${Y(rows[li][2])}" stroke="${RED}" stroke-width="2.5"/>
    <circle cx="${X(li)}" cy="${Y(rows[li][2])}" r="9" fill="${dark ? INK : '#fff'}" stroke="${RED}" stroke-width="4"/>
    <text x="${X(li) + 20}" y="${Y(rows[li][2]) + 7}" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="${RED}">LOW ${pct(S.low)}</text>
    <circle cx="${X(ci)}" cy="${Y(S.close)}" r="9" fill="${dark ? LIME : INK}"/>
    <line x1="0" x2="${w}" y1="${h}" y2="${h}" stroke="${grid}" stroke-width="2"/>
    ${['9:30', '11:00', '12:30', '14:00', '16:00 ET'].map((t, k) => `<text x="${(k / 4) * w}" y="${h + 32}" text-anchor="${k === 0 ? 'start' : k === 4 ? 'end' : 'middle'}" font-family="JetBrains Mono" font-size="16" fill="${mute}">${t}</text>`).join('')}
  </svg>`;
}

// ---------- A: white data post ----------
const A = () => `<html><head><style>${FONTS}
body{background:#fff;color:${INK}}
.lines{left:400px;top:30px;width:720px;opacity:.26;-webkit-mask-image:radial-gradient(ellipse 58% 60% at 50% 42%,#000 55%,transparent 100%)}
.face{right:-120px;top:205px;width:800px}
.kick{left:72px;top:150px;font-size:20px;color:${UP};font-weight:700}
h1{left:72px;top:196px;width:540px;font-size:76px;line-height:.98;font-weight:900;letter-spacing:-.035em}
h2{left:72px;top:470px;width:470px;font-size:44px;line-height:1.06;font-weight:700;color:#9AA0A6;letter-spacing:-.02em}
.ctx{left:72px;top:600px;width:430px;font-size:24px;line-height:1.35;color:${GRAY}}
.panel{left:0;top:850px;width:1080px;height:500px;background:#fff;border-top:2px solid ${INK}}
.plab{left:72px;top:884px;font-size:18px;color:${GRAY}}
.chart{left:72px;top:950px}
.stats{left:72px;top:1222px;width:936px;display:flex;border-top:1.5px solid ${LINE}}
.stats div{flex:1;padding-top:18px}
.stats b{display:block;font-family:'JetBrains Mono';font-size:15px;color:${GRAY};font-weight:500;letter-spacing:.06em;margin-bottom:6px}
.stats span{font-size:40px;font-weight:800;letter-spacing:-.02em}
</style></head><body>
<img class="abs lines" src="${F(S.lines)}">
<img class="abs face" src="${F(S.photo)}">
<img class="abs" src="${LOGO_B}" style="left:72px;top:64px;height:40px">
<div class="abs mono" style="right:72px;top:72px;font-size:18px;font-weight:700;border:2px solid ${INK};border-radius:99px;padding:6px 16px">ACADEMY · NEWS</div>
<div class="abs mono kick">${S.date} · ${S.place}</div>
<h1 class="abs">${S.headline}</h1>
<h2 class="abs">${S.sub}</h2>
<div class="abs ctx">${S.context}</div>
<div class="abs panel"></div>
<div class="abs mono plab">HOW ${S.ticker} TRADED DURING THE HEARING DAY · ${S.date}</div>
<div class="abs chart">${chart(936, 230, false)}</div>
<div class="abs stats">
  <div><b>INTRADAY LOW</b><span style="color:${RED}">${pct(S.low)}</span></div>
  <div><b>CLOSE</b><span>$${S.close} <small style="font-size:26px;color:${RED}">${pct(S.close)}</small></span></div>
  <div><b>AFTER HOURS</b><span>$${S.afterHours.toFixed(2)}</span></div>
</div>
</body></html>`;

// ---------- B: ink card ----------
const B = () => `<html><head><style>${FONTS}
body{background:${INK};color:#fff}
.lines{left:-40px;top:-30px;width:1160px;filter:invert(1);opacity:.17;-webkit-mask-image:linear-gradient(#000 40%,transparent 78%)}
.face{left:150px;top:150px;width:860px;filter:grayscale(1) contrast(1.12) brightness(1.02);-webkit-mask-image:linear-gradient(#000 66%,transparent 86%)}
.fade{left:0;top:700px;width:1080px;height:650px;background:linear-gradient(transparent,${INK} 42%)}
.kick{left:72px;top:820px;font-size:21px;color:${LIME};font-weight:700}
h1{left:72px;top:862px;width:940px;font-size:82px;line-height:.95;font-weight:900;letter-spacing:-.03em;text-transform:uppercase}
h1 .a{color:${LIME}}
.data{left:72px;top:1104px;width:936px;border-top:2px solid rgba(255,255,255,.9);padding-top:26px;display:flex;align-items:baseline;gap:26px}
.data .t{font-family:'JetBrains Mono';font-size:30px;font-weight:800}
.data .n{font-size:64px;font-weight:900;letter-spacing:-.03em}
.data .arr{font-size:44px;color:rgba(255,255,255,.5)}
.cap{left:72px;top:1250px;font-size:17px;color:rgba(255,255,255,.55)}
</style></head><body>
<img class="abs lines" src="${F(S.lines)}">
<img class="abs face" src="${F(S.photo)}">
<div class="abs fade"></div>
<img class="abs" src="${LOGO_W}" style="left:72px;top:64px;height:40px">
<div class="abs mono" style="right:72px;top:72px;font-size:18px;font-weight:700;color:${INK};background:${LIME};border-radius:99px;padding:7px 16px">ACADEMY · NEWS</div>
<div class="abs mono kick">${S.date} · ${S.place}</div>
<h1 class="abs">${hl(S.headlineUpper, 'a')}</h1>
<div class="abs data"><span class="t">${S.ticker}</span><span class="n" style="color:${RED}">${pct(S.low)}</span><span class="arr">→</span><span class="n">${pct(S.close)}</span></div>
<div class="abs mono cap">INTRADAY LOW → CLOSE · ${S.date}</div>
</body></html>`;

// ---------- C: paper collage ----------
const C = () => `<html><head><style>${FONTS}
body{background:#F2EEE5;color:${INK}}
.grain{inset:0;background:url('file:///Users/al/hotcoin-studio/hotcoin-tradfi/public/grain.png');opacity:.10;mix-blend-mode:multiply}
.lines{left:420px;top:96px;width:700px;opacity:.7;-webkit-mask-image:linear-gradient(#000 70%,transparent 96%)}
.face{left:360px;top:400px;width:800px;-webkit-mask-image:linear-gradient(#000 56%,transparent 66%)}
.kick{left:72px;top:160px;font-size:19px;font-weight:700}
h1{left:72px;top:198px;width:500px;font-size:68px;line-height:1;font-weight:800;letter-spacing:-.03em}
.mark{background:linear-gradient(transparent 52%,${LIME} 52%,${LIME} 92%,transparent 92%)}
.ser{left:72px;top:450px;width:440px;font-family:'Instrument Serif';font-style:italic;font-size:66px;line-height:1;color:#3A3F44}
.ctx{left:72px;top:620px;width:330px;font-size:23px;line-height:1.35;color:#555B61}
.strip{left:48px;top:1060px;width:984px;background:#fff;border:2px solid ${INK};box-shadow:8px 8px 0 ${INK}}
.row{display:flex;align-items:center;padding:24px 30px;gap:20px}
.row+.row{border-top:1.5px dashed #C9CDD2}
.row .l{flex:1}
.row b{display:block;font-family:'JetBrains Mono';font-size:15px;color:${GRAY};font-weight:600;letter-spacing:.06em;margin-bottom:4px}
.row .p{font-size:34px;font-weight:800;letter-spacing:-.02em}
.row .c{font-family:'JetBrains Mono';font-size:28px;font-weight:800;color:${RED}}
.tag{font-family:'JetBrains Mono';font-size:14px;font-weight:700;background:${INK};color:${LIME};padding:4px 9px;border-radius:4px;margin-left:10px;vertical-align:4px}
</style></head><body>
<div class="abs grain"></div>
<img class="abs lines" src="${F(S.lines)}">
<img class="abs face" src="${F(S.photo)}">
<img class="abs" src="${LOGO_B}" style="left:72px;top:64px;height:40px">
<div class="abs mono" style="right:72px;top:72px;font-size:18px;font-weight:700">ACADEMY · NEWS</div>
<div class="abs mono kick">${S.date} · ${S.place}</div>
<h1 class="abs">${hl(S.headline, 'mark')}</h1>
<div class="abs ser">and the stock barely moved.</div>
<div class="abs ctx">${S.context}</div>
<div class="abs strip">
  <div class="row"><div class="l"><b>NASDAQ · ${S.ticker} CLOSE · ${S.date}</b><span class="p">$${S.close}</span></div><span class="c">${pct(S.close)}</span></div>
  <div class="row"><div class="l"><b>HOTCOIN · ${S.hotcoin.pair} · ${S.hotcoin.at}</b><span class="p">$${S.hotcoin.last}<span class="tag">24/7</span></span></div><span class="c">${S.hotcoin.change.replace('-', '−')} <small style="font-size:16px;color:${GRAY}">24H</small></span></div>
</div>
</body></html>`;


// ---------- P: portrait (person first). No dates and no italics on the card. dark=true for the ink colourway. ----------
const P = (dark) => {
  const bg = dark ? INK : '#fff', fg = dark ? '#fff' : INK, mute = dark ? 'rgba(255,255,255,.6)' : GRAY, rule = dark ? 'rgba(255,255,255,.22)' : LINE;
  const p = S.portrait;
  return `<html><head><style>${FONTS}
body{background:${bg};color:${fg}}
.lines{left:${p.linesX ?? 0}px;top:${p.linesY ?? 0}px;width:${p.linesW ?? 1080}px;opacity:${dark ? .2 : .14};${dark ? 'filter:invert(1);' : ''}-webkit-mask-image:linear-gradient(#000 35%,transparent 72%)}
.face{left:${p.x}px;top:${p.y}px;width:${p.w}px;-webkit-mask-image:linear-gradient(#000 ${p.fadeFrom}%,transparent ${p.fadeTo}%)}
.tag{left:72px;top:${p.tagY}px;display:flex;font-family:'JetBrains Mono';font-weight:800;letter-spacing:.05em}
.tag .n{background:${LIME};color:${INK};font-size:24px;padding:10px 16px}
.tag .r{background:${dark ? '#fff' : INK};color:${dark ? INK : '#fff'};font-size:18px;font-weight:600;padding:13px 16px}
h1{left:72px;top:${p.tagY + 76}px;width:936px;font-size:${p.h1Size || 62}px;line-height:1.02;font-weight:800;letter-spacing:-.03em}
h1 .a{color:${dark ? LIME : UP}}
h2{left:72px;top:${p.h2Y}px;width:936px;font-size:32px;line-height:1.2;font-weight:600;color:${mute};letter-spacing:-.01em}
.stats{left:72px;top:1176px;width:936px;display:flex;border-top:2px solid ${rule}}
.stats div{flex:1;padding-top:20px}
.stats div+div{padding-left:28px;border-left:1.5px solid ${rule}}
.stats b{display:block;font-family:'JetBrains Mono';font-size:16px;color:${mute};font-weight:600;letter-spacing:.06em;margin-bottom:8px}
.stats span{font-size:46px;font-weight:800;letter-spacing:-.025em}
</style></head><body>
<img class="abs lines" src="${F(S.lines)}">
<img class="abs face" src="${F(S.photo)}">
<img class="abs" src="${dark ? LOGO_W : LOGO_B}" style="left:72px;top:64px;height:40px">
<div class="abs mono" style="right:72px;top:72px;font-size:18px;font-weight:700;${dark ? `color:${INK};background:${LIME};padding:7px 16px` : `border:2px solid ${INK};background:#fff;padding:6px 16px`};border-radius:99px">ACADEMY · NEWS</div>
<div class="abs tag"><span class="n">${S.name}</span><span class="r">${S.role}</span></div>
<h1 class="abs">${hl(S.headline, 'a')}</h1>
<h2 class="abs">${S.sub}</h2>
<div class="abs stats">${S.stats.map(([k, v, c]) => `<div><b>${k}</b><span style="color:${c === 'down' ? RED : c === 'up' ? UP : fg}">${v}</span></div>`).join('')}</div>
</body></html>`;
};

const ALL = {white: A, ink: B, paper: C, portrait: () => P(true), 'portrait-light': () => P(false)};
const T = Object.fromEntries((S.templates || ['white', 'ink', 'paper']).map((k) => [k, ALL[k]]));
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
fs.mkdirSync(path.join(STORY, 'out'), {recursive: true});
for (const [k, fn] of Object.entries(T)) {
  if (ONLY && ONLY !== k) continue;
  const html = path.join(STORY, 'out', `${k}.html`);
  fs.writeFileSync(html, fn());
  await page.goto('file://' + html, {waitUntil: 'load'});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  const out = path.join(STORY, 'out', `${k}.png`);
  await page.screenshot({path: out});
  console.log(out);
}
await browser.close();
