// "10 ways to play extreme fear": tall data cards (3:16, 1080x5760), 3 design options (mint / ink / lime).
// Data as of Dec 6, 2026: Crypto Fear & Greed Index (alternative.me, daily since Feb 1, 2018), BTC/USDT and PAXG/USDT daily closes
// (Binance data-api). All returns are BTC price returns, 1 year = 365 days later; "fear episode" = first day < 25 after a day >= 50.
// Numbers (computed in this session, see fear-playbook/*.json):
//  02 fear <= 10: 76 days, 40 with a full year after; 55% up; median +13.8%.
//  03 first day of each fear episode (< 25): 23 episodes, 20 with a year after; 40% up; median -20.3%.
//  04 BTC daily close -10% or worse: 32 days since Aug 2017, 29 with a year after; 38% up; median -17.4%.
//  05 first day back at >= 50 after fear < 25: 22 times, 19 with a year after; 53% up; median +9.3%.
//  06 ladder from the Oct 6, 2025 top close $124,659: -30% $87,261 (Nov 20, 2025), -40% $74,795 (Feb 4, 2026), -50% $62,329
//     (Jun 5, 2026); average $73,397; vs Dec 6 close $45,222: -38% vs -64% for buying at the top.
//  07 $100 every Monday since Feb 5, 2018: 460 buys, $46,000 -> $125,841 (2.7x). Worst BTC drop on the way: -77% (2021-22).
//  08 $100 only in weeks with fear < 25: 91 buys, $9,100 -> $28,523 (3.1x); greed weeks (>= 75) only: 1.7x.
//  09 2026 to Dec 6: PAXG $4,362.83 -> $3,758.08 (-13.9%); BTC $88,839 -> $45,222 (-49.1%).
//  10 $10,000 on Feb 1, 2018, rebalanced 50/50 BTC/USDT monthly: $35,946, worst drop -48%; held in BTC: $49,024, worst drop -77%.
// Run: PW_PATH=$(npm root -g)/playwright node social/fear-playbook/render-tall.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const W = 1080, H = 5760;

// ---------- data ----------
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const fng = Object.fromEntries(JSON.parse(fs.readFileSync(DIR + 'fng.json')).data.map((x) => [iso(+x.timestamp * 1000), +x.value]));
const btc = Object.fromEntries(JSON.parse(fs.readFileSync(DIR + 'btc_daily.json')).map(([t, c]) => [iso(t), c]));
const pax = JSON.parse(fs.readFileSync(DIR + 'paxg_daily.json'));
const days = Object.keys(btc).sort();
const NOW = '2026-12-06';
const range = (a, b) => days.filter((d) => d >= a && d <= b);

// ---------- chart helpers (SVG) ----------
const CW = 952, CH = 820;
function lineChart({series, from, to, log = false, marks = [], hlines = [], colors, labels = [], yfmt}) {
  const ds = range(from, to);
  const all = series.flatMap((s) => ds.map((d) => s.get(d)).filter((v) => v != null));
  let lo = Math.min(...all), hi = Math.max(...all);
  const f = log ? Math.log : (v) => v;
  const pad = (f(hi) - f(lo)) * 0.08; const y0 = f(lo) - pad, y1 = f(hi) + pad;
  const X = (d) => (ds.indexOf(d) / (ds.length - 1)) * (CW - 20) + 10;
  const Y = (v) => CH - 40 - ((f(v) - y0) / (y1 - y0)) * (CH - 80);
  const paths = series.map((s, k) => {
    const pts = ds.filter((d) => s.get(d) != null).map((d) => `${X(d).toFixed(1)},${Y(s.get(d)).toFixed(1)}`);
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${colors.lines[k]}" stroke-width="${k === 0 ? 6 : 5}" stroke-linejoin="round"/>`;
  }).join('');
  const hl = hlines.map((h) => `<line x1="0" x2="${CW}" y1="${Y(h.v)}" y2="${Y(h.v)}" stroke="${h.c}" stroke-width="3" stroke-dasharray="14 10"/><text x="${CW - 6}" y="${Y(h.v) - 14}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="30" fill="${h.c}">${h.t}</text>`).join('');
  const mk = marks.filter((m) => ds.includes(m.d)).map((m) => `<circle cx="${X(m.d)}" cy="${Y(series[0].get(m.d))}" r="${m.r || 15}" fill="${m.c}" stroke="${colors.bg}" stroke-width="5"/>`).join('');
  const lb = labels.map((l) => `<text x="${l.x}" y="${l.y}" font-family="Inter Tight" font-weight="800" font-size="36" fill="${l.c}">${l.t}</text>`).join('');
  const years = ds.filter((d) => d.endsWith('-01-01')).map((d) => `<text x="${X(d)}" y="${CH - 4}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="26" fill="${colors.muted}">${d.slice(0, 4)}</text>`).join('');
  return `<svg width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}">${hl}${paths}${mk}${lb}${years}</svg>`;
}
const mapOf = (obj) => new Map(Object.entries(obj));
const BTC = mapOf(btc);

