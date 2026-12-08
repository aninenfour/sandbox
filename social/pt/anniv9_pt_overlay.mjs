// PT version of the team's official 9th-anniversary daily artwork (owner 08/12: mirror the main-account #Hotcoin9Years series on PT, graphics all good).
// Base: the team's own image from the main X post (pbs.twimg.com, orig size), saved in art/official/. Only the English text block and pill are covered and
// re-set in pt-BR; Ronaldinho, the trophy, the logo and the "Embaixador da Hotcoin (Brasil)" line stay untouched.
// Facts on the art come from the landing page rules (Championship Prize Pool up to 4,000,000 USDT, Solo + Team).
// Usage: PW_PATH=$(npm root -g)/playwright node social/pt/anniv9_pt_overlay.mjs <config.json>
//   config: {base, out, pill, big, h1, sub, band:[top,bottom], pillBox:[x,y,w,h], bigY, h1Y, subY}
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const c = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const B = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/official/${c.base}`).toString('base64');
const [t, b] = c.band, [px, py, pw, ph] = c.pillBox;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1280px;height:1280px;overflow:hidden;position:relative;font-family:'Inter'}
.c{position:absolute;left:0;right:0;text-align:center}
</style></head><body>
<img src="${B}" style="position:absolute;inset:0;width:1280px;height:1280px">
<div style="position:absolute;left:90px;right:90px;top:${t}px;height:${b - t}px;background:#0b090a;
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 50px,#000 calc(100% - 50px),transparent),linear-gradient(180deg,transparent,#000 24px,#000 calc(100% - 24px),transparent);
  -webkit-mask-composite:source-in;mask-composite:intersect"></div>
<div style="position:absolute;left:${px}px;top:${py}px;width:${pw}px;height:${ph}px;border-radius:${ph / 2}px;background:linear-gradient(90deg,#fff9c7,#f3d98e 55%,#e8b856);
  display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:500;color:#111;letter-spacing:-.3px">${c.pill}</div>
<div class="c" style="top:${c.bigY}px;font-size:84px;font-weight:800;color:#98E45D;letter-spacing:-1px">${c.big}</div>
<div class="c" style="top:${c.h1Y}px;font-size:70px;font-weight:800;color:#fff;letter-spacing:-1px">${c.h1}</div>
<div class="c" style="top:${c.subY}px;font-size:42px;font-weight:500;color:#c9c9c9">${c.sub}</div>
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1280, height: 1280}, deviceScaleFactor: 1});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(c.out.replace(/\/[^/]+$/, ''), {recursive: true}); await pg.screenshot({path: c.out, type: 'jpeg', quality: 92}); await br.close(); console.log(c.out);
