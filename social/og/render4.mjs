// Homepage OG share image, round 4: app UI and big 3D coins with metal bezels, all drawn in HTML/CSS (no image model).
// Round 2 notes (owner, Dec 1 2026): more styles, less generic type, real logos, and the bottom-left
// corner kept clear because X lays the link domain over it.
//   node social/og/render4.mjs [style ...]  -> social/og/out4/<style>-<lang>.png (+ <style>-<lang>-posted.png preview)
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
const DIR = ROOT + '/social/og', OUT = DIR + '/out4', PORT = 8774;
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

const METAL = {
  gold: ['conic-gradient(from 210deg,#FFF6C9,#D9A936,#FFF0A6,#9C7314,#F7D774,#B8891F,#FFF6C9)', '#7A5A10'],
  steel: ['conic-gradient(from 210deg,#F4F6F8,#7D848C,#DDE1E5,#4A5058,#C4CAD0,#5D646C,#F4F6F8)', '#3A3F45'],
  lime: ['conic-gradient(from 210deg,#F3FFD9,#7EC25A,#E2FFB0,#3F7A2B,#C9F58A,#5A9A3C,#F3FFD9)', '#2C5520'],
};
// inner face of a coin: CoinGecko image, or the company's mark on its brand colour
const face = (sym) => {
  const b = BR[sym];
  if (b) {
    const bg = b.hex === '#000000' || b.hex === '#101113' ? '#16191D' : b.hex, fg = lum(bg) > 0.62 ? '#0B0E11' : '#FFFFFF';
    return `<div class="fc" style="background:${bg}"><svg viewBox="0 0 24 24" width="54%" height="54%"><path d="${b.path}" fill="${fg}"/></svg></div>`;
  }
  return `<div class="fc" style="background:#F2F4EF"><img src="/social/og/logos/${sym.toLowerCase()}.png"></div>`;
};
// a thick coin in 3D: stacked rim discs behind a bezelled face
const coin = (sym, size, metal, ry, rx = 4, extra = '') => {
  const [sheen, edge] = METAL[metal], n = Math.round(size / 14);
  const rim = Array.from({length: n}, (_, i) => `<div class="rim" style="transform:translateZ(${-(i + 1) * 2}px);background:repeating-conic-gradient(#0000 0 1.5deg,#0003 1.5deg 3deg),${edge}"></div>`).join('');
  return `<div class="coin" style="width:${size}px;height:${size}px;transform:rotateY(${ry}deg) rotateX(${rx}deg);${extra}">${rim}
<div class="bz" style="padding:${Math.round(size * 0.075)}px;background:repeating-conic-gradient(rgba(0,0,0,.14) 0 1.2deg,transparent 1.2deg 2.4deg),${sheen}">${face(sym)}<div class="gl"></div></div></div>`;
};
const COIN_CSS = `.stage{position:absolute;perspective:1500px;transform-style:preserve-3d}
.coin{position:absolute;transform-style:preserve-3d}
.coin .rim,.coin .bz{position:absolute;inset:0;border-radius:50%}
.coin .bz{box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}
.fc{width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 6px 14px rgba(0,0,0,.45),0 0 0 2px rgba(0,0,0,.35)}
.fc img{width:100%;height:100%;object-fit:cover}
.gl{position:absolute;inset:0;border-radius:50%;background:linear-gradient(125deg,rgba(255,255,255,.42) 0%,rgba(255,255,255,.08) 32%,transparent 48%,rgba(0,0,0,.18) 100%);pointer-events:none}`;
const TT = {
  en: {tabs: ['Favorites', 'Crypto', 'US Stocks', 'Gold'], search: 'Search BTC, Tesla, gold', spot: 'Spot', fut: 'Futures', nav: ['Home', 'Markets', 'Trade', 'Futures', 'Assets'], trade: 'Trade'},
  cn: {tabs: ['自选', '加密货币', '美股', '黄金'], search: '搜索 BTC、特斯拉、黄金', spot: '现货', fut: '合约', nav: ['首页', '行情', '交易', '合约', '资产'], trade: '交易'},
};
const NAMES = {BTC: 'Bitcoin', ETH: 'Ethereum', TSLAB: 'Tesla', NVDAB: 'NVIDIA', AAPLB: 'Apple', XAUT: 'Tether Gold', SOL: 'Solana', GOOGLB: 'Alphabet'};
// a phone showing a Hotcoin-style markets screen (illustrative layout, no prices so it never goes stale)
const phone = (l, w = 330) => {
  const t = TT[l], rows = ['BTC', 'TSLAB', 'ETH', 'NVDAB', 'XAUT', 'AAPLB', 'SOL'];
  return `<div class="ph" style="width:${w}px;height:${Math.round(w * 2.08)}px"><div class="scr">
<div class="isl"></div>
<div class="top"><img src="${WL}"><span class="av"></span></div>
<div class="sch">${t.search}</div>
<div class="tabs">${t.tabs.map((x, i) => `<span class="${i === 1 ? 'on' : ''}">${x}</span>`).join('')}</div>
${rows.map((s, i) => `<div class="row">${logo(s, 34, '#ffffff14')}<div class="nm"><b>${s}<i>/USDT</i></b><span>${NAMES[s]}</span></div><span class="bd">${i % 3 === 1 ? t.fut : t.spot}</span></div>`).join('')}
<div class="nav">${t.nav.map((x, i) => `<span class="${i === 1 ? 'on' : ''}"><em></em>${x}</span>`).join('')}</div></div></div>`;
};
const PHONE_CSS = `.ph{position:absolute;border-radius:48px;background:linear-gradient(145deg,#3A4046,#101317 40%,#2A2F35);padding:11px;box-shadow:0 40px 80px rgba(0,0,0,.55),inset 0 0 0 1.5px #ffffff22}
.scr{position:relative;width:100%;height:100%;border-radius:38px;background:#0B0E11;overflow:hidden;padding:52px 18px 0;font-family:Archivo,'Noto Sans SC'}
.isl{position:absolute;left:50%;top:12px;width:96px;height:28px;margin-left:-48px;border-radius:20px;background:#000}
.top{display:flex;justify-content:space-between;align-items:center}.top img{height:20px}.av{width:28px;height:28px;border-radius:50%;background:#1E2328}
.sch{margin-top:16px;height:38px;border-radius:19px;background:#161A1E;color:#6F786C;font-size:14px;display:flex;align-items:center;padding-left:16px}
.tabs{display:flex;gap:14px;white-space:nowrap;margin:18px 0 8px;font-size:15px;color:#7D867A;font-weight:600}.tabs .on{color:#F2F4EF;border-bottom:2.5px solid #B8F26A;padding-bottom:6px}
.row{display:flex;align-items:center;gap:12px;height:56px;border-bottom:1px solid #ffffff0d}
.row .nm{flex:1;display:flex;flex-direction:column;gap:2px}.row b{font-size:16px;color:#F2F4EF}.row b i{font-style:normal;color:#6F786C;font-weight:500;font-size:13px}.row .nm span{font-size:12.5px;color:#7D867A}
.row .bd{font-size:12px;font-weight:700;color:#B8F26A;background:#B8F26A1a;border-radius:8px;padding:4px 9px}
.nav{position:absolute;left:0;right:0;bottom:0;height:70px;background:#0F1215;border-top:1px solid #ffffff10;display:flex;justify-content:space-around;align-items:flex-start;padding-top:12px;font-size:11px;color:#6F786C}
.nav span{display:flex;flex-direction:column;align-items:center;gap:5px}.nav em{width:20px;height:20px;border-radius:6px;background:#2A3036}.nav .on{color:#B8F26A}.nav .on em{background:#B8F26A}`;
const H1 = (l, size, color = '#F2F4EF') => `h1{position:absolute;left:64px;top:150px;color:${color};font-weight:900;font-stretch:${zh(l) ? '100%' : '70%'};font-size:${zh(l) ? Math.round(size * 0.8) : size}px;line-height:${zh(l) ? 1.14 : 0.92};letter-spacing:${zh(l) ? '3px' : '-1px'};text-transform:${zh(l) ? 'none' : 'uppercase'}}
h1 em{font-style:normal;display:block}`;

