// Industry-data post: DeFi TVL by chain, ranked bars (white data-post style).
// Source: DefiLlama api.llama.fi/v2/chains, pulled 2026-11-30 ~08:10 UTC (data/chains.json).
// Share = chain TVL / sum of all 283 chains with TVL on DefiLlama. BSC left out (competitor-run chain, CLAUDE.md rule).
// Logos: CoinGecko images via each chain's gecko_id; chains without a gecko_id get no logo.
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const {total, top} = JSON.parse(fs.readFileSync(`${DIR}/data/tvl-top.json`, 'utf8'));
const rows = top.filter(c => c.name !== 'BSC').slice(0, 10);
const b64 = f => fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : '';
const UP = '#17A86B', INK = '#0B0E11';
const max = rows[0].tvl, eth = rows[0], rest = rows.slice(1);
const share = v => (100 * v / total).toFixed(1);
const restSum = rest.reduce((a, c) => a + c.tvl, 0);
const bar = (c, i) => {
  const w = Math.max(1.2, 100 * c.tvl / max), lg = c.gecko ? b64(`${DIR}/logos/${c.gecko}.png`) : '';
  return `<div style="display:grid;grid-template-columns:34px 260px 1fr 200px;align-items:center;gap:14px;height:70px;border-top:1px solid #E7E7E3">
   <div class="m" style="color:#9A9A95;font-size:20px">${i + 1}</div>
   <div style="display:flex;align-items:center;gap:12px;font-weight:600;font-size:26px">${lg ? `<img src="${lg}" style="width:32px;height:32px;border-radius:50%">` : `<div style="width:32px"></div>`}${c.name}</div>
   <div style="height:24px;background:#F1F1EE;border-radius:4px;overflow:hidden"><div style="width:${w}%;height:100%;background:${i === 0 ? UP : '#B9C9BF'}"></div></div>
   <div class="m" style="text-align:right;font-size:22px"><b>$${(c.tvl / 1e9).toFixed(2)}B</b><span style="color:#8A8A85;font-size:17px;white-space:nowrap"> ${share(c.tvl)}%</span></div></div>`;
};
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
body{margin:0;width:1080px;height:1350px;background:#fff;font-family:'Inter Tight';color:${INK};position:relative}.m{font-family:'JetBrains Mono'}</style></head><body>
<div style="padding:64px 64px 0">
 <div class="m" style="font-size:18px;letter-spacing:3px;color:#6B6B66">DEFI TOTAL VALUE LOCKED, BY CHAIN</div>
 <div style="font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.95;margin-top:18px;color:${UP}">${share(eth.tvl)}%</div>
 <div style="font-weight:700;font-size:40px;letter-spacing:-.8px;margin-top:10px">of all DeFi value sits on Ethereum.</div>
 <div style="font-size:28px;color:#6B6B66;margin-top:8px">The other 9 chains on this list hold ${share(restSum)}% together.</div>
</div>
<div style="position:absolute;left:64px;right:64px;top:520px">${rows.map(bar).join('')}<div style="border-top:1px solid #E7E7E3"></div></div>
<img src="${b64(DIR + '/../../hotcoin-tradfi/public/brand/logo-official-black.png')}" style="position:absolute;right:64px;bottom:56px;height:30px">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(300);
fs.mkdirSync(`${DIR}/out`, {recursive: true}); await p.screenshot({path: `${DIR}/out/tvl-bars.png`}); await br.close();
console.log(share(eth.tvl), share(restSum), (total / 1e9).toFixed(1), rows.map(r => r.name).join(','));
