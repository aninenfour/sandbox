// LinkedIn covers, week of Nov 26 to Dec 1, 2026. Grainy collage family (owner approved the grain look Nov 24, see
// origin/claude/beautiful-noether-8uelys social/events-daily): organic brand-green shapes, stippled Hotcoin symbol,
// chrome candlesticks, film grain, plus stippled real-object cutouts (linkedin/covers/cutouts.py) and a chrome hero number.
// Layouts are our own; the grain pattern is inspired by a reference, not copied. Title + headline only, no italics.
// Logo: official PNGs only (white wordmark on dark, black on lime/white). Fonts: Inter Tight + JetBrains Mono (Google, display=block).
// Sources for numbers: Birdeye bot estimate via BeInCrypto (Nov 2026); campaign terms from Hotcoin's published campaign posts;
// PoR snapshot Oct 29, 2026 10:00 UTC+8 (hotcoin.com reserve page); BTC November 2026 (final, Dec 1): BTC/USDT monthly open 77,582.02, close 59,612.76 (Nov 30 23:59 UTC), -23.16%, public exchange klines.
// Photos: Unsplash, credited in hotcoin-tradfi/FOOTAGE_CREDITS.md. TOKEN2049 fact: held at Marina Bay Sands, Oct 7 to 8, 2026 (TOKEN2049 press release, Aug 2026).
// fri-liq (Dec 4): BTC/USDT Dec 3, 2026 open 58,934.83 to close 52,853.16 (-10.32%); 10x long from the open liquidated in the
// 09:00 UTC hour (17:00 UTC+8); see linkedin/carousels/slides.mjs liq sources.
// tue-fear (Dec 8): Crypto Fear and Greed index (alternative.me /fng, daily at 00:00 UTC) = 7 on Dec 8, 2026.
// Run: node linkedin/covers/render.mjs [id,id]   -> linkedin/covers/out/<id>.png (2160x2700)
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..');
const b64 = (f) => `data:image/png;base64,` + fs.readFileSync(f).toString('base64');
const b64j = (f) => `data:image/jpeg;base64,` + fs.readFileSync(f).toString('base64');
const BRAND = `${ROOT}/hotcoin-tradfi/public/brand`;
const LOGO = {white: b64(`${BRAND}/logo-official-white.png`), black: b64(`${BRAND}/logo-official-black.png`)};
const SYM = b64(`${BRAND}/symbol-mono-white.png`);
const cut = (n, ink) => b64(`${DIR}/cut/${n}${ink ? '-ink' : ''}.png`);

const THEMES = {
  dark:  {bg: '#07090A', fg: '#F2F4EF', sub: 'rgba(242,244,239,.86)', blobs: ['#163F26', '#0E2A19', '#B8F26A'], blobOp: [1, 1, .9], stip: '255,255,255', stipOp: .5, logo: 'white', grain: .22, ink: false, chromeEdge: '#3F7A2A'},
  lime:  {bg: '#B8F26A', fg: '#0B0E11', sub: 'rgba(11,14,17,.82)', blobs: ['#7EC25A', '#0B0E11', '#2DBD85'], blobOp: [.85, 1, 0], stip: '11,14,17', stipOp: .45, logo: 'black', grain: .18, ink: true, chromeEdge: '#0B0E11'},
  white: {bg: '#FFFFFF', fg: '#0B0E11', sub: 'rgba(11,14,17,.78)', blobs: ['#EEF4E8', '#E3EEDA', '#B8F26A'], blobOp: [1, 1, .9], stip: '11,14,17', stipOp: .09, logo: 'black', grain: .12, ink: true, chromeEdge: '#7EC25A'},
};

