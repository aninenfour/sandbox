// Homepage OG share image, round 3: AI backgrounds (fal, google/nano-banana-2.1, Dec 1 2026; prompts in ai/PROMPTS.md)
// with real type and real logos on top. Round 2 notes (owner, Dec 1 2026): more styles, less generic type, real logos, and the bottom-left
// corner kept clear because X lays the link domain over it.
//   node social/og/render3.mjs [style ...]  -> social/og/out3/<style>-<lang>.png (+ <style>-<lang>-posted.png preview)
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
const DIR = ROOT + '/social/og', OUT = DIR + '/out3', PORT = 8773;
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
  return `<span class="lg" style="width:${size}px;height:${size}px;background:#F2F4EF;box-shadow:0 0 0 1.5px ${ring}"><img src="/social/og/logos/${sym.toLowerCase()}.png"></span>`;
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

const BG = (n, pos = 'center', size = 'cover') => `<div style="position:absolute;inset:0;background:url(/social/og/ai/${process.env.OG_SMOOTH ? "smooth/" : ""}${n}.jpg) ${pos}/${size} no-repeat"></div>`;
const S = {
  // 1. Hand: a hand offering a sphere of lime light; quiet serif line
  hand: (t, l) => `${HEAD('#07090A')}<style>
h1{position:absolute;left:64px;top:170px;width:520px;color:#F2F4EF;font-family:${zh(l) ? "'Noto Serif SC'" : 'Newsreader'};font-weight:${zh(l) ? 900 : 450};font-size:${zh(l) ? 78 : 84}px;line-height:${zh(l) ? 1.18 : 0.98};letter-spacing:${zh(l) ? '4px' : '-2px'}}
h1 i{font-style:${zh(l) ? 'normal' : 'italic'};color:#B8F26A}
</style></head><body>${BG('hand', '70% 40%')}<div style="position:absolute;inset:0;background:linear-gradient(90deg,#07090Acc 0%,#07090A66 40%,transparent 60%)"></div>
<img class="logo" src="${WL}"><h1>${t.a}<br><i>${t.b}</i></h1></body></html>`,

  // 2. Stairs: concrete ascent into lime light; big condensed caps
  stairs: (t, l) => `${HEAD('#07090A')}<style>
h1{position:absolute;left:64px;top:150px;color:#F2F4EF;font-weight:900;font-stretch:${zh(l) ? '100%' : '64%'};font-size:${zh(l) ? 92 : 108}px;line-height:${zh(l) ? 1.1 : 0.88};letter-spacing:${zh(l) ? '4px' : '-1px'};text-transform:uppercase}
h1 em{font-style:normal;color:#B8F26A;display:block}
</style></head><body>${BG('stairs', 'right -40px center', 'auto 700px')}<div style="position:absolute;inset:0;background:linear-gradient(90deg,#07090Aee 0%,#07090A99 38%,transparent 58%)"></div>
<img class="logo" src="${WL}"><h1>${t.a.replace(/,$/, '')}<em>${t.b.replace(/\.$/, '')}</em></h1></body></html>`,

  // 3. Dunes: a night desert whose ridge is a rising chart line; headline top-left, real markets top-right
  dunes: (t, l) => `${HEAD('#05070D')}<style>
h1{position:absolute;left:64px;top:126px;color:#F2F4EF;font-weight:800;font-stretch:${zh(l) ? '100%' : '78%'};font-size:${zh(l) ? 66 : 76}px;line-height:${zh(l) ? 1.18 : 0.96};letter-spacing:${zh(l) ? '3px' : '-1.5px'}}
h1 em{font-style:normal;color:#B8F26A}
.row{position:absolute;right:56px;top:52px;display:flex;gap:10px}
</style></head><body>${BG('dunes', '30% 60%', 'auto 760px')}<div style="position:absolute;inset:0;background:linear-gradient(180deg,#05070Dcc 0%,transparent 45%)"></div>
<img class="logo" src="${WL}"><h1>${t.mk1}<br><em>${t.mk2}</em></h1>
<div class="row">${['BTC', 'ETH', 'TSLAB', 'NVDAB', 'AAPLB', 'XAUT'].map((s) => logo(s, 46, '#ffffff30')).join('')}</div></body></html>`,

  // 4. Coins: blank black coins with lime edges on wet stone; product line plus a chip of real markets
  coins: (t, l) => `${HEAD('#07090A')}<style>
h1{position:absolute;left:64px;top:150px;width:560px;color:#F2F4EF;font-family:${zh(l) ? "'Noto Serif SC'" : 'Newsreader'};font-weight:${zh(l) ? 900 : 450};font-size:${zh(l) ? 74 : 80}px;line-height:${zh(l) ? 1.18 : 0.98};letter-spacing:${zh(l) ? '4px' : '-2px'}}
h1 i{font-style:${zh(l) ? 'normal' : 'italic'};color:#B8F26A}
.sub{position:absolute;left:66px;top:${zh(l) ? 360 : 345}px;display:flex;align-items:center;gap:14px;color:#B9C2B4;font:500 22px Archivo,'Noto Sans SC'}
.sub .st{display:flex;gap:6px}
</style></head><body>${BG('coins', '80% 50%')}<div style="position:absolute;inset:0;background:linear-gradient(90deg,#07090Add 0%,#07090A88 40%,transparent 62%)"></div>
<img class="logo" src="${WL}"><h1>${t.a}<br><i>${t.b}</i></h1>
<div class="sub"><span class="st">${['BTC', 'ETH', 'TSLAB', 'NVDAB', 'XAUT'].map((s) => logo(s, 40, '#07090A')).join('')}</span>${t.sub}</div></body></html>`,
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
        fs.writeFileSync(`${DIR}/build/r3-${name}-${lang}.html`, html);
        await page.goto(`http://localhost:${PORT}/social/og/build/r3-${name}-${lang}.html`, {waitUntil: 'networkidle'});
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
