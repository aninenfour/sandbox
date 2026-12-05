// "Will Bitcoin survive quantum computers?" v2: full-photo carousel, 9 slides, 4:5 (1080x1350 @2x). Data as of Dec 5, 2026.
// Full-sentence questions and answers. Facts and sources: see render.mjs header (same facts).
// Photos (photos/): Unsplash quantum 7dRmpT3vxV8, padlock mT7lXZPjk7U, code OqtafYT5kTw, ring hEoOAYIo0oU, gpu 1-Sfd9QSPi4,
//   btc-gold iGYiBhdNTpE, btc-nuggets rhm7H8X5J98; NSA headquarters (Wikimedia Commons, US government work).
// Logos (logos/): NSA seal and CISA logo (Wikimedia Commons, US government), White House (whitehouse.gov), F2Pool (f2pool.com),
//   BTC and Arkham (CoinGecko). Faces (faces/): the developers' public X / GitHub profile pictures, used at the user's request.
// Run: PW_PATH=$(npm root -g)/playwright node social/btc-quantum-carousel/render-v2.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const P = (f) => `file://${DIR}photos/${f}`;
const L = (f) => `file://${DIR}logos/${f}`;
const F = (f) => `file://${DIR}faces/${f}`;
const N = 9;

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .10 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);

