// PT "Agenda da semana" 29/11/2026, dark variant of the 22/11 deadlines layout (ink background so it does not repeat last week's white). All times Brasília.
// Hotcoin: Spot All-Round Challenge #24 ends 30/11 23:59 UTC+8 = 30/11 12:59 (announcement page re-read 29/11); TradFi 0 Fee Carnival 04/12 23:59 UTC+8 = 04/12 12:59;
// 9th anniversary teaser (announcement 27/11): 6,000,000 USDT in rewards, dates not announced yet.
// Macro: BLS Employment Situation for November 2026, Dec. 04, 2026 08:30 AM ET = 10:30 Brasília (bls.gov/schedule/news_release/empsit.htm, read 29/11).
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const INK = '#0B0E11', LIME = '#B8F26A';
const rows = [
  ['SEG 30', '12:59', 'Desafio Spot #24 termina', '300.000 USDT em prêmios', true],
  ['SEX 04', '10:30', 'Relatório de emprego dos EUA', 'Dados de novembro (payroll)', false],
  ['SEX 04', '12:59', 'TradFi taxa zero termina', 'taxas devolvidas até 300 USDT', true],
  ['', 'EM BREVE', '9º aniversário da Hotcoin', '6.000.000 USDT em prêmios', true],
];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Inter+Tight:wght@400;500;600&family=Martian+Mono:wght@400;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:${INK};color:#fff}
.b{font-family:'Bricolage Grotesque';font-variation-settings:'opsz' 96}.mm{font-family:'Martian Mono'}.i{font-family:'Inter Tight'}
</style></head><body>
<img src="${L}" style="position:absolute;left:72px;top:72px;height:36px">
<div class="b" style="position:absolute;left:72px;right:72px;top:150px;font-size:88px;font-weight:800;letter-spacing:-2px;line-height:.95;font-variation-settings:'opsz' 96,'wdth' 85">Prazos da semana.</div>
<div class="i" style="position:absolute;left:72px;top:262px;font-size:30px;color:#9AA3AB">Último dia do Spot #24, payroll e aniversário. Horário de Brasília.</div>
<div style="position:absolute;left:72px;right:72px;top:372px">
${rows.map(([d, t, title, sub, hot], i) => `<div style="display:flex;align-items:center;gap:28px;padding:58px 0;border-top:${i ? '1.5px solid #2A3036' : `3px solid ${LIME}`}">
  <div class="mm" style="width:120px;font-size:19px;font-weight:700;letter-spacing:1px">${d}</div>
  <div class="mm" style="width:170px;font-size:${t.length>6?19:24}px;font-weight:700;${hot ? `background:${LIME};color:${INK};` : 'background:#1B2025;color:#fff;'}padding:10px 0;text-align:center;border-radius:10px">${t}</div>
  <div style="flex:1"><div class="b" style="font-size:38px;font-weight:700;line-height:1.1">${title}</div>
    <div class="i" style="font-size:26px;color:#9AA3AB;margin-top:5px">${sub}</div></div></div>`).join('')}
<div style="border-top:1.5px solid #2A3036"></div></div>
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(`${DIR}/day-2026-11-29-br`, {recursive: true}); await pg.screenshot({path: `${DIR}/day-2026-11-29-br/agenda.png`}); await br.close(); console.log('ok');