// strategy-specific series
const fwd = (d, n = 365) => { const t = new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10); return btc[t] ? btc[t] / btc[d] - 1 : null; };
const markFor = (ds, C) => ds.map((d) => { const r = fwd(d); return {d, c: r == null ? C.muted : r > 0 ? C.up : C.down}; });
const fdays = Object.keys(fng).sort();
const fear10 = fdays.filter((d) => fng[d] <= 10 && btc[d]);
const firstFear = []; { let hi = true; for (const d of fdays) { const v = fng[d]; if (v >= 50) hi = true; else if (v < 25 && hi && btc[d]) { firstFear.push(d); hi = false; } } }
const recover = []; { let low = false; for (const d of fdays) { const v = fng[d]; if (v < 25) low = true; else if (v >= 50 && low && btc[d]) { recover.push(d); low = false; } } }
const red10 = days.filter((d, i) => i > 0 && btc[d] / btc[days[i - 1]] - 1 <= -0.10 && d >= '2018-02-01');
const fearLine = new Map(fdays.map((d) => [d, fng[d]]));
// DCA value curves
function dcaCurve(cond) { const inv = new Map(), val = new Map(); let i = 0, c = 0; let d = new Date('2018-02-05');
  const end = new Date(NOW); const buys = new Set();
  while (d <= end) { const k = d.toISOString().slice(0, 10); if (btc[k] && fng[k] != null && cond(k)) buys.add(k); d = new Date(+d + 7 * 864e5); }
  for (const k of range('2018-02-05', NOW)) { if (buys.has(k)) { i += 100; c += 100 / btc[k]; } inv.set(k, i || null); val.set(k, c ? c * btc[k] : null); }
  return {inv, val}; }
const dcaAll = dcaCurve(() => true), dcaFear = dcaCurve((k) => fng[k] < 25);
// rebalance vs hold
const reb = new Map(), hold = new Map(); { let cash = 5000, coins = 5000 / btc['2018-02-01']; const h = 10000 / btc['2018-02-01'];
  for (const k of range('2018-02-01', NOW)) { if (k.endsWith('-01') && k !== '2018-02-01') { const t = cash + coins * btc[k]; cash = t / 2; coins = t / 2 / btc[k]; }
    reb.set(k, cash + coins * btc[k]); hold.set(k, h * btc[k]); } }
// 2026 rebased
const b26 = new Map(), g26 = new Map(); for (const k of range('2026-01-01', NOW)) { b26.set(k, btc[k] / btc['2026-01-01'] * 100); if (pax[k]) g26.set(k, pax[k] / pax['2026-01-01'] * 100); }

