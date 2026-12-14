// Monday GM, studio week chart, 1:1 (owner, Dec 14): headline lower, "grind." in a different font from the headline
// (not Instrument Serif), Hotcoin symbol only with a thin line out of its green dot.
// Photo: fal google/nano-banana-3, inbox/dec14-fal/studio.jpg (4:5), cropped to square here.
// Usage: PW_PATH=$(npm root -g)/playwright node social/gm/custom/monday-square.mjs
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const b64 = (f, t = 'jpeg') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const SYM = b64(`${DIR}/../../../hotcoin-tradfi/public/brand/symbol-official-white.png`, 'png');
const LIME = '#B8F26A', OFF = 250; // crop offset of the 1080x1350 image
const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON'], DX = [187, 286, 387, 488, 590, 680, 788, 893];
const FONTS = {
  mono: `font-family:'JetBrains Mono';font-weight:800;letter-spacing:-6px`,
  marker: `font-family:'Permanent Marker';font-weight:400;letter-spacing:0;font-size:118px;display:inline-block;transform:rotate(-4deg) translateY(6px)`,
};
const br = await chromium.launch();
for (const [name, f] of Object.entries(FONTS)) {
  const LY = 936, SH = 64; // symbol top, height; dot centre (258,261)/328 of the png, radius ~58
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&family=JetBrains+Mono:wght@500;700;800&family=Permanent+Marker&display=block');
body{margin:0;width:1080px;height:1080px;position:relative;overflow:hidden;background:#000;font-family:'Inter Tight'}.m{font-family:'JetBrains Mono'}</style></head><body>
<div style="position:absolute;inset:0;background:url(${b64(`${DIR}/../inbox/dec14-fal/studio.jpg`)}) 0 -${OFF}px/1080px auto no-repeat"></div>
<div style="position:absolute;left:64px;top:150px;font-weight:800;font-size:112px;letter-spacing:-4px;line-height:.95;color:#fff">Back to<br>the <span style="color:${LIME};${f}">${name === 'mono' ? 'grind<span style="margin-left:-16px">.</span>' : 'grind.'}</span></div>
${days.map((d, i) => `<div class="m" style="position:absolute;left:${DX[i] - 40}px;width:80px;text-align:center;top:${1120 - OFF}px;font-size:20px;letter-spacing:2px;color:${i === 7 ? LIME : 'rgba(255,255,255,.45)'};font-weight:${i === 7 ? 700 : 500}">${d}</div>`).join('')}
<img src="${SYM}" style="position:absolute;left:64px;top:${LY}px;height:${SH}px">
<div style="position:absolute;left:${64 + 258 / 328 * SH + 10}px;right:64px;top:${LY + 261 / 328 * SH - 1}px;height:2px;background:linear-gradient(90deg,#7EC25A,rgba(126,194,90,.25))"></div>
</body></html>`;
  const p = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 2});
  await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(500);
  const out = `${DIR}/../out/dec14/mon-square-${name}.jpg`; await p.screenshot({path: out, type: 'jpeg', quality: 92}); await p.close(); console.log(out);
}
await br.close();
