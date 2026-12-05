// Top 5 Gainers: new template set (Dec 5 2026 redesign, for review).
// Data: same data.json that live.py writes (gainers[sym,name,ch,logo,bg,glow], window, date).
//   spot      ink, the #1 coin as the single hero, 2-5 as a chip row
//   board     ink scoreboard, giant mono numbers, lime rank tags
//   columns   lime page, ink bar-chart columns sized by the 24h change
//   paper     warm off-white editorial page, serif numerals, hairline rules
//   bento     ink bento grid, #1 on a lime tile, 2-5 on dark tiles
//   data      white data post: big green headline number, bar table, halftone Hotcoin mark
// DATA=<data.json> OUT_DIR=<dir> node social/daily/top5.mjs [names...]   -> <OUT_DIR>/t5-<name>.png (2000x2000)
import {createRequire} from 'module';
import {spawn} from 'child_process';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
let chromium;
for (const p of [process.env.PW_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) { try { ({chromium} = require(p)); break; } catch {} }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = ROOT + '/social/daily';
const PORT = 8769;
const D = JSON.parse(fs.readFileSync(process.env.DATA || DIR + '/live/20261204-2204-top5/data.json', 'utf8'));
const OUT = process.env.OUT_DIR || DIR + '/img';
const G = D.gainers;

const pct = (v) => (v > 0 ? '+' : '') + v.toFixed(2) + '%';
const nm0 = (g) => (g.name || '').replace(/[\u200B-\u200D\uFEFF]/g, '').split(' (')[0].trim();
const nm = (g) => { const n = nm0(g); return n.length > 26 && kind(g) ? 'Tokenized ' + (kind(g) === 'ETF' ? 'ETF' : 'stock') : n; };
const kind = (g) => /bStocks/i.test(g.name || '') ? (/ETF/i.test(g.name) ? 'ETF' : 'STOCK') : '';
const W = '/hotcoin-tradfi/public/brand/logo-official-white.png';
const B = '/hotcoin-tradfi/public/brand/logo-official-black.png';
// ticker size that fits a box of `w` px (Unbounded black is ~0.82em per glyph)
const fit = (s, w, max) => Math.min(max, Math.floor(w / (Math.max(s.length, 2) * 0.92)));
// coin: CoinGecko logo on its own colour; no verified logo -> ticker letters, never a made-up mark
const coin = (g, size, ring = 'rgba(255,255,255,.14)') => `<div class="coin" style="width:${size}px;height:${size}px;background:${g.bg || '#0B0E11'};box-shadow:0 0 0 ${Math.max(2, Math.round(size / 40))}px ${ring}">${g.logo === 'missing'
  ? `<span style="font-size:${Math.round(size * (g.sym.length > 3 ? 0.2 : 0.3))}px">${g.sym}</span>` : `<img src="/social/daily/logos/${g.logo}.png">`}</div>`;
const MARK_SLASH = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const MARK_DOT = 'M23.6 19.7892C23.6 22.0094 21.8001 23.8093 19.5798 23.8093C17.3595 23.8093 15.5597 22.0094 15.5597 19.7892C15.5597 17.5689 17.3595 15.769 19.5798 15.769C21.8001 15.769 23.6 17.5689 23.6 19.7892Z';
const win = D.window.replace(/^24H to /, '');

const HEAD = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800;900&family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&family=Instrument+Serif:ital@0;1&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden;font-family:'Inter Tight',sans-serif;position:relative}
.coin{position:relative;flex:none;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center}
.coin img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(1.1)}
.coin span{font-family:Unbounded;font-weight:900;color:#B8F26A;letter-spacing:-1px}
.mono{font-family:'JetBrains Mono';font-weight:800}
.serif{font-family:'Instrument Serif';font-style:italic;font-weight:400}
.un{font-family:Unbounded;font-weight:900}
.ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style>`;

// ---------- 1. spotlight ----------
const SPOT = () => {
  const g = G[0];
  return `${HEAD}<style>
body{background:#07090A;color:#F2F4EF}
.glow{position:absolute;left:50%;top:430px;width:1100px;height:1100px;transform:translate(-50%,-50%);background:radial-gradient(circle,${g.glow || '#B8F26A'}55 0,${g.glow || '#B8F26A'}14 32%,transparent 62%)}
.rays{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 430px,#ffffff06 0 4deg,transparent 4deg 12deg);-webkit-mask:radial-gradient(circle at 50% 430px,#000 0,transparent 520px)}
.top{position:absolute;left:64px;right:64px;top:60px;display:flex;justify-content:space-between;align-items:center}
.top img{height:40px}
.top .k{font-size:18px;letter-spacing:3px;color:#B8F26A}
.hero{position:absolute;left:0;right:0;top:170px;display:flex;flex-direction:column;align-items:center}
.hero .coin{box-shadow:0 0 0 10px #07090A,0 0 0 12px #B8F26A88,0 30px 90px #000}
.lab{margin-top:40px;font-size:20px;letter-spacing:4px;color:#9AA39A}
.sym{margin-top:12px;line-height:1;letter-spacing:-3px}
.ch{margin-top:10px;font-size:150px;line-height:1;letter-spacing:-8px;color:#B8F26A}
.chips{position:absolute;left:64px;right:64px;bottom:64px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.c{display:flex;align-items:center;gap:14px;border-radius:22px;background:#12161A;border:1.5px solid #ffffff14;padding:16px 16px}
.c .r{font-size:15px;color:#7EC25A;position:absolute;margin:-58px 0 0 -2px}
.c .t{min-width:0}
.c .s{font-size:22px;letter-spacing:-.5px}
.c .v{font-size:20px;color:#B8F26A;margin-top:4px}
.ttl{position:absolute;left:64px;right:64px;bottom:200px;display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #ffffff1f;padding-bottom:14px}
.ttl b{font-size:34px;font-weight:800;letter-spacing:-.5px}.ttl b em{font-size:42px;color:#B8F26A;margin-left:6px}
.ttl span{font-size:16px;color:#9AA39A;letter-spacing:1px}
</style></head><body><div class="glow"></div><div class="rays"></div>
<div class="top"><img src="${W}"><span class="mono k">TOP GAINERS · 24H</span></div>
<div class="hero">${coin(g, 250)}<div class="mono lab">#1 ON HOTCOIN TODAY</div>
<div class="un sym" style="font-size:${fit(g.sym, 900, 120)}px">${g.sym}</div><div class="un ch">${pct(g.ch)}</div></div>
<div class="ttl"><b>Top 5 Gainers <em class="serif">today</em></b><span class="mono">${win}</span></div>
<div class="chips">${G.slice(1).map((x, i) => `<div class="c">${coin(x, 58)}<div class="t"><div class="un s ell" style="font-size:${fit(x.sym, 130, 22)}px">${x.sym}</div><div class="mono v">${pct(x.ch)}</div></div></div>`).join('')}</div>
</body></html>`;
};

// ---------- 2. scoreboard ----------
const BOARD = () => `${HEAD}<style>
body{background:#0B0E11;color:#F2F4EF}
.grid{position:absolute;inset:0;background-image:radial-gradient(#ffffff10 1.4px,transparent 1.6px);background-size:22px 22px}
.head{position:absolute;left:64px;right:64px;top:60px}
.head .l{display:flex;justify-content:space-between;align-items:center}
.head img{height:38px}
.live{display:flex;align-items:center;gap:10px;font-size:17px;letter-spacing:2px;color:#B8F26A}
.live i{width:10px;height:10px;border-radius:50%;background:#2DBD85;box-shadow:0 0 0 5px #2DBD8533}
h1{margin-top:46px;font-family:Unbounded;font-weight:900;font-size:78px;letter-spacing:-3px;line-height:.98}
h1 em{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:92px;letter-spacing:-1px;color:#B8F26A}
.sub{margin-top:14px;font-size:19px;color:#8A919C;letter-spacing:1px}
.rows{position:absolute;left:64px;right:64px;top:300px;bottom:64px;display:flex;flex-direction:column;border-top:2px solid #ffffff22}
.r{flex:1;display:flex;align-items:center;gap:24px;border-bottom:2px solid #ffffff16}
.r .n{width:62px;height:62px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:26px;background:#1A1F24;color:#B8F26A;flex:none}
.r.one .n{background:#B8F26A;color:#0B0E11}
.r .who{min-width:0;flex:1}
.r .s{letter-spacing:-1px;line-height:1}
.r .nm{font-size:18px;color:#8A919C;font-weight:600;margin-top:6px}
.r .v{font-family:'JetBrains Mono';font-weight:800;letter-spacing:-3px;color:#B8F26A;line-height:1}
.r.one .v{font-size:96px}.r:not(.one) .v{font-size:64px}
</style></head><body><div class="grid"></div>
<div class="head"><div class="l"><img src="${W}"><span class="mono live"><i></i>24H · SPOT</span></div>
<h1>Top 5 Gainers <em>today</em></h1><div class="mono sub">${win}</div></div>
<div class="rows">${G.map((g, i) => `<div class="r${i ? '' : ' one'}"><div class="mono n">${i + 1}</div>${coin(g, i ? 70 : 96)}
<div class="who"><div class="un s ell" style="font-size:${fit(g.sym, 330, i ? 40 : 54)}px">${g.sym}</div><div class="nm ell">${nm(g) || kind(g)}</div></div><div class="v">${pct(g.ch)}</div></div>`).join('')}</div>
</body></html>`;

// ---------- 3. columns on lime ----------
const COLS = () => {
  const max = G[0].ch, H = 560;
  return `${HEAD}<style>
body{background:#B8F26A;color:#0B0E11}
.mk{position:absolute;right:-160px;top:-120px;opacity:.07}
.head{position:absolute;left:64px;right:64px;top:60px}
.head img{height:38px}
h1{margin-top:40px;font-family:Unbounded;font-weight:900;font-size:84px;letter-spacing:-3.5px;line-height:.95}
h1 em{display:block;font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:96px;letter-spacing:-1px;margin-top:4px}
.when{position:absolute;right:64px;top:66px;font-size:17px;letter-spacing:1px;background:#0B0E11;color:#B8F26A;border-radius:999px;padding:10px 18px}
.chart{position:absolute;left:64px;right:64px;bottom:64px;height:${H + 70}px;display:grid;grid-template-columns:repeat(5,1fr);gap:16px;align-items:end;border-bottom:3px solid #0B0E11}
.col{display:flex;flex-direction:column;align-items:center}
.col .coin{margin-bottom:-44px;z-index:2;box-shadow:0 0 0 6px #B8F26A}
.bar{width:100%;border-radius:26px 26px 0 0;background:#0B0E11;color:#F2F4EF;display:flex;flex-direction:column;align-items:center;padding:62px 8px 22px}
.bar .v{font-family:'JetBrains Mono';font-weight:800;font-size:30px;letter-spacing:-1.5px;color:#B8F26A}
.col.one .bar .v{font-size:38px}
.bar .s{margin-top:auto;letter-spacing:-.5px}
.bar .n{font-family:'JetBrains Mono';font-weight:800;font-size:15px;color:#7EC25A;margin-top:6px}
</style></head><body>
<svg class="mk" viewBox="0 0 26 26" width="760" height="760"><path d="${MARK_SLASH}" fill="#0B0E11"/><path d="${MARK_DOT}" fill="#0B0E11"/></svg>
<div class="head"><img src="${B}"><h1>Top 5 Gainers<em>climbing today</em></h1></div><div class="mono when">${win}</div>
<div class="chart">${G.map((g, i) => `<div class="col${i ? '' : ' one'}">${coin(g, i ? 92 : 112)}
<div class="bar" style="height:${Math.round(H * (0.42 + 0.58 * g.ch / max))}px"><div class="v">${pct(g.ch)}</div><div class="un s" style="font-size:${fit(g.sym, 160, 28)}px">${g.sym}</div><div class="n">#${i + 1}</div></div></div>`).join('')}</div>
</body></html>`;
};

// ---------- 4. editorial paper ----------
const PAPER = () => `${HEAD}<style>
body{background:#F4F1EA;color:#0B0E11}
.mast{position:absolute;left:64px;right:64px;top:58px;display:flex;justify-content:space-between;align-items:center;padding-bottom:18px;border-bottom:3px solid #0B0E11}
.mast img{height:36px}
.mast span{font-size:16px;letter-spacing:3px}
.dek{position:absolute;left:64px;right:64px;top:134px;display:flex;justify-content:space-between;padding:10px 0;border-bottom:1.5px solid #0B0E1155;font-size:15px;letter-spacing:2px;color:#4B5058}
h1{position:absolute;left:64px;right:64px;top:196px;font-family:'Instrument Serif';font-weight:400;font-size:128px;line-height:.9;letter-spacing:-3px}
h1 em{font-style:italic;color:#4E8F2E}
.list{position:absolute;left:64px;right:64px;top:452px;bottom:56px;display:flex;flex-direction:column}
.r{flex:1;display:flex;align-items:center;gap:26px;border-top:1.5px solid #0B0E1133}
.r .n{font-family:'Instrument Serif';font-size:88px;line-height:1;width:60px;text-align:center}
.r .t{flex:1;min-width:0}
.r .s{font-weight:900;letter-spacing:-1px;line-height:1}
.r .nm{font-family:'Instrument Serif';font-style:italic;font-size:26px;color:#4B5058;margin-top:4px}
.r .v{font-weight:900;font-size:54px;letter-spacing:-2px;color:#17A86B}
.r.one .v{font-size:68px}
.r .coin{box-shadow:0 0 0 2px #0B0E1122}
</style></head><body>
<div class="mast"><img src="${B}"><span class="mono">THE DAILY GAINERS</span></div>
<div class="dek mono"><span>${D.date}</span><span>24H CHANGE · SPOT</span><span>${win}</span></div>
<h1>The five that<br><em>ran today.</em></h1>
<div class="list">${G.map((g, i) => `<div class="r${i ? '' : ' one'}"><div class="n">${i + 1}</div>${coin(g, i ? 64 : 80, '#0B0E1110')}
<div class="t"><div class="s ell" style="font-size:${i ? 40 : 50}px">${g.sym}</div><div class="nm ell">${nm(g)}</div></div><div class="v">${pct(g.ch)}</div></div>`).join('')}</div>
</body></html>`;

// ---------- 5. bento ----------
const BENTO = () => {
  const g = G[0];
  return `${HEAD}<style>
body{background:#07090A;color:#F2F4EF}
.head{position:absolute;left:56px;right:56px;top:56px;display:flex;justify-content:space-between;align-items:flex-end}
.head img{height:36px;display:block;margin-bottom:30px}
h1{font-family:Unbounded;font-weight:900;font-size:64px;letter-spacing:-2.5px;line-height:1}
h1 em{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:76px;letter-spacing:-1px;color:#B8F26A}
.when{font-size:16px;color:#8A919C;letter-spacing:1px;text-align:right;line-height:1.5}
.grid{position:absolute;left:56px;right:56px;top:292px;bottom:56px;display:grid;grid-template-columns:1.15fr 1fr 1fr;grid-template-rows:1fr 1fr;gap:16px}
.t{border-radius:34px;background:#12161A;border:1.5px solid #ffffff12;padding:28px;display:flex;flex-direction:column;position:relative;overflow:hidden}
.t .n{font-size:16px;color:#7EC25A;letter-spacing:2px}
.t .coin{margin-top:auto}
.t .s{margin-top:18px;letter-spacing:-1px;line-height:1}
.t .v{font-family:'JetBrains Mono';font-weight:800;font-size:36px;letter-spacing:-1.5px;color:#B8F26A;margin-top:8px}
.big{grid-row:1/3;background:#B8F26A;color:#0B0E11;border:0;padding:40px 36px}
.big .n{color:#0B0E11;font-size:18px}
.big .nm{font-size:22px;font-weight:700;opacity:.65;margin-top:8px}
.big .v{color:#0B0E11;font-size:70px;letter-spacing:-4px;margin-top:6px;white-space:nowrap}
.big .coin{box-shadow:0 0 0 8px #0B0E11 !important;margin-top:auto}
.big .mk{position:absolute;right:-90px;top:-60px;opacity:.12}
</style></head><body>
<div class="head"><div><img src="${W}"><h1>Top 5 Gainers<br><em>today</em></h1></div><div class="mono when">24H TO<br>${win}</div></div>
<div class="grid"><div class="t big"><svg class="mk" viewBox="0 0 26 26" width="420" height="420"><path d="${MARK_SLASH}" fill="#0B0E11"/><path d="${MARK_DOT}" fill="#0B0E11"/></svg>
<div class="mono n">#1 GAINER</div>${coin(g, 170)}<div class="un s" style="font-size:${fit(g.sym, 330, 72)}px">${g.sym}</div><div class="nm ell">${nm(g)}</div><div class="v">${pct(g.ch)}</div></div>
${G.slice(1).map((x, i) => `<div class="t"><div class="mono n">#${i + 2}</div>${coin(x, 84)}<div class="un s ell" style="font-size:${fit(x.sym, 240, 40)}px">${x.sym}</div><div class="v">${pct(x.ch)}</div></div>`).join('')}</div>
</body></html>`;
};

// ---------- 6. white data post ----------
const DATA = () => {
  const g = G[0], max = G[0].ch;
  return `${HEAD}<style>
body{background:#FFFFFF;color:#0B0E11}
.ht{position:absolute;right:-150px;top:-40px;width:700px;height:700px;opacity:.07}
.k{position:absolute;left:72px;top:66px;display:flex;align-items:center;gap:18px}
.k img{height:34px}.k span{font-size:16px;letter-spacing:3px;color:#6B7280;border-left:1.5px solid #D9DCD6;padding-left:18px}
.big{position:absolute;left:66px;top:150px;font-family:'Inter Tight';font-weight:900;font-size:220px;letter-spacing:-12px;line-height:1;color:#17A86B}
.l1{position:absolute;left:72px;right:72px;top:396px;font-size:44px;font-weight:800;letter-spacing:-1px}
.l2{position:absolute;left:72px;right:72px;top:452px;font-size:28px;font-weight:600;color:#7A8089}
.tb{position:absolute;left:72px;right:72px;top:556px;bottom:72px;display:flex;flex-direction:column;border-top:2px solid #0B0E11}
.r{flex:1;display:grid;grid-template-columns:40px 64px 210px 1fr 150px;align-items:center;gap:18px;border-bottom:1.5px solid #E6E8E3}
.r .n{font-size:20px;color:#9AA0A8}
.r .s{font-weight:900;letter-spacing:-.5px;line-height:1}
.r .nm{font-size:16px;color:#7A8089;font-weight:600;margin-top:4px}
.r .bar{height:16px;border-radius:999px;background:#EEF1EC;overflow:hidden}
.r .bar i{display:block;height:100%;border-radius:999px;background:#17A86B}
.r.one .bar i{background:linear-gradient(90deg,#17A86B,#7EC25A)}
.r .v{font-family:'JetBrains Mono';font-weight:800;font-size:32px;letter-spacing:-1.5px;text-align:right;color:#17A86B}
</style></head><body>
<svg class="ht" viewBox="0 0 26 26"><defs><pattern id="d" width=".62" height=".62" patternUnits="userSpaceOnUse"><circle cx=".31" cy=".31" r=".14" fill="#0B0E11"/></pattern></defs><path d="${MARK_SLASH}" fill="url(#d)"/><path d="${MARK_DOT}" fill="url(#d)"/></svg>
<div class="k"><img src="${B}"><span class="mono">TOP 5 GAINERS · ${D.date}</span></div>
<div class="big">${pct(g.ch)}</div>
<div class="l1">$${g.sym} led Hotcoin's gainers today</div>
<div class="l2">24h change to ${win}</div>
<div class="tb">${G.map((x, i) => `<div class="r${i ? '' : ' one'}"><div class="mono n">0${i + 1}</div>${coin(x, 60, '#0B0E110f')}
<div style="min-width:0"><div class="s ell" style="font-size:${fit(x.sym, 260, 34)}px">${x.sym}</div><div class="nm ell">${nm(x) || kind(x)}</div></div>
<div class="bar"><i style="width:${Math.round(100 * x.ch / max)}%"></i></div><div class="v">${pct(x.ch)}</div></div>`).join('')}</div>
</body></html>`;
};

const PAGES = {spot: SPOT, board: BOARD, columns: COLS, paper: PAPER, bento: BENTO, data: DATA};
const want = process.argv.slice(2);
fs.mkdirSync(DIR + '/build', {recursive: true});
fs.mkdirSync(OUT, {recursive: true});
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], {stdio: 'ignore'});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport: {width: 1080, height: 1080}, deviceScaleFactor: 2000 / 1080});
  page.on('pageerror', (e) => console.log('pageerror:', e.message));
  for (const [name, html] of Object.entries(PAGES)) {
    if (want.length && !want.includes(name)) continue;
    fs.writeFileSync(`${DIR}/build/t5-${name}.html`, html());
    await page.goto(`http://localhost:${PORT}/social/daily/build/t5-${name}.html`, {waitUntil: 'networkidle'});
    await page.evaluate(() => document.fonts.ready);
    // flag any text that overflows its box (cut-off check)
    const cut = await page.evaluate(() => [...document.querySelectorAll('.ell')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
    if (cut.length) console.log(name, 'ellipsized:', cut.join(', '));
    await page.screenshot({path: `${OUT}/t5-${name}.png`});
    console.log(name);
  }
} finally {
  await browser.close();
  server.kill();
}
