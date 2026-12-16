// THE WEEKLY DROP: Hotcoin's weekly interactive futures giveaway (100 to 200 USDT a week, 3 rotating mechanics).
// Style: the house "art template" Alex approved Dec 2 ("from now on this is the template"): designer's classical halftone
// gallery background on top, kicker + huge number + bold line + dim line, frosted dark panel, mono date bottom-left,
// white logo bottom-right. Each mechanic gets its own statue so two weeks never look the same.
//
// Sources (every number on a graphic):
//  - BTC 7-day line: CoinGecko /coins/bitcoin/market_chart?vs_currency=usd&days=7 (hourly), fetched at render time.
//  - "BTC now": Hotcoin public API api.hotcoinfin.com/v1/market/ticker?symbol=btc_usdt (last), fetched at render time.
//    The same Hotcoin BTC/USDT price settles the game (Sunday 20:00:00 UTC+8), so the graphic and the result use one source.
//  - Prize amounts: the program spec in social/weekly-drop/PROGRAM.md (draft, needs Alex's approval).
//
// Run:  node social/weekly-drop/render.mjs [close|caption|sprint|all]
//       (needs the gallery once: bash social/weekly-drop/fetch-gallery.sh; Playwright via PW_PATH or global install)
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const OUT = join(HERE, 'out');
const GAL = join(HERE, 'assets', 'gallery');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const C = { ink: '#07090A', paper: '#F2F0E8', lime: '#B8F26A', green: '#7EC25A', dim: 'rgba(242,240,232,.62)', line: 'rgba(255,255,255,.12)', up: '#5FD38D', down: '#FF6B6B' };
const LOGO = readFileSync(join(ROOT, 'brand-kit', 'logo', 'hotcoin-logo-white.svg'), 'utf8').replace(/fill="#ffffff"/gi, 'fill="currentColor"');
const logo = (h) => `<div style="height:${h}px;color:${C.paper};display:flex">${LOGO.replace('<svg', `<svg style="height:${h}px;width:auto"`)}</div>`;

// gallery id -> subject side + x offset (mirrors brand-kit/v2/house/house.mjs GALLERY)
const GALLERY = { '04': ['l', 'athena', -150], '13': ['l', 'medusa', 0], '17': ['r', 'winged victory', -200], '09': ['r', 'draped statue', 0], '08': ['l', 'ionic column', 0] };
function galleryBg(id, height = 760) {
  const f = join(GAL, `${id}.jpg`);
  if (!existsSync(f)) throw new Error(`gallery ${id} missing: run bash social/weekly-drop/fetch-gallery.sh`);
  const [side, , x] = GALLERY[id];
  const subj = side === 'r' ? 'right' : 'left';
  const textSide = side === 'r' ? 'left' : 'right';
  const dir = textSide === 'left' ? '90deg' : '270deg';
  const uri = 'data:image/jpeg;base64,' + readFileSync(f).toString('base64');
  return { textSide, html: `<div class="ab" style="inset:0">
<div class="ab" style="inset:0 0 auto 0;height:${height}px;background:url(${uri}) ${subj} ${Math.round(x * height / 1080)}px top 0/auto ${height}px no-repeat"></div>
<div class="ab" style="inset:0;background:linear-gradient(${dir},rgba(7,9,10,.94) 0%,rgba(7,9,10,.6) 52%,rgba(7,9,10,0) 82%)"></div>
<div class="ab" style="left:0;right:0;top:${height - 200}px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),${C.ink})"></div>
<div class="ab" style="left:0;right:0;top:${height + 18}px;bottom:0;background:${C.ink}"></div></div>` };
}

const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block">`;
const page = (body) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
*{box-sizing:border-box;margin:0;padding:0} body{width:1080px;height:1350px;overflow:hidden}
#canvas{position:relative;width:1080px;height:1350px;overflow:hidden;background:${C.ink};color:${C.paper};font-family:'Inter Tight',sans-serif;-webkit-font-smoothing:antialiased}
.m{font-family:'JetBrains Mono',monospace;font-variant-numeric:tabular-nums} .ab{position:absolute}
.kick{font:700 24px 'JetBrains Mono';letter-spacing:3px;text-transform:uppercase;color:${C.green}}
.hero{font-weight:800;letter-spacing:-6px;line-height:.88;font-variant-numeric:tabular-nums}
.hero small{font-size:.42em;letter-spacing:-1px;margin-left:14px;color:${C.lime}}
.l1{font-weight:700;font-size:42px;letter-spacing:-.8px;line-height:1.14}
.l2{font-size:29px;color:${C.dim};line-height:1.35}
.panel{border-radius:22px;background:rgba(11,14,17,.74);backdrop-filter:blur(14px);border:1px solid ${C.line}}
.lab{font:500 23px 'JetBrains Mono';letter-spacing:1.5px;color:${C.dim};text-transform:uppercase}
.prizes{display:grid;border-top:1px solid ${C.line}}
.prizes>div{padding-top:20px} .pv{font:700 46px 'JetBrains Mono';margin-top:6px;letter-spacing:-1px} .pl{font:500 22px 'JetBrains Mono';color:${C.dim};text-transform:uppercase;letter-spacing:1px}
.steps{display:flex;gap:16px} .step{flex:1;display:flex;gap:14px;align-items:flex-start;font-size:27px;line-height:1.25;font-weight:600}
.step b{flex:none;width:42px;height:42px;border-radius:50%;background:${C.lime};color:${C.ink};font:700 22px 'JetBrains Mono';display:flex;align-items:center;justify-content:center;margin-top:-4px}
</style></head><body><div id="canvas">${body}</div></body></html>`;

function frame(d) {
  const bg = galleryBg(d.bg, d.bgH || 760);
  const L = bg.textSide === 'left';
  return page(`${bg.html}
