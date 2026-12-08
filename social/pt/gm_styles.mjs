// PT GM style exploration 08/12 (owner: mono photo + lime line is overused). Three alternative GM formats, no data claims.
// A) "Rodoviária" dot-matrix departure board (Doto). B) colour postcard with stamp (Unsplash photo, credited). C) typographic sunrise (no photo).
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/gm_styles.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const b64 = (p, t) => `data:${t};base64,` + fs.readFileSync(p).toString('base64');
const LW = b64('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png', 'image/png');
const LB = b64('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-black.png', 'image/png');
const SYM = b64('/home/user/sandbox/hotcoin-tradfi/public/brand/symbol-official-white.png', 'image/png');
const PHOTO = b64(`${DIR}/art/arraial.jpg`, 'image/jpeg');
const LIME = '#B8F26A', INK = '#0B0E11';
const head = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Martian+Mono:wght@400;600&family=Doto:wght@700;900&family=Instrument+Serif:ital@1&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative}</style></head><body>`;
const rows = [['SAÍDA', 'DESTINO', 'PLAT'], ['08:00', 'BOM DIA', '01'], ['TER 08', 'METADE DA SEMANA', '02'], ['SEX 11', 'SEXTOU', '05']];
const A = head + `<div style="position:absolute;inset:0;background:#07090A"></div>
<div style="position:absolute;left:64px;top:72px;font:600 26px 'Martian Mono';color:#7d858c;letter-spacing:4px">RODOVIÁRIA HOTCOIN · PARTIDAS</div>
<div style="position:absolute;left:52px;top:150px;font:900 330px/0.9 Doto;color:${LIME};text-shadow:0 0 28px rgba(184,242,106,.45);letter-spacing:6px">GM</div>
<div style="position:absolute;left:64px;right:64px;top:560px;border-top:2px solid #20262b">
${rows.map((r, i) => `<div style="display:flex;padding:30px 0;border-bottom:2px solid #20262b;font:${i ? 900 : 700} ${i ? 50 : 26}px Doto;color:${i ? (i === 1 ? LIME : '#e9ecef') : '#7d858c'};letter-spacing:${i ? 3 : 4}px">
<div style="width:250px">${r[0]}</div><div style="flex:1">${r[1]}</div><div style="width:110px;text-align:right">${r[2]}</div></div>`).join('')}</div>
<div style="position:absolute;left:64px;bottom:70px;font:600 42px 'Bricolage Grotesque';color:#fff">Terça. Embarque confirmado.</div>
<img src="${LW}" style="position:absolute;right:64px;bottom:78px;height:34px">`;
const B = head + `<div style="position:absolute;inset:0;background:#EFEAE0"></div>
<div style="position:absolute;left:56px;top:56px;width:968px;height:1010px;background:url(${PHOTO}) center 38%/cover;box-shadow:0 2px 0 rgba(0,0,0,.06)"></div>
<div style="position:absolute;right:92px;top:92px;width:170px;height:210px;background:#fff;padding:12px;transform:rotate(4deg);box-shadow:0 6px 18px rgba(0,0,0,.25);outline:6px dotted #EFEAE0;outline-offset:-3px">
<div style="width:100%;height:100%;background:${INK};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px">
<img src="${SYM}" style="width:70px"><div style="font:600 17px 'Martian Mono';color:${LIME}">BRASIL</div></div></div>
<div style="position:absolute;left:72px;top:1100px;font:italic 400 112px/1 'Instrument Serif';color:${INK}">Bom dia,</div>
<div style="position:absolute;left:72px;top:1212px;font:700 46px 'Bricolage Grotesque';color:${INK}">de Arraial do Cabo.</div>
<div style="position:absolute;right:72px;top:1118px;text-align:right;font:400 22px/1.7 'Martian Mono';color:#6b6458">TER · 08.12.2026<br>RJ · BRASIL</div>
<img src="${LB}" style="position:absolute;right:72px;bottom:66px;height:32px">`;
const C = head + `<div style="position:absolute;inset:0;background:${INK}"></div>
<div style="position:absolute;left:50%;top:860px;width:1300px;height:1300px;margin-left:-650px;border-radius:50%;background:radial-gradient(circle at 50% 50%,${LIME} 0,${LIME} 38%,rgba(184,242,106,.35) 39%,rgba(184,242,106,.08) 52%,transparent 62%)"></div>
${[0, 1, 2, 3, 4, 5].map((i) => `<div style="position:absolute;left:0;right:0;top:${1000 + i * 52}px;height:${10 + i * 5}px;background:${INK}"></div>`).join('')}
<div style="position:absolute;left:64px;top:80px;font:600 26px 'Martian Mono';color:${LIME};letter-spacing:4px">TER · 08/12</div>
<div style="position:absolute;left:56px;top:150px;font:800 250px/.86 'Bricolage Grotesque';font-variation-settings:'opsz' 96,'wdth' 78;color:#fff;letter-spacing:-6px">bom<br>dia.</div>
<div style="position:absolute;left:64px;top:640px;font:italic 400 64px/1.1 'Instrument Serif';color:#cfd5da">o sol nasceu.<br>o mercado nem dormiu.</div>
<img src="${LW}" style="position:absolute;right:64px;top:80px;height:32px">`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
fs.mkdirSync(`${DIR}/day-2026-12-08-br`, {recursive: true});
for (const [k, h] of Object.entries({A, B, C})) { await pg.setContent(h, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400); await pg.screenshot({path: `${DIR}/day-2026-12-08-br/gm-style-${k}.png`}); }
await br.close(); console.log('ok');
