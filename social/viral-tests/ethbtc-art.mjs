// Industry-data post (Dec 4, 2026), art template: ETH/BTC ratio, monthly closes Jan 2019 to Nov 2026 (line chart).
// Source: CoinMarketCap data-api v3.1 cryptocurrency/historical (id 1 BTC, id 1027 ETH, USD, interval=30d = calendar months),
// pulled 2026-12-04 ~08:15 UTC (data/cmc-1-monthly.json, data/cmc-1027-monthly.json). Ratio = ETH close / BTC close.
// Findings: Nov 2026 close 0.0279; peak of this window Nov 2021 month-end 0.0812 (-66%).
// Usage: PW_PATH=... node social/viral-tests/ethbtc-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '09', SIDE = 'right'] = process.argv.slice(2);
const load = id => Object.fromEntries(JSON.parse(fs.readFileSync(`${DIR}/data/cmc-${id}-monthly.json`, 'utf8')).data.quotes.map(x => [x.timeOpen.slice(0, 7), x.quote.close]));
const B = load(1), E = load(1027);
const ks = Object.keys(B).filter(k => E[k] && k >= '2019-01' && k <= '2026-11').sort();
const r = ks.map(k => E[k] / B[k]);
const last = r[r.length - 1], iMax = r.indexOf(Math.max(...r)), max = r[iMax];
const drop = 100 * (last / max - 1);
const b64 = (f, t = 'png') => fs.existsSync(f) ? `data:image/${t};base64,` + fs.readFileSync(f).toString('base64') : '';
const PAPER = '#F2F0E8', G = '#7EC25A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)', DN = '#FF6B6B';
// chart geometry inside the panel (panel 1000 x ~640)
const CW = 900, CH = 540, X0 = 60, Y0 = 30, YMAX = 0.09;
const sx = i => X0 + i * (CW - X0) / (ks.length - 1), sy = v => Y0 + CH - v / YMAX * CH;
const pts = r.map((v, i) => `${sx(i).toFixed(1)},${sy(v).toFixed(1)}`);
const area = `M${sx(0)},${Y0 + CH} L${pts.join(' L')} L${sx(ks.length - 1)},${Y0 + CH} Z`;
const grid = [0, .02, .04, .06, .08].map(v => `<line x1="${X0}" x2="${CW}" y1="${sy(v)}" y2="${sy(v)}" stroke="#fff" stroke-opacity=".1" stroke-dasharray="3 7"/><text x="${X0 - 10}" y="${sy(v) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="15" fill="${DIM}">${v.toFixed(2)}</text>`).join('');
const years = ks.map((k, i) => [k, i]).filter(([k]) => k.endsWith('-01')).map(([k, i]) => `<text x="${sx(i)}" y="${Y0 + CH + 28}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" fill="${DIM}">${k.slice(0, 4)}</text>`).join('');
const [lx, ly] = [sx(ks.length - 1), sy(last)], [mx, my] = [sx(iMax), sy(max)];
const svg = `<svg width="${CW + 40}" height="${CH + 70}" style="display:block">
 <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G}" stop-opacity=".35"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></linearGradient></defs>
 ${grid}${years}
 <path d="${area}" fill="url(#ga)"/>
 <polyline points="${pts.join(' ')}" fill="none" stroke="${G}" stroke-width="3.5" stroke-linejoin="round"/>
 <line x1="${mx}" x2="${lx}" y1="${my}" y2="${my}" stroke="${PAPER}" stroke-opacity=".35" stroke-dasharray="5 6"/>
 <circle cx="${mx}" cy="${my}" r="7" fill="${PAPER}"/>
 <text x="${mx}" y="${my - 16}" text-anchor="middle" font-family="JetBrains Mono" font-size="17" font-weight="700" fill="${PAPER}">PEAK ${max.toFixed(4)} · NOV 2021</text>
 <circle cx="${lx}" cy="${ly}" r="8" fill="${DN}"/><circle cx="${lx}" cy="${ly}" r="18" fill="none" stroke="${DN}" stroke-opacity=".6" stroke-width="2"/>
 <text x="${lx - 4}" y="${ly + 46}" text-anchor="end" font-family="JetBrains Mono" font-size="17" font-weight="700" fill="${DN}">NOV 2026 ${last.toFixed(4)}</text>
</svg>`;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono'}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${SIDE === 'right' ? '90deg' : '270deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:540px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:760px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${SIDE === 'right' ? 'left' : 'right'}:64px;top:64px;width:640px;text-align:${SIDE === 'right' ? 'left' : 'right'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">ETH / BTC · MONTHLY CLOSE</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-5px;line-height:.9;margin-top:18px">${drop.toFixed(0)}%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">ETH against BTC since<br>its November 2021 peak.</div>
 <div style="font-size:25px;color:${DIM};margin-top:12px;line-height:1.35">1 ETH bought ${max.toFixed(4)} BTC then.<br>On Nov 30, 2026 it bought ${last.toFixed(4)}.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:560px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.74);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:26px 20px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM};margin:0 10px 6px"><span>BTC PER 1 ETH</span><span>JAN 2019 TO NOV 2026</span></div>
 ${svg}
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 4, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/ethbtc-art-${BG}.png`}); await br.close();
console.log(last.toFixed(5), max.toFixed(5), ks[iMax], drop.toFixed(1));