<div class="ab" style="${L ? 'left' : 'right'}:64px;top:64px;width:${d.headW || 660}px;text-align:${L ? 'left' : 'right'}">
  <div class="kick">${d.kicker}</div>
  <div class="hero" style="font-size:${d.heroSize || 168}px;margin-top:22px">${d.hero}</div>
  <div class="l1" style="margin-top:26px">${d.line1}</div>
  <div class="l2" style="margin-top:12px">${d.line2}</div>
</div>
<div class="ab panel" style="left:40px;right:40px;top:${d.panelTop}px;bottom:110px;padding:30px 34px;display:flex;flex-direction:column;justify-content:space-between">${d.panel}</div>
<div class="ab m" style="left:64px;bottom:50px;font-size:24px;letter-spacing:2px;color:${C.dim}">${d.date}</div>
<div class="ab" style="right:64px;bottom:46px">${logo(32)}</div>`);
}

const steps = (arr) => `<div class="steps">${arr.map((s, i) => `<div class="step"><b>${i + 1}</b><span>${s}</span></div>`).join('')}</div>`;
const prizes = (arr, cols) => `<div class="prizes" style="grid-template-columns:${cols || `repeat(${arr.length},1fr)`}">${arr.map(([l, v, c]) => `<div><div class="pl">${l}</div><div class="pv" style="color:${c || C.paper}">${v}</div></div>`).join('')}</div>`;
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');

// ---------- data ----------
async function getJSON(u, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(u, { headers: { accept: 'application/json' } }); if (r.ok) return await r.json(); } catch {}
    await new Promise(r => setTimeout(r, 2500 * (i + 1)));
  }
  throw new Error('fetch failed ' + u);
}
async function btcData() {
  const cg = await getJSON('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=7');
  const hc = await getJSON('https://api.hotcoinfin.com/v1/market/ticker?symbol=btc_usdt');
  const t = hc.ticker[0].ticker[0];
  return { series: cg.prices, now: +t.last, ts: t.ts };
}

// ---------- panels ----------
// Chart: last 7 days of BTC (solid), then a dashed run-out to the settlement time with a "?" marker.
function closePanel({ series, now, ts }, settle, cfg) {
  const W = 940, H = 300, t0 = series[0][0], t1 = settle.getTime();
  const pts = series.map(([t, p]) => [t, p]).concat([[ts, now]]);
  const ps = pts.map(p => p[1]); const lo = Math.min(...ps), hi = Math.max(...ps), pad = (hi - lo) * 0.35;
  const min = lo - pad, max = hi + pad;
  const X = (t) => ((t - t0) / (t1 - t0)) * (W - 40) + 4, Y = (p) => H - ((p - min) / (max - min)) * H;
  const d = pts.map(([t, p], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(p).toFixed(1)}`).join(' ');
  const xn = X(ts), yn = Y(now), xs = X(t1), ys = Y(now);
  const day = 864e5, labels = [];
  for (let k = 0; k < 20; k++) { // day ticks at 00:00 UTC+8
    const tt = Math.ceil((t0 + 8 * 36e5) / day) * day - 8 * 36e5 + k * day; if (tt > t1) break;
    const dt = new Date(tt + 8 * 36e5); labels.push([X(tt), dt.toUTCString().slice(0, 3).toUpperCase()]);
  }
  const svg = `<svg width="${W}" height="${H + 40}" viewBox="0 0 ${W} ${H + 40}" style="display:block;overflow:visible">
${labels.map(([x, l]) => `<line x1="${x}" x2="${x}" y1="0" y2="${H}" stroke="rgba(255,255,255,.07)"/><text x="${x + 6}" y="${H + 32}" fill="rgba(242,240,232,.5)" font-family="JetBrains Mono" font-size="20">${l}</text>`).join('')}
<path d="${d} L${xn},${H} L4,${H} Z" fill="rgba(126,194,90,.14)"/>
<path d="${d}" fill="none" stroke="${C.paper}" stroke-width="4" stroke-linejoin="round"/>
<line x1="${xn}" y1="${yn}" x2="${xs - 34}" y2="${ys}" stroke="${C.lime}" stroke-width="4" stroke-dasharray="10 12"/>
<circle cx="${xn}" cy="${yn}" r="11" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>
<circle cx="${xs - 6}" cy="${ys}" r="30" fill="${C.lime}"/>
<text x="${xs - 6}" y="${ys + 13}" text-anchor="middle" fill="${C.ink}" font-family="Inter Tight" font-weight="800" font-size="38">?</text></svg>`;
  return `<div style="display:flex;justify-content:space-between" class="lab"><span>BTC/USDT, last 7 days</span><span style="color:${C.paper}">Now ${usd(now)}</span></div>
<div style="position:relative;margin-top:6px">${svg}
  <div class="m" style="position:absolute;right:-6px;top:${Math.max(0, ys - 92)}px;font-size:22px;font-weight:700;color:${C.lime};text-align:right">${cfg.settleLabel}</div></div>
${prizes([['Closest', '50 USDT', C.lime], ['2nd', '30 USDT'], ['3rd', '20 USDT'], ['10 random', '5 USDT']])}
${steps(cfg.steps)}`;
}

