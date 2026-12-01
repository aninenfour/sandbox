// Homepage OG share image: five style options, English + Chinese (1200x630, the size platforms expect).
//   node social/og/render.mjs            -> social/og/out/<style>-<lang>.png
// Evergreen on purpose: no reward amounts or dates, so the homepage image never goes stale (owner, Dec 1 2026).
// Copy: tagline from the OG requirements doc (EN "Your Trades, Our Priority", CN "专注交易，我们始终如一").
// Assets: Hotcoin official logos (hotcoin-tradfi/public/brand), coin logos from CoinGecko (social/daily/logos),
// background A = designer's halftone set (social/daily/bg/set/green/04.jpg; licence still to confirm with the designer).
import {createRequire} from 'module';
import {spawn} from 'child_process';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const require = createRequire(import.meta.url);
let chromium;
for (const p of [process.env.PW_PATH, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) { try { ({chromium} = require(p)); break; } catch {} }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = ROOT + '/social/og', OUT = DIR + '/out', PORT = 8771;

const T = {
  en: {tag: 'Your Trades,<br>Our Priority', tag1: 'Your Trades, Our Priority', kick: 'CRYPTO · TOKENIZED STOCKS · GOLD', lead: 'Trade', serif: 'with conviction.', mk: 'One account. Every market.'},
  cn: {tag: '专注交易<br>始终如一', tag1: '专注交易，我们始终如一', kick: '加密货币 · 代币化美股 · 黄金', lead: '交易', serif: '从容而定', mk: '一个账户，交易全球市场'},
};
const W = '/hotcoin-tradfi/public/brand/logo-official-white.png', B = '/hotcoin-tradfi/public/brand/logo-official-black.png';
const SYM = '/hotcoin-tradfi/public/brand/symbol-official-white.png';
const HEAD = (lang) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@600;800&family=Instrument+Serif:ital@0;1&family=Unbounded:wght@800;900&family=Noto+Sans+SC:wght@500;700;900&family=Noto+Serif+SC:wght@600&display=block" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:'Inter Tight','Noto Sans SC',sans-serif;${lang === 'cn' ? 'letter-spacing:0' : ''}}
.mono{font-family:'JetBrains Mono','Noto Sans SC';font-weight:800;letter-spacing:${lang === 'cn' ? '3px' : '4px'}}
</style>`;

const S = {
  // A. Classical: halftone Athena in brand green, wordmark + tagline on ink (matches the What to Watch gallery series)
  classical: (t, lang) => `${HEAD(lang)}<style>
body{background:#07090A;color:#F2F4EF}
.bg{position:absolute;inset:0;background:url(/social/daily/bg/set/green/04.jpg) left -60px top -20px/auto 680px no-repeat}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,transparent 34%,#07090Ad9 50%,#07090A 58%)}
.c{position:absolute;left:640px;right:70px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}
.c img{height:46px;align-self:flex-start}
h1{font-family:${lang === 'cn' ? "'Noto Sans SC'" : 'Unbounded'};font-weight:900;font-size:${lang === 'cn' ? 76 : 58}px;line-height:1.08;letter-spacing:${lang === 'cn' ? '2px' : '-1.5px'};margin-top:40px}
.k{color:#B8F26A;font-size:18px;margin-top:30px}
</style></head><body><div class="bg"></div><div class="fade"></div>
<div class="c"><img src="${W}"><h1>${t.tag}</h1><div class="k mono">${t.kick}</div></div></body></html>`,

  // B. Lime block: bold brand-lime field with the line, ink panel with a giant symbol (stands out among black competitor cards)
  lime: (t, lang) => `${HEAD(lang)}<style>
body{background:#B8F26A;color:#0B0E11}
.c{position:absolute;left:76px;top:0;bottom:0;width:640px;display:flex;flex-direction:column;justify-content:center}
.c img{height:44px;align-self:flex-start}
h1{font-family:${lang === 'cn' ? "'Noto Sans SC'" : "'Inter Tight'"};font-weight:900;font-size:${lang === 'cn' ? 92 : 84}px;line-height:1.02;letter-spacing:${lang === 'cn' ? '4px' : '-3px'};margin-top:44px}
.rule{width:120px;height:4px;background:#0B0E11;margin-top:34px}
.k{font-size:18px;margin-top:24px}
.p{position:absolute;right:0;top:0;bottom:0;width:430px;background:#0B0E11;overflow:hidden}
.p img{position:absolute;width:330px;left:50px;top:150px}
.p .g{position:absolute;inset:0;background:radial-gradient(60% 50% at 60% 55%,#B8F26A26,transparent 70%)}
</style></head><body><div class="c"><img src="${B}"><h1>${t.tag}</h1><div class="rule"></div><div class="k mono">${t.kick}</div></div>
<div class="p"><div class="g"></div><img src="${SYM}"></div></body></html>`,

  // C. Dot field: black, a field of lime dots shaping the Hotcoin mark, serif italic line (the approved Anniv9 "dots" style)
  dots: (t, lang) => `${HEAD(lang)}<style>
body{background:#050607;color:#F2F4EF}
canvas{position:absolute;right:30px;top:15px}
.c{position:absolute;left:80px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center}
.c img{height:40px;align-self:flex-start}
.l{font-family:${lang === 'cn' ? "'Noto Sans SC'" : "'Inter Tight'"};font-weight:800;font-size:${lang === 'cn' ? 80 : 86}px;letter-spacing:${lang === 'cn' ? '4px' : '-3px'};margin-top:46px;line-height:1}
.s{font-family:${lang === 'cn' ? "'Noto Serif SC'" : "'Instrument Serif'"};font-style:${lang === 'cn' ? 'normal' : 'italic'};font-size:${lang === 'cn' ? 70 : 92}px;color:#B8F26A;line-height:1.05;margin-top:${lang === 'cn' ? 18 : 2}px}
.k{font-size:17px;color:#9AA39A;margin-top:34px}
</style></head><body><canvas id="cv" width="1100" height="1200" style="width:550px;height:600px"></canvas>
<div class="c"><img src="${W}"><div class="l">${t.lead}</div><div class="s">${t.serif}</div><div class="k mono">${lang === 'cn' ? t.tag1 : t.tag1.toUpperCase()}</div></div>
<script>
const im=new Image();im.src='${SYM}';im.onload=()=>{const cv=document.getElementById('cv'),x=cv.getContext('2d');
const o=document.createElement('canvas');o.width=110;o.height=120;const ox=o.getContext('2d');const sc=Math.min(100/im.width,100/im.height);
ox.drawImage(im,(110-im.width*sc)/2,(120-im.height*sc)/2,im.width*sc,im.height*sc);const d=ox.getImageData(0,0,110,120).data;
for(let j=0;j<120;j++)for(let i=0;i<110;i++){const a=d[(j*110+i)*4+3]/255;const cx=i*10+5,cy=j*10+5;
 const r=a>.5?3.6:1.1;x.fillStyle=a>.5?'#B8F26A':'rgba(184,242,106,'+(0.10+0.10*Math.random())+')';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
document.body.dataset.ready=1};
</script></body></html>`,

  // D. Markets: crypto logos and tokenized-stock tickers as a wall of chips, product proposition up front
  markets: (t, lang) => {
    const coins = ['btc', 'eth', 'sol', 'hype', 'bnb', 'avax'];
    const chips = ['BTC', 'NVDAB', 'ETH', 'XAUT', 'SOL', 'TSLAB', 'SPYB', 'HYPE', 'AAPLB', 'QQQB', 'BNB', 'MSTRB', 'PAXG', 'AVAX', 'COINB', 'NEAR'];
    return `${HEAD(lang)}<style>
body{background:#0B0E11;color:#F2F4EF}
.c{position:absolute;left:76px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center}
.c img{height:42px;align-self:flex-start}
h1{font-family:${lang === 'cn' ? "'Noto Sans SC'" : "'Inter Tight'"};font-weight:900;font-size:${lang === 'cn' ? 64 : 62}px;line-height:1.08;letter-spacing:${lang === 'cn' ? '2px' : '-2px'};margin-top:40px}
h1 em{font-style:normal;color:#B8F26A}
.k{font-size:17px;color:#9AA39A;margin-top:30px}
.wall{position:absolute;left:650px;right:-40px;top:-30px;bottom:-30px;display:flex;flex-wrap:wrap;align-content:center;gap:14px;transform:rotate(-8deg)}
.ch{display:flex;align-items:center;gap:10px;padding:12px 20px 12px 12px;border-radius:999px;background:#151A1E;border:1.5px solid #ffffff14;font-family:'JetBrains Mono';font-weight:800;font-size:20px;color:#DDE3DA}
.ch i{width:34px;height:34px;border-radius:50%;background:#B8F26A;color:#0B0E11;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px}
.ch img{width:34px;height:34px;border-radius:50%}
.ch.hl{background:#B8F26A;color:#0B0E11;border-color:#B8F26A}.ch.hl i{background:#0B0E11;color:#B8F26A}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#0B0E11 50%,transparent 62%,transparent 88%,#0B0E11cc 100%),linear-gradient(180deg,#0B0E11 0%,transparent 14%,transparent 86%,#0B0E11 100%)}
</style></head><body><div class="wall">${[...chips, ...chips].map((c, i) => {
      const lg = coins.includes(c.toLowerCase()) ? `<img src="/social/daily/logos/${c.toLowerCase()}.png">` : `<i>${c.endsWith('B') ? 'US' : c === 'XAUT' || c === 'PAXG' ? 'Au' : c[0]}</i>`;
      return `<div class="ch${i % 7 === 3 ? ' hl' : ''}">${lg}${c}</div>`;
    }).join('')}</div><div class="fade"></div>
<div class="c"><img src="${W}"><h1>${lang === 'cn' ? t.mk.replace('，', '，<br><em>') + '</em>' : 'One account.<br><em>Every market.</em>'}</h1><div class="k mono">${t.kick}</div></div></body></html>`;
  },

  // E. Wordmark: quiet ink card, centred logo + tagline, faint lime horizon glow; the localized-logo approach, made on-brand
  wordmark: (t, lang) => `${HEAD(lang)}<style>
body{background:#07090A;color:#F2F4EF}
.glow{position:absolute;left:-10%;right:-10%;bottom:-420px;height:640px;border-radius:50%;background:radial-gradient(closest-side,#7EC25A55,#7EC25A14 60%,transparent);filter:blur(10px)}
.line{position:absolute;left:0;right:0;bottom:118px;height:1px;background:linear-gradient(90deg,transparent,#B8F26A88,transparent)}
.grid{position:absolute;inset:0;background-image:radial-gradient(#ffffff14 1px,transparent 1.2px);background-size:22px 22px;mask-image:radial-gradient(70% 70% at 50% 40%,#000,transparent)}
.c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:40px}
.c img{height:96px}
.t{font-family:${lang === 'cn' ? "'Noto Sans SC'" : "'Inter Tight'"};font-weight:${lang === 'cn' ? 700 : 600};font-size:${lang === 'cn' ? 36 : 34}px;letter-spacing:${lang === 'cn' ? '10px' : '1px'};color:#C9D1C4;margin-top:34px}
.k{position:absolute;left:0;right:0;bottom:62px;text-align:center;font-size:17px;color:#9AA39A}
</style></head><body><div class="grid"></div><div class="glow"></div><div class="line"></div>
<div class="c"><img src="${W}"><div class="t">${t.tag1}</div></div><div class="k mono">${t.kick}</div></body></html>`,
};

fs.mkdirSync(OUT, {recursive: true});
fs.mkdirSync(DIR + '/build', {recursive: true});
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', ROOT], {stdio: 'ignore'});
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1});
  for (const [name, fn] of Object.entries(S)) {
    for (const lang of ['en', 'cn']) {
      if (process.argv[2] && !process.argv.slice(2).includes(name)) continue;
      fs.writeFileSync(`${DIR}/build/${name}-${lang}.html`, fn(T[lang], lang));
      await page.goto(`http://localhost:${PORT}/social/og/build/${name}-${lang}.html`, {waitUntil: 'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      if (name === 'dots') await page.waitForFunction(() => document.body.dataset.ready);
      await page.screenshot({path: `${OUT}/${name}-${lang}.png`});
      console.log(name, lang);
    }
  }
} finally {
  await browser.close();
  server.kill();
}
