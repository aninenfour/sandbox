// Daily 18:30 trader data post: renderer. White data post style (CLAUDE.md section 3), 1080x1350 @2x.
// Input: data/<date>-<type>.json from fetch.py (every number there carries its source URL and fetch time).
// Sources and dates go in the caption, never on the graphic (team rule: no tiny grey footers). No italics.
// Coin logos: CoinGecko only (logos/ is filled by fetch.py). USDT halftone: social/events/2026-11-anniv9/assets.
// Run: PW_PATH=$(npm root -g)/playwright node social/trader-data/render.mjs data/2026-12-17-funding.json
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || '/opt/node22/lib/node_modules/playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(DIR, '../..');
const LOGO = `file://${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`;
const USDT_HT = `file://${ROOT}/social/events/2026-11-anniv9/assets/usdt-halftone.png`;
const INK = '#0B0E11', LIME = '#B8F26A', GREEN = '#7EC25A', GAIN = '#17A86B', LOSS = '#E5484D', GRAY = '#6B7280', LINE = '#E6E8EB';

const file = path.resolve(process.argv[2]);
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const fmtB = (v) => `$${(v / 1e9).toFixed(1)}B`;
const fmtM = (v) => v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${Math.round(v / 1e6)}M`;
const sgn = (v, dp = 0) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(dp)}`;

const shell = (pill, art, body) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:${INK};font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.m{font-family:'JetBrains Mono',monospace}
.kick{font-family:'JetBrains Mono',monospace;font-size:20px;letter-spacing:3px;color:${GRAY}}
.hero{font-weight:800;line-height:.86;letter-spacing:-10px}
.l1{font-weight:700;font-size:48px;letter-spacing:-1.5px;line-height:1.12}
.l1 span{color:${GRAY}}
</style></head><body>
${art}
<div style="position:absolute;left:72px;right:72px;top:68px;display:flex;justify-content:space-between;align-items:center">
  <img src="${LOGO}" style="height:42px">
  <div class="m" style="font-size:18px;letter-spacing:2px;border:1.5px solid ${INK};border-radius:999px;padding:9px 18px;background:#fff">${pill}</div>
