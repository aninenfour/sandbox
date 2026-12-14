// Monday "back to the grind" GM (Dec 14). Photos: fal google/nano-banana-3 (2K, 4:5, prompted with no text/logos),
// saved in inbox/dec14-fal/{studio,monolith,sunrise,desk}.jpg. Copy, day labels and the official logo are added here in code.
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/monday-fal.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const b64 = (f, t = 'jpeg') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const BRAND = `${DIR}/../../../hotcoin-tradfi/public/brand`;
const LOGO_W = b64(`${BRAND}/logo-official-white.png`, 'png'), LOGO_B = b64(`${BRAND}/logo-official-black.png`, 'png');
const LIME = '#B8F26A', INK = '#0B0E11';
const headline = (col, accent, x = 64, y = 70, align = 'left', size = 112) => `<div style="position:absolute;${align === 'center' ? 'left:0;right:0' : `left:${x}px`};top:${y}px;text-align:${align}">
 <div class="m" style="font-size:22px;letter-spacing:4px;color:${accent};margin-bottom:18px">MONDAY · GM</div>
 <div style="font-weight:800;font-size:${size}px;letter-spacing:-4px;line-height:.92;color:${col}">Back to<br>the <span class="s" style="font-weight:400;letter-spacing:-1px;color:${accent}">grind.</span></div></div>`;
const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON'], DX = [187, 286, 387, 488, 590, 680, 788, 893];
const JOBS = [
  {name: 'studio', extra: headline('#fff', LIME) + days.map((d, i) => `<div class="m" style="position:absolute;left:${DX[i] - 40}px;width:80px;text-align:center;top:1120px;font-size:20px;letter-spacing:2px;color:${i === 7 ? LIME : 'rgba(255,255,255,.45)'};font-weight:${i === 7 ? 700 : 500}">${d}</div>`).join('') + `<img src="${LOGO_W}" style="position:absolute;left:64px;bottom:60px;height:34px">`},
  {name: 'monolith', extra: headline(INK, INK, 56, 64, 'left', 92).replace(`color:${INK};margin-bottom`, `color:rgba(11,14,17,.7);margin-bottom`) + `<img src="${LOGO_W}" style="position:absolute;right:64px;top:84px;height:32px">`},
  {name: 'sunrise', extra: headline(INK, INK, 64, 70) + `<img src="${LOGO_W}" style="position:absolute;right:64px;bottom:60px;height:32px">`},
  {name: 'desk', extra: headline(INK, INK, 0, 0, 'left').replace('left:0px;top:0px', 'left:600px;top:300px') + `<img src="${LOGO_B}" style="position:absolute;left:64px;bottom:60px;height:32px">`},
];
const br = await chromium.launch();
fs.mkdirSync(`${DIR}/../out/dec14`, {recursive: true});
for (const j of JOBS) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden;background:#000;font-family:'Inter Tight'}.m{font-family:'JetBrains Mono'}.s{font-family:'Instrument Serif';font-style:italic}</style></head><body>
<div style="position:absolute;inset:0;background:url(${b64(`${DIR}/../inbox/dec14-fal/${j.name}.jpg`)}) center/cover"></div>${j.extra}</body></html>`;
  const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
  await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
  const out = `${DIR}/../out/dec14/mon-${j.name}.jpg`; await p.screenshot({path: out, type: 'jpeg', quality: 92}); await p.close(); console.log(out);
}
await br.close();