const S = {
  // 1. App: the markets screen on a phone turned a little towards the reader
  app: (t, l) => `${HEAD('#0B0E11')}<style>${PHONE_CSS}${H1(l, 100)}h1 em{color:#B8F26A}
.wrap{position:absolute;left:760px;top:70px;perspective:1600px}.wrap .ph{transform:rotateY(-20deg) rotateX(8deg) rotateZ(4deg)}
p{position:absolute;left:66px;top:${zh(l) ? 380 : 372}px;color:#A3ACA0;font:500 24px Archivo,'Noto Sans SC'}
</style></head><body><img class="logo" src="${WL}"><h1>${t.mk1}<em>${t.mk2}</em></h1><p>${t.sub}</p>
<div class="wrap">${phone(l)}</div></body></html>`,

  // 2. App + coins: phone upright on lime, two thick coins floating off its edge
  appcoins: (t, l) => `${HEAD('#B8F26A')}<style>${PHONE_CSS}${COIN_CSS}${H1(l, 92, '#0B0E11')}
.logo{filter:brightness(0)}
.wrap{position:absolute;left:700px;top:56px;perspective:1600px}.wrap .ph{transform:rotateY(-14deg) rotateX(6deg)}
</style></head><body><img class="logo" src="${WL}"><h1>${t.a}<em>${t.b}</em></h1>
<div class="wrap">${phone(l, 300)}</div>
<div class="stage" style="left:0;top:0;width:1200px;height:630px">${coin('BTC', 170, 'gold', -40, 8, 'left:1010px;top:70px')}${coin('TSLAB', 140, 'steel', -45, 6, 'left:600px;top:360px')}${coin('NVDAB', 110, 'steel', -35, 10, 'left:1060px;top:420px')}</div></body></html>`,

  // 3. Coin row: five big coins side by side, each turned 45 degrees, standing on a mirror floor
  row: (t, l) => {
    const list = [['BTC', 'gold'], ['ETH', 'steel'], ['TSLAB', 'steel'], ['NVDAB', 'steel'], ['XAUT', 'gold']];
    return `${HEAD('#07090A')}<style>${COIN_CSS}${H1(l, 84)}h1{top:132px}h1 em{color:#B8F26A;display:inline}
.floor{position:absolute;left:0;right:0;top:520px;bottom:0;background:linear-gradient(180deg,#14181C,#07090A 70%)}
.stage .coin{-webkit-box-reflect:below 6px linear-gradient(transparent 62%,rgba(255,255,255,.18))}
</style></head><body><div class="floor"></div><img class="logo" src="${WL}"><h1>${t.mk1} ${zh(l) ? '<br>' : ''}<em>${t.mk2}</em></h1>
<div class="stage" style="left:0;top:0;width:1200px;height:630px;perspective-origin:70% 40%">${list.map(([s, m], i) => coin(s, 210, m, -45, 0, `left:${360 + i * 148}px;top:${300}px`)).join('')}</div></body></html>`;
  },

  // 4. Trio: three huge coins cascading at 45 degrees on lime, serif line on the left
  trio: (t, l) => `${HEAD('#B8F26A')}<style>${COIN_CSS}
.logo{filter:brightness(0)}
h1{position:absolute;left:64px;top:160px;width:460px;color:#0B0E11;font-family:${zh(l) ? "'Noto Serif SC'" : 'Newsreader'};font-weight:${zh(l) ? 900 : 500};font-size:${zh(l) ? 76 : 84}px;line-height:${zh(l) ? 1.16 : 0.96};letter-spacing:${zh(l) ? '4px' : '-2.5px'}}
h1 i{font-style:${zh(l) ? 'normal' : 'italic'}}
.shadow{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(11,14,17,.35),transparent);filter:blur(6px)}
</style></head><body><img class="logo" src="${WL}"><h1>${t.a}<br><i>${t.b}</i></h1>
<div class="shadow" style="left:560px;top:520px;width:560px;height:70px"></div>
<div class="stage" style="left:0;top:0;width:1200px;height:630px;perspective-origin:75% 50%">${coin('TSLAB', 300, 'steel', -45, 6, 'left:560px;top:150px')}${coin('BTC', 340, 'gold', -45, 6, 'left:700px;top:110px')}${coin('NVDAB', 300, 'steel', -45, 6, 'left:870px;top:160px')}</div></body></html>`,
};

// how it looks posted on X: the link domain sits over the bottom-left corner
const POSTED = `<div style="position:absolute;z-index:99;transform-style:flat;left:12px;bottom:12px;background:rgba(0,0,0,.77);color:#fff;font:400 13px -apple-system,Arial;padding:2px 6px;border-radius:4px;transform:scale(2.2);transform-origin:0 100%">hotcoin.com</div>`;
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
        const html = fn(T[lang], lang).replace('</body>', (posted ? POSTED.replace('transform:scale(2.2)', 'transform:translateZ(400px) scale(2.2)') : '') + '</body>');
        fs.writeFileSync(`${DIR}/build/r4-${name}-${lang}.html`, html);
        await page.goto(`http://localhost:${PORT}/social/og/build/r4-${name}-${lang}.html`, {waitUntil: 'networkidle'});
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
