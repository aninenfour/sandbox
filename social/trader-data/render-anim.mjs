// Daily 18:30 trader data post: animated v4 collages ("newspaper cut-out" stop motion).
// Alex, Dec 17: picked the v4 collage look and asked for the elements to move like a newspaper animation,
// headline text stays still, GIF-like loop. So: same compositions as render-art.mjs, each object on its own layer,
// 12 fps stop motion with a small per-frame "boil" jitter (paper cut-outs moved by hand), headline and logo fixed.
// Output: out/<date>-<type>-anim.gif (X/Telegram GIF) and out/<date>-<type>-anim.mp4 (3 loops, for X video).
// Objects: Unsplash cut-outs (art/), credited in hotcoin-tradfi/FOOTAGE_CREDITS.md. Coin logos: CoinGecko only.
// Run: node social/trader-data/render-anim.mjs social/trader-data/data/2026-12-17-fear.json
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(DIR, '../..');
const LOGO = `file://${ROOT}/hotcoin-tradfi/public/brand/logo-official-white.png`;
const FIELD = '#14532D', FIELD2 = '#0D3B20', LIME = '#B8F26A', INK = '#0B0E11', PAPER = '#F2EFE6', LOSS = '#E5484D';
const FPS = 12, SECONDS = 3, N = process.env.FRAMES ? +process.env.FRAMES : FPS * SECONDS;
// Backgrounds rotate by day of year (Alex, Dec 17: "play with bg, some gradient, no AI slop"), so two days in a row
// never share a field. Override with BG=<n>. All stay inside ink / greens / lime.
const BGS = [
  ['classic', `radial-gradient(110% 85% at 55% 65%, #14532D 0%, #0D3B20 100%)`, ''],
  ['gradient', `linear-gradient(165deg, #062614 0%, #0F4A27 38%, #1E8A47 74%, #8FD45E 100%)`, ''],
  ['sunburst', `repeating-conic-gradient(from 0deg at 62% 72%, #11502B 0deg 9deg, #0C3D21 9deg 18deg)`,
    `<div style="position:absolute;inset:0;background:radial-gradient(70% 55% at 62% 72%, rgba(184,242,106,.28) 0%, rgba(184,242,106,0) 70%),linear-gradient(180deg,#0A3019 0%,rgba(10,48,25,0) 42%)"></div>`],
  ['halftone', `linear-gradient(180deg, #0B3A20 0%, #11552E 100%)`,
    `<div style="position:absolute;inset:0;background-image:radial-gradient(circle, rgba(184,242,106,.55) 0 5px, transparent 6px);background-size:26px 26px;-webkit-mask-image:radial-gradient(75% 60% at 85% 95%, #000 0%, transparent 75%);mask-image:radial-gradient(75% 60% at 85% 95%, #000 0%, transparent 75%)"></div>`],
  ['ink', `radial-gradient(90% 70% at 60% 75%, #145A31 0%, #0A2416 55%, #07090A 100%)`, ''],
];

const d = JSON.parse(fs.readFileSync(path.resolve(process.argv[2]), 'utf8'));
const B = (v) => `$${(v / 1e9).toFixed(1)}B`;
const art = (n) => `file://${DIR}/art/${n}.png`;
const logo = (id) => `file://${DIR}/logos/${id}.png`;
// a layer: full-frame box that the frame script moves; ox/oy = pivot in frame pixels
const L = (id, ox, oy, inner) => `<div id="${id}" class="L" style="transform-origin:${ox}px ${oy}px">${inner}</div>`;

