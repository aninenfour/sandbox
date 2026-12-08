// GM Dec 8 (owner picked the glass staircase and asked for text "in perfect visual form"). Canva AI base (approved),
// slogan text Canva added was removed in the Canva design before export. Copy sits in the empty lavender sky top-left,
// ink on light sky for contrast, one serif-italic accent word, small official logo bottom-right. No "gm" on the image.
// Usage (from social/gm): PW_PATH=... node custom/stairs-gm-2026-12-08.mjs
import fs from 'fs'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = new URL('..', import.meta.url).pathname, OUT = DIR + 'out/dec8';
fs.mkdirSync(OUT, {recursive: true});
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const INK = '#0B0E11', STEP = 56;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;800&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@500&display=block');
body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden}</style></head><body>
<img src="${b64(DIR + 'inbox/dec8-bull/base4.png')}" style="position:absolute;inset:0;width:1080px;height:1350px">
<!-- v2 (owner: "remove date, can we do even better"): the lines climb like the stairs, each one up and to the right and a
     size larger, so "Higher," is the biggest; "step" in serif italic with the glass-green gradient. -->
<div style="position:absolute;left:72px;top:104px;color:${INK};font-family:'Inter Tight';font-weight:800;line-height:1">
 <div style="margin-left:${STEP * 2}px;font-size:142px;letter-spacing:-6px">Higher,</div>
 <div style="margin-left:${STEP}px;margin-top:6px;font-size:112px;letter-spacing:-4.5px">one <span style="font:italic 400 134px 'Instrument Serif';letter-spacing:-2px;background:linear-gradient(180deg,#5FA83F,#1E4F16);-webkit-background-clip:text;color:transparent;padding-right:8px">step</span></div>
 <div style="margin-top:10px;font-size:88px;letter-spacing:-3.5px">at a time.</div>
</div>
<img src="${b64(DIR + '../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:56px;bottom:52px;height:30px;opacity:.92">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
await p.screenshot({path: `${OUT}/stairs-text.jpg`, type: 'jpeg', quality: 92}); await br.close(); console.log('ok');