// chrome candlestick (body + wick), optional tint for up/down
const candle = ([x, y, h, s = 1, tint]) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="13" y="-34" width="4" height="${h + 68}" fill="url(#chr)"/><rect x="0" y="0" width="30" height="${h}" rx="3" fill="url(#chr)"/>${tint ? `<rect x="0" y="0" width="30" height="${h}" rx="3" fill="${tint}" opacity=".55"/>` : ''}<rect x="0" y="0" width="30" height="${h}" rx="3" fill="url(#hl)"/></g>`;

// fri-slip (Dec 11): BTC/USDT order book snapshot from Hotcoin's public API (api.hotcoinfin.com/v1/depth, step=0),
// timestamp 1796949311 = Dec 11, 2026 08:35 UTC+8, saved in linkedin/carousels/data/hotcoin-depth-2026-12-11.json.
// A 1,000,000 USDT market buy fills at an average 0.0001% above the best ask (46,887.77): 1.12 USDT extra in total.
const depthSvg = (sym, pct) => {
  const d = JSON.parse(fs.readFileSync(`${ROOT}/linkedin/carousels/data/hotcoin-depth-2026-12-11.json`, 'utf8'))[sym];
  const asks = d.asks.map(([p, q]) => [+p, +q]).sort((a, b) => a[0] - b[0]), bids = d.bids.map(([p, q]) => [+p, +q]).sort((a, b) => b[0] - a[0]);
  const mid = (asks[0][0] + bids[0][0]) / 2, lo = mid * (1 - pct / 100), hi = mid * (1 + pct / 100);
  const X0 = 96, X1 = 984, Y0 = 1130, HH = 420, x = (p) => X0 + (p - lo) / (hi - lo) * (X1 - X0);
  const step = (side, sign) => { let c = 0; const pts = []; for (const [p, q] of side) { if ((sign > 0 && p > hi) || (sign < 0 && p < lo)) break; pts.push([p, c]); c += p * q; pts.push([p, c]); } pts.push([sign > 0 ? hi : lo, c]); return pts; };
  const A = step(asks, 1), B = step(bids, -1), max = Math.max(A[A.length - 1][1], B[B.length - 1][1]) * 1.08, y = (v) => Y0 - v / max * HH;
  const path = (pts) => pts.map(([p, c], i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(c).toFixed(1)}`).join(' ');
  const area = (pts) => `${path(pts)} L${x(pts[pts.length - 1][0]).toFixed(1)} ${Y0} L${x(pts[0][0]).toFixed(1)} ${Y0} Z`;
  const m = (v) => `$${(v / 1e6).toFixed(1)}M`, lab = (t, xx, yy, a, col) => `<text x="${xx}" y="${yy}" text-anchor="${a}" font-family="JetBrains Mono" font-weight="700" font-size="24" letter-spacing="2" fill="${col}">${t}</text>`;
  return `<path d="${area(B)}" fill="rgba(45,189,133,.22)"/><path d="${path(B)}" fill="none" stroke="#2DBD85" stroke-width="5"/>
    <path d="${area(A)}" fill="rgba(246,70,93,.20)"/><path d="${path(A)}" fill="none" stroke="#F6465D" stroke-width="5"/>
    <line x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}" stroke="rgba(242,244,239,.5)" stroke-width="3"/>
    <line x1="${x(mid)}" x2="${x(mid)}" y1="${Y0 - HH - 20}" y2="${Y0 + 12}" stroke="#B8F26A" stroke-width="3" stroke-dasharray="8 8"/>
    ${lab('$' + Math.round(mid).toLocaleString('en-US'), x(mid), Y0 - HH - 34, 'middle', '#B8F26A')}
    ${lab('BUY ORDERS ' + m(B[B.length - 1][1]), X0, y(B[B.length - 1][1]) - 20, 'start', '#2DBD85')}
    ${lab('SELL ORDERS ' + m(A[A.length - 1][1]), X1, y(A[A.length - 1][1]) - 20, 'end', '#F6465D')}
    ${lab('−' + pct + '%', X0, Y0 + 44, 'start', 'rgba(242,244,239,.6)')}${lab('+' + pct + '%', X1, Y0 + 44, 'end', 'rgba(242,244,239,.6)')}
    ${lab('BTC/USDT · HOTCOIN ORDER BOOK · DEC 11, 08:35 UTC+8', X0, Y0 - HH - 96, 'start', 'rgba(242,244,239,.6)')}`;
};

// mon-hiring3 (Dec 14): Moledao rescan Dec 14, 2026 (linkedin/carousels/moledao-scan-2026-12-14.json): 19 listings, 17 roles.
// New since Dec 7 (posted Dec 7 to 9, job pages read Dec 14): 3 Shenzhen engineering roles at $5,000 to $10,000/month, 3 to 5 yrs;
// Retail User Engagement Specialist, C2C BD (both remote, negotiable, 1 to 3 yrs); SEO Site Network Specialist (remote, $2,000 to 2,500).
const BOARD = [['Senior Quant Backend Engineer (Perps)', 'SHENZHEN · 3 TO 5 YRS', '$5K to 10K'], ['Senior Go Backend Engineer', 'SHENZHEN · 3 TO 5 YRS', '$5K to 10K'],
  ['Senior Data Platform Architect', 'SHENZHEN · 3 TO 5 YRS', '$5K to 10K'], ['SEO Site Network Specialist', 'REMOTE · 1 TO 3 YRS', '$2K to 2.5K'],
  ['Retail User Engagement Specialist', 'REMOTE · 1 TO 3 YRS', 'Negotiable'], ['C2C BD', 'REMOTE · 1 TO 3 YRS', 'Negotiable']];
