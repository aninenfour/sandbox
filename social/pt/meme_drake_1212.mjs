// PT meme 12/12: real template "Drake Hotline Bling" (imgflip 30b1gx), re-captioned in pt-BR (owner rule 15/11). Pairs with the P2P dezembro last day (ends 12/12 20:59 Brasília, verified on the announcement).
// No prices/data. Run: PW_PATH=$(npm root -g)/playwright node social/pt/meme_drake.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const T = 'data:image/jpeg;base64,' + fs.readFileSync(`${DIR}/art/meme/template-drake.jpg`).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png').toString('base64');
const S = 984 / 1200, X = 48, Y = 48;
const cell = (top, txt) => `<div style="position:absolute;left:${X + 600 * S + 36}px;top:${Y + top * S}px;width:${600 * S - 72}px;height:${600 * S}px;display:flex;align-items:center;font-family:Anton;font-size:54px;line-height:1.12;text-transform:uppercase;color:#fff;-webkit-text-stroke:7px #000;paint-order:stroke fill;letter-spacing:1.5px">${txt}</div>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Anton&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;background:#fff}
</style></head><body>
<img src="${T}" style="position:absolute;left:${X}px;top:${Y}px;width:984px">
${cell(0, 'fazer a compra P2P com calma no começo do mês')}
${cell(600, 'lembrar do evento às 20:58 do último dia')}
<img src="${L}" style="position:absolute;right:60px;bottom:36px;height:26px">
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/day-2026-12-12-br`, {recursive: true}); await pg.screenshot({path: `${DIR}/day-2026-12-12-br/meme-drake-p2p.png`}); await br.close(); console.log('ok');