function tornRect(x, y, w, h, seed, edges = 'tb') {
  let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const j = (a) => (r() - .5) * a;
  let p = `M${x} ${y}`;
  for (let i = 0; i <= w; i += 16) p += ` L${x + i} ${y + (edges.includes('t') ? j(18) : 0)}`;
  for (let i = 0; i <= h; i += 16) p += ` L${x + w + (edges.includes('r') ? j(14) : 0)} ${y + i}`;
  for (let i = w; i >= 0; i -= 16) p += ` L${x + i} ${y + h + (edges.includes('b') ? j(18) : 0)}`;
  for (let i = h; i >= 0; i -= 16) p += ` L${x + (edges.includes('l') ? j(14) : 0)} ${y + i}`;
  return p + ' Z';
}
const badgeImg = (id, s) => `<img src="${logo(id)}" style="display:block;width:${s}px;height:${s}px;border-radius:50%;border:${Math.round(s / 18)}px solid #fff;background:#fff;box-shadow:0 20px 34px rgba(0,0,0,.38)">`;
const head = (txt, top = 150, size = 112) => `<div style="position:absolute;left:72px;right:64px;top:${top}px;font-weight:800;font-size:${size}px;line-height:.98;letter-spacing:-4px;color:#fff">${txt}</div>`;

// ---------- FEAR ----------
function calendar(n, x, y, rot, pageOnly = false) {
  const hide = pageOnly ? 'visibility:hidden;' : '';
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:250px;transform:rotate(${rot}deg);filter:drop-shadow(0 22px 26px rgba(0,0,0,.4))">
    <div style="${hide}height:30px;background:#2a2a2a;border-radius:8px 8px 0 0;display:flex;justify-content:space-around;align-items:center">${'<i style="width:14px;height:14px;border-radius:99px;background:#999;display:block"></i>'.repeat(4)}</div>
    <div class="m" style="${hide}background:${LOSS};color:#fff;font-weight:700;font-size:24px;letter-spacing:4px;text-align:center;padding:8px 0">DAY</div>
    <div style="background:${PAPER};text-align:center;font-weight:800;font-size:150px;line-height:1;letter-spacing:-6px;color:${INK};padding:10px 0 18px">${n}</div>
    ${pageOnly ? '' : '<div style="height:8px;background:#ddd9cf"></div><div style="height:6px;background:#cfcabd;margin:0 4px"></div>'}</div>`;
}
function gauge(v, x, y, size, rot) {
  const a = Math.PI * (1 - v / 100), cx = size / 2, cy = size / 2, r = size * .38;
  const nx = cx + Math.cos(a) * r * .92, ny = cy - Math.sin(a) * r * .92;
  const arc = (from, to, col) => { const a1 = Math.PI * (1 - from / 100), a2 = Math.PI * (1 - to / 100);
    return `<path d="M${cx + Math.cos(a1) * r} ${cy - Math.sin(a1) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a2) * r} ${cy - Math.sin(a2) * r}" stroke="${col}" stroke-width="${size * .09}" fill="none"/>`; };
  return `<svg width="${size}" height="${size * .68}" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);overflow:visible;filter:drop-shadow(0 18px 22px rgba(0,0,0,.4))">
    <path d="M${size * .02} ${cy + size * .1} A${size * .48} ${size * .48} 0 0 1 ${size * .98} ${cy + size * .1} Z" fill="#fff"/>
    ${arc(0, 25, LOSS)}${arc(25, 45, '#F0A04B')}${arc(45, 55, '#D9D9D9')}${arc(55, 75, '#9BD66B')}${arc(75, 100, '#17A86B')}
    <g id="needle" data-c="${cx} ${cy}"><line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${INK}" stroke-width="${size * .035}" stroke-linecap="round"/></g>
    <circle cx="${cx}" cy="${cy}" r="${size * .05}" fill="${INK}"/></svg>`;
}
function fear() {
  const s = d.extreme_fear_streak_days;
  return {
    html: `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="470" cy="900" r="360" fill="${LIME}"/></svg>
${L('mask', 430, 820, `<img src="${art('mask')}" style="position:absolute;left:170px;top:520px;width:520px;filter:drop-shadow(0 34px 44px rgba(0,0,0,.45))">`)}
${L('shock', 110, 580, `<svg width="1080" height="1350" style="position:absolute;inset:0"><g stroke="${LIME}" stroke-width="9" stroke-linecap="round">
  <path d="M120 600 l-50 -40"/><path d="M100 680 l-64 -6"/><path d="M150 530 l-26 -56"/></g></svg>`)}
