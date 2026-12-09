// PT mirror of the main #Hotcoin9Years post of 09/12 (Lucky Draw video, x.com/1065817584396713984/status/2130533127684751698).
// Base: frame t=2.0s of the team's official video (art/official/anniv9-luckydraw-frame-en.jpg). English headline removed by
// row-wise edge interpolation (art/official/anniv9-luckydraw-clean.jpg), button text covered with the button's own gradient.
// Facts: grand prizes Porsche 911 Carrera GTS, Rolex Datejust 41, 1 BTC, one of each (ig-news/anniv9/facts.md, verified). pt term "Sorteio da sorte" from pt_PT landing page.
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/anniv9_luckydraw_pt.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const B = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/official/anniv9-luckydraw-clean.jpg`).toString('base64');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@600&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative}</style></head><body>
<img src="${B}" style="position:absolute;inset:0;width:1080px;height:1350px">
<div style="position:absolute;left:0;right:0;top:150px;text-align:center;font:600 22px 'JetBrains Mono';letter-spacing:5px;color:#B8F26A">9 ANOS · SORTEIO DA SORTE</div>
<div style="position:absolute;left:0;right:0;top:200px;text-align:center;font:800 76px/1 'Inter Tight';letter-spacing:-2px;color:#fff">Chute e concorra a</div>
<div style="position:absolute;left:0;right:0;top:282px;text-align:center;font:italic 400 104px/1 'Instrument Serif';color:#B8F26A">um Porsche 911</div>
<div style="position:absolute;left:594px;top:704px;width:84px;height:30px;border-radius:5px;background:#B8F26A;display:flex;align-items:center;justify-content:center;font:600 17px 'JetBrains Mono';color:#0B0E11;letter-spacing:2px">SÓ 1</div>
<div style="position:absolute;left:843px;top:750px;width:68px;height:24px;border-radius:5px;background:#B8F26A;display:flex;align-items:center;justify-content:center;font:600 14px 'JetBrains Mono';color:#0B0E11;letter-spacing:2px">SÓ 1</div>
<div style="position:absolute;left:405px;top:1257px;width:270px;height:60px;background:linear-gradient(180deg,#d3f89b,#b5ed68 45%,#98d850);display:flex;align-items:center;justify-content:center;font:800 40px 'Inter Tight';color:#0B0E11;letter-spacing:-.5px">Chutar agora</div>
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/day-2026-12-09-br`, {recursive: true}); await pg.screenshot({path: `${DIR}/day-2026-12-09-br/anniv9-luckydraw-pt.png`}); await br.close(); console.log('ok');