// ---------- designs ----------
const DESIGNS = {
  mint: {bg: (i) => ['#F7FBF1', '#F0F8E6', '#E9F5DA', '#E2F2CF', '#DBEFC4', '#D4ECB8', '#CDE9AD', '#C6E6A1', '#BFE395', '#B8F26A'][i], ink: '#0B0E11',
    muted: 'rgba(11,14,17,.55)', card: 'rgba(255,255,255,.7)', line: 'rgba(11,14,17,.14)', up: '#17A86B', down: '#E5484D', acc: '#17A86B',
    wm: 'symbol-black.svg', wmo: 0.05, lines: ['#0B0E11', '#17A86B', '#E5484D'], fear: '#E5484D'},
  ink: {bg: (i) => ['#07090A', '#080B0A', '#090D0A', '#0A0F0B', '#0B110B', '#0C130C', '#0D150C', '#0E170D', '#0F190D', '#101B0E'][i], ink: '#F5F7F2',
    muted: 'rgba(245,247,242,.55)', card: 'rgba(255,255,255,.06)', line: 'rgba(245,247,242,.14)', up: '#B8F26A', down: '#F6465D', acc: '#B8F26A',
    wm: 'symbol-mono-white.svg', wmo: 0.06, lines: ['#F5F7F2', '#B8F26A', '#F6465D'], fear: '#F6465D'},
  lime: {bg: (i) => (i % 2 ? '#FFFFFF' : '#B8F26A'), ink: '#0B0E11', muted: 'rgba(11,14,17,.6)', card: 'rgba(255,255,255,.75)',
    line: 'rgba(11,14,17,.18)', up: '#0F7A4D', down: '#D63B40', acc: '#0B0E11', wm: 'symbol-black.svg', wmo: 0.07,
    lines: ['#0B0E11', '#0F7A4D', '#D63B40'], fear: '#D63B40', heavy: true},
};

const V = {good: ['Worked', 'up'], flip: ['Coin flip', 'mid'], bad: ['Did not work', 'down'], safe: ['Smaller losses', 'mid']};