function captionPanel(cfg) {
  return `${steps(cfg.steps)}
${prizes([['Top 3 captions', '30 USDT each', C.lime], ['12 random entries', '5 USDT each']], '1.15fr 1fr')}`;
}

function sprintPanel(cfg) {
  const rows = [['1st', '60 USDT', C.lime], ['2nd', '40 USDT'], ['3rd', '30 USDT'], ['4th to 10th', '10 USDT each']];
  return `<div class="lab">Leaderboard prizes, futures volume ${cfg.window}</div>
<div style="border-top:1px solid ${C.line}">${rows.map(([l, v, c]) => `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:16px 0;border-bottom:1px solid ${C.line}"><span class="m" style="font-size:30px;color:${C.dim}">${l}</span><span class="m" style="font-size:44px;font-weight:700;color:${c || C.paper}">${v}</span></div>`).join('')}</div>
${steps(cfg.steps)}`;
}

// ---------- jobs ----------
// Week 1 pilot: Thu Dec 17 launch, entries close Sat Dec 19 20:00, settle Sun Dec 20 20:00:00 UTC+8.
const SETTLE = new Date('2026-12-20T12:00:00Z');
async function jobs(which) {
  const out = [];
  if (which === 'close' || which === 'all') {
    const btc = await btcData();
    out.push({ name: 'w01-call-the-close', html: frame({
      bg: '04', panelTop: 560, headW: 640,
      kicker: 'Weekly drop · Call the close', hero: '150<small>USDT</small>',
      line1: 'Where does $BTC close<br>on Sunday at 20:00?', line2: 'Closest call wins futures trial funds.',
      panel: closePanel(btc, SETTLE, { settleLabel: 'SUN 20:00<br>UTC+8', steps: ['Follow @HotcoinGlobal', 'Reply with one price', 'Closes Sat 20:00 UTC+8'] }),
      date: 'DEC 17 TO 20, 2026' }) });
  }
  if (which === 'caption' || which === 'all') {
    out.push({ name: 'tpl-caption-this', html: frame({
      bg: '13', bgH: 1180, panelTop: 1010, headW: 560,
      kicker: 'Weekly drop · Caption this', hero: '150<small>USDT</small>',
      line1: 'She just checked<br>her portfolio.', line2: 'Best three captions win futures trial funds.',
      panel: captionPanel({ steps: ['Quote this post with your caption', 'Follow @HotcoinGlobal', 'Closes Sat 20:00 UTC+8'] }),
      date: 'DEC 21 TO 27, 2026' }) });
  }
  if (which === 'sprint' || which === 'all') {
    out.push({ name: 'tpl-volume-sprint', html: frame({
      bg: '17', panelTop: 650, headW: 620,
      kicker: 'Weekly drop · Volume sprint', hero: '200<small>USDT</small>',
      line1: 'Seven days. One<br>futures leaderboard.', line2: 'Top 10 by futures volume win trial funds.',
      panel: sprintPanel({ window: 'Mon to Sun', steps: ['Reply IN with your UID', 'Trade USDT-M futures', 'Min. 10,000 USDT volume'] }),
      date: 'DEC 28, 2026 TO JAN 3, 2027' }) });
  }
  return out;
}

const which = process.argv[2] || 'all';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
for (const j of await jobs(which)) {
  const p = await ctx.newPage();
  await p.setContent(j.html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  // QA: text clipped or overflowing its box, or overlapping the panel
  const qa = await p.evaluate(() => {
    const bad = [];
    for (const el of document.querySelectorAll('#canvas *')) {
      if (!el.childElementCount && el.textContent.trim() && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && getComputedStyle(el).display !== 'inline') bad.push(el.textContent.trim().slice(0, 40));
    }
    const panel = document.querySelector('.panel').getBoundingClientRect();
    for (const el of document.querySelectorAll('.l2,.l1,.hero')) { const r = el.getBoundingClientRect(); if (r.bottom > panel.top - 8) bad.push('overlaps panel: ' + el.className); }
    return bad;
  });
  if (/—/.test(j.html.replace(/<[^>]+>/g, ''))) qa.push('em dash');
  await p.screenshot({ path: join(OUT, `${j.name}.png`) });
  writeFileSync(join(OUT, `${j.name}.html`), j.html);
  console.log(j.name, qa.length ? 'QA: ' + qa.join(' | ') : 'QA ok');
  await p.close();
}
await browser.close();
