// PT meme 17/12 (from meme_fine.mjs 21/11): real template "This is fine" (KC Green, Gunshow #648), re-captioned in pt-BR (owner rule 15/11).
// Caption style per 02/12 fix: Anton, uppercase, white with black stroke. No prices/data. Run: PW_PATH=$(npm root -g)/playwright node social/pt/meme_fine_1217.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const T = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/meme/template-thisisfine.jpg`).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const txt = (x, y, w, size, t) => `<div style="position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px;text-align:center;font-family:Anton;font-size:${size}px;line-height:1.05;text-transform:uppercase;color:#fff;-webkit-text-stroke:${Math.round(size / 6)}px #000;paint-order:stroke fill">${t}</div>`;
const k = 1080 / 580, top = 300;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Patrick+Hand&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;background:#000}
</style></head><body>
${txt(540, 70, 1000, 66, 'o BTC sobe, cai e sobe de novo na mesma semana')}
<img src="${T}" style="position:absolute;left:0;top:${top}px;width:1080px">
<div style="position:absolute;left:${366 * k}px;top:${top + 22 * k}px;width:${172 * k}px;height:${40 * k}px;background:#fff;display:flex;align-items:center;justify-content:center;font-family:'Patrick Hand';font-size:44px;color:#222">TÁ TUDO ÓTIMO.</div>
${txt(540, 920, 1000, 84, 'eu com a posição aberta')}
<img src="${L}" style="position:absolute;right:28px;top:16px;height:26px">
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
await pg.screenshot({path: `${DIR}/day-2026-12-17-br/meme-fine.png`}); await br.close(); console.log('ok');
