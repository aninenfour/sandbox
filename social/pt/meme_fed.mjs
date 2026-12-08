// PT meme 08/12: real template "This is fine" (KC Green, Gunshow #648, via imgflip), re-captioned in pt-BR (owner rule 15/11).
// Topic: US Fed rate decision on Wed 09/12 at 16:00 Brasília (agenda already posted 06/12, team TradFi post 07/12). No prices/data.
// Caption style per 02/12 fix: Anton, white with outside black stroke. Run: PW_PATH=$(npm root -g)/playwright node social/pt/meme_fed.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const T = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/meme/template-thisisfine.jpg`).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const k = 1080 / 580, top = 340;
const txt = (x, y, w, size, t) => `<div style="position:absolute;left:${x - w / 2}px;top:${y}px;width:${w}px;text-align:center;font-family:Anton;font-size:${size}px;line-height:1.02;text-transform:uppercase;color:#fff;-webkit-text-stroke:${Math.round(size / 6)}px #000;paint-order:stroke fill">${t}</div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Patrick+Hand&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;background:#000}
</style></head><body>
<img src="${T}" style="position:absolute;left:0;top:${top}px;width:1080px">
<div style="position:absolute;left:${365 * k}px;top:${top + 21 * k}px;width:${174 * k}px;height:${40 * k}px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-family:'Patrick Hand';font-size:46px;color:#222;letter-spacing:1px">TÁ TUDO ÓTIMO.</div>
${txt(540, 92, 1040, 82, 'amanhã tem decisão do fed.')}
${txt(540, 196, 1040, 82, 'eu com posição aberta:')}
<img src="${L}" style="position:absolute;right:32px;bottom:28px;height:28px">
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 1});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/day-2026-12-08-br`, {recursive: true}); await pg.screenshot({path: `${DIR}/day-2026-12-08-br/meme-fed.png`}); await br.close(); console.log('ok');