${L('cal', 825, 600, calendar(s, 700, 470, 7))}
${L('page', 825, 560, calendar(Math.max(s - 1, 0), 700, 470, 7, true))}
${L('gauge', 805, 1100, gauge(d.now, 640, 990, 330, -8))}
${head(s > 1 ? `${s} days of<br>extreme fear.` : 'Extreme fear<br>today.')}`,
    // t in [0,1): mask trembles, shock lines flicker, yesterday's page slides in and is torn off, needle quivers in fear
    frame: `
      const w = Math.sin(TAU * 6 * t);
      set('mask', 7 * w, 0, 1.6 * w);
      set('shock', 0, 0, 0, w > 0 ? 1.08 : .92, w > -.2 ? 1 : 0);
      let px = 0, py = 0, pr = 0, po = 1;
      if (t < .12) { const k = 1 - t / .12; px = 420 * k * k; pr = 25 * k * k; }
      else if (t > .3) { const k = Math.min((t - .3) / .25, 1); py = 1100 * k * k; pr = 55 * k; po = k < 1 ? 1 : 0; }
      set('page', px, py, pr, 1, po);
      set('cal', 0, 0, 0);
      set('gauge', 0, 0, 0);
      const n = document.getElementById('needle'); n.setAttribute('transform', 'rotate(' + (5 * Math.sin(TAU * 9 * t)) + ' ' + n.dataset.c + ')');`
  };
}

// ---------- TRENDING: the 5 coins everyone is watching today, as newspaper clippings; binoculars scan them ----------
// Alex, Dec 17: "tops / comparison / stats" posts on the coins people talk about ($PI, memes); never name the data source.
function trending() {
  const rows = d.rows.slice(0, 5), top = rows[0];
  const pct = (v) => `${v >= 0 ? '▲' : '▼'} ${Math.abs(v).toFixed(Math.abs(v) < 10 ? 1 : 0)}%`;
  const strip = (r, i) => {
    const y = 470 + i * 150, first = i === 0;
    return L('s' + i, 370, y + 60, `<div style="position:absolute;left:60px;top:${y}px;width:620px;height:120px;transform:rotate(${[-2, 1.5, -1, 2, -1.5][i]}deg)">
      <svg width="620" height="120" style="position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 16px 20px rgba(0,0,0,.4))"><path d="${tornRect(0, 0, 620, 120, 11 + i * 7, 'lr')}" fill="${first ? LIME : PAPER}"/></svg>
      <div class="m" style="position:absolute;left:26px;top:36px;font-size:40px;font-weight:700;color:${INK}">${r.rank}</div>
      <img src="${logo(r.coin_id)}" style="position:absolute;left:84px;top:22px;width:76px;height:76px;border-radius:50%;background:#fff">
      <div style="position:absolute;left:180px;top:26px;font-size:60px;font-weight:800;letter-spacing:-2px;line-height:1;color:${INK}">$${r.sym}</div>
      <div style="position:absolute;right:24px;top:32px;font-size:52px;font-weight:800;letter-spacing:-1px;line-height:1;color:${first ? INK : (r.chg24 >= 0 ? '#17A86B' : LOSS)}">${pct(r.chg24)}</div></div>`);
  };
  return {
    html: `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="880" cy="930" r="210" fill="${LIME}"/></svg>