const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#07090A;color:#F5F7F2;font-family:'Inter Tight'}
.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(180deg, rgba(7,9,10,.55) 0%, rgba(7,9,10,.15) 22%, rgba(7,9,10,.25) 42%, rgba(7,9,10,.88) 62%, #07090A 78%)}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay;pointer-events:none}
.logo{position:absolute;left:64px;top:60px;height:36px}
.pg{position:absolute;right:64px;top:66px;font:700 22px 'JetBrains Mono';letter-spacing:3px;color:rgba(245,247,242,.75)}
.qa{position:absolute;left:64px;right:64px;bottom:72px}
.q{font:900 76px/1.02 'Inter Tight';letter-spacing:-3px}
.q span{color:#B8F26A}
.a{font:600 35px/1.32 'Inter Tight';color:rgba(245,247,242,.9);margin-top:28px}
.a b{color:#B8F26A;font-weight:800}
.badge{display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.96);border-radius:26px;padding:22px 30px;box-shadow:0 24px 60px rgba(0,0,0,.5)}
`;

const shell = (i, photo, inner, shade = true) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@700&display=block">
<style>${css}</style></head><body>
<img class="ph" src="${P(photo.src)}" style="object-position:${photo.pos || '50% 50%'};${photo.css || ''}">
${shade ? '<div class="shade"></div>' : ''}
<img class="logo" src="file://${BRAND}logo-official-white.png"><div class="pg">${i}/${N}</div>
${inner}<div class="grain"></div></body></html>`;

const QA = (q, a) => `<div class="qa"><p class="q">${q}</p><p class="a">${a}</p></div>`;

const DEVS = [['pwuille.jpg', 'Pieter Wuille'], ['TheBlueMatt.jpg', 'Matt Corallo'], ['darosior.jpg', 'Antoine Poinsot'],
  ['theuni.png', 'Cory Fields'], ['theinstagibbs.jpg', 'Greg Sanders'], ['n1ckler.jpg', 'Jonas Nick'],
  ['fanquake.jpg', 'Michael Ford'], ['murchandamus.jpg', 'Murch'], ['real_or_random.jpg', 'Tim Ruffing']];

const slides = [
  [{src: 'quantum.jpg', pos: '50% 30%'}, `
    <div style="position:absolute;left:0;right:0;top:250px;display:flex;justify-content:center"><img src="${L('btc.png')}" style="width:250px;filter:drop-shadow(0 0 70px rgba(247,147,26,.55))"></div>
    ${QA('Will Bitcoin survive <span>quantum computers?</span>', 'Everything that happened this week, explained in plain words. <b>Swipe →</b>')}`],
  [{src: 'padlock.jpg', pos: '50% 40%'}, QA('What is everyone <span>afraid of?</span>',
    'One day, a powerful quantum computer could work out a Bitcoin wallet’s private key from its public key. About <b>6 million BTC</b> already have their public key visible on the blockchain, according to Glassnode.')],
  [{src: 'btc-nuggets.jpg', pos: '50% 40%'}, `
    <div style="position:absolute;left:64px;top:220px;font:900 260px/1 'Inter Tight';letter-spacing:-12px;color:#B8F26A;text-shadow:0 0 70px rgba(0,0,0,.6)">No.</div>
    ${QA('Is Bitcoin under attack<br><span>right now?</span>', 'No. Bitcoin’s own developers say they know of <b>no concrete attack</b> on Bitcoin today. The upgrade work is happening before any real threat exists.')}`],
  [{src: 'nsa-hq.jpg', pos: '50% 40%'}, `
    <div style="position:absolute;left:0;right:0;top:200px;display:flex;justify-content:center;align-items:center;gap:40px">
      <img src="${L('nsa.svg')}" style="width:220px;height:220px;filter:drop-shadow(0 20px 40px rgba(0,0,0,.6))">
      <img src="${L('cisa.png')}" style="width:220px;height:220px;filter:drop-shadow(0 20px 40px rgba(0,0,0,.6))">
      <img src="${L('whitehouse.png')}" style="width:300px;filter:drop-shadow(0 20px 40px rgba(0,0,0,.8))">
    </div>
    ${QA('Why is everyone talking about it <span>this week?</span>', 'On Dec 2, the <b>NSA, CISA and the White House</b> cyber office told US national security systems to switch to quantum-safe encryption now, after AI labs reported new math breakthroughs. They also said there is no immediate threat.')}`],
  [{src: 'btc-gold.jpg', pos: '50% 50%', css: 'filter:brightness(.7)'}, `
    <div style="position:absolute;left:150px;right:150px;top:190px;height:330px;border-radius:30px;background:rgba(10,13,16,.92);border:2px solid rgba(245,247,242,.2);padding:36px 42px;box-shadow:0 30px 80px rgba(0,0,0,.6)">
      <div style="display:flex;align-items:center;gap:18px"><img src="${L('arkham.png')}" style="width:70px;border-radius:50%"><div style="font:800 32px 'Inter Tight'">Arkham wallet tag</div></div>
      <div style="font:900 58px 'Inter Tight';margin-top:34px;text-decoration:line-through;text-decoration-color:#E5484D;text-decoration-thickness:7px">Satoshi Nakamoto</div>
      <div style="font:700 32px 'JetBrains Mono';color:#B8F26A;margin-top:12px">50 BTC moved · mined in 2009</div>
      <div style="position:absolute;right:-40px;top:-46px;transform:rotate(12deg);border:9px solid #E5484D;color:#E5484D;font:900 96px 'Inter Tight';letter-spacing:4px;padding:0 26px;border-radius:14px;background:rgba(7,9,10,.92)">FAKE</div>
    </div>
    ${QA('Did Satoshi’s wallet<br><span>just wake up?</span>', 'No. A 2009 wallet tagged “Satoshi” on Arkham moved 50 BTC. Arkham removed the tag and says it is most likely <b>another early miner</b>. Nothing links it to Satoshi.')}`],
  [{src: 'code.jpg', pos: '50% 50%', css: 'filter:brightness(.45)'}, `
    <div style="position:absolute;left:64px;right:64px;top:150px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 10px">
      ${DEVS.map(([f, n]) => `<div style="display:flex;flex-direction:column;align-items:center"><img src="${F(f)}" style="width:150px;height:150px;border-radius:50%;object-fit:cover;border:4px solid #B8F26A;box-shadow:0 16px 40px rgba(0,0,0,.6)"><div style="font:800 27px 'Inter Tight';margin-top:10px">${n}</div></div>`).join('')}
    </div>
    ${QA('What are Bitcoin developers<br><span>doing about it?</span>', 'On Dec 3, these nine Bitcoin developers made quantum-safe signatures their <b>top priority</b>. Draft upgrade plans are due by the end of January 2027.')}`],
  [{src: 'ring.jpg', pos: '50% 40%'}, QA('What will the upgrade <span>actually change?</span>',
    '<b>1.</b> New quantum-safe signatures to sign transactions.<br><b>2.</b> Support for them inside Bitcoin’s own scripting language.<br><b>3.</b> A new address type, BIP-360, with addresses starting “bc1z”.')],
  [{src: 'gpu.jpg', pos: '50% 50%', css: 'filter:brightness(.8)'}, `
    <div style="position:absolute;left:0;right:0;top:230px;display:flex;justify-content:center;align-items:center;gap:40px">
      <div class="badge"><img src="${L('f2pool-blue.png')}" style="width:360px"></div>
      <div style="font:900 150px/1 'Inter Tight';letter-spacing:-6px;color:#B8F26A;text-shadow:0 10px 40px rgba(0,0,0,.7)">17%</div>
    </div>
    ${QA('Are Bitcoin miners<br><span>on board?</span>', 'F2Pool, which mined <b>17% of all Bitcoin blocks</b> last month, says it would support a well-tested, provably secure upgrade.')}`],
  [{src: 'btc-gold.jpg', pos: '50% 50%', css: 'transform:scale(1.6);transform-origin:28% 82%'}, QA('So, will Bitcoin<br><span>survive quantum?</span>',
    'It is preparing before the threat is real: <b>no attack today</b>, upgrade drafts due in January 2027, and big miners already on board.')],
];

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [k, [photo, inner]] of slides.entries()) {
  fs.writeFileSync(DIR + `out/v2-${k + 1}.html`, shell(k + 1, photo, inner));
  await p.goto('file://' + DIR + `out/v2-${k + 1}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.screenshot({path: DIR + `hotcoin-btc-quantum-v2-${String(k + 1).padStart(2, '0')}.png`});
}
await b.close();
console.log('done');
