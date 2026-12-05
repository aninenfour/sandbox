// "Will Bitcoin survive quantum?" simple-terms carousel, 9 slides, 4:5 (1080x1350 @2x). Data as of Dec 5, 2026.
// Sources:
//  - Dec 3, 2026 joint statement by 9 Bitcoin developers (Poinsot, Fields, Sanders, Nick, Corallo, Ford, Murch, Wuille, Ruffing):
//    PQ signatures top priority, drafts before end of January 2027 (signature scheme, Script integration, >=1 new output type),
//    "We are not aware of any concrete attacks". https://news.bitcoin.com/technology/9-bitcoin-developers-make-joint-statement-prioritizing-quantum-defense/
//  - F2Pool (Chun Wang, Dec 4): would signal for a provably secure PQ proposal; 17% of blocks last month.
//    https://www.theblock.co/news/ecosystems/2026-12-04-f2pool-cofounder-backs-post-quantum-bitcoin-upgrade-developers-target-january-proposals-450176
//  - BIP-360 (P2MR) merged as a draft Feb 11, 2026, bc1z addresses, removes the Taproot key-path spend. Tech Times, Dec 4, 2026.
//  - Dec 2, 2026 joint statement ONCD/NSA/CISA: accelerate PQ migration; AI labs disclosed discoveries; "no immediate or widespread
//    threat" (CNBC paraphrase). https://www.cnbc.com/2026/12/02/nsa-post-quantum-cryptography-ai-risk.html
//  - "Satoshi wallet" 50 BTC move (Dec 4-5): address labelled Satoshi on Arkham, mined at block 30,178; Arkham removed the label and said
//    it is likely another early holder; Lookonchain: no basis to link it to Satoshi. https://finance.biggo.com/news/8e13c2dd-7309-4c87-83e8-6a4e177b56ad
//  - ~6M BTC with public key visible on-chain: Glassnode figure as used in Hotcoin's Dec 3 post (6.04M BTC, 30.2% of supply).
// Logos: BTC and Arkham from CoinGecko; NSA seal from Wikimedia Commons (US government work, public domain). No photos of the
// developers are used: none are freely licensed, so they appear as name avatars.
// Run: PW_PATH=$(npm root -g)/playwright node social/btc-quantum-carousel/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const L = (f) => `file://${DIR}logos/${f}`;
const N = 9;

const grain = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .10 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);