${L('binos', 880, 940, `<img src="${art('binoculars')}" style="position:absolute;left:690px;top:810px;width:380px;filter:drop-shadow(0 30px 40px rgba(0,0,0,.5))">`)}
${rows.map(strip).join('')}
${head(`Everyone is watching<br>$${top.sym} today.`, 150, 100)}`,
    // binoculars scan up and down the list; each clipping gets "stamped" in turn, then #1 pops
    frame: `
      set('binos', -14 * Math.sin(TAU * t), 18 * Math.sin(TAU * 2 * t), 5 * Math.sin(TAU * t));
      for (let i = 0; i < ${rows.length}; i++) {
        const a = i * .13, u = (t - a) / .12;
        const on = u >= 0 && u < 1, k = on ? Math.sin(Math.PI * u) : 0;
        let sc = 1 + .06 * k, rx = 0;
        if (i === 0 && t > .72) { const v = (t - .72) / .28; sc = 1 + .1 * Math.sin(Math.PI * Math.min(v * 2, 1)); }
        if (on) rx = 14 * k;
        set('s' + i, rx, 0, 1.5 * k * (i % 2 ? 1 : -1), sc);
      }`
  };
}

// ---------- FUNDING: bears pay bulls (or the other way round). Alex, Dec 17: "is this good or bad?" was unclear,
// so the picture now shows who pays whom: coins with the project's logo fly from the paying animal to the paid one.
function funding() {
  const rows = [...d.longs, ...d.shorts].sort((a, b) => Math.abs(b.apr) - Math.abs(a.apr));
  const t = rows[0], apr = Math.abs(t.apr).toFixed(0), bearsPay = t.apr < 0;
  const txt = bearsPay ? `$${t.sym} bears are<br>paying bulls<br>${apr}% a year.` : `$${t.sym} bulls are<br>paying bears<br>${apr}% a year.`;
  // bear (mirrored, facing right) bottom-left, bull (facing left) bottom-right; coins arc from payer to payee
  const from = bearsPay ? [400, 1000] : [700, 1040], to = bearsPay ? [700, 1040] : [400, 1000];
  const apex = [550, 640];
  const tag = (txt, x, y, rot, bg) => `<div class="m" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);background:${bg};color:#fff;font-weight:700;font-size:34px;letter-spacing:1px;padding:10px 18px;box-shadow:0 12px 20px rgba(0,0,0,.35)">${txt}</div>`;
  const coins = [0, 1, 2].map((i) => `<div id="c${i}" class="L" style="left:${-50}px;top:${-50}px;width:100px;height:100px;right:auto;bottom:auto;transform-origin:50% 50%">${badgeImg(t.coin_id, 100)}</div>`).join('');
  return {
    html: `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="560" cy="930" r="330" fill="${LIME}"/>
  <path d="M${from[0]} ${from[1]} Q ${apex[0]} ${apex[1] - 160} ${to[0]} ${to[1]}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 22" stroke-linecap="round" opacity=".9"/></svg>
${L('bear', 260, 1250, `<img src="${art('bear')}" style="position:absolute;left:0px;top:900px;width:520px;transform:scaleX(-1);filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))">`)}
${L('bull', 820, 1230, `<img src="${art('bull')}" style="position:absolute;left:490px;top:1010px;width:610px;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))">`)}
${L('tagA', 150, 860, tag(bearsPay ? 'BEARS PAY' : 'BEARS GET PAID', 50, 830, -5, bearsPay ? LOSS : '#17A86B'))}
${L('tagB', 880, 980, tag(bearsPay ? 'BULLS GET PAID' : 'BULLS PAY', 700, 950, 4, bearsPay ? '#17A86B' : LOSS))}
${coins}
${head(txt, 150, 100)}`,
    // three coins fly payer -> payee along the arc, staggered; payer flinches, payee bobs happily
    frame: `
      const P0 = [${from}], P1 = [${apex[0]}, ${apex[1] - 160}], P2 = [${to}];
      for (let i = 0; i < 3; i++) {
        const u = (t + i / 3) % 1, q = 1 - u;
        const x = q * q * P0[0] + 2 * q * u * P1[0] + u * u * P2[0], y = q * q * P0[1] + 2 * q * u * P1[1] + u * u * P2[1];
        set('c' + i, x, y, 0, .75 + .35 * Math.sin(Math.PI * u), u < .06 ? u / .06 : (u > .94 ? (1 - u) / .06 : 1), Math.max(.2, Math.abs(Math.cos(TAU * 2 * u))));
      }
      const w = Math.sin(TAU * 3 * t);
      set('bear', -6 * Math.abs(w), 0, -1.2 * w);
      set('bull', 0, -10 * Math.abs(w), 1.5 * w);
      set('tagA', 0, 0, 0, 1 + .05 * Math.abs(w));
      set('tagB', 0, 0, 0, 1 + .07 * Math.abs(Math.sin(TAU * 3 * t + 1)));`
  };
}