const CARDS = (C) => [
  {k: 'CRYPTO FEAR & GREED INDEX · DEC 6, 2026', t: '10 ways to play <s>extreme fear</s>', bigK: 'TODAY’S READING', big: '8<small>/100</small>', bigC: C.fear,
   cap: 'Extreme fear. Only 27 days since 2018 were this low or lower.', boxes: [['76', 'Days at 10 or lower, ever'], ['5', 'The lowest reading on record']],
   chartK: 'FEAR & GREED, 2018 TO TODAY', chart: lineChart({series: [fearLine], from: '2018-02-01', to: NOW, colors: {...C, lines: [C.acc]},
     hlines: [{v: 25, c: C.down, t: 'EXTREME FEAR < 25'}], marks: [{d: NOW, c: C.down, r: 20}]}),
   verdict: null, exK: 'WHAT’S INSIDE', ex: [['9 strategies tested on real Bitcoin data', ''], ['Each one: what worked, what didn’t', ''], ['Swipe →', '']]},
  {k: 'STRATEGY 1', t: 'Buy once when fear <s>hits 10 or lower</s>', bigK: 'UP ONE YEAR LATER', big: '55%', cap: 'Of all days at fear 10 or lower since 2018.',
   boxes: [['+13.8%', 'Median 1-year return'], ['76', 'Days at 10 or lower']], chartK: 'EVERY BUY, GREEN = UP 1 YEAR LATER',
   chart: lineChart({series: [BTC], from: '2018-02-01', to: NOW, log: true, colors: C, marks: markFor(fear10, C)}), verdict: 'flip',
   ex: [['Mar 14, 2020 · fear 8', '+1,040%', 'up'], ['Jun 18, 2022 · fear 6', '+39%', 'up'], ['Feb 6, 2018 · fear 8', '−55%', 'down']]},
  {k: 'STRATEGY 2', t: 'Buy the first day <s>fear drops below 25</s>', bigK: 'UP ONE YEAR LATER', big: '40%', cap: 'Of 20 fear episodes with a full year of data.',
   boxes: [['−20%', 'Median 1-year return'], ['23', 'Times it happened']], chartK: 'EVERY BUY, GREEN = UP 1 YEAR LATER',
   chart: lineChart({series: [BTC], from: '2018-02-01', to: NOW, log: true, colors: C, marks: markFor(firstFear, C)}), verdict: 'bad',
   ex: [['Mar 9, 2020', '+592%', 'up'], ['Aug 6, 2024', '+105%', 'up'], ['Nov 27, 2021', '−70%', 'down']]},
  {k: 'STRATEGY 3', t: 'Buy every day Bitcoin <s>drops 10% or more</s>', bigK: 'UP ONE YEAR LATER', big: '38%', cap: 'Of 29 crash days with a full year of data.',
   boxes: [['−17%', 'Median 1-year return'], ['32', 'Days down 10%+ since 2017']], chartK: 'EVERY BUY, GREEN = UP 1 YEAR LATER',
   chart: lineChart({series: [BTC], from: '2018-02-01', to: NOW, log: true, colors: C, marks: markFor(red10, C)}), verdict: 'bad',
   ex: [['Mar 12, 2020', '+1,092%', 'up'], ['Nov 9, 2022', '+130%', 'up'], ['Feb 5, 2018', '−50%', 'down']]},
  {k: 'STRATEGY 4', t: 'Wait until fear <s>fades back to 50</s>', bigK: 'UP ONE YEAR LATER', big: '53%', cap: 'You buy later and higher, but miss fewer traps.',
   boxes: [['+9.3%', 'Median 1-year return'], ['22', 'Times it happened']], chartK: 'EVERY BUY, GREEN = UP 1 YEAR LATER',
   chart: lineChart({series: [BTC], from: '2018-02-01', to: NOW, log: true, colors: C, marks: markFor(recover, C)}), verdict: 'flip',
   ex: [['May 8, 2020', '+501%', 'up'], ['Jan 15, 2023', '+104%', 'up'], ['Oct 2, 2021', '−60%', 'down']]},
  {k: 'STRATEGY 5', t: 'Ladder buys at <s>−30%, −40%, −50%</s>', bigK: 'THIS CYCLE, VS TODAY', big: '−38%', bigC: C.down,
   cap: 'Average ladder entry vs −64% for buying at the Oct 2025 top.', boxes: [['$73,397', 'Average entry'], ['$124,659', 'Top close, Oct 6, 2025']],
   chartK: 'BTC SINCE THE TOP, WITH THE 3 BUY LEVELS', chart: lineChart({series: [BTC], from: '2025-08-01', to: NOW, colors: C,
     hlines: [{v: 87261, c: C.acc, t: '−30%'}, {v: 74795, c: C.acc, t: '−40%'}, {v: 62329, c: C.acc, t: '−50%'}],
     marks: [{d: '2025-11-20', c: C.up}, {d: '2026-02-04', c: C.up}, {d: '2026-06-05', c: C.up}]}), verdict: 'safe',
   ex: [['−30% filled Nov 20, 2025', '$87,261', ''], ['−40% filled Feb 4, 2026', '$74,795', ''], ['−50% filled Jun 5, 2026', '$62,329', '']]},
  {k: 'STRATEGY 6', t: '$100 every week, <s>no matter what</s>', bigK: 'MONEY MULTIPLIED', big: '2.7x', bigC: C.up, cap: 'Every Monday since Feb 2018, even through today’s −64%.',
   boxes: [['$46,000', 'Put in, 460 weeks'], ['$125,841', 'Worth today']], chartK: 'PUT IN (GREY) VS WORTH (COLOUR)',
   chart: lineChart({series: [dcaAll.val, dcaAll.inv], from: '2018-02-05', to: NOW, colors: {...C, lines: [C.acc, C.muted]}}), verdict: 'good',
   ex: [['Survived the −77% crash of 2021–22', '', ''], ['No timing, no screen-watching', '', ''], ['460 buys of $100', '', '']]},
  {k: 'STRATEGY 7', t: '$100 a week, <s>only when people panic</s>', bigK: 'MONEY MULTIPLIED', big: '3.1x', bigC: C.up, cap: 'Buying only in weeks with fear under 25.',
   boxes: [['$9,100', 'Put in, 91 weeks'], ['$28,523', 'Worth today']], chartK: 'PUT IN (GREY) VS WORTH (COLOUR)',
   chart: lineChart({series: [dcaFear.val, dcaFear.inv], from: '2018-02-05', to: NOW, colors: {...C, lines: [C.acc, C.muted]}}), verdict: 'good',
   ex: [['Fear weeks only', '3.1x', 'up'], ['Every week', '2.7x', ''], ['Greed weeks only', '1.7x', 'down']]},
  {k: 'STRATEGY 8', t: 'Hide in <s>gold</s> while it’s scary', bigK: '2026 SO FAR', big: '−14%', bigC: C.down, cap: 'Tokenized gold (PAXG) vs −49% for Bitcoin this year.',
   boxes: [['−14%', 'Gold, 2026'], ['−49%', 'Bitcoin, 2026']], chartK: '2026, BOTH START AT 100',
   chart: lineChart({series: [b26, g26], from: '2026-01-01', to: NOW, colors: {...C, lines: [C.down, C.acc]},
     labels: [{x: 700, y: 120, t: 'Gold', c: C.acc}, {x: 700, y: 640, t: 'Bitcoin', c: C.down}]}), verdict: 'safe',
   ex: [['Gold: $4,363 → $3,758', '−14%', 'down'], ['Bitcoin: $88,839 → $45,222', '−49%', 'down'], ['Less pain, not a profit', '', '']]},
  {k: 'STRATEGY 9', t: 'Keep it <s>50/50</s> Bitcoin and USDT', bigK: 'WORST DROP', big: '−48%', cap: 'Rebalanced every month since 2018, vs −77% for holding Bitcoin only.',
   boxes: [['$35,946', '$10K rebalanced 50/50'], ['$49,024', '$10K just held']], chartK: 'HOLD (GREY) VS 50/50 (COLOUR)',
   chart: lineChart({series: [reb, hold], from: '2018-02-01', to: NOW, log: true, colors: {...C, lines: [C.acc, C.muted]}}), verdict: 'safe',
   ex: [['Smoother ride', '−48%', ''], ['Smaller final win', '3.6x', ''], ['Just holding', '4.9x', '']]},
];