const boardSvg = () => { const y0 = 640, rh = 94; return `<line x1="72" x2="1008" y1="${y0}" y2="${y0}" stroke="#B8F26A" stroke-width="3"/>
  <text x="72" y="${y0 - 22}" font-family="JetBrains Mono" font-weight="700" font-size="20" letter-spacing="4" fill="#B8F26A">NEW THIS WEEK</text>
  <text x="1008" y="${y0 - 22}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="20" letter-spacing="4" fill="rgba(242,244,239,.55)">PAY / MONTH</text>
  ${BOARD.map(([r, m, pay], i) => { const y = y0 + i * rh; return `<text x="72" y="${y + 50}" font-family="Inter Tight" font-weight="700" font-size="37" letter-spacing="-.6" fill="#F2F4EF">${r}</text>
  <text x="72" y="${y + 80}" font-family="JetBrains Mono" font-weight="700" font-size="18" letter-spacing="2.5" fill="rgba(242,244,239,.55)">${m}</text>
  <text x="1008" y="${y + 52}" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="30" fill="${pay.startsWith('$') ? '#B8F26A' : 'rgba(242,244,239,.75)'}">${pay}</text>
  <line x1="72" x2="1008" y1="${y + rh}" y2="${y + rh}" stroke="rgba(242,244,239,.16)" stroke-width="2"/>`; }).join('')}`; };
