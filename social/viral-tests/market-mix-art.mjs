// Industry-data post (Dec 8, 2026), art template: what the whole crypto market is made of, 4 snapshots as 100% stacked bars.
// Sources, pulled 2026-12-08 ~08:15 UTC (daily snapshots at 00:00 UTC):
//  - Total market cap, BTC and ETH dominance: CMC data-api /v3/global-metrics/quotes/historical (interval 1d).
//  - Stablecoin supply (all USD-pegged): DefiLlama stablecoins.llama.fi/stablecoincharts/all (totalCirculatingUSD.peggedUSD).
//  Stablecoin share = DefiLlama supply / CMC total market cap. "Rest" = 100 - BTC - ETH - stablecoins.
// Findings: stablecoins 16.2% of the market on Dec 8 (13.8% on Dec 3), highest share since Jan 9, 2023; peak 17.3% on Dec 6
// (highest since Dec 20, 2022). Supply barely moved ($280.3B Dec 3, $279.4B Dec 8) while total cap fell $2.03T to $1.72T.
// 2022 bear low (lowest total cap of 2022 in this series) was Nov 22, 2022: $788B, stablecoins 18.2%. Data: data/market-mix-1208.json
// Usage: PW_PATH=... node social/viral-tests/market-mix-art.mjs <bg id> [right|left]
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [BG = '17', SIDE = 'right'] = process.argv.slice(2);
const rows = JSON.parse(fs.readFileSync(`${DIR}/data/market-mix-1208.json`, 'utf8'));
const NOTE = {'2022-11-22': ['NOV 22, 2022', '2022 BEAR LOW'], '2025-12-08': ['DEC 8, 2025', 'A YEAR AGO'],
  '2026-12-03': ['DEC 3, 2026', 'BEFORE THE DROP'], '2026-12-08': ['DEC 8, 2026', 'NOW']};
const b64 = (f, t = 'png') => `data:image/${t};base64,` + fs.readFileSync(f).toString('base64');
const PAPER = '#F2F0E8', G = '#7EC25A', LIME = '#B8F26A', INK = '#07090A', DIM = 'rgba(242,240,232,.6)', LINE = 'rgba(255,255,255,.12)';
// segment order: stablecoins first so their length is read from one common left edge
const SEG = [['stable', 'Stablecoins', LIME, INK], ['btc', 'Bitcoin', PAPER, INK], ['eth', 'Ether', '#3E7A2C', PAPER], ['rest', 'Everything else', 'rgba(242,240,232,.16)', PAPER]];
const BW = 936;
const bar = (r) => { let x = 0; const now = r.date === '2026-12-08';
  return `<div style="position:relative;height:88px;display:flex;border-radius:10px;overflow:hidden;${now ? `box-shadow:0 0 0 2px ${LIME}` : ''}">` +
    SEG.map(([k, , bg, fg]) => { const w = r[k] / 100 * BW; x += w;
      return `<div style="width:${w}px;background:${bg};color:${fg};display:flex;align-items:center;padding-left:14px;box-sizing:border-box;border-right:2px solid ${INK};
        font:${k === 'stable' ? 800 : 700} ${k === 'stable' ? 34 : 26}px 'Inter Tight';letter-spacing:-.5px;white-space:nowrap;overflow:hidden;${k !== 'stable' && !now ? 'opacity:.78' : ''}">${w > 70 ? Math.round(r[k]) + '%' : ''}</div>`; }).join('') + '</div>'; };
const list = rows.map(r => { const [d, n] = NOTE[r.date], now = r.date === '2026-12-08';
  return `<div style="margin-top:30px"><div class="m" style="display:flex;justify-content:space-between;font-size:17px;letter-spacing:2px;margin-bottom:12px;color:${now ? LIME : DIM}">
    <span><b style="color:${now ? LIME : PAPER};font-weight:700">${d}</b> · ${n}</span><span>TOTAL $${r.total >= 1e12 ? (r.total / 1e12).toFixed(2) + 'T' : (r.total / 1e9).toFixed(0) + 'B'}</span></div>${bar(r)}</div>`; }).join('');
const legend = SEG.map(([, name, bg]) => `<span style="display:inline-flex;align-items:center;margin-right:26px"><i style="display:inline-block;width:16px;height:16px;border-radius:4px;background:${bg};margin-right:9px;${bg.startsWith('rgba') ? 'border:1px solid rgba(242,240,232,.35)' : ''}"></i>${name.toUpperCase()}</span>`).join('');
const now = rows.find(r => r.date === '2026-12-08');
const bg = b64(`${DIR}/../daily/bg/set/green/${BG}.jpg`, 'jpeg');
const right = SIDE === 'left';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#07090A;font-family:'Inter Tight';color:${PAPER};position:relative;overflow:hidden}.m{font-family:'JetBrains Mono';font-variant-numeric:tabular-nums}</style></head><body>
<div style="position:absolute;inset:0;background:url(${bg}) ${SIDE} top/auto 760px no-repeat"></div>
<div style="position:absolute;inset:0;background:linear-gradient(${right ? '270deg' : '90deg'},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div style="position:absolute;left:0;right:0;top:420px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),#07090A)"></div>
<div style="position:absolute;left:0;right:0;top:640px;bottom:0;background:#07090A"></div>
<div style="position:absolute;${right ? 'right' : 'left'}:64px;top:64px;width:680px;text-align:${right ? 'right' : 'left'}">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:${G}">CRYPTO MARKET MIX · SHARE OF TOTAL</div>
 <div style="font-weight:800;font-size:170px;letter-spacing:-6px;line-height:.9;margin-top:18px;color:${LIME}">${Math.round(now.stable)}%</div>
 <div style="font-weight:700;font-size:38px;letter-spacing:-.8px;margin-top:16px;line-height:1.15">Of all crypto is now stablecoins.</div>
 <div style="font-weight:600;font-size:30px;letter-spacing:-.4px;margin-top:10px;line-height:1.2;color:${DIM}">The highest share since January 2023.<br>Supply held while the market shrank.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:540px;bottom:100px;border-radius:22px;background:rgba(11,14,17,.76);backdrop-filter:blur(14px);border:1px solid ${LINE};padding:26px 32px 0">
 <div class="m" style="font-size:14px;letter-spacing:2px;color:${DIM}">${legend}</div>
 ${list}
</div>
<div class="m" style="position:absolute;left:64px;bottom:46px;font-size:15px;letter-spacing:2px;color:${DIM}">DEC 8, 2026</div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-white.png')}" style="position:absolute;right:64px;bottom:40px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(400);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/market-mix-art-${BG}.png`}); await br.close();
console.log(rows.map(r => `${r.date} st ${r.stable.toFixed(1)} btc ${r.btc.toFixed(1)} eth ${r.eth.toFixed(1)} rest ${r.rest.toFixed(1)}`).join('\n'));