const css = (C) => `*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:${C.ink};font-family:'Inter Tight'}
.wm{position:absolute;right:-260px;top:1500px;width:1300px;opacity:${C.wmo};transform:rotate(-12deg)}
.wm2{position:absolute;left:-320px;top:4300px;width:1100px;opacity:${C.wmo};transform:rotate(10deg)}
.col{position:absolute;left:64px;right:64px;top:70px;bottom:90px;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;justify-content:space-between;align-items:center}
.n{font:700 40px 'JetBrains Mono'}.pill{font:700 28px 'JetBrains Mono';letter-spacing:3px;border:3px solid ${C.line};border-radius:50px;padding:10px 24px}
.k{font:700 30px 'JetBrains Mono';letter-spacing:4px;color:${C.muted}}
.t{font:900 ${C.heavy ? 132 : 124}px/1.0 'Inter Tight';letter-spacing:-5px;margin-top:22px}.t s{text-decoration:none;color:${C.acc}}
.rule{height:3px;background:${C.line}}
.big{font:900 400px/.86 'Inter Tight';letter-spacing:-20px;margin-top:20px}.big small{font-size:140px;letter-spacing:-4px}
.cap{font:600 44px/1.3 'Inter Tight';color:${C.muted};margin-top:26px}
.boxes{display:flex;gap:24px}.box{flex:1;background:${C.card};border:3px solid ${C.line};border-radius:28px;padding:30px 34px}
.box b{display:block;font:900 78px/1 'Inter Tight';letter-spacing:-3px}.box i{display:block;font-style:normal;font:600 32px/1.25 'Inter Tight';color:${C.muted};margin-top:12px}
.chart{margin-top:26px}
.chips{display:flex;gap:16px;margin-top:22px;flex-wrap:wrap}.chip{font:800 44px 'Inter Tight';border-radius:60px;padding:18px 36px;background:${C.card};border:3px solid ${C.line}}
.chip.up{background:${C.up};color:${C.heavy ? '#fff' : C.bg(0)};border-color:${C.up}}.chip.down{background:${C.down};color:#fff;border-color:${C.down}}.chip.mid{background:#F5A623;color:#0B0E11;border-color:#F5A623}
.ex{display:flex;flex-direction:column;gap:20px;margin-top:22px}
.e{background:${C.card};border:3px solid ${C.line};border-radius:28px;padding:34px 36px;font:700 44px/1.25 'Inter Tight';display:flex;justify-content:space-between;align-items:center;gap:20px}
.e em{font-style:normal;font:900 52px 'Inter Tight';white-space:nowrap}.e em.up{color:${C.up}}.e em.down{color:${C.down}}
.foot{display:flex;justify-content:space-between;align-items:center}.foot img{height:54px}.foot span{font:700 28px 'JetBrains Mono';letter-spacing:3px;color:${C.muted}}`;