const COVERS = [
  {id: 'thu-bots', theme: 'dark', v: 0, title: 'Who trades crypto on-chain?', head: 'Bots make <b class="ch">2/3</b><br>of the trades',
   obj: {n: 'robot', x: 300, y: 690, w: 900}, candles: [[96, 760, 110, .9], [168, 850, 70, .7]], swipe: true},
  {id: 'thu-careers', photo: {f: 'crowd.jpg', pos: '100% 50%'}, kicker: 'CAREERS IN CRYPTO', title: 'Who runs a crypto exchange?', head: '8 teams behind<br>every exchange', swipe: true},
  {id: 'thu-hiring', photo: {f: 'mbs-night.jpg', pos: '50% 30%'}, kicker: 'WE\'RE HIRING · MOSTLY REMOTE', title: 'Join Hotcoin, 9 years in crypto', head: '16 open<br>roles', swipe: true},
  {id: 'fri-autumn', photo: {f: 'mbs-bay.jpg', pos: '50% 8%'}, kicker: 'TOKEN2049 · MARINA BAY SANDS · OCT 7 TO 8', title: 'Hotcoin, since 2017 · our autumn', head: 'Year 9.<br>What we shipped', swipe: false},
  {id: 'fri-earn', theme: 'lime', v: 0, title: 'Fixed-Term Earn · ends Nov 28', head: 'Up to <b class="ch">6.00%</b><br>APR',
   obj: {n: 'jar', x: 180, y: 760, w: 980, rot: -4}, candles: [[90, 620, 120, .85], [170, 700, 80, .7]], swipe: false},
  {id: 'fri-1pct', theme: 'dark', v: 0, title: 'Hotcoin 101 · 80-second video', head: 'The <b class="ch">1%</b><br>rule',
   obj: {n: 'hand', x: 520, y: 520, w: 640, rot: 6}, candles: [[110, 860, 90, .85, '#E5484D'], [190, 940, 60, .7, '#E5484D']], swipe: false},
  {id: 'mon-funding', theme: 'lime', v: 1, title: 'Hotcoin 101 · 6 slides', head: 'Funding rate:<br>who pays whom?',
   obj: {n: 'scale', x: 330, y: 560, w: 760}, candles: [[90, 760, 110, .85], [170, 850, 70, .7]], swipe: true},
  {id: 'mon-tradfi', theme: 'dark', v: 1, title: 'TradFi 0 Fee Carnival · ends Dec 4', head: '<b class="ch">100%</b><br>of fees back',
   obj: {n: 'terminal', x: 470, y: 600, w: 640, rot: 10}, candles: [[110, 880, 110, .85], [190, 960, 70, .7]], swipe: false},
  {id: 'tue-datadesk', theme: 'white', v: 0, title: 'Bitcoin in November', head: '<b class="red">−23.2%</b>',
   sub: '$77,582 to $59,613 · worst month since June 2022', obj: null,
   candles: [[560, 640, 160, 1.5, '#E5484D'], [660, 760, 140, 1.5, '#E5484D'], [760, 700, 110, 1.5, '#17A86B'], [860, 860, 170, 1.5, '#E5484D'], [960, 980, 120, 1.5, '#E5484D']], swipe: true},
  {id: 'tue-reserves', theme: 'dark', v: 0, title: 'For every 1 BTC users hold, we hold', head: '<b class="ch">1.05</b> BTC',
   obj: {n: 'vault', x: 300, y: 640, w: 760, disc: '105%'}, candles: [[100, 820, 110, .85], [180, 900, 70, .7]], swipe: false},
  {id: 'fri-liq', theme: 'dark', v: 1, title: 'Hotcoin 101 · Bitcoin on Dec 3', head: 'A <b class="ch">10x</b> long?<br>Gone by 17:00',
   sub: 'Bitcoin fell 10.3% in a day. Here is the math.', obj: null,
   candles: [[560, 600, 130, 1.5, '#E5484D'], [670, 700, 120, 1.5, '#E5484D'], [780, 660, 90, 1.5, '#17A86B'], [890, 800, 170, 1.5, '#E5484D'], [1000, 960, 150, 1.5, '#E5484D']], swipe: true},
  {id: 'mon-hiring2', theme: 'lime', v: 0, title: 'Hotcoin is hiring · 15 open roles', head: '<b class="ch">3</b> new roles<br>in BD',
   sub: 'Futures BD, Listing BD and a C2C lead.', obj: {n: 'hand', x: 440, y: 660, w: 640, rot: -6},
   candles: [[90, 820, 110, .85], [170, 900, 70, .7]], swipe: true},
  {id: 'tue-fear', theme: 'dark', v: 1, title: 'Crypto Fear and Greed index · Dec 8', head: 'Fear at <b class="ch">7</b><br>out of 100',
   sub: 'What Bitcoin did after the last 14 lows like this.', obj: null, candles: [], noBlobs: true, noStip: true,
   svg: `<defs><radialGradient id="glow"><stop offset="0" stop-color="#163F26"/><stop offset="1" stop-color="#07090A" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="1135" r="620" fill="url(#glow)"/><path d="M160.0 1135.0 A380 380 0 0 1 267.9 869.7" fill="none" stroke="#F6465D" stroke-width="56"/><path d="M274.7 862.9 A380 380 0 0 1 805.3 862.9" fill="none" stroke="rgba(242,244,239,.22)" stroke-width="56"/><path d="M812.1 869.7 A380 380 0 0 1 920.0 1135.0" fill="none" stroke="#2DBD85" stroke-width="56"/><line x1="200.0" y1="1135.0" x2="218.0" y2="1135.0" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="216.6" y1="1029.9" x2="233.8" y2="1035.5" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="264.9" y1="935.2" x2="279.5" y2="945.7" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="340.2" y1="859.9" x2="350.7" y2="874.5" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="434.9" y1="811.6" x2="440.5" y2="828.8" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="540.0" y1="795.0" x2="540.0" y2="813.0" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="645.1" y1="811.6" x2="639.5" y2="828.8" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="739.8" y1="859.9" x2="729.3" y2="874.5" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="815.1" y1="935.2" x2="800.5" y2="945.7" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="863.4" y1="1029.9" x2="846.2" y2="1035.5" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="880.0" y1="1135.0" x2="862.0" y2="1135.0" stroke="rgba(242,244,239,.5)" stroke-width="4"/><line x1="540" y1="1135" x2="237.5" y2="1067.4" stroke="#B8F26A" stroke-width="14" stroke-linecap="round"/><circle cx="540" cy="1135" r="30" fill="#B8F26A"/><circle cx="540" cy="1135" r="12" fill="#07090A"/><text x="540" y="1215" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="30" letter-spacing="4" fill="#B8F26A">TODAY: 7</text><text x="160" y="1205" font-family="JetBrains Mono" font-weight="700" font-size="24" letter-spacing="3" fill="#F6465D">EXTREME FEAR</text><text x="920" y="1205" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="24" letter-spacing="3" fill="#2DBD85">EXTREME GREED</text>`, swipe: true},
  {id: 'wed-fed', theme: 'white', v: 0, title: 'Hotcoin 101 · Fed decision tonight', head: '<span style="font-size:104px;letter-spacing:-4.5px"><b style="color:#17A86B;font-weight:900">1 in 3</b> Fed days<br>moved Bitcoin 3%+</span>',
   sub: '31 Fed decisions since 2023.<br>The next one: 03:00 Beijing time.', obj: null, candles: [], noBlobs: true, noStip: true,
   svg: `<line x1="96" x2="984" y1="975" y2="975" stroke="#0B0E11" stroke-width="3"/><line x1="96" x2="984" y1="861" y2="861" stroke="#0B0E11" stroke-width="2" stroke-dasharray="10 9" opacity=".55"/><line x1="96" x2="984" y1="1089" y2="1089" stroke="#0B0E11" stroke-width="2" stroke-dasharray="10 9" opacity=".55"/><rect x="101.4" y="813.5" width="17.8" height="161.5" rx="3" fill="#17A86B"/><rect x="130.1" y="975.0" width="17.8" height="29.3" rx="3" fill="#C9CED3"/><rect x="158.7" y="939.7" width="17.8" height="35.3" rx="3" fill="#C9CED3"/><rect x="187.4" y="975.0" width="17.8" height="128.8" rx="3" fill="#E5484D"/><rect x="216.0" y="975.0" width="17.8" height="6.5" rx="3" fill="#C9CED3"/><rect x="244.7" y="975.0" width="17.8" height="76.0" rx="3" fill="#C9CED3"/><rect x="273.3" y="946.1" width="17.8" height="28.9" rx="3" fill="#C9CED3"/><rect x="302.0" y="909.3" width="17.8" height="65.7" rx="3" fill="#C9CED3"/><rect x="330.6" y="975.0" width="17.8" height="58.1" rx="3" fill="#C9CED3"/><rect x="359.2" y="879.2" width="17.8" height="95.8" rx="3" fill="#C9CED3"/><rect x="387.9" y="858.3" width="17.8" height="116.7" rx="3" fill="#17A86B"/><rect x="416.5" y="975.0" width="17.8" height="156.9" rx="3" fill="#E5484D"/><rect x="445.2" y="975.0" width="17.8" height="197.6" rx="3" fill="#E5484D"/><rect x="473.8" y="740.9" width="17.8" height="234.1" rx="3" fill="#17A86B"/><rect x="502.5" y="964.7" width="17.8" height="10.3" rx="3" fill="#C9CED3"/><rect x="531.1" y="975.0" width="17.8" height="212.8" rx="3" fill="#E5484D"/><rect x="559.8" y="874.3" width="17.8" height="100.7" rx="3" fill="#C9CED3"/><rect x="588.4" y="975.0" width="17.8" height="6.1" rx="3" fill="#C9CED3"/><rect x="617.1" y="788.8" width="17.8" height="186.2" rx="3" fill="#17A86B"/><rect x="645.7" y="968.2" width="17.8" height="6.8" rx="3" fill="#C9CED3"/><rect x="674.3" y="975.0" width="17.8" height="2.3" rx="3" fill="#C9CED3"/><rect x="703.0" y="906.6" width="17.8" height="68.4" rx="3" fill="#C9CED3"/><rect x="731.6" y="975.0" width="17.8" height="149.3" rx="3" fill="#E5484D"/><rect x="760.3" y="975.0" width="17.8" height="73.7" rx="3" fill="#C9CED3"/><rect x="788.9" y="975.0" width="17.8" height="257.6" rx="3" fill="#E5484D"/><rect x="817.6" y="975.0" width="17.8" height="92.3" rx="3" fill="#C9CED3"/><rect x="846.2" y="971.6" width="17.8" height="3.4" rx="3" fill="#C9CED3"/><rect x="874.9" y="975.0" width="17.8" height="201.4" rx="3" fill="#E5484D"/><rect x="903.5" y="939.3" width="17.8" height="35.7" rx="3" fill="#C9CED3"/><rect x="932.2" y="930.2" width="17.8" height="44.8" rx="3" fill="#C9CED3"/><rect x="960.8" y="973.5" width="17.8" height="1.5" rx="3" fill="#C9CED3"/><text x="984" y="847" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#5B6168">+3%</text><text x="984" y="1123" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#5B6168">−3%</text><text x="96" y="689" font-family="JetBrains Mono" font-weight="700" font-size="22" letter-spacing="3" fill="#5B6168">BTC 24H AFTER EACH DECISION · 2023 TO 2026</text>`, swipe: true},
  {id: 'thu-fedhike', theme: 'white', v: 0, title: 'Bitcoin after the Fed hiked · Dec 10', head: '<b class="red">−3.5%</b>',
   sub: 'in 35 minutes. The Fed raised rates to 4.00 to 4.25%.', obj: null, candles: [], noBlobs: true, noStip: true,
   svg: `<line x1="96" x2="984" y1="1004" y2="1004" stroke="#E4E7EA" stroke-width="2"/><line x1="96" x2="984" y1="879" y2="879" stroke="#E4E7EA" stroke-width="2"/><line x1="96" x2="984" y1="753" y2="753" stroke="#E4E7EA" stroke-width="2"/><rect x="590.0" y="670" width="41.2" height="480" fill="rgba(229,72,77,.10)"/><line x1="590.0" x2="590.0" y1="650" y2="1140" stroke="#0B0E11" stroke-width="3" stroke-dasharray="10 8"/><path d="M96.0 1051.1 L101.9 1052.1 L107.8 1046.2 L113.6 1036.2 L119.5 1035.5 L125.4 1028.5 L131.3 1002.2 L137.2 965.1 L143.0 945.8 L148.9 937.4 L154.8 940.8 L160.7 926.4 L166.6 914.8 L172.5 906.2 L178.3 936.2 L184.2 932.2 L190.1 912.4 L196.0 911.4 L201.9 924.1 L207.7 910.0 L213.6 916.0 L219.5 911.0 L225.4 917.2 L231.3 927.6 L237.1 911.1 L243.0 914.4 L248.9 926.3 L254.8 935.1 L260.7 939.1 L266.5 933.4 L272.4 898.6 L278.3 878.7 L284.2 848.4 L290.1 820.3 L295.9 785.4 L301.8 806.1 L307.7 817.2 L313.6 801.7 L319.5 806.3 L325.4 821.5 L331.2 797.1 L337.1 795.5 L343.0 791.2 L348.9 788.8 L354.8 797.4 L360.6 804.0 L366.5 808.9 L372.4 805.9 L378.3 800.8 L384.2 803.9 L390.0 794.7 L395.9 788.1 L401.8 778.9 L407.7 793.9 L413.6 788.3 L419.4 783.7 L425.3 785.3 L431.2 775.1 L437.1 784.6 L443.0 792.2 L448.8 772.5 L454.7 777.2 L460.6 756.9 L466.5 776.0 L472.4 780.3 L478.3 792.6 L484.1 829.1 L490.0 794.2 L495.9 779.5 L501.8 784.5 L507.7 778.1 L513.5 778.6 L519.4 760.7 L525.3 768.6 L531.2 771.5 L537.1 776.7 L542.9 783.2 L548.8 778.4 L554.7 767.8 L560.6 785.3 L566.5 790.6 L572.3 781.3 L578.2 762.6 L584.1 763.0 L590.0 845.3 L595.9 889.1 L601.7 922.3 L607.6 901.2 L613.5 938.5 L619.4 937.4 L625.3 926.8 L631.2 901.2 L637.0 899.8 L642.9 926.4 L648.8 904.5 L654.7 889.0 L660.6 877.0 L666.4 864.8 L672.3 896.4 L678.2 933.5 L684.1 924.6 L690.0 916.4 L695.8 912.8 L701.7 908.4 L707.6 877.2 L713.5 888.1 L719.4 884.6 L725.2 859.2 L731.1 861.2 L737.0 855.2 L742.9 857.9 L748.8 849.8 L754.6 856.3 L760.5 862.3 L766.4 866.0 L772.3 852.2 L778.2 868.6 L784.1 887.6 L789.9 885.4 L795.8 876.9 L801.7 873.7 L807.6 862.6 L813.5 862.3 L819.3 850.7 L825.2 842.5 L831.1 863.2 L837.0 844.8 L842.9 843.7 L848.7 843.9 L854.6 833.8 L860.5 825.2 L866.4 832.4 L872.3 841.4 L878.1 840.9 L884.0 848.3 L889.9 846.2 L895.8 835.1 L901.7 840.4 L907.5 826.9 L913.4 803.8 L919.3 807.1 L925.2 809.7 L931.1 820.6 L937.0 824.1 L942.8 851.9 L948.7 853.4 L954.6 855.5 L960.5 858.1 L966.4 868.7 L972.2 862.2 L978.1 878.2 L984.0 866.9" fill="none" stroke="#0B0E11" stroke-width="5" stroke-linejoin="round"/><line x1="631.2" x2="631.2" y1="901.2" y2="988.8" stroke="#E5484D" stroke-width="5" stroke-linecap="round"/><text x="96.0" y="994.3" text-anchor="start" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096" stroke="#fff" stroke-width="8" paint-order="stroke">$49K</text><text x="96.0" y="868.6" text-anchor="start" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096" stroke="#fff" stroke-width="8" paint-order="stroke">$50K</text><text x="96.0" y="742.9" text-anchor="start" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096" stroke="#fff" stroke-width="8" paint-order="stroke">$51K</text><text x="576.0" y="640.0" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#0B0E11" stroke="#fff" stroke-width="8" paint-order="stroke">03:00 FED HIKES</text><circle cx="590.0" cy="763.0" r="11" fill="#0B0E11" stroke="#fff" stroke-width="4"/><circle cx="631.2" cy="988.8" r="12" fill="#E5484D" stroke="#fff" stroke-width="4"/><text x="653.2" y="1028.8" text-anchor="start" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#E5484D" stroke="#fff" stroke-width="8" paint-order="stroke">$49,123 AT 03:35</text><text x="96.0" y="1180.0" text-anchor="start" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096" stroke="#fff" stroke-width="8" paint-order="stroke">DEC 9, 20:00</text><text x="984.0" y="1180.0" text-anchor="end" font-family="JetBrains Mono" font-weight="700" font-size="22" fill="#8A9096" stroke="#fff" stroke-width="8" paint-order="stroke">DEC 10, 08:35 (UTC+8)</text>`, swipe: true},
  {id: 'fri-slip', theme: 'dark', v: 0, title: 'Hotcoin 101 · Market and limit orders', head: '<span style="font-size:104px;letter-spacing:-4.5px">$1M of Bitcoin.<br><b style="color:#B8F26A;font-weight:900">$1.12</b> of slippage.</span>',
   sub: 'One market order against our live order book.', obj: null, candles: [], noBlobs: true, noStip: true, svgFn: () => depthSvg('btc_usdt', 0.5), swipe: true},
  {id: 'mon-hiring3', theme: 'dark', v: 0, title: 'Hotcoin is hiring · 17 open roles', head: '<span style="font-size:104px;letter-spacing:-4.5px;white-space:nowrap"><b class="ch">6</b> new roles.<br>Up to <b style="color:#B8F26A;font-weight:900">$10K</b> a month.</span>',
   sub: '', obj: null, candles: [], noBlobs: true, noStip: true, svgFn: boardSvg, swipe: true},
];


