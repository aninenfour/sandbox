// GM Dec 1: user's own photo of a snowy hooded-coder statue (plaque + QR retouched out), 4:5 crop.
// Full-frame lines: a price line sliding down into "winter" to a node at the laptop, then forking into
// HIGHER? (green) and DEEPER? (red). Illustrative only, no real data.
// Usage: PW_PATH=... node winter-overlay-2026-12-01.mjs base.jpg out.png
import fs from 'fs'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH);
const [src, dst] = process.argv.slice(2);
const bg = 'data:image/jpeg;base64,' + fs.readFileSync(src).toString('base64');
const G = '#7EC25A', R = '#F6465D', INK = '#0B0E11';
const pts = [[-10,150],[70,128],[140,196],[205,176],[275,262],[340,238],[410,330],[470,306],[540,388],[600,372],[690,452]];
const [nx, ny] = pts[pts.length-1];
const line = pts.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ');
const up = `M${nx},${ny} C${nx+120},${ny-40} ${nx+200},${ny-200} 1010,150`;
const dn = `M${nx},${ny} C${nx+120},${ny+60} ${nx+220},${ny+300} 1010,880`;
const stroke = (d, c, dash) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/><path d="${d}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const label = (x, y, t, c) => `<div style="position:absolute;right:${1080 - x}px;top:${y}px;background:${c};color:${c === R ? '#fff' : INK};font:700 30px 'JetBrains Mono';letter-spacing:2px;padding:8px 14px 6px;border-radius:4px">${t}</div>`;
const html = `<!doctype html><html><head><style>@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=JetBrains+Mono:wght@700&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden}</style></head><body>
<img src="${bg}" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover">
<svg width="1080" height="1350" style="position:absolute;inset:0">
 ${stroke(line, INK)}${stroke(up, G, '18 14')}${stroke(dn, R, '18 14')}
 <circle cx="${nx}" cy="${ny}" r="15" fill="${INK}" stroke="#fff" stroke-width="5"/>
 <circle cx="1010" cy="150" r="12" fill="${G}" stroke="#fff" stroke-width="4"/><circle cx="1010" cy="880" r="12" fill="${R}" stroke="#fff" stroke-width="4"/>
</svg>
${label(1040, 70, 'HIGHER?', G)}${label(1040, 912, 'DEEPER?', R)}
<div style="position:absolute;left:34px;top:1150px;font:800 52px/1.02 'Inter Tight';letter-spacing:-1.5px;color:${INK}">What will<br>winter bring?</div>
<div style="position:absolute;left:36px;top:1100px;background:${G};color:${INK};font:700 22px 'JetBrains Mono';letter-spacing:2px;padding:5px 11px 4px;border-radius:3px">GM</div>
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
await p.setContent(html,{waitUntil:'networkidle'}); await p.waitForTimeout(400);
await p.screenshot({path: dst}); await br.close();
