// GM Dec 1: user's own photo of a snowy hooded-coder statue (plaque + QR retouched out), 4:5 crop,
// with a frosted HUD panel: price line drifting down into "winter", then forking into two dashed scenarios.
// Illustrative only, no real data. Usage: PW_PATH=... node winter-overlay-2026-12-01.mjs base.jpg out.png
import fs from 'fs'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH);
const [src, dst] = process.argv.slice(2);
const bg = 'data:image/jpeg;base64,' + fs.readFileSync(src).toString('base64');
const G = '#7EC25A', R = '#F6465D', INK = '#0B0E11';
// panel box (css px) and chart inside it
const PX = 616, PY = 64, PW = 420, PH = 250;
const pts = [[24,70],[60,62],[92,84],[120,76],[152,104],[180,98],[206,128],[236,122],[262,150]];
const line = pts.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ');
const [ex, ey] = pts[pts.length-1];
const html = `<!doctype html><html><head><style>@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden}.m{font-family:'JetBrains Mono'}</style></head><body>
<img src="${bg}" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover">
<div style="position:absolute;left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;border-radius:14px;background:rgba(11,14,17,.62);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.18)">
 <div class="m" style="position:absolute;left:24px;top:18px;font-size:15px;letter-spacing:3px;color:rgba(255,255,255,.75)">MARKET MOOD</div>
 <div class="m" style="position:absolute;right:20px;top:14px;background:${G};color:${INK};font-weight:700;font-size:17px;letter-spacing:2px;padding:4px 10px 3px;border-radius:3px">GM</div>
 <svg width="${PW}" height="${PH}" style="position:absolute;inset:0">
  ${[90,140,190].map(y=>`<line x1="20" x2="${PW-20}" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".12" stroke-dasharray="3 6"/>`).join('')}
  <path d="${line}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M${ex},${ey} C${ex+50},${ey-10} ${ex+80},${ey-60} ${PW-40},96" fill="none" stroke="${G}" stroke-width="2.6" stroke-dasharray="7 6"/>
  <path d="M${ex},${ey} C${ex+50},${ey+6} ${ex+80},${ey+40} ${PW-40},214" fill="none" stroke="${R}" stroke-width="2.6" stroke-dasharray="7 6"/>
  <circle cx="${ex}" cy="${ey}" r="6" fill="#fff"/><circle cx="${ex}" cy="${ey}" r="14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
  <circle cx="${PW-40}" cy="96" r="5" fill="${G}"/><circle cx="${PW-40}" cy="214" r="5" fill="${R}"/>
  <text x="${PW-52}" y="88" text-anchor="end" font-family="JetBrains Mono" font-size="15" fill="${G}" letter-spacing="1">SPRING?</text>
  <text x="${PW-52}" y="236" text-anchor="end" font-family="JetBrains Mono" font-size="15" fill="${R}" letter-spacing="1">DEEPER?</text>
 </svg>
</div>
<svg width="1080" height="1350" style="position:absolute;inset:0;pointer-events:none">
 <line x1="${PX+ex}" y1="${PY+PH}" x2="${PX+ex}" y2="404" stroke="#fff" stroke-opacity=".85" stroke-width="1.5" stroke-dasharray="4 5"/>
 <circle cx="${PX+ex}" cy="408" r="4" fill="#fff"/>
</svg>
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
await p.setContent(html,{waitUntil:'networkidle'}); await p.waitForTimeout(400);
await p.screenshot({path: dst}); await br.close();
