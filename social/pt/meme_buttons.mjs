// PT meme 01/12 (caption style fixed 02/12: Anton with an outside stroke via paint-order, the classic meme look): real template "Two Buttons" (Jake Clark, via imgflip 1g8my4), re-captioned in pt-BR (owner rule 15/11). No prices/data.
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/meme_buttons.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const T = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/meme/template-twobuttons.jpg`).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png').toString('base64');
const S = 1240 / 908, W = 600 * S, X = (1080 - W) / 2, Y = 24;
const lab = (x, y, rot, txt) => `<div style="position:absolute;left:${X + x * S}px;top:${Y + y * S}px;width:${150 * S}px;transform:translate(-50%,-50%) rotate(${rot}deg);background:#fff;border:3px solid #0B0E11;border-radius:8px;padding:10px 12px;font-family:'Inter Tight';font-weight:700;font-size:34px;line-height:1.1;text-align:center;color:#0B0E11">${txt}</div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=Anton&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#fff}
</style></head><body>
<img src="${T}" style="position:absolute;left:${X}px;top:${Y}px;width:${W}px">
${lab(165, 95, -14, 'comprar o dip')}
${lab(372, 62, -14, 'esperar cair mais')}
<div style="position:absolute;left:${X + 20}px;top:${Y + 715 * S}px;width:${W - 40}px;text-align:center;font-family:Anton;font-size:64px;line-height:1.05;text-transform:uppercase;color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill;letter-spacing:.5px">eu, toda vez que o $BTC cai</div>
<img src="${L}" style="position:absolute;right:${X + 16}px;bottom:24px;height:26px">
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/day-2026-12-01-br`, {recursive: true}); await pg.screenshot({path: `${DIR}/day-2026-12-01-br/meme-buttons.png`}); await br.close(); console.log('ok');