</div>
${body}
</body></html>`;

// halftone art: a dot field masked by a shape (same technique as the reserve post)
const halftone = (maskInner, op = .07, step = 14, r = 2.6) => `<svg width="1080" height="1350" style="position:absolute;inset:0">
<defs><pattern id="dots" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="${r}" fill="${INK}"/></pattern>
<mask id="mk">${maskInner}</mask></defs><rect width="1080" height="1350" fill="url(#dots)" mask="url(#mk)" opacity="${op}"/></svg>`;

// ---------- FUNDING BOARD ----------
function funding() {
  const rows = [...d.longs, ...d.shorts].sort((a, b) => Math.abs(b.apr) - Math.abs(a.apr)).slice(0, 4).sort((a, b) => a.apr - b.apr);
  const ref = ['BTC'].map((s) => d.ref[s]).filter(Boolean);
  const top = rows[0];
  const all = [...rows, ...ref];
  const MAX = Math.max(...all.map((r) => Math.abs(r.apr)), 20) * 1.05;
  // zero line sits where it leaves room on both sides
  const neg = Math.max(...all.map((r) => Math.max(0, -r.apr)));
  const pos = Math.max(...all.map((r) => Math.max(0, r.apr)), d.base_apr);
  const W = 520, Z = W * neg / (neg + pos);
  const bx = (v) => v < 0 ? {l: Z - W * (-v) / (neg + pos), w: W * (-v) / (neg + pos)} : {l: Z, w: W * v / (neg + pos)};
  const row = (r, isRef) => {
    const b = bx(r.apr), c = r.apr < 0 ? LOSS : GAIN;
    const logo = isRef ? `<div class="m" style="width:48px;height:48px;border-radius:99px;background:${INK};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${r.sym}</div>`
      : `<img src="file://${DIR}/logos/${r.coin_id}.png" style="width:48px;height:48px;border-radius:99px">`;
    return `<div style="display:flex;align-items:center;height:84px;border-top:1.5px solid ${LINE}">
      <div style="width:250px;display:flex;align-items:center;gap:16px">${logo}
        <div><div style="font-weight:800;font-size:30px;letter-spacing:-.5px">$${r.sym}</div><div style="font-size:18px;color:${GRAY}">open interest ${fmtM(r.oi)}</div></div></div>
      <div style="position:relative;width:${W}px;height:30px">
        <div style="position:absolute;left:${b.l}px;width:${Math.max(b.w, 3)}px;top:0;bottom:0;background:${isRef ? '#C9CDD2' : c};border-radius:${r.apr < 0 ? '99px 0 0 99px' : '0 99px 99px 0'}"></div>
      </div>
      <div style="flex:1;text-align:right;font-weight:800;font-size:44px;letter-spacing:-1.5px;color:${isRef ? INK : c}">${sgn(r.apr)}<span style="font-size:26px">%</span></div>
    </div>`;
  };
  const zx = 72 + 250 + Z, nx = 72 + 250 + bx(d.base_apr).l + bx(d.base_apr).w;
  const art = halftone(`<text x="1130" y="720" text-anchor="end" font-family="Inter Tight" font-weight="800" font-size="760" fill="#fff">%</text>`, .06);
  const body = `
<div style="position:absolute;left:72px;top:170px">
  <div class="kick">FUNDING RATE · PER YEAR</div>
  <div class="hero" style="font-size:210px;color:${top.apr < 0 ? LOSS : GAIN};margin-top:14px">${sgn(top.apr)}%</div>
  <div class="l1" style="margin-top:34px">${top.apr < 0 ? `$${top.sym} shorts are paying to stay short.<br><span>${d.n_negative} of ${d.markets_checked} big markets pay shorts today.</span>` : `$${top.sym} longs are paying to stay long.<br><span>${d.n_crowded_long} of ${d.markets_checked} big markets run hot.</span>`}</div>
</div>
<div style="position:absolute;left:72px;right:72px;top:${660}px">
  <div class="m" style="display:flex;font-size:16px;letter-spacing:2.5px;color:${GRAY};padding-bottom:12px"><div style="width:250px">MARKET</div><div style="width:${W}px;display:flex;justify-content:space-between"><span>◀ SHORTS PAY</span><span>LONGS PAY ▶</span></div><div style="flex:1;text-align:right">PER YEAR</div></div>
  ${rows.map((r) => row(r, false)).join('')}
  ${ref.map((r) => row(r, true)).join('')}
  <div style="border-top:1.5px solid ${LINE}"></div>
</div>
<div style="position:absolute;left:${zx - 1}px;top:${660 + 38}px;height:${(rows.length + ref.length) * 84}px;width:2px;background:${INK}"></div>
<div style="position:absolute;left:72px;right:72px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
  <div style="font-size:22px;color:${GRAY};line-height:1.3">Funding below zero means shorts pay longs.<br>Normal is about +11% a year.</div>
  <div class="m" style="font-weight:700;font-size:20px;background:${INK};color:${LIME};padding:14px 24px;border-radius:999px">Futures on hotcoin.com</div>
</div>`;
  return shell('TRADER DATA · FUNDING', art, body);
}

