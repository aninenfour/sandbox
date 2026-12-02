// GM Dec 2: classical statue (user-supplied halftone image) recoloured to brand duotones, 16:9.
// A: dot-green halftone on ink + giant serif "gm". B: same duotone + speech bubble "gm, mortals."
// Usage: PW_PATH=... node olympus-2026-12-02.mjs <dir with duo-dark.png, duo-light.png>
import fs from 'fs'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH);
const D = process.argv[2];
const img = f => 'data:image/png;base64,' + fs.readFileSync(`${D}/${f}`).toString('base64');
const logo = f => 'data:image/png;base64,' + fs.readFileSync(new URL(`../../../hotcoin-tradfi/public/brand/${f}`, import.meta.url)).toString('base64');
const G = '#7EC25A', INK = '#0B0E11', PAPER = '#F2F0E8';
const fonts = `@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;700&family=Inter+Tight:wght@600;800&display=block');`;
const grain = `<svg style="position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:overlay;opacity:.35"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;
const A = `<!doctype html><html><head><style>${fonts}body{margin:0;width:1920px;height:1080px;position:relative;overflow:hidden;background:${INK}}</style></head><body>
<img src="${img('duo-dark.png')}" style="position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover">
${grain}
<div style="position:absolute;left:120px;top:210px;font:italic 400 520px/0.8 'Instrument Serif';color:${PAPER};letter-spacing:-10px">gm</div>
<div style="position:absolute;left:132px;top:790px;font:500 22px 'JetBrains Mono';letter-spacing:6px;color:${G}">DELIVERED FROM MOUNT OLYMPUS</div>
<img src="${logo('logo-official-white.png')}" style="position:absolute;left:132px;bottom:80px;height:34px;opacity:.9">
</body></html>`;
const B = `<!doctype html><html><head><style>${fonts}body{margin:0;width:1920px;height:1080px;position:relative;overflow:hidden;background:${INK}}</style></head><body>
<img src="${img('duo-dark.png')}" style="position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover">
${grain}
${(() => {
  const pts = []; let y = 820; for (let i = 0; i <= 26; i++) { const x = 40 + i * 44; y += (i % 4 === 1 ? 46 : -44) + (i > 18 ? -14 : 0); pts.push([x, Math.max(120, Math.min(980, y))]); }
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p.join(',')).join(' ');
  const candles = pts.slice(1).map(([x, y], i) => { const up = pts[i][1] > y, top = Math.min(y, pts[i][1]), h = Math.max(8, Math.abs(y - pts[i][1]));
    return `<line x1="${x - 22}" x2="${x - 22}" y1="${top - 22}" y2="${top + h + 22}" stroke="${up ? G : '#F6465D'}" stroke-opacity=".55" stroke-width="2"/><rect x="${x - 31}" y="${top}" width="18" height="${h}" fill="${up ? G : '#F6465D'}" fill-opacity=".55"/>`; }).join('');
  const grid = [200, 360, 520, 680, 840, 1000].map(y => `<line x1="0" x2="1250" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".09" stroke-dasharray="4 8"/>`).join('');
  const [lx, ly] = pts[pts.length - 1];
  return `<svg width="1920" height="1080" style="position:absolute;inset:0"><defs><linearGradient id="fade" x1="0" x2="1" y1="0" y2="0"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m"><rect width="1300" height="1080" fill="url(#fade)"/></mask></defs>
   <g mask="url(#m)">${grid}${candles}<path d="${line}" fill="none" stroke="${G}" stroke-width="3.5" stroke-linejoin="round"/></g></svg>`; })()}
<svg width="1920" height="1080" style="position:absolute;inset:0">
 <path d="M300,330 C290,200 470,140 700,140 C930,140 1110,200 1100,330 C1090,450 930,500 700,500 C660,500 630,499 600,497 C800,520 1050,540 1280,560 C1000,560 760,540 560,492 C400,470 308,420 300,330 Z"
  fill="${PAPER}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
</svg>
<div style="position:absolute;left:300px;top:250px;width:800px;text-align:center;font:italic 400 150px/1 'Instrument Serif';color:${INK};white-space:nowrap">gm CT<span style="color:${G}">.</span></div>
<img src="${logo('logo-official-white.png')}" style="position:absolute;left:110px;bottom:80px;height:34px;opacity:.9">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 2});
for (const [n, h] of [['A', A], ['B', B]]) { await p.setContent(h, {waitUntil: 'networkidle'}); await p.waitForTimeout(400); await p.screenshot({path: `${D}/gm-olympus-${n}.png`}); }
await br.close();
