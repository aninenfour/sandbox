// Upside-down Christmas tree on the real Hotcoin app BTCUSDT 1h chart (screenshot supplied by the user, Dec 17, 2026:
// low 42,477.9, high 46,293.5, last 45,897.3, +5.97%). The V of the dip becomes an inverted tree: star at the low,
// trunk and pot at the top, garlands and upside-down baubles. The chart itself is untouched underneath.
// Run: PW_PATH=$(npm root -g)/playwright node social/memes-dec/xmas-tree.mjs <screenshot.jpg> <out.png>
import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const [SRC, OUT] = process.argv.slice(2);
const img = 'data:image/jpeg;base64,' + fs.readFileSync(SRC).toString('base64');
const W = 1170, H = 1599;
// V outline (screen px): left arm top, tip (the 42,477.9 low), right arm top
const LT = [20, 560], TIP = [556, 1512], RT = [905, 505];
const lx = y => LT[0] + (y - LT[1]) * (TIP[0] - LT[0]) / (TIP[1] - LT[1]);
const rx = y => TIP[0] + (TIP[1] - y) * (RT[0] - TIP[0]) / (TIP[1] - RT[1]);
let seed = 7; const rnd = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
const COLS = ['#F6465D', '#F0B90B', '#B8F26A', '#4FA3FF', '#ffffff'];
let svg = '';
// tree body
svg += `<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2DBD85" stop-opacity=".30"/><stop offset="1" stop-color="#17A86B" stop-opacity=".12"/></linearGradient>
<radialGradient id="bg1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="gl"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
svg += `<path d="M${LT} L${TIP} L${RT} Q${(LT[0] + RT[0]) / 2},${LT[1] - 70} ${LT}Z" fill="url(#tg)"/>`;
// garlands: arcs that bulge upward (the tree is upside down), with bulbs
[[650, 0], [860, 1], [1070, 2], [1270, 3]].forEach(([y, gi]) => {
  const x0 = lx(y) + 6, x1 = rx(y) - 6, cy = y - 70 - gi * 6;
  svg += `<path d="M${x0},${y} Q${(x0 + x1) / 2},${cy} ${x1},${y}" fill="none" stroke="#2a3a2c" stroke-width="3"/>`;
  const n = Math.max(4, Math.round((x1 - x0) / 46));
  for (let i = 1; i < n; i++) { const t = i / n, bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1, by = (1 - t) ** 2 * y + 2 * (1 - t) * t * cy + t * t * y; const c = COLS[(i + gi) % 4];
    svg += `<circle cx="${bx}" cy="${by - 4}" r="9" fill="${c}" filter="url(#gl)"/><circle cx="${bx}" cy="${by - 4}" r="20" fill="${c}" opacity=".18"/>`; }
});
// upside-down baubles: ball on top, cap and hook below
const bauble = (x, y, r, c) => `<line x1="${x}" y1="${y + r}" x2="${x}" y2="${y + r + 26}" stroke="#c9ced3" stroke-width="2"/><rect x="${x - r * .32}" y="${y + r - 3}" width="${r * .64}" height="${r * .42}" rx="3" fill="#d8b24a"/>
<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .9}" fill="url(#bg1)"/>`;
[[180, 760, 22, '#F6465D'], [330, 900, 26, '#F0B90B'], [700, 760, 24, '#B8F26A'], [560, 1000, 22, '#4FA3FF'], [430, 1140, 24, '#F6465D'],
 [640, 1180, 20, '#F0B90B'], [510, 1330, 20, '#B8F26A'], [800, 620, 20, '#F6465D'], [120, 650, 18, '#4FA3FF'], [600, 1400, 16, '#F6465D']].forEach(([x, y, r, c]) => { svg += bauble(x, y, r, c); });
// star at the low, pointing down
const star = (cx, cy, R, r, rot) => { let p = ''; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r : R; p += (i ? 'L' : 'M') + (cx + rr * Math.sin(a)) + ',' + (cy - rr * Math.cos(a)); } return p + 'Z'; };
svg += `<circle cx="${TIP[0]}" cy="${TIP[1] + 6}" r="80" fill="#F0B90B" opacity=".22"/><path d="${star(TIP[0], TIP[1] + 6, 46, 19, Math.PI)}" fill="#FFD54A" stroke="#fff3c4" stroke-width="3" filter="url(#gl)"/>`;
// trunk and pot at the top, upside down
const tx = (LT[0] + RT[0]) / 2 + 10;
const ty = LT[1] - 80; // trunk base sits on the tree top; pot above it, kept below the EMA legend
svg += `<rect x="${tx - 24}" y="${ty}" width="48" height="56" fill="#7a4a2a" rx="4"/><path d="M${tx - 58},${ty} L${tx + 58},${ty} L${tx + 44},${ty - 44} L${tx - 44},${ty - 44}Z" fill="#c0392b"/><rect x="${tx - 64}" y="${ty - 8}" width="128" height="14" rx="4" fill="#d9534f"/>`;
// snow falling up
for (let i = 0; i < 70; i++) { const x = rnd() * W, y = 470 + rnd() * 1050, r = 1.5 + rnd() * 3; svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${.35 + rnd() * .5}"/><line x1="${x}" y1="${y + r}" x2="${x}" y2="${y + r + 10 + rnd() * 12}" stroke="#fff" stroke-width="${r * .7}" opacity=".18"/>`; }
const html = `<html><body style="margin:0;width:${W}px;height:${H}px;position:relative;background:#0b0e11">
<img src="${img}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px">
<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0">${svg}</svg></body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await p.setContent(html); await p.screenshot({ path: OUT }); await b.close(); console.log('ok');