// ---------- FEAR & GREED ----------
function fear() {
  const s = d.series.slice(-90), W = 936, H = 400;
  const x = (i) => i * W / (s.length - 1), y = (v) => H - v / 100 * H;
  let p = `M0 ${y(s[0][1])}`;
  s.forEach((q, i) => { if (i) p += ` H${x(i)} V${y(q[1])}`; });
  const zones = [[0, 25, 'EXTREME FEAR'], [25, 45, 'FEAR'], [45, 55, 'NEUTRAL'], [55, 75, 'GREED'], [75, 100, 'EXTREME GREED']];
  const months = s.map((q, i) => [q[0], i]).filter(([dd]) => dd.endsWith('-01'));
  const mn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const col = d.now <= 45 ? LOSS : d.now >= 55 ? GAIN : INK;
  const art = halftone(`<path d="M 600 760 A 420 420 0 0 1 1440 760" fill="none" stroke="#fff" stroke-width="150"/>`, .07);
  const body = `
<div style="position:absolute;left:72px;top:170px">
  <div class="kick">FEAR &amp; GREED INDEX · 0 TO 100</div>
  <div style="display:flex;align-items:flex-end;gap:30px;margin-top:14px">
    <div class="hero" style="font-size:300px;color:${col}">${d.now}</div>
    <div class="m" style="font-size:28px;font-weight:700;color:${col};letter-spacing:2px;padding-bottom:22px">${d.label.toUpperCase()}</div>
  </div>
  <div class="l1" style="margin-top:34px">${d.extreme_fear_streak_days > 1 ? `Day ${d.extreme_fear_streak_days} of extreme fear.` : 'The market mood, in one number.'}<br><span>A month ago it read ${d.month_ago}. A week ago, ${d.week_ago}.</span></div>
</div>
<div style="position:absolute;left:72px;top:${700}px;width:${W}px;height:${H}px">
  <svg width="${W}" height="${H + 40}" style="overflow:visible">
    ${zones.map(([a, b, n]) => `<line x1="0" x2="${W}" y1="${y(b)}" y2="${y(b)}" stroke="${LINE}" stroke-width="1.5"/>`).join('')}
    <rect x="0" y="${y(25)}" width="${W}" height="${y(0) - y(25)}" fill="${LOSS}" opacity=".06"/>
    <path d="${p}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="${x(s.length - 1)}" cy="${y(d.now)}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>
    <line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="${INK}" stroke-width="2"/>
    ${months.map(([dd, i]) => `<line x1="${x(i)}" x2="${x(i)}" y1="${H}" y2="${H + 10}" stroke="${INK}" stroke-width="2"/><text x="${x(i) + 8}" y="${H + 32}" font-family="JetBrains Mono" font-size="17" fill="${GRAY}">${mn[+dd.slice(5, 7) - 1]}</text>`).join('')}
  </svg>
  ${zones.filter(([a]) => a === 0 || a === 75).map(([a, b, n]) => `<div class="m" style="position:absolute;left:12px;top:${y(b) + 8}px;font-size:15px;letter-spacing:2px;color:${a === 0 ? LOSS : GRAY}">${n}</div>`).join('')}
</div>
<div style="position:absolute;left:72px;right:72px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
  <div style="font-size:22px;color:${GRAY};line-height:1.3">Last 90 days. Below 25 is extreme fear,<br>above 75 is extreme greed.</div>
  <div class="m" style="font-weight:700;font-size:20px;background:${INK};color:${LIME};padding:14px 24px;border-radius:999px">Trade on hotcoin.com</div>
</div>`;
  return shell('TRADER DATA · SENTIMENT', art, body);
}

