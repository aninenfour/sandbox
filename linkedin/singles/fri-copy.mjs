// LinkedIn single image, Dec 11, 2026 13:00 UTC+8: "90% win rate. Still lost money." (P6 Bots and tools: copy trading).
// Illustrative worked example, no real trader data. Math (compounded on 1,000 USDT, no fees):
//  - Trader A: 9 wins of +3%, then 1 loss of -30%: 1,000 x 1.03^9 x 0.70 = 913.34 USDT (-8.67%). Peak 1,304.77 after trade 9.
//  - Trader B: 5 wins of +6%, 5 losses of -2% (order W L W W L L W L L W): 1,000 x 1.06^5 x 0.98^5 = 1,209.65 USDT (+20.97%).
// Copy Trading is a live Hotcoin product (hotcoin.com/en_US home page, read Dec 11, 2026).
// Run: PW_PATH=$(npm root -g)/playwright node linkedin/singles/fri-copy.mjs  -> linkedin/singles/out/fri-copy.png
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const LOGO_B = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);

const path_ = (start, steps) => steps.reduce((a, s) => (a.push(a[a.length - 1] * (1 + s)), a), [start]);
const A = path_(1000, [...Array(9).fill(0.03), -0.30]);
const B = path_(1000, [0.06, -0.02, 0.06, 0.06, -0.02, -0.02, 0.06, -0.02, -0.02, 0.06]);
const fmt = (v) => Math.round(v).toLocaleString('en-US');
console.log('A', A.map(fmt).join(' '), 'B', B.map(fmt).join(' '));

const W = 936, H = 450, lo = 850, hi = 1350, x = (i) => 40 + i / 10 * (W - 300), y = (v) => H - (v - lo) / (hi - lo) * H;
const line = (vals) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
const chart = `<svg viewBox="0 -20 ${W} ${H + 90}" style="width:100%;display:block">
  ${[900, 1000, 1100, 1200, 1300].map((g) => `<line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="${g === 1000 ? '#0B0E11' : '#E4E7EA'}" stroke-width="${g === 1000 ? 2.5 : 2}" ${g === 1000 ? 'stroke-dasharray="10 8"' : ''}/>`).join('')}
  <text x="0" y="${y(1000) + 36}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="22" fill="#5B6168">START 1,000 USDT</text>
  <path d="${line(B)}" fill="none" stroke="#17A86B" stroke-width="6" stroke-linejoin="round"/>
  <path d="${line(A.slice(0, 10))}" fill="none" stroke="#0B0E11" stroke-width="6" stroke-linejoin="round"/>
  <path d="M${x(9)} ${y(A[9])} L${x(10)} ${y(A[10])}" stroke="#E5484D" stroke-width="8" stroke-linecap="round"/>
  ${A.slice(1, 10).map((v, i) => `<circle cx="${x(i + 1)}" cy="${y(v)}" r="9" fill="#0B0E11" stroke="#fff" stroke-width="3"/>`).join('')}
  <circle cx="${x(10)}" cy="${y(A[10])}" r="15" fill="#E5484D" stroke="#fff" stroke-width="4"/>
  <circle cx="${x(10)}" cy="${y(B[10])}" r="15" fill="#17A86B" stroke="#fff" stroke-width="4"/>
  <text x="${x(10) + 30}" y="${y(B[10]) - 4}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="26" fill="#17A86B">B · +21.0%</text>
  <text x="${x(10) + 30}" y="${y(B[10]) + 30}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="20" fill="#5B6168">50% WINS</text>
  <text x="${x(10) + 30}" y="${y(A[10]) - 4}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="26" fill="#E5484D">A · −8.7%</text>
  <text x="${x(10) + 30}" y="${y(A[10]) + 30}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="20" fill="#5B6168">90% WINS</text>
  <text x="${x(9) - 16}" y="${y(A[9]) - 26}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="22" fill="#0B0E11">9 WINS IN A ROW, +3% EACH</text>
  <text x="${x(10) + 30}" y="${y(1080)}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="22" fill="#E5484D">TRADE 10:</text><text x="${x(10) + 30}" y="${y(1080) + 30}" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="22" fill="#E5484D">ONE LOSS, −30%</text>
  ${[1, 5, 10].map((t) => `<text x="${x(t)}" y="${H + 52}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" stroke="#fff" stroke-width="8" paint-order="stroke" font-size="22" fill="#8A9096">TRADE ${t}</text>`).join('')}
</svg>`;

const check = (n, t) => `<div style="flex:1;border-top:4px solid #0B0E11;padding-top:20px"><div style="font-family:'JetBrains Mono';font-weight:700;font-size:22px;color:#17A86B">${n}</div><div style="font-weight:800;font-size:30px;letter-spacing:-.6px;line-height:1.15;margin-top:8px">${t}</div></div>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:#0B0E11;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.k{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#17A86B;text-transform:uppercase}
.h1{font-weight:900;font-size:112px;letter-spacing:-5px;line-height:.95;margin-top:18px}
.h2{font-weight:900;font-size:112px;letter-spacing:-5px;line-height:.95;color:#E5484D}
.s{font-weight:700;font-size:34px;letter-spacing:-.8px;color:#5B6168;margin-top:20px}
</style></head><body>
<img src="${LOGO_B}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;right:72px;top:78px;font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#8A9096">EXAMPLE · 10 TRADES</div>
<div style="position:absolute;left:72px;right:72px;top:170px;bottom:72px;display:flex;flex-direction:column">
  <div class="k">Copy trading · before you follow</div>
  <div class="h1">90% win rate.</div>
  <div class="h2">Still lost money.</div>
  <div class="s">Two traders, 1,000 USDT each. Trader A wins 9 of 10.</div>
  <div id="ch" style="margin-top:auto">${chart}</div>
  <div style="font-family:'JetBrains Mono';font-weight:700;font-size:20px;letter-spacing:3px;color:#5B6168;margin-top:26px">CHECK BEFORE YOU COPY</div>
  <div style="display:flex;gap:28px;margin-top:16px">${check('01', 'Biggest loss vs<br>average win')}${check('02', 'Worst drawdown,<br>not win rate')}${check('03', 'Leverage and<br>track record')}</div>
</div>
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;

fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
const r = await p.evaluate(() => { const s = document.querySelector('.s').getBoundingClientRect(), c = document.getElementById('ch').getBoundingClientRect(); return [Math.round(s.bottom), Math.round(c.top), Math.round(c.bottom)]; });
if (r[1] < r[0] + 10) console.warn('chart overlaps sub', r);
const lastBottom = await p.evaluate(() => Math.max(...[...document.querySelectorAll('body *')].map(e => e.getBoundingClientRect().bottom)));
if (lastBottom > 1290) console.warn('content bottom at', lastBottom);
await p.screenshot({path: `${DIR}/out/fri-copy.png`}); await br.close();
console.log('ok', r);