const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#07090A;color:#F5F7F2;font-family:'Inter Tight'}
.glow{position:absolute;inset:0;background:radial-gradient(760px 640px at 50% 58%, rgba(184,242,106,.13), rgba(184,242,106,0) 70%)}
.grain{position:absolute;inset:0;background:url("${grain}");mix-blend-mode:overlay;pointer-events:none}
.logo{position:absolute;left:72px;top:64px;height:34px}
.pg{position:absolute;right:72px;top:70px;font:700 21px 'JetBrains Mono';letter-spacing:3px;color:rgba(245,247,242,.55)}
.kick{position:absolute;left:72px;top:150px;font:700 24px 'JetBrains Mono';letter-spacing:4px;color:#B8F26A}
.t{position:absolute;left:72px;right:72px;top:196px;font:900 84px/1 'Inter Tight';letter-spacing:-3.5px}
.t span{color:#B8F26A}
.b{position:absolute;left:72px;right:72px;bottom:96px;font:700 36px/1.28 'Inter Tight';letter-spacing:-.5px;color:rgba(245,247,242,.92)}
.b span{color:#B8F26A}
.src{position:absolute;left:72px;right:72px;bottom:52px;font:600 21px 'Inter Tight';color:rgba(245,247,242,.5)}
.c{position:absolute;left:0;right:0;display:flex;justify-content:center;align-items:center}
.chip{display:inline-block;font:700 24px 'JetBrains Mono';letter-spacing:2px;padding:10px 18px;border-radius:12px;border:2px solid rgba(245,247,242,.25)}
`;

const shell = (i, inner) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=block">
<style>${css}</style></head><body><div class="glow"></div>
<img class="logo" src="file://${BRAND}logo-official-white.png"><div class="pg">${i}/${N}</div>
${inner}<div class="grain"></div></body></html>`;

// quantum orbit rings around a centre point
const orbits = (cx, cy, r, op = 0.5) => `<svg width="1080" height="1350" style="position:absolute;inset:0">
  ${[0, 60, 120].map((a) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.36}" transform="rotate(${a} ${cx} ${cy})" fill="none" stroke="#B8F26A" stroke-width="3" opacity="${op}"/>`).join('')}
  ${[0, 60, 120].map((a, k) => { const t = (a + 40 + k * 70) * Math.PI / 180; const x = cx + r * Math.cos(t) * Math.cos(a * Math.PI / 180) - r * 0.36 * Math.sin(t) * Math.sin(a * Math.PI / 180); const y = cy + r * Math.cos(t) * Math.sin(a * Math.PI / 180) + r * 0.36 * Math.sin(t) * Math.cos(a * Math.PI / 180); return `<circle cx="${x}" cy="${y}" r="12" fill="#B8F26A"/>`; }).join('')}
</svg>`;

const DEVS = [['Pieter', 'Wuille'], ['Matt', 'Corallo'], ['Antoine', 'Poinsot'], ['Cory', 'Fields'], ['Greg', 'Sanders'], ['Jonas', 'Nick'], ['Michael', 'Ford'], ['', 'Murch'], ['Tim', 'Ruffing']];
const avatar = ([f, l]) => `<div style="display:flex;flex-direction:column;align-items:center;width:250px">
  <div style="width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 50% 35%, #1d2a17, #0d130b);border:3px solid #B8F26A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 30px rgba(184,242,106,.25)">
    <svg width="86" height="86" viewBox="0 0 86 86"><circle cx="43" cy="31" r="17" fill="#B8F26A" opacity=".85"/><path d="M10 86c0-20 15-33 33-33s33 13 33 33" fill="#B8F26A" opacity=".85"/></svg></div>
  <div style="font:800 30px/1.15 'Inter Tight';margin-top:14px;text-align:center">${f ? f + ' ' : ''}${l}</div></div>`;

const slides = [
  // 1 cover
  `<div class="kick">IN SIMPLE TERMS · DEC 5, 2026</div>
   <p class="t" style="font-size:112px;letter-spacing:-5px">Will Bitcoin<br>survive <span>quantum?</span></p>
   ${orbits(540, 860, 330, .55)}
   <div class="c" style="top:690px"><img src="${L('btc.png')}" style="width:340px;filter:drop-shadow(0 0 60px rgba(247,147,26,.45))"></div>
   <p class="b" style="text-align:right">Swipe for the facts <span>→</span></p>`,
  // 2 the fear
  `<div class="kick">THE FEAR</div>
   <p class="t">Quantum computers could <span>crack wallet keys.</span></p>
   <div class="c" style="top:560px;gap:34px">
     <div style="text-align:center"><svg width="230" height="230" viewBox="0 0 230 230"><rect x="45" y="100" width="140" height="110" rx="18" fill="none" stroke="#F5F7F2" stroke-width="10"/><path d="M75 100V70a40 40 0 0 1 80 0V100" fill="none" stroke="#F5F7F2" stroke-width="10"/><circle cx="115" cy="150" r="14" fill="#F5F7F2"/></svg><div class="chip">PUBLIC KEY</div></div>
     <svg width="150" height="60" viewBox="0 0 150 60"><path d="M5 30h125" stroke="#B8F26A" stroke-width="8" stroke-dasharray="14 10"/><path d="M118 10l26 20-26 20" fill="none" stroke="#B8F26A" stroke-width="8"/></svg>
     <div style="text-align:center"><svg width="230" height="230" viewBox="0 0 230 230"><rect x="45" y="100" width="140" height="110" rx="18" fill="none" stroke="#E5484D" stroke-width="10"/><path d="M75 100V60a40 40 0 0 1 80 0V64" fill="none" stroke="#E5484D" stroke-width="10" transform="rotate(-25 75 100)"/><circle cx="115" cy="150" r="14" fill="#E5484D"/></svg><div class="chip" style="border-color:#E5484D;color:#E5484D">PRIVATE KEY</div></div>
   </div>
   <p class="b">About <span>6M BTC</span> already show their public key on-chain, per Glassnode.</p>`,
  // 3 is it here
  `<div class="kick">IS IT HERE YET?</div>
   <p class="t" style="font-size:300px;letter-spacing:-14px;top:250px;color:#B8F26A;text-shadow:0 0 60px rgba(184,242,106,.35)">No.</p>
   <div class="c" style="top:640px"><svg width="420" height="320" viewBox="0 0 420 320"><rect x="110" y="60" width="200" height="200" rx="26" fill="none" stroke="#F5F7F2" stroke-width="9" opacity=".8"/>
     ${[0, 1, 2, 3, 4].map((k) => `<path d="M${140 + k * 35} 60V25M${140 + k * 35} 260v35M110 ${90 + k * 35}H75M310 ${90 + k * 35}h35" stroke="#F5F7F2" stroke-width="7" opacity=".55"/>`).join('')}
     <text x="210" y="178" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="40" fill="#F5F7F2">QPU</text></svg></div>
   <p class="b">No known attack on Bitcoin today, <span>say Bitcoin's own developers.</span></p>`,
  // 4 why now
  `<div class="kick">SO WHY THE NOISE? · DEC 2</div>
   <p class="t">US agencies said: <span>move to quantum-safe now.</span></p>
   <div class="c" style="top:560px;gap:70px">
     <div style="text-align:center"><img src="${L('nsa.svg')}" style="width:300px;height:300px"><div style="font:800 34px 'Inter Tight';margin-top:18px">NSA</div></div>
     <div style="display:flex;flex-direction:column;gap:26px">
       <div class="chip" style="font-size:34px;padding:22px 30px;border-color:#B8F26A">CISA</div>
       <div class="chip" style="font-size:34px;padding:22px 30px;border-color:#B8F26A">WHITE HOUSE<br>CYBER OFFICE</div></div>
   </div>
   <p class="b">After AI labs found new math tricks. <span>No immediate threat</span>, they said.</p>`,
  // 5 fake news
  `<div class="kick">FAKE NEWS ALERT</div>
   <p class="t">"Satoshi's wallet <span>just moved!</span>"</p>
   <div class="c" style="top:540px"><div style="position:relative;width:760px;height:400px;border-radius:30px;background:#11161a;border:2px solid rgba(245,247,242,.18);padding:40px 46px">
     <div style="display:flex;align-items:center;gap:22px"><img src="${L('arkham.png')}" style="width:74px;border-radius:50%"><div style="font:700 30px 'Inter Tight';color:rgba(245,247,242,.7)">Wallet label</div></div>
     <div style="display:flex;align-items:center;gap:26px;margin-top:34px"><div style="width:120px;height:120px;border-radius:50%;background:#1b2126;display:flex;align-items:center;justify-content:center;font:900 70px 'Inter Tight';color:rgba(245,247,242,.5)">?</div>
       <div><div style="font:900 50px 'Inter Tight';text-decoration:line-through;text-decoration-color:#E5484D;text-decoration-thickness:6px">Satoshi Nakamoto</div><div style="font:700 32px 'JetBrains Mono';color:#B8F26A;margin-top:10px">50 BTC · mined 2009</div></div></div>
     <div style="position:absolute;right:-30px;top:-40px;transform:rotate(12deg);border:8px solid #E5484D;color:#E5484D;font:900 92px 'Inter Tight';letter-spacing:4px;padding:2px 26px;border-radius:14px;background:rgba(7,9,10,.85)">FAKE</div>
   </div></div>
   <p class="b">Arkham dropped the label: likely <span>another early miner.</span> No proof it's Satoshi.</p>`,
  // 6 devs
  `<div class="kick">WHAT BITCOIN DEVS ARE DOING · DEC 3</div>
   <p class="t" style="font-size:74px;letter-spacing:-3px">9 devs made it <span>top priority.</span></p>
   <div class="c" style="top:470px;flex-wrap:wrap;gap:34px 30px;width:900px;left:90px">${DEVS.map(avatar).join('')}</div>
   <p class="b">Draft upgrade plans due: <span>end of January 2027.</span></p>`,
  // 7 the fix
  `<div class="kick">THE FIX, IN 3 PARTS</div>
   <p class="t" style="font-size:74px;letter-spacing:-3px">New locks for <span>new threats.</span></p>
   <div style="position:absolute;left:72px;right:72px;top:470px;display:flex;flex-direction:column;gap:28px">
     ${[['1', 'Quantum-safe signatures', 'A new way to sign transactions'], ['2', 'Bitcoin Script support', 'So wallets can actually use them'], ['3', 'A new address type', 'BIP-360 draft, addresses starting bc1z']].map(([n, a, s]) => `<div style="display:flex;align-items:center;gap:34px;background:#0f1418;border:2px solid rgba(245,247,242,.12);border-radius:26px;padding:30px 36px">
       <div style="width:110px;height:110px;border-radius:24px;background:#B8F26A;color:#07090A;font:900 70px 'Inter Tight';display:flex;align-items:center;justify-content:center;flex:none">${n}</div>
       <div><div style="font:800 44px/1.1 'Inter Tight';letter-spacing:-1px">${a}</div><div style="font:600 28px 'Inter Tight';color:rgba(245,247,242,.65);margin-top:8px">${s}</div></div></div>`).join('')}
   </div>
   <p class="b">Reviewed in public. <span>Users decide</span> if it goes live.</p>`,
  // 8 miners
  `<div class="kick">MINERS · DEC 4</div>
   <p class="t">F2Pool is <span>ready to signal.</span></p>
   <div class="c" style="top:500px"><svg width="460" height="460" viewBox="0 0 460 460"><circle cx="230" cy="230" r="180" fill="none" stroke="rgba(245,247,242,.12)" stroke-width="56"/>
     <circle cx="230" cy="230" r="180" fill="none" stroke="#B8F26A" stroke-width="56" stroke-dasharray="${(2 * Math.PI * 180 * 0.17).toFixed(1)} 2000" transform="rotate(-90 230 230)" stroke-linecap="butt"/>
     <text x="230" y="250" text-anchor="middle" font-family="Inter Tight" font-weight="900" font-size="120" fill="#F5F7F2" letter-spacing="-5">17%</text>
     <text x="230" y="300" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="24" fill="#B8F26A" letter-spacing="2">OF BLOCKS</text></svg></div>
   <p class="b">One of the top 3 pools would back a <span>well-tested upgrade.</span></p>`,
  // 9 verdict
  `<div class="kick">SO, WILL BITCOIN SURVIVE QUANTUM?</div>
   <p class="t" style="font-size:96px">Getting ready <span>before it's real.</span></p>
   <div style="position:absolute;left:72px;right:72px;top:620px;display:flex;flex-direction:column;gap:22px">
     ${[['No attack today', 'Developers, Dec 3'], ['Drafts due Jan 2027', 'Signatures, Script, new address'], ['Miners on board', 'F2Pool ready to signal']].map(([a, s]) => `<div style="display:flex;align-items:center;gap:26px;border-bottom:1.5px solid rgba(245,247,242,.14);padding-bottom:22px">
       <svg width="58" height="58" viewBox="0 0 58 58"><circle cx="29" cy="29" r="27" fill="#B8F26A"/><path d="M16 30l9 9 18-19" fill="none" stroke="#07090A" stroke-width="6"/></svg>
       <div><div style="font:800 44px 'Inter Tight';letter-spacing:-1px">${a}</div><div style="font:600 26px 'Inter Tight';color:rgba(245,247,242,.6)">${s}</div></div></div>`).join('')}
   </div>
   <p class="b">Follow us for every step. <span>Not financial advice.</span></p>`,
];

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [k, inner] of slides.entries()) {
  fs.writeFileSync(DIR + `out/s${k + 1}.html`, shell(k + 1, inner));
  await p.goto('file://' + DIR + `out/s${k + 1}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.screenshot({path: DIR + `hotcoin-btc-quantum-${String(k + 1).padStart(2, '0')}.png`});
}
await b.close();
console.log('done');
