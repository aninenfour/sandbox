// PT meme 14/12 (from meme_pigeon.mjs 05/12): real template "Is This a Pigeon?" (The Brave Fighter of Sun Fighbird screenshot, via imgflip 1o00in), re-captioned in pt-BR (owner rule 15/11).
// Caption style per 02/12 fix: Anton, white with outside black stroke. No prices/data. Run: PW_PATH=$(npm root -g)/playwright node social/pt/meme_pigeon.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const T = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/meme/template-pigeon.jpg`).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const txt = (x, y, w, size, t) => `<div style="position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px;text-align:center;font-family:Anton;font-size:${size}px;line-height:1.02;text-transform:uppercase;color:#fff;-webkit-text-stroke:${Math.round(size / 6)}px #000;paint-order:stroke fill">${t}</div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Anton&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;background:#000}
</style></head><body>
<img src="${T}" style="position:absolute;left:0;top:55px;width:1080px">
${txt(900, 330, 300, 52, 'dormir antes da meia-noite')}
${txt(300, 700, 360, 60, 'trader de cripto')}
${txt(540, 900, 1000, 84, 'isso existe mesmo?')}
<img src="${L}" style="position:absolute;right:28px;top:14px;height:26px">
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/day-2026-12-14-br`, {recursive: true}); await pg.screenshot({path: `${DIR}/day-2026-12-14-br/meme-pigeon.png`}); await br.close(); console.log('ok');