// ---------- STABLES: the line runs off the chart into the drain; USDT and USDC spiral down ----------
function stables() {
  const s = d.series.slice(-90), W = 540, H = 270;
  const v = s.map((q) => q[1]), lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * .1;
  const x = (i) => i * W / (s.length - 1), y = (val) => H - (val - (lo - pad)) / ((hi + pad) - (lo - pad)) * H;
  const pts = s.map((q, i) => `${x(i).toFixed(1)},${y(q[1]).toFixed(1)}`).join(' ');
  const out = d.d30 < 0;
  const txt = out ? `Stablecoin supply fell<br>${B(-d.d30)} in a month.` : `Stablecoin supply grew<br>${B(d.d30)} in a month.`;
  const dX = 540, dY = 800, dS = 470, dc = [dX + dS / 2, dY + dS / 2];
  const orb = (id, coin, sz) => `<div id="${id}" class="L" style="left:${dc[0] - sz / 2}px;top:${dc[1] - sz / 2}px;width:${sz}px;height:${sz}px;right:auto;bottom:auto;transform-origin:50% 50%">${badgeImg(coin, sz)}</div>`;
  return {
    html: `
<svg width="1080" height="1350" style="position:absolute;inset:0"><circle cx="${dc[0]}" cy="${dc[1]}" r="${dS / 2 + 70}" fill="${LIME}"/></svg>
${L('drain', dc[0], dc[1], `<img src="${art('drain')}" style="position:absolute;left:${dX}px;top:${dY}px;width:${dS}px;border-radius:50%;box-shadow:0 30px 50px rgba(0,0,0,.5)">
<svg width="1080" height="1350" style="position:absolute;inset:0"><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85">
  <path d="M${dc[0] - 150} ${dc[1] - 40} A160 160 0 0 1 ${dc[0] + 60} ${dc[1] - 160}"/>
  <path d="M${dc[0] + 170} ${dc[1] + 30} A170 170 0 0 1 ${dc[0] - 10} ${dc[1] + 180}"/></g></svg>`)}
${L('card', 350, 630, `<div style="position:absolute;left:40px;top:430px;width:620px;height:400px;transform:rotate(-5deg)">
  <svg width="620" height="400" style="position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 24px 30px rgba(0,0,0,.45))"><path d="${tornRect(0, 0, 620, 400, 5, 'tblr')}" fill="${PAPER}"/></svg>
  <svg width="${W}" height="${H}" style="position:absolute;left:40px;top:70px;overflow:visible">
    <polyline points="${pts}" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></svg>
  <div class="m" style="position:absolute;left:40px;top:28px;font-size:22px;font-weight:700;letter-spacing:3px;color:${INK}">USD STABLECOINS · 90 DAYS</div>
</div>`)}
<svg width="1080" height="1350" style="position:absolute;inset:0"><path id="flow" d="M620 745 C 700 790, ${dc[0] - 40} ${dc[1] - 90}, ${dc[0]} ${dc[1]}" fill="none" stroke="${out ? LOSS : '#17A86B'}" stroke-width="10" stroke-linecap="round"/></svg>
${orb('usdt', 'tether', 150)}${orb('usdc', 'usd-coin', 120)}
${head(txt, 150, 100)}`,
    // drain swirls, the red line pours in, the two stablecoins circle the drain and get sucked down, card shivers
    frame: `
      set('drain', 0, 0, -360 * t);
      const f = document.getElementById('flow'), Lf = f.getTotalLength(), k = Math.min(t / .4, 1);
      f.style.strokeDasharray = Lf; f.style.strokeDashoffset = Lf * (1 - k);
      set('card', 0, 0, 1.2 * Math.sin(TAU * 2 * t));
      for (const [id, ph, R] of [['usdt', 0, 230], ['usdc', .5, 200]]) {
        const u = (t + ph) % 1, a = -TAU * 1.25 * u + ph * 7, r = R * (1 - u ** 1.6);
        set(id, Math.cos(a) * r, Math.sin(a) * r, -540 * u, 1 - .85 * u ** 2, u > .92 ? (1 - u) / .08 : 1);
      }`
  };
}

