// PT "Maiores altas da Hotcoin" board (owner 06/12: killer post for today's top gainers, featuring new listing LINYO, @linyofinance).
// Data: Hotcoin public ticker api.hotcoinfin.com/v1/market/ticker (USDT pairs, amount > 200k), time in config. Cross-checks: CoinGecko starknet/arcium/meteora 24h;
//  LINYO and GNR are not on CoinGecko/DexScreener, Hotcoin ticker is the source. LINYO listed 06/12 06:00 UTC = 03:00 Brasília
//  (Hotcoin announcement hotcoin-global-listing-linyo), so its change is "desde a estreia", not 24h.
// Logos: CoinGecko (STRK, ARX, MET); LINYO official coin image from linyo.one (the site Hotcoin's announcement links; not on CoinGecko yet); GNR no logo source -> monogram.
// Usage: PW_PATH=$(npm root -g)/playwright node social/pt/top_gainers.mjs <config.json>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = '/home/user/sandbox/social/pt';
const c = JSON.parse(fs.readFileSync(process.argv[2]));
const img = (f) => 'data:image/' + (f.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(DIR + '/art/news/' + f).toString('base64');
const L = 'data:image/png;base64,' + fs.readFileSync('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png').toString('base64');
const LIME = '#B8F26A', INK = '#0B0E11';
const max = Math.max(...c.rows.map((r) => r.pct));
const fmt = (v) => '+' + (c.lang === 'en' ? v.toFixed(1) : v.toFixed(1).replace('.', ',')) + '%';
const logo = (r, s) => r.logo
  ? `<img src="${img(r.logo)}" style="width:${s}px;height:${s}px;border-radius:50%;object-fit:cover">`
  : `<div class="mm" style="width:${s}px;height:${s}px;border-radius:50%;background:#1B2025;border:2px solid #2E353B;display:flex;align-items:center;justify-content:center;font-size:${Math.round(s * .3)}px;font-weight:700;color:#fff">${r.sym.slice(0, 3)}</div>`;
const rows = c.rows.map((r, i) => `<div style="display:flex;align-items:center;gap:22px">
  <div class="mm" style="width:30px;font-size:22px;color:rgba(255,255,255,.45)">${i + 2}</div>
  ${logo(r, 62)}
  <div class="b" style="width:150px;font-size:36px;font-weight:700">${r.sym}</div>
  <div style="flex:1;height:18px;border-radius:9px;background:rgba(255,255,255,.06);overflow:hidden"><div style="width:${Math.max(6, r.pct / max * 100)}%;height:100%;border-radius:9px;background:linear-gradient(90deg,rgba(184,242,106,.6),${LIME})"></div></div>
  <div class="mm" style="width:170px;text-align:right;font-size:32px;font-weight:700;color:${LIME}">${fmt(r.pct)}</div>
</div>`).join('');
const heroPct = '+' + Math.round(c.hero.pct) + '%';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Inter+Tight:wght@500;600;700&family=Martian+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1350px;overflow:hidden;position:relative;background:${INK};color:#fff}
.b{font-family:'Bricolage Grotesque';font-variation-settings:'opsz' 96}.mm{font-family:'Martian Mono'}.i{font-family:'Inter Tight'}
</style></head><body>
<div style="position:absolute;inset:0;background:radial-gradient(640px 520px at 78% 26%,rgba(242,190,40,.20),transparent 70%),radial-gradient(700px 500px at 20% 100%,rgba(184,242,106,.10),transparent 70%)"></div>
<div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.05) 1.4px,transparent 1.5px);background-size:24px 24px"></div>
<div style="position:absolute;left:72px;right:72px;top:64px;display:flex;justify-content:space-between;align-items:center">
  <img src="${L}" style="height:40px">
  ${c.stamp ? `<div class="mm" style="font-size:19px;letter-spacing:2px;color:rgba(255,255,255,.7)">${c.stamp}</div>` : ''}
</div>
<div class="b" style="position:absolute;left:72px;top:150px;font-size:76px;font-weight:800;letter-spacing:-2px;line-height:.98">${c.title || 'Maiores altas<br>da Hotcoin hoje.'}</div>
<img src="${img(c.hero.logo)}" style="position:absolute;right:48px;top:118px;width:300px;filter:drop-shadow(0 30px 50px rgba(242,190,40,.35))">
<div style="position:absolute;left:72px;right:72px;top:440px;border-radius:28px;padding:34px 40px;background:linear-gradient(135deg,rgba(242,190,40,.14),rgba(255,255,255,.03));border:1.5px solid rgba(242,190,40,.45)">
  <div style="display:flex;align-items:center;gap:16px">
    <div class="b" style="font-size:54px;font-weight:800">$${c.hero.sym}</div>
    <div class="mm" style="font-size:18px;font-weight:700;color:${INK};background:${LIME};padding:7px 12px;border-radius:8px;letter-spacing:1px">${c.newTag || 'NOVO'}</div>
  </div>
  <div class="b" style="font-size:188px;font-weight:800;letter-spacing:-6px;line-height:.95;color:${LIME};margin-top:6px">${heroPct}</div>
  <div class="i" style="font-size:28px;color:rgba(255,255,255,.75);margin-top:8px">${c.hero.sub}</div>
</div>
<div style="position:absolute;left:72px;right:72px;top:${c.rowsTop || 870}px;display:grid;gap:22px">${rows}</div>
${c.cta ? `<div style="position:absolute;left:72px;right:72px;bottom:56px;display:flex;align-items:center;justify-content:space-between;padding-top:26px;border-top:1.5px solid rgba(255,255,255,.1)">
  <div class="mm" style="font-size:22px;letter-spacing:1px;color:rgba(255,255,255,.75)">hotcoin.com</div>
  <div class="b" style="font-size:30px;font-weight:800;color:${INK};background:${LIME};padding:16px 30px;border-radius:999px">${c.cta} →</div>
</div>` : `<div class="i" style="position:absolute;left:72px;bottom:58px;font-size:24px;color:rgba(255,255,255,.55)">${c.foot || ''}</div>`}
</body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
fs.mkdirSync(c.out.replace(/\/[^/]+$/, ''), {recursive: true}); await pg.screenshot({path: c.out}); await br.close(); console.log(c.out);