// Photo style (Nov 25, owner: mix real event photos so not every cover is the grain look): full-bleed licensed photo,
// light ink grade for legibility, thin lime frame with corner ticks, mono kicker, light grain for texture.
const pagePhoto = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#07090A;color:#F2F4EF;font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${c.photo.pos};filter:saturate(.9) contrast(1.05)}
.grade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(7,9,10,.88) 0%,rgba(7,9,10,.55) 34%,rgba(7,9,10,0) 58%,rgba(7,9,10,.35) 100%)}
.frame{position:absolute;inset:28px;border:2px solid rgba(184,242,106,.85);border-radius:6px}
.tick{position:absolute;width:44px;height:44px;border-color:#B8F26A;border-style:solid}
.kick{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:20px;letter-spacing:4px;color:#B8F26A}
.title{font-weight:600;font-size:44px;letter-spacing:-1px;color:rgba(242,244,239,.88);margin-top:22px}
.head{font-weight:800;font-size:112px;letter-spacing:-4.5px;line-height:.98;margin-top:12px;text-shadow:0 6px 30px rgba(0,0,0,.45)}
.swipe{position:absolute;right:64px;bottom:60px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:24px;letter-spacing:4px;color:#0B0E11;background:#B8F26A;padding:12px 20px;border-radius:99px}
</style></head><body>
<img class="ph" src="${b64j(`${DIR}/src/${c.photo.f}`)}">
<div class="grade"></div>
<div class="frame"></div>
<div class="tick" style="left:20px;top:20px;border-width:6px 0 0 6px"></div><div class="tick" style="right:20px;top:20px;border-width:6px 6px 0 0"></div>
<div class="tick" style="left:20px;bottom:20px;border-width:0 0 6px 6px"></div><div class="tick" style="right:20px;bottom:20px;border-width:0 6px 6px 0"></div>
<img src="${LOGO.white}" style="position:absolute;left:72px;top:72px;height:40px">
<div style="position:absolute;left:72px;right:72px;top:168px">
  <div class="kick">${c.kicker}</div><div class="title">${c.title}</div><div class="head">${c.head}</div>
</div>
${c.swipe ? '<div class="swipe">SWIPE →</div>' : ''}
<canvas id="grain" width="1080" height="1350" style="position:absolute;left:0;top:0;mix-blend-mode:overlay;opacity:.12"></canvas>
<script>(async()=>{await document.fonts.ready;const g=document.getElementById('grain').getContext('2d'),d=g.createImageData(1080,1350);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
for(let i=0;i<d.data.length;i+=4){const n=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=n;d.data[i+3]=255}g.putImageData(d,0,0);document.body.dataset.done=1})();</script>
</body></html>`;

const page = (c) => {
  const T = THEMES[c.theme], v = c.v;
  const blobs = c.noBlobs ? '' : v === 0
    ? `<circle cx="-40" cy="1180" r="520" fill="${T.blobs[0]}" opacity="${T.blobOp[0]}"/><circle cx="1010" cy="760" r="300" fill="${T.blobs[1]}" opacity="${T.blobOp[1]}"/><circle cx="960" cy="1280" r="110" fill="${T.blobs[2]}" opacity="${T.blobOp[2]}"/>`
    : `<circle cx="1120" cy="1150" r="560" fill="${T.blobs[0]}" opacity="${T.blobOp[0]}"/><circle cx="40" cy="780" r="290" fill="${T.blobs[1]}" opacity="${T.blobOp[1]}"/><circle cx="140" cy="1250" r="90" fill="${T.blobs[2]}" opacity="${T.blobOp[2]}"/>`;
  const o = c.obj;
  const objHtml = o ? `<div style="position:absolute;left:${o.x}px;top:${o.y}px;width:${o.w}px;transform:rotate(${o.rot || 0}deg);filter:drop-shadow(0 30px 40px rgba(0,0,0,${T.ink ? .18 : .5}))">
      <img src="${cut(o.n, T.ink)}" style="width:100%;display:block">
      ${o.disc ? `<div class="disc"><b class="ch">${o.disc}</b></div>` : ''}</div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800;900&family=JetBrains+Mono:wght@700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:${T.bg};color:${T.fg};font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
canvas,svg{position:absolute;left:0;top:0}
.title{font-weight:600;font-size:46px;letter-spacing:-1px;color:${T.sub}}
.head{font-weight:800;font-size:122px;letter-spacing:-5px;line-height:.98;margin-top:16px;text-wrap:balance}
.ch{font-weight:900;background:${T.ink && c.theme === 'lime' ? 'linear-gradient(180deg,#3A4148 0%,#0B0E11 45%,#4A525A 58%,#0B0E11 80%)' : 'linear-gradient(180deg,#FFFFFF 0%,#D9DDE0 38%,#8E9499 52%,#F4F6F7 66%,#B8F26A 120%)'};-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(3px 3px 0 ${c.theme === 'lime' ? '#F2F4EF' : T.chromeEdge}) drop-shadow(3px 3px 0 ${c.theme === 'lime' ? '#F2F4EF' : T.chromeEdge}) drop-shadow(0 18px 24px rgba(0,0,0,.35));padding-right:6px}
.red{color:#E5484D;font-weight:900;font-size:220px;letter-spacing:-10px}
.sub{font-weight:700;font-size:40px;letter-spacing:-.6px;margin-top:18px}
.swipe{position:absolute;right:64px;bottom:60px;font-family:'JetBrains Mono',monospace;font-weight:700;font-size:24px;letter-spacing:4px;color:${T.fg};background:${T.bg};padding:12px 20px;border-radius:99px;z-index:2}
.disc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:46%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#1C4A2C,#07090A 70%);
  display:grid;place-items:center;box-shadow:0 0 0 10px rgba(184,242,106,.18),0 20px 40px rgba(0,0,0,.5)}
.disc b{font-size:112px;letter-spacing:-5px}
</style></head><body>
<svg width="1080" height="1350">
 <defs><linearGradient id="chr" x1="0" x2="1"><stop offset="0" stop-color="#8d9196"/><stop offset=".35" stop-color="#f4f6f7"/><stop offset=".6" stop-color="#b9bdc1"/><stop offset="1" stop-color="#6f7378"/></linearGradient>
 <linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 ${blobs}
</svg>
<canvas id="stip" width="1080" height="1350"></canvas>
<svg width="1080" height="1350">${(c.candles || []).map(candle).join('')}${c.svg || ''}${c.svgFn ? c.svgFn() : ''}</svg>
${objHtml}
<img src="${LOGO[T.logo]}" style="position:absolute;left:72px;top:68px;height:40px">
<div style="position:absolute;left:72px;right:72px;top:160px">
  <div class="title">${c.title}</div>
  <div class="head">${c.head}</div>
  ${c.sub ? `<div class="sub">${c.sub}</div>` : ''}
</div>
${c.swipe ? '<div class="swipe">SWIPE →</div>' : ''}
<canvas id="grain" width="1080" height="1350" style="mix-blend-mode:overlay;opacity:${T.grain}"></canvas>
<script>
(async () => {
  await document.fonts.ready;
  const im = new Image(); im.src = '${SYM}'; await im.decode();
  const S = 1250, ox = ${v === 0 ? 260 : -300}, oy = ${v === 0 ? 300 : 260};
  const t = document.createElement('canvas'); t.width = t.height = S; const tc = t.getContext('2d'); tc.drawImage(im, 0, 0, S, S);
  const src = tc.getImageData(0, 0, S, S).data, cx = document.getElementById('stip').getContext('2d'), out = cx.createImageData(1080, 1350), o = out.data;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 1350; y++) for (let x = 0; x < 1080; x++) {
    const sx = x - ox, sy = y - oy; if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
    if (${c.noStip ? 1 : 0} || src[(sy * S + sx) * 4 + 3] < 128) continue;
    const d = Math.min(1, Math.max(0, ${v === 0 ? '1.15 - (sx + sy) / S' : '(sx + sy) / S - .15'}));
    if (rnd() < d * d * .9) { const i = (y * 1080 + x) * 4; o[i] = ${T.stip.split(',')[0]}; o[i+1] = ${T.stip.split(',')[1]}; o[i+2] = ${T.stip.split(',')[2]}; o[i+3] = 255 * ${T.stipOp}; }
  }
  cx.putImageData(out, 0, 0);
  const g = document.getElementById('grain').getContext('2d'), gd = g.createImageData(1080, 1350);
  for (let i = 0; i < gd.data.length; i += 4) { const n = rnd() * 255; gd.data[i] = gd.data[i+1] = gd.data[i+2] = n; gd.data[i+3] = 255; }
  g.putImageData(gd, 0, 0); document.body.dataset.done = 1;
})();
</script></body></html>`;
};

const only = (process.argv[2] || '').split(',').filter(Boolean);
const OUT = `${DIR}/out`; fs.mkdirSync(OUT, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const c of COVERS) {
  if (only.length && !only.includes(c.id)) continue;
  await p.setContent(c.photo ? pagePhoto(c) : page(c), {waitUntil: 'networkidle'});
  await p.waitForSelector('body[data-done]', {timeout: 60000}); await p.waitForTimeout(150);
  const fontsOk = await p.evaluate(() => ['800 50px "Inter Tight"', '700 20px "JetBrains Mono"'].every(f => document.fonts.check(f)));
  if (!fontsOk) throw new Error('fonts not loaded for ' + c.id);
  await p.screenshot({path: `${OUT}/${c.id}.png`});
  console.log(c.id);
}
await br.close();
