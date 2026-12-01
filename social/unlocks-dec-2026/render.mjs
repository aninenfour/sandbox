// Token unlock calendar, December 2026. 16:9, 1920x1080 rendered at 2x (3840x2160).
// Data: Tokenomist token unlock calendar, cliff unlocks only, UTC, as of 2026-11-30
//   (x.com/Tokenomist_ai/status/2127217309022605330, tokenomist.ai/unlocks). Day totals sum to $1.538B, 189 unlocks.
//   Cross-check: HYPE $650.63M at CoinGecko price $67.29 (2026-11-30) = ~9.67M HYPE, ~0.97% of 1B supply (Tokenomist: 0.99%).
// Logos: CoinGecko /coins/markets image only (logos/). Ambiguous tickers (BB, GAL, TREE, MMX, O, DMC) get a letter badge, not a logo.
// Run: PW_PATH=$(npm root -g)/playwright node social/unlocks-dec-2026/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const {days, logos} = JSON.parse(fs.readFileSync(DIR + 'data.json', 'utf8'));
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/logo-official-black.png';

const fmt = v => v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B`
  : v >= 1e6 ? `$${(v / 1e6).toFixed(v >= 1e8 ? 1 : 2)}M`
  : v >= 1e3 ? `$${(v / 1e3).toFixed(v >= 1e5 ? 0 : 1)}K`
  : `$${Math.round(v)}`;
const tier = v => v >= 1e8 ? 't4' : v >= 1e7 ? 't3' : v >= 1e6 ? 't2' : 't1';
const icon = (s, cls = 'ic') => logos[s]
  ? `<img class="${cls}" src="file://${DIR}logos/${logos[s]}">`
  : `<span class="${cls} mono">${s[0]}</span>`;

// Monday-first grid. Dec 1, 2026 is a Tuesday.
const cells = [{out: 'Nov 30'}];
for (let d = 1; d <= 31; d++) cells.push({d});
['Jan 1', 'Jan 2', 'Jan 3'].forEach(o => cells.push({out: o}));
const dow = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const cellHtml = c => {
  if (c.out) return `<div class="cell out"><span>${c.out}</span></div>`;
  const x = days[c.d];
  const rows = x.top.map(([s, v]) => `<div class="row">${icon(s)}<b>${s}</b><i>${fmt(v)}</i></div>`).join('');
  const more = x.more ? `<span class="more">+${x.more}</span>` : '';
  return `<div class="cell ${tier(x.total)}${c.d === 6 ? ' peak' : ''}"><div class="hd"><span class="dn">${c.d}</span>${more}<span class="tot">${fmt(x.total)}</span></div>${rows}</div>`;
};

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;600;700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1920px;height:1080px;overflow:hidden;background:#fff;color:#0B0E11;font-family:'Inter Tight';position:relative}
.bg{position:absolute;inset:0;background-image:radial-gradient(#0B0E11 1.1px,transparent 1.2px);background-size:22px 22px;opacity:.045}
.kick{position:absolute;left:56px;top:50px;font:700 17px 'JetBrains Mono';letter-spacing:3.5px;color:#3b7a14}
.big{position:absolute;left:50px;top:80px;font:900 128px/1 'Inter Tight';letter-spacing:-4px;color:#E5484D}
.l1{position:absolute;left:478px;top:86px;font:800 44px/1.1 'Inter Tight';letter-spacing:-1px}
.l2{position:absolute;left:480px;top:140px;font:600 23px/1.3 'Inter Tight';color:#6b7177}
.cards{position:absolute;right:56px;top:50px;display:flex;gap:14px}
.card{width:262px;height:150px;border:1.5px solid #e4e6e1;border-radius:16px;background:#fff;padding:18px 20px}
.card.k{background:#0B0E11;border-color:#0B0E11;color:#fff}
.card p{font:700 13px 'JetBrains Mono';letter-spacing:2.5px;color:#8a9096}
.card.k p{color:#B8F26A}
.card h3{font:800 36px/1.05 'Inter Tight';letter-spacing:-1px;margin-top:12px;display:flex;align-items:center;gap:10px}
.ich{width:34px;height:34px;border-radius:50%}
.card span.sub{display:block;font:600 18px 'Inter Tight';color:#6b7177;margin-top:8px}
.card.k span.sub{color:rgba(255,255,255,.7)}
.wk{position:absolute;left:56px;top:258px;width:1808px;display:grid;grid-template-columns:repeat(7,1fr);gap:8px}
.wk div{font:700 15px 'JetBrains Mono';letter-spacing:3px;color:#8a9096;padding-left:6px}
.legend{position:absolute;right:56px;top:226px;display:flex;align-items:center;gap:16px;font:700 14px 'JetBrains Mono';color:#6b7177}
.legend i{display:inline-block;width:18px;height:18px;border-radius:5px;vertical-align:-4px;margin-right:6px}
.grid{position:absolute;left:56px;top:288px;width:1808px;height:722px;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:repeat(5,1fr);gap:8px}
.cell{border:1.5px solid #e4e6e1;border-radius:14px;background:#fff;overflow:hidden;padding:0 14px 8px}
.cell.out{background:transparent;border-style:dashed;padding:12px 14px}
.cell.out span{font:600 16px 'JetBrains Mono';color:#b5b9bd}
.hd{display:flex;align-items:center;gap:8px;height:42px;margin:0 -14px 6px;padding:0 14px}
.dn{font:800 20px 'JetBrains Mono'}
.more{font:700 13px 'JetBrains Mono';color:#6b7177;background:rgba(11,14,17,.07);border-radius:99px;padding:2px 8px}
.tot{margin-left:auto;font:800 21px 'JetBrains Mono';letter-spacing:-.5px}
.t1 .hd{background:#f2f3ef}
.t2 .hd{background:#e6f6d2}
.t3 .hd{background:#B8F26A}
.t4 .hd{background:#0B0E11;color:#fff}
.t4 .tot{color:#B8F26A}
.t4 .more{background:rgba(255,255,255,.14);color:rgba(255,255,255,.8)}
.t4{border-color:#0B0E11;border-width:2px}
.peak{box-shadow:0 0 0 3px #E5484D}
.row{display:flex;align-items:center;gap:9px;height:29px}
.ic{width:22px;height:22px;border-radius:50%;flex:none;object-fit:cover;background:#f2f3ef}
.mono{display:inline-flex;align-items:center;justify-content:center;font:800 12px 'Inter Tight';background:#0B0E11;color:#fff}
.row b{font:700 17px 'Inter Tight';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:122px}
.row i{margin-left:auto;font:600 15.5px 'JetBrains Mono';font-style:normal;color:#30363c}
.brand{position:absolute;right:56px;bottom:22px;height:30px}
.note{position:absolute;left:56px;bottom:25px;font:600 17px 'Inter Tight';color:#6b7177}
.note b{color:#0B0E11}
</style></head><body><div class="bg"></div>
<p class="kick">TOKEN UNLOCKS · DECEMBER 2026 · UTC</p>
<p class="big">$1.54B</p>
<p class="l1">unlocking in December</p>
<p class="l2">11% less than November ($1.73B).<br>189 cliff unlocks across 31 days.</p>
<div class="cards">
 <div class="card k"><p>PEAK DAY</p><h3>Sun, Dec 6</h3><span class="sub">$688.0M unlocking</span></div>
 <div class="card"><p>BIGGEST UNLOCK</p><h3>${icon('HYPE', 'ich')}HYPE</h3><span class="sub">$650.6M · 0.99% of supply</span></div>
 <div class="card"><p>CLOSING THE YEAR</p><h3>${icon('HBAR', 'ich')}HBAR</h3><span class="sub">Dec 31 · $198.5M</span></div>
</div>
<div class="legend"><span><i style="background:#f2f3ef;border:1px solid #e4e6e1"></i>&lt;$1M</span><span><i style="background:#e6f6d2"></i>$1M+</span><span><i style="background:#B8F26A"></i>$10M+</span><span><i style="background:#0B0E11"></i>$100M+</span></div>
<div class="wk">${dow.map(d => `<div>${d}</div>`).join('')}</div>
<div class="grid">${cells.map(cellHtml).join('')}</div>
<p class="note"><b>Top 3 unlocks per day</b> · cliff unlocks only · data as of Nov 30, 2026</p>
<img class="brand" src="file://${BRAND}">
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
const f = DIR + 'out/unlocks.html';
fs.writeFileSync(f, html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 2});
await p.goto('file://' + f);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1200);
await p.screenshot({path: DIR + 'out/hotcoin-unlocks-dec-2026.png'});
await b.close();
console.log('done');