const C = {fear, funding, stables, trending}[d.type]();
const BGI = process.env.BG !== undefined ? +process.env.BG : Math.floor(Date.parse(d.date) / 864e5) % BGS.length;
const [bgName, bgCss, bgLayer] = BGS[BGI];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif;
  background:${bgCss}}
.m{font-family:'JetBrains Mono',monospace}
.L{position:absolute;inset:0}
#grain{position:absolute;inset:0;width:1080px;height:1350px;mix-blend-mode:overlay;opacity:.4;pointer-events:none}
</style></head><body>
${bgLayer}
${C.html}
<img src="${LOGO}" style="position:absolute;left:72px;top:64px;height:40px">
<canvas id="grain" width="1080" height="1350"></canvas>
<script>
const c = document.getElementById('grain'), g = c.getContext('2d');
const tc = document.createElement('canvas'); tc.width = 540; tc.height = 675;
const tg = tc.getContext('2d'), im = tg.createImageData(540, 675);
let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < im.data.length; i += 4) { const n = 128 + (r() + r() + r() - 1.5) * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255; }
tg.putImageData(im, 0, 0); g.drawImage(tc, 0, 0, 1080, 1350);
const TAU = Math.PI * 2;
let FR = 0;
// stop-motion "boil": every layer gets a tiny hand-placed wobble that changes each frame
function boil(id, k) { const h = Math.sin((FR + 1) * 12.9898 + id.length * 78.233 + k) * 43758.5453; return (h - Math.floor(h)) - .5; }
function set(id, x, y, rot, sc = 1, op = 1, sx = 1) {
  const e = document.getElementById(id);
  e.style.transform = 'translate(' + (x + 3 * boil(id, 1)) + 'px,' + (y + 3 * boil(id, 2)) + 'px) rotate(' + (rot + .8 * boil(id, 3)) + 'deg) scale(' + (sc * sx) + ',' + sc + ')';
  e.style.opacity = op;
}
window.frame = (i, t) => { FR = i; ${C.frame} };
</script>
</body></html>`;

const tmp = `/tmp/trader-anim-${d.type}`;
fs.rmSync(tmp, {recursive: true, force: true}); fs.mkdirSync(tmp, {recursive: true});
const browser = await chromium.launch();
const pg = await (await browser.newContext({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1})).newPage();
const f = `${DIR}/_p.html`; fs.writeFileSync(f, html);
await pg.goto('file://' + f, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready);
for (let i = 0; i < N; i++) {
  await pg.evaluate(([i, t]) => window.frame(i, t), [i, i / N]);
  await pg.screenshot({path: `${tmp}/f${String(i).padStart(3, '0')}.png`});
}
fs.unlinkSync(f); await browser.close();

const base = `${DIR}/out/${d.date}-${d.type}-anim`;
fs.mkdirSync(`${DIR}/out`, {recursive: true});
const ff = (args) => execFileSync('/usr/bin/ffmpeg', ['-y', '-loglevel', 'error', ...args]);
ff(['-framerate', String(FPS), '-i', `${tmp}/f%03d.png`, '-vf', 'scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a', '-loop', '0', `${base}.gif`]);
ff(['-stream_loop', '2', '-framerate', String(FPS), '-i', `${tmp}/f%03d.png`, '-r', '24', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${base}.mp4`]);
fs.copyFileSync(`${tmp}/f000.png`, `${base}-f0.png`);
console.log(base, 'bg:', bgName);
