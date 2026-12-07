// Industry-data post (Dec 7, 2026), art template: daily DEX spot volume, last 60 full days, crash days Dec 3 to 5 highlighted.
// Source: DefiLlama /overview/dexs (excludeTotalDataChartBreakdown=false), pulled 2026-12-07 ~08:11 UTC. Only protocols with
// category "Dexs" are summed (DefiLlama's headline total also mixes in prediction markets and bridges, e.g. Kalshi, NEAR Intents).
// Dec 3 13.87B + Dec 4 13.05B + Dec 5 13.18B = 40.09B, the biggest 3-day run since Feb 6 to 8, 2026 (41.46B).
// 60-day average before the crash (Oct 4 to Dec 2): 6.85B/day. Dec 7 is a partial day and is excluded. Data: data/dex-daily-1207.json
// Usage: PW_PATH=... node social/viral-tests/dex-surge-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '11', SIDE = 'right'] = process.argv.slice(2);
const all = JSON.parse(fs.readFileSync(`${DIR}/data/dex-daily-1207.json`, 'utf8')).filter(d => d[0] <= '2026-12-06');
const days = all.slice(-60), pre = all.filter(d => d[0] <= '2026-12-02').slice(-60);
const AVG = pre.reduce((s, d) => s + d[1], 0) / pre.length / 1e9;
const HOT = new Set(['2026-12-03', '2026-12-04', '2026-12-05']);
const tot3 = days.filter(d => HOT.has(d[0])).reduce((s, d) => s + d[1], 0) / 1e9;
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
// chart geometry inside the panel
const W = 920, H = 540, L = 64, TOP = 40, MAX = 15, bw = (W - L) / days.length;
const y = v => TOP + H - (v / MAX) * H;
const bars = days.map((d, i) => { const v = d[1] / 1e9, hot = HOT.has(d[0]);
  return `<rect x="${L + i * bw + 1.5}" y="${y(v)}" width="${bw - 3}" height="${y(0) - y(v)}" rx="2" fill="${hot ? LIME : 'rgba(242,240,232,.32)'}"/>`; }).join('');
const grid = [0, 5, 10, 15].map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${LINE}"/><text x="${L - 12}" y="${y(v) + 6}" text-anchor="end" font-size="17" fill="${DIM}" font-family="JetBrains Mono">$${v}B</text>`).join('');
const months = days.map((d, i) => d[0].endsWith('-01') ? `<text x="${L + i * bw}" y="${TOP + H + 34}" font-size="17" fill="${DIM}" font-family="JetBrains Mono">${['', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+d[0].slice(5, 7)]} 1</text>` : '').join('');
const i3 = days.findIndex(d => d[0] === '2026-12-03');
const avgLine = `<line x1="${L}" x2="${W}" y1="${y(AVG)}" y2="${y(AVG)}" stroke="${G}" stroke-width="2.5" stroke-dasharray="10 8"/>`;
const callout = `<text x="${W}" y="${y(14.2) - 14}" text-anchor="end" font-size="22" fill="${LIME}" font-family="JetBrains Mono" font-weight="700">DEC 3 TO 5</text>`;
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:420px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:640px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:660px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">DEX SPOT VOLUME · DAILY</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-5px;line-height:.9;margin-top:18px;color:${LIME}">$${tot3.toFixed(0)}B</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Traded on DEXs in 3 days, Dec 3 to 5.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">The biggest 3-day run since February,<br>about 2x the usual daily pace.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:560px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:22px 28px 0">
 <div class="m" style="display:flex;justify-content:space-between;font-size:14px;letter-spacing:2px;color:${DIM}"><span>LAST 60 DAYS · USD</span><span style="color:${G}"><svg width="34" height="6" style="vertical-align:middle;margin-right:10px"><line x1="0" x2="34" y1="3" y2="3" stroke="${G}" stroke-width="2.5" stroke-dasharray="10 6"/></svg>AVG BEFORE DEC 3: $${AVG.toFixed(1)}B/DAY</span></div>
 <svg width="${W}" height="${H + 84}" style="margin-top:6px">${grid}${bars}${avgLine}${callout}${months}</svg>
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 7, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/dex-surge-art-${BG}.png`}); await br.close();
console.log('3d', tot3.toFixed(2), 'avg', AVG.toFixed(2), days[0][0], '->', days[days.length - 1][0]);
