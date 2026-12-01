// Homepage OG share image, round 2 (owner, Dec 1 2026): more styles, less generic type, real logos, and the bottom-left
// corner kept clear because X lays the link domain over it.
//   node social/og/render2.mjs [style ...]  -> social/og/out2/<style>-<lang>.png (+ <style>-<lang>-posted.png preview)
// Logos: Hotcoin official (hotcoin-tradfi/public/brand); coins from CoinGecko (social/og/logos/*.png);
// tokenized stocks = the company's own mark from Simple Icons v13 (official brand sources, listed in logos/brands/brands.json).
// Every ticker shown is live on Hotcoin (checked against api.hotcoinfin.com, Dec 1 2026). No prices or amounts: evergreen.
import {createRequire} from 'module';
import {spawn} from 'child_process';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
let chromium;
for (const p of [process.env.PW_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) { try { ({chromium} = require(p)); break; } catch {} }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = ROOT + '/social/og', OUT = DIR + '/out2', PORT = 8772;
const BR = JSON.parse(fs.readFileSync(DIR + '/logos/brands/brands.json', 'utf8'));
const WL = '/hotcoin-tradfi/public/brand/logo-official-white.png', BL = '/hotcoin-tradfi/public/brand/logo-official-black.png';
const SYM = '/hotcoin-tradfi/public/brand/symbol-official-white.png';

const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
// one round logo: coins = CoinGecko image, stocks = brand mark on its brand colour
const logo = (sym, size, ring = '#ffffff22') => {
  const b = BR[sym];
  if (b) {
    const bg = b.hex === '#000000' || b.hex === '#101113' ? '#1F2328' : b.hex, fg = lum(bg) > 0.62 ? '#0B0E11' : '#FFFFFF';
    return `<span class="lg" style="width:${size}px;height:${size}px;background:${bg};box-shadow:0 0 0 1.5px ${ring}"><svg viewBox="0 0 24 24" width="${size * 0.54}" height="${size * 0.54}"><path d="${b.path}" fill="${fg}"/></svg></span>`;
  }
  return `<span class="lg" style="width:${size}px;height:${size}px;box-shadow:0 0 0 1.5px ${ring}"><img src="/social/og/logos/${sym.toLowerCase()}.png"></span>`;
};
const T = {
  en: {tag: 'Your trades, our priority.', a: 'Your trades,', b: 'our priority.', mk1: 'One account.', mk2: 'Every market.', sub: 'Crypto, tokenized US stocks and gold', word: 'TRADE', mkt: 'Markets on Hotcoin'},
  cn: {tag: '专注交易，我们始终如一', a: '专注交易', b: '始终如一', mk1: '一个账户', mk2: '交易全球市场', sub: '加密货币、代币化美股与黄金', word: '交易', mkt: 'Hotcoin 上的市场'},
};
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..600&family=IBM+Plex+Mono:wght@500;600&family=Noto+Sans+SC:wght@500;700;900&family=Noto+Serif+SC:wght@600;900&display=block" rel="stylesheet">';
const HEAD = (bg) => `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:${bg};font-family:Archivo,'Noto Sans SC',sans-serif;-webkit-font-smoothing:antialiased}
.lg{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;flex:none}.lg img{width:100%;height:100%;object-fit:cover}
.logo{position:absolute;left:64px;top:56px;height:38px}
</style>`;
const zh = (l) => l === 'cn';
const STOCKS = ['TSLAB', 'NVDAB', 'AAPLB', 'ORCLB', 'AMZNB', 'GOOGLB', 'METAB', 'NFLXB', 'PLTRB', 'AMDB', 'HOODB', 'AVGOB'];
const COINS = ['BTC', 'ETH', 'SOL', 'XRP', 'BNB', 'DOGE', 'HYPE', 'XAUT', 'PAXG', 'LINK', 'SUI', 'ADA'];

const S = {
  // 1. Markets (owner liked it): the wall of chips, now with each company's real mark; condensed headline
  markets: (t, l) => {
    const seq = []; for (let i = 0; i < 12; i++) seq.push(COINS[i], STOCKS[i]);
    return `${HEAD('#0B0E11')}<style>
.wall{position:absolute;left:690px;top:-40px;width:760px;display:flex;flex-wrap:wrap;gap:14px;transform:rotate(-9deg);transform-origin:0 0}
.ch{display:flex;align-items:center;gap:12px;height:62px;padding:0 24px 0 12px;border-radius:31px;background:#161B20;color:#E6EAE3;font:600 21px 'IBM Plex Mono'}
.ch.on{background:#B8F26A;color:#0B0E11}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#0B0E11 53%,#0B0E1100 64%),linear-gradient(0deg,#0B0E11 0%,#0B0E1100 14%)}
h1{position:absolute;left:64px;top:170px;color:#F2F4EF;font-weight:900;font-stretch:${zh(l) ? '100%' : '68%'};font-size:${zh(l) ? 84 : 104}px;line-height:${zh(l) ? 1.12 : 0.92};letter-spacing:${zh(l) ? '2px' : '-1px'};text-transform:${zh(l) ? 'none' : 'uppercase'}}
h1 em{font-style:normal;color:#B8F26A;display:block}
p{position:absolute;left:66px;top:${zh(l) ? 400 : 418}px;color:#A3ACA0;font:500 24px Archivo,'Noto Sans SC'}
</style></head><body><div class="wall">${[...seq, ...seq].map((s, i) => `<div class="ch${i % 9 === 4 ? ' on' : ''}">${logo(s, 40)}${s}</div>`).join('')}</div><div class="fade"></div>
<img class="logo" src="${WL}"><h1>${t.mk1}<em>${t.mk2}</em></h1><p>${t.sub}</p></body></html>`;
  },

  // 2. Mosaic: a Swiss grid of real logos in ink tiles, one lime tile holds the Hotcoin mark; serif headline
  mosaic: (t, l) => {
    const cells = ['BTC', 'TSLAB', 'ETH', 'NVDAB', 'AAPLB', '*', 'SOL', 'XAUT', 'METAB', 'XRP', 'GOOGLB', 'HYPE'];
    return `${HEAD('#07090A')}<style>
.g{position:absolute;right:40px;top:40px;bottom:40px;width:620px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);gap:10px}
.c{background:#12161A;border-radius:18px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;color:#8E978B;font:600 15px 'IBM Plex Mono'}
.c.h{background:#B8F26A}.c.h img{width:92px}
h1{position:absolute;left:64px;top:160px;width:440px;color:#F2F4EF;font-family:${zh(l) ? "'Noto Serif SC'" : 'Newsreader'};font-weight:${zh(l) ? 900 : 500};font-size:${zh(l) ? 76 : 80}px;line-height:${zh(l) ? 1.18 : 0.98};letter-spacing:${zh(l) ? '3px' : '-2px'}}
h1 i{color:#B8F26A;font-style:${zh(l) ? 'normal' : 'italic'}}
</style></head><body><img class="logo" src="${WL}">
<h1>${t.a}<br><i>${t.b}</i></h1>
<div class="g">${cells.map((s) => s === '*' ? `<div class="c h"><img src="/hotcoin-tradfi/public/brand/symbol-official-white.png" style="filter:brightness(0)"></div>` : `<div class="c">${logo(s, 74, '#ffffff10')}${s}</div>`).join('')}</div></body></html>`;
  },

  // 3. Poster: one giant condensed word across the card, tagline set small and tight above it
  poster: (t, l) => `${HEAD('#B8F26A')}<style>
.logo{filter:brightness(0)}
.tag{position:absolute;right:64px;top:60px;font:600 ${zh(l) ? 26 : 26}px Archivo,'Noto Sans SC';color:#0B0E11;text-align:right;letter-spacing:${zh(l) ? '2px' : '0'}}
.w{position:absolute;left:52px;right:52px;top:${zh(l) ? 118 : 104}px;color:#0B0E11;font-weight:900;font-stretch:62%;font-size:${zh(l) ? 380 : 452}px;line-height:.86;letter-spacing:${zh(l) ? '10px' : '-6px'};font-family:${zh(l) ? "'Noto Sans SC'" : 'Archivo'};white-space:nowrap}
.dots{position:absolute;right:64px;top:${zh(l) ? 470 : 470}px;display:flex;gap:10px}
</style></head><body><img class="logo" src="${WL}"><div class="tag">${t.tag}</div><div class="w">${t.word}</div>
<div class="dots">${['BTC', 'ETH', 'TSLAB', 'NVDAB', 'XAUT'].map((s) => logo(s, 52, '#0B0E11')).join('')}</div></body></html>`,

  // 4. Paper: light editorial card, serif headline, a hairline index of real markets on the right
  paper: (t, l) => {
    const rows = [['BTC', 'Bitcoin'], ['TSLAB', 'Tesla'], ['NVDAB', 'NVIDIA'], ['ETH', 'Ethereum'], ['AAPLB', 'Apple'], ['XAUT', 'Tether Gold']];
    return `${HEAD('#F3F0E8')}<style>
.logo{filter:brightness(0)}
h1{position:absolute;left:64px;top:150px;width:560px;color:#0B0E11;font-family:${zh(l) ? "'Noto Serif SC'" : 'Newsreader'};font-weight:${zh(l) ? 900 : 500};font-size:${zh(l) ? 84 : 92}px;line-height:${zh(l) ? 1.16 : 0.96};letter-spacing:${zh(l) ? '4px' : '-2.5px'}}
h1 i{font-style:${zh(l) ? 'normal' : 'italic'};color:#3F7A2B}
.idx{position:absolute;right:64px;top:56px;width:400px}
.idx .hd{font:600 18px 'IBM Plex Mono','Noto Sans SC';color:#6B6A63;padding-bottom:12px;border-bottom:1.5px solid #0B0E11}
.r{display:flex;align-items:center;gap:16px;height:76px;border-bottom:1px solid #0B0E1126}
.r b{font:700 24px Archivo;color:#0B0E11;width:96px}.r span{font:400 22px Newsreader,'Noto Serif SC';color:#46453F}
</style></head><body><img class="logo" src="${WL}"><h1>${t.a}<br><i>${t.b}</i></h1>
<div class="idx"><div class="hd">${t.mkt}</div>${rows.map(([s, n]) => `<div class="r">${logo(s, 44, '#0B0E1118')}<b>${s}</b><span>${n}</span></div>`).join('')}</div></body></html>`;
  },

  // 5. Orbit: the Hotcoin mark with markets circling it on two tilted rings
  orbit: (t, l) => {
    const ring = (n, rx, ry, list, size, off) => list.map((s, i) => { const a = off + i * 2 * Math.PI / n; return `<div style="position:absolute;left:${Math.round(rx * Math.cos(a)) - size / 2}px;top:${Math.round(ry * Math.sin(a)) - size / 2}px">${logo(s, size, '#ffffff1f')}</div>`; }).join('');
    return `${HEAD('#07090A')}<style>
.o{position:absolute;left:890px;top:330px}
.e{position:absolute;border:1.5px solid #B8F26A33;border-radius:50%}
.m{position:absolute;left:-74px;top:-80px;width:148px}
h1{position:absolute;left:64px;top:168px;width:520px;color:#F2F4EF;font-weight:800;font-stretch:${zh(l) ? '100%' : '75%'};font-size:${zh(l) ? 80 : 92}px;line-height:${zh(l) ? 1.15 : 0.92};letter-spacing:${zh(l) ? '3px' : '-1.5px'}}
h1 em{font-style:normal;color:#B8F26A}
</style></head><body><img class="logo" src="${WL}"><h1>${t.a}<br><em>${t.b}</em></h1>
<div class="o"><div class="e" style="left:-270px;top:-150px;width:540px;height:300px"></div><div class="e" style="left:-170px;top:-96px;width:340px;height:192px"></div>
<img class="m" src="${SYM}">${ring(8, 270, 150, ['BTC', 'TSLAB', 'ETH', 'NVDAB', 'SOL', 'AAPLB', 'XAUT', 'ORCLB'], 62, -0.3)}${ring(5, 170, 96, ['XRP', 'GOOGLB', 'HYPE', 'METAB', 'BNB'], 48, 0.5)}</div></body></html>`;
  },
};

// how it looks posted on X: the link domain sits over the bottom-left corner
const POSTED = `<div style="position:absolute;left:12px;bottom:12px;background:rgba(0,0,0,.77);color:#fff;font:400 13px -apple-system,Arial;padding:2px 6px;border-radius:4px;transform:scale(2.2);transform-origin:0 100%">hotcoin.com</div>`;
fs.mkdirSync(OUT, {recursive: true});
fs.mkdirSync(DIR + '/build', {recursive: true});
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], {stdio: 'ignore'});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1});
  for (const [name, fn] of Object.entries(S)) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) continue;
    for (const lang of ['en', 'cn']) {
      for (const posted of [false, true]) {
        const html = fn(T[lang], lang).replace('</body>', (posted ? POSTED : '') + '</body>');
        fs.writeFileSync(`${DIR}/build/r2-${name}-${lang}.html`, html);
        await page.goto(`http://localhost:${PORT}/social/og/build/r2-${name}-${lang}.html`, {waitUntil: 'networkidle'});
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({path: `${OUT}/${name}-${lang}${posted ? '-posted' : ''}.png`});
      }
      console.log(name, lang);
    }
  }
} finally {
  await browser.close();
  server.kill();
}