const page = (C, c, i) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@700&display=block">
<style>${css(C)}</style></head><body style="background:${C.bg(i)}">
<img class="wm" src="file://${BRAND}${C.wm}"><img class="wm2" src="file://${BRAND}${C.wm}">
<div class="col">
  <div class="top"><span class="n">${String(i + 1).padStart(2, '0')}/10</span><span class="pill">DEC 2026</span></div>
  <div><div class="k">${c.k}</div><p class="t">${c.t}</p></div>
  <div class="rule"></div>
  <div><div class="k">${c.bigK}</div><div class="big" style="color:${c.bigC || C.ink};${c.big.includes('\u2212') ? 'font-size:330px;letter-spacing:-16px' : ''}">${c.big}</div><p class="cap">${c.cap}</p></div>
  <div class="boxes">${c.boxes.map(([b, t]) => `<div class="box"><b>${b}</b><i>${t}</i></div>`).join('')}</div>
  <div class="rule"></div>
  <div><div class="k">${c.chartK}</div><div class="chart">${c.chart}</div></div>
  <div class="rule"></div>
  ${c.verdict ? `<div><div class="k">VERDICT</div><div class="chips"><span class="chip ${V[c.verdict][1]}">${V[c.verdict][0]}</span></div></div><div class="rule"></div>` : ''}
  <div><div class="k">${c.exK || 'REAL TIMES, 1 YEAR LATER'}</div><div class="ex">${c.ex.map(([a, b, cl]) => `<div class="e">${a}${b ? `<em class="${cl}">${b}</em>` : ''}</div>`).join('')}</div></div>
  <div class="foot"><img src="file://${BRAND}${C.wm.includes('white') ? 'logo-official-white.png' : 'logo-official-black.png'}"><span>NOT FINANCIAL ADVICE</span></div>
</div></body></html>`;

const only = process.argv[2];
fs.mkdirSync(DIR + 'out', {recursive: true}); fs.mkdirSync(DIR + 'tall', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: W, height: H}, deviceScaleFactor: +(process.env.SCALE || 1)});
for (const [name, C] of Object.entries(DESIGNS)) {
  if (only && only !== name) continue;
  for (const [i, c] of CARDS(C).entries()) {
    // examples for strategy cards use "REAL TIMES" unless the card sets its own heading
    if (c.k.startsWith('STRATEGY') && !c.exK) c.exK = ['STRATEGY 5', 'STRATEGY 6', 'STRATEGY 7', 'STRATEGY 8', 'STRATEGY 9'].includes(c.k) ? 'IN NUMBERS' : 'REAL TIMES, 1 YEAR LATER';
    fs.writeFileSync(DIR + `out/${name}-${i + 1}.html`, page(C, c, i));
    await p.goto('file://' + DIR + `out/${name}-${i + 1}.html`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({path: DIR + `tall/${name}-${String(i + 1).padStart(2, '0')}.png`});
  }
}
await b.close();
console.log('done');
