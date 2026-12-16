// Hotcoin YouTube channel art: banner (2560x1440, YouTube's recommended size), avatar (800x800), video watermark (300x300).
// Mark: official Hotcoin symbol paths (same as social/brand-avatars, from hotcoin-tradfi/public/brand/logo-v3.svg).
// Wordmark: brand-kit/logo/logo-official-white.png. No other logos, no people, no outside imagery.
// Claim on the banner: "Crypto, stocks and gold" = Hotcoin spot/futures + TradFi (tokenized stocks, gold), per the
// Hotcoin Deck 2026 and the channel's own About text (Dec 2026). Upload promise: Shorts daily, long video every Friday.
// Safe area (visible on every device): 1546x423 centred. Desktop shows the full-width 2560x423 strip; TV shows all.
// Run: PW_PATH=$(npm root -g)/playwright node social/youtube-channel/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const OUT = DIR + 'out/';
fs.mkdirSync(OUT, {recursive: true});
const WORDMARK = 'data:image/png;base64,' + fs.readFileSync(DIR + '../../brand-kit/logo/logo-official-white.png').toString('base64');
const P1 = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const P2 = 'M23.6 19.7892C23.6 22.0094 21.8001 23.8093 19.5798 23.8093C17.3595 23.8093 15.5597 22.0094 15.5597 19.7892C15.5597 17.5689 17.3595 15.769 19.5798 15.769C21.8001 15.769 23.6 17.5689 23.6 19.7892Z';
const DOT = '#7EC25A', LIME = '#B8F26A', INK = '#07090A';
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=block" rel="stylesheet">`;
const MARK = (s, dot = DOT) => `<svg width="${s}" height="${s}" viewBox="1.2 1.2 23.8 23.8"><path d="${P1}" fill="#fff"/><path d="${P2}" fill="${dot}"/></svg>`;

const banner = `<!doctype html><html><head>${FONTS}<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:2560px;height:1440px;background:${INK};overflow:hidden;font-family:'Inter Tight';color:#fff;position:relative}
canvas{position:absolute;inset:0}
.safe{position:absolute;left:507px;top:508px;width:1546px;height:423px;display:flex;align-items:center;padding:0 48px}
.left{display:flex;flex-direction:column;gap:22px;width:1150px}
.wm{height:48px;width:auto;align-self:flex-start}
h1{font-weight:700;font-size:88px;line-height:1.0;letter-spacing:-2.5px}
h1 em{font-family:'Instrument Serif';font-style:italic;font-weight:400;color:${LIME};letter-spacing:-1px;font-size:100px}
.row{display:flex;white-space:nowrap;gap:18px;align-items:center;font-family:'JetBrains Mono';font-weight:700;font-size:23px;letter-spacing:1.2px;text-transform:uppercase}
.chip{padding:11px 20px;border-radius:999px;border:2px solid rgba(184,242,106,.55);color:${LIME}}
.chip.solid{background:${LIME};color:${INK};border-color:${LIME}}
.chip.ghost{border-color:rgba(255,255,255,.28);color:rgba(255,255,255,.86)}
</style></head><body>
<canvas id="c" width="2560" height="1440"></canvas>
<div class="safe"><div class="left">
  <img class="wm" src="${WORDMARK}">
  <h1>Crypto, stocks and gold,<br><em>explained in minutes.</em></h1>
  <div class="row"><span class="chip solid">New Shorts daily</span><span class="chip">Long video every Friday</span></div>
</div></div>
<script>
const c=document.getElementById('c'),x=c.getContext('2d');
// soft glows
let g=x.createRadialGradient(2160,720,0,2160,720,900);g.addColorStop(0,'rgba(126,194,90,.30)');g.addColorStop(1,'rgba(126,194,90,0)');x.fillStyle=g;x.fillRect(0,0,2560,1440);
g=x.createRadialGradient(150,1300,0,150,1300,900);g.addColorStop(0,'rgba(184,242,106,.10)');g.addColorStop(1,'rgba(184,242,106,0)');x.fillStyle=g;x.fillRect(0,0,2560,1440);
// mask of the official symbol, drawn big on the right (fits the desktop strip height)
const m=document.createElement('canvas');m.width=2560;m.height=1440;const mx=m.getContext('2d');
const S=320/23.8, ox=1680, oy=560; // symbol box ~330px, inside the safe area so phones see it too
mx.setTransform(S,0,0,S,ox-1.2*S,oy-1.2*S);
mx.fillStyle='#fff';mx.fill(new Path2D('${P1}'));mx.fillStyle='#f00';mx.fill(new Path2D('${P2}'));
const md=mx.getImageData(0,0,2560,1440).data;
const step=14;
for(let yy=step/2;yy<1440;yy+=step){for(let xx=step/2;xx<2560;xx+=step){
  const i=((yy|0)*2560+(xx|0))*4; const inMark=md[i+3]>128, isDot=inMark&&md[i+1]<100;
  // background dot field: wave that rises toward the right, fades under the text
  const t=Math.max(xx/2560, 0.55*(1-xx/2560)); const wave=Math.sin(xx/210+yy/160)*0.5+0.5;
  let r=1.1+2.2*wave*Math.pow(t,2.2);
  let a=0.10+0.35*Math.pow(t,2.0)*wave;
  if(xx>480&&xx<1650&&yy>480&&yy<960){a*=0.35;r*=0.8}
  let col='184,242,106';
  if(inMark){r=5.2;a=1;col=isDot?'126,194,90':'255,255,255'}
  x.fillStyle='rgba('+col+','+a+')';x.beginPath();x.arc(xx,yy,r,0,6.2832);x.fill();
}}
</script></body></html>`;

const avatar = (size, pad, bg) => `<!doctype html><html><head><style>*{margin:0}body{width:${size}px;height:${size}px;background:${bg};display:flex;align-items:center;justify-content:center}
svg{transform:translate(${size*0.006}px,${size*0.006}px)}</style></head><body>${MARK(Math.round(size*(1-2*pad)))}</body></html>`;

const b = await chromium.launch();
async function shot(html, w, h, file, opts = {}) {
  const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: opts.dsf || 1});
  await p.setContent(html, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({path: OUT + file, omitBackground: !!opts.transparent});
  await p.close();
  console.log('wrote', file);
}
await shot(banner, 2560, 1440, 'hotcoin-yt-banner-2560x1440.png');
await shot(avatar(800, 0.24, '#000'), 800, 800, 'hotcoin-yt-avatar-800.png');
await shot(avatar(300, 0.14, 'transparent'), 300, 300, 'hotcoin-yt-watermark-300.png', {transparent: true});
await b.close();
