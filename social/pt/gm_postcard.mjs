// PT GM postcard (owner 08/12: default GM = vibrant full-colour Brazilian photo on warm off-white, small Hotcoin stamp; no dark GMs).
// Config JSON: {photo, pos ("center 40%"), place ("de Salvador."), date ("QUA · 09.12.2026"), region ("BA · BRASIL"), out}
// Credit each photo in hotcoin-tradfi/FOOTAGE_CREDITS.md. Run: PW_PATH=$(npm root -g)/playwright node social/pt/gm_postcard.mjs <config.json>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const c = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const b64 = (p, t) => `data:${t};base64,` + fs.readFileSync(p).toString('base64');
const LB = b64('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png', 'image/png');
const SYM = b64('/home/user/sandbox/hotcoin-tradfi/public/brand/symbol-official-white.png', 'image/png');
const PHOTO = b64(`${DIR}/art/${c.photo}`, 'image/jpeg');
const LIME = '#B8F26A', INK = '#0B0E11';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Martian+Mono:wght@400;600&family=Instrument+Serif:ital@1&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#EFEAE0}</style></head><body>
<div style="position:absolute;left:56px;top:56px;width:968px;height:1010px;background:url(${PHOTO}) ${c.pos || 'center'}/cover"></div>
<div style="position:absolute;right:92px;top:92px;width:170px;height:210px;background:#fff;padding:12px;transform:rotate(4deg);box-shadow:0 6px 18px rgba(0,0,0,.25);outline:6px dotted #EFEAE0;outline-offset:-3px">
<div style="width:100%;height:100%;background:${INK};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">
<img src="${SYM}" style="width:70px"><div style="font:600 17px 'Martian Mono';color:${LIME}">BRASIL</div></div></div>
<div style="position:absolute;left:72px;top:1100px;font:italic 400 112px/1 'Instrument Serif';color:${INK}">Bom dia,</div>
<div style="position:absolute;left:72px;top:1212px;font:700 46px 'Bricolage Grotesque';color:${INK}">${c.place}</div>
<div style="position:absolute;right:72px;top:1118px;text-align:right;font:400 22px/1.7 'Martian Mono';color:#6b6458">${c.date}<br>${c.region}</div>
<img src="${LB}" style="position:absolute;right:72px;bottom:66px;height:32px">
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(c.out.replace(/\/[^/]+$/, ''), {recursive: true}); await pg.screenshot({path: c.out}); await br.close(); console.log('ok', c.out);