// ---------- STABLECOIN SUPPLY ----------
function stables() {
  const s = d.series.slice(-90), W = 830, H = 360;
  const vals = s.map((q) => q[1]), lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * .15, y0 = lo - pad, y1 = hi + pad;
  const x = (i) => i * W / (s.length - 1), y = (v) => H - (v - y0) / (y1 - y0) * H;
  const line = s.map((q, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(q[1]).toFixed(1)}`).join(' ');
  const i30 = s.length - 31;
  const col = d.d30 < 0 ? LOSS : GAIN;
  const months = s.map((q, i) => [q[0], i]).filter(([dd]) => dd.endsWith('-01'));
  const mn = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const ticks = [Math.ceil(y0 / 5e9) * 5e9]; while (ticks.at(-1) + 5e9 < y1) ticks.push(ticks.at(-1) + 5e9);
  const art = `<img src="${USDT_HT}" style="position:absolute;right:-200px;top:90px;width:820px;opacity:.10">`;
  const body = `
<div style="position:absolute;left:72px;top:170px">
  <div class="kick">STABLECOIN SUPPLY · ALL USD COINS</div>
  <div class="hero" style="font-size:210px;margin-top:14px">${fmtB(d.now)}</div>
  <div class="m" style="font-size:34px;font-weight:700;color:${col};margin-top:26px">${d.d30 < 0 ? '▼' : '▲'} ${fmtB(Math.abs(d.d30))} IN 30 DAYS (${sgn(d.d30_pct, 1)}%)</div>
  <div class="l1" style="margin-top:26px">${d.d30 < 0 ? 'Dry powder is leaving the market.' : 'Fresh dry powder is coming in.'}<br><span>Stablecoins are the cash traders buy with.</span></div>
</div>
<div style="position:absolute;left:72px;top:${760}px;width:${W}px;height:${H}px">
  <svg width="${W}" height="${H + 40}" style="overflow:visible">
    ${ticks.map((t) => `<line x1="0" x2="${W + 14}" y1="${y(t)}" y2="${y(t)}" stroke="${LINE}" stroke-width="1.5"/><text x="${W + 106}" y="${y(t) + 6}" text-anchor="end" font-family="JetBrains Mono" font-size="17" fill="${GRAY}">${fmtB(t).replace('.0B', 'B')}</text>`).join('')}
    <rect x="${x(i30)}" y="0" width="${W - x(i30)}" height="${H}" fill="${col}" opacity=".06"/>
    <text x="${x(i30) + 10}" y="22" font-family="JetBrains Mono" font-size="16" fill="${col}" letter-spacing="2">LAST 30 DAYS</text>
    <path d="${line}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="${x(s.length - 1)}" cy="${y(d.now)}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>
    <line x1="0" x2="${W}" y1="${H}" y2="${H}" stroke="${INK}" stroke-width="2"/>
    ${months.map(([dd, i]) => `<line x1="${x(i)}" x2="${x(i)}" y1="${H}" y2="${H + 10}" stroke="${INK}" stroke-width="2"/><text x="${x(i) + 8}" y="${H + 32}" font-family="JetBrains Mono" font-size="17" fill="${GRAY}">${mn[+dd.slice(5, 7) - 1]}</text>`).join('')}
  </svg>
</div>
<div style="position:absolute;left:72px;right:72px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
  <div style="font-size:22px;color:${GRAY};line-height:1.3">Total supply of USD-pegged<br>stablecoins, last 90 days.</div>
  <div class="m" style="font-weight:700;font-size:20px;background:${INK};color:${LIME};padding:14px 24px;border-radius:999px">Earn on hotcoin.com</div>
</div>`;
  return shell('TRADER DATA · STABLECOINS', art, body);
}

const html = {funding, fear, stables}[d.type]();
const out = `${DIR}/out/${d.date}-${d.type}.png`;
fs.mkdirSync(`${DIR}/out`, {recursive: true});
const browser = await chromium.launch();
const pg = await (await browser.newContext({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2})).newPage();
const f = `${DIR}/_p.html`; fs.writeFileSync(f, html);
await pg.goto('file://' + f, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready);
// QA: nothing may spill past the 1080x1350 frame or the 60px side margins
const bad = await pg.evaluate(() => [...document.querySelectorAll('div,span,img')].filter((e) => {
  const r = e.getBoundingClientRect(); return r.width && (r.right > 1081 || r.bottom > 1351 || r.left < -1);
}).map((e) => e.textContent.slice(0, 40)));
if (bad.length) console.warn('QA overflow:', bad);
await pg.screenshot({path: out, type: 'png'}); fs.unlinkSync(f);
await browser.close(); console.log(out);
