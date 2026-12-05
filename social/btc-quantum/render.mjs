// "Bitcoin's quantum shield is being built": white data post (4:5, 1080x1350 @2x), Dec 5, 2026.
// Sources (checked Dec 5, 2026):
//  - Joint statement, Dec 3, 2026, by 9 Bitcoin developers (Antoine Poinsot, Cory Fields, Greg Sanders, Jonas Nick, Matt Corallo,
//    Michael Ford, Murch, Pieter Wuille, Tim Ruffing), posted on Delving Bitcoin and X (x.com/murchandamus/status/2128599459823259731):
//    post-quantum signatures are top priority; draft BIPs aimed before end of January (2027): a PQ signature scheme, its integration
//    into Script, at least one new output type. "We are not aware of any concrete attacks". No activation date.
//    https://news.bitcoin.com/technology/9-bitcoin-developers-make-joint-statement-prioritizing-quantum-defense/
//  - F2Pool cofounder Chun Wang, Dec 4, 2026: willing to signal for a well-thought-out, provably secure PQ proposal; F2Pool mined 17%
//    of blocks last month. https://www.theblock.co/news/ecosystems/2026-12-04-f2pool-cofounder-backs-post-quantum-bitcoin-upgrade-developers-target-january-proposals-450176
//  - BIP-360 (P2MR) merged into the BIPs repo as a draft on Feb 11, 2026; removes the Taproot key-path spend; no PQ signatures itself.
//    https://www.techtimes.com/articles/332241/20261204/bitcoin-quantum-resistant-upgrade-jeremy-rubin-proposes-four-opcodes-not-one-signature-scheme.htm
//  - Dec 2, 2026: ONCD, NSA and CISA tell national security systems to accelerate the move to post-quantum cryptography (same sources).
// Background: bg-btc.png (make-bg.py, halftone of Unsplash iGYiBhdNTpE).
// Run: PW_PATH=$(npm root -g)/playwright node social/btc-quantum/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';

const steps = [
  ['Feb 11', 'BIP-360 merged as a draft', 'A new output type with no quantum-exposed key path', false],
  ['Dec 2', 'US agencies say: speed it up', 'NSA, CISA and ONCD push post-quantum migration now', false],
  ['Dec 3', '9 Bitcoin developers commit', 'Incl. Pieter Wuille: post-quantum signatures are top priority', false],
  ['Dec 4', 'F2Pool is ready to signal', '17% of last month’s blocks, for a provably secure upgrade', false],
  ['Jan 2027', 'Draft BIPs due', 'Signature scheme, Script support, new output type', true],
];

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@600;700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#FFFFFF;color:#0B0E11;font-family:'Inter Tight'}
.bg{position:absolute;right:-230px;top:330px;width:860px;opacity:.22;-webkit-mask-image:radial-gradient(circle at 50% 50%, #000 38%, transparent 68%);mask-image:radial-gradient(circle at 50% 50%, #000 38%, transparent 68%)}
.logo{position:absolute;left:72px;top:68px;height:38px}
.k{position:absolute;right:72px;top:76px;font:700 20px 'JetBrains Mono';letter-spacing:3px;color:#6B7280}
.h{position:absolute;left:72px;top:150px;font:900 96px/.98 'Inter Tight';letter-spacing:-4px}
.h span{color:#17A86B}
.sub{position:absolute;left:74px;top:360px;font:600 32px/1.3 'Inter Tight';color:#4B5563;width:900px}
.stats{position:absolute;left:72px;right:72px;top:450px;display:flex;border-top:2px solid #0B0E11;border-bottom:1px solid #E5E7EB}
.st{flex:1;padding:22px 0 20px}
.st+.st{border-left:1px solid #E5E7EB;padding-left:28px}
.st b{display:block;font:900 76px/1 'Inter Tight';letter-spacing:-3px;color:#17A86B}
.st i{display:block;font-style:normal;font:700 23px/1.25 'Inter Tight';color:#0B0E11;margin-top:10px}
.tl{position:absolute;left:72px;right:72px;top:690px}
.row{display:flex;align-items:flex-start;position:relative;padding:0 0 30px 0}
.d{width:150px;flex:none;font:700 22px/1.6 'JetBrains Mono';color:#6B7280}
.dot{position:absolute;left:164px;top:9px;width:18px;height:18px;border-radius:50%;background:#0B0E11}
.line{position:absolute;left:172px;top:27px;bottom:-9px;width:2px;background:#D1D5DB}
.row:last-child .line{display:none}
.tx{margin-left:62px}
.tx b{display:block;font:800 31px/1.2 'Inter Tight';letter-spacing:-.5px}
.tx i{display:block;font-style:normal;font:600 22px/1.35 'Inter Tight';color:#6B7280;margin-top:4px}
.row.next .d{color:#17A86B}
.row.next .dot{background:#17A86B;box-shadow:0 0 0 7px rgba(23,168,107,.18)}
.row.next .tx b{color:#17A86B}
.foot{position:absolute;left:72px;right:72px;bottom:64px;font:800 30px/1.3 'Inter Tight';letter-spacing:-.5px}
.foot span{color:#17A86B}
</style></head><body>
<img class="bg" src="file://${DIR}bg-btc.png">
<img class="logo" src="file://${BRAND}logo-official-black.png">
<div class="k">DEC 5, 2026</div>
<p class="h">Bitcoin’s quantum<br>shield is <span>being built.</span></p>
<p class="sub">What’s cooking for post-quantum Bitcoin, right now.</p>
<div class="stats">
  <div class="st"><b>9</b><i>Bitcoin developers<br>made it top priority</i></div>
  <div class="st"><b>Jan</b><i>Draft BIPs<br>due by end of month</i></div>
  <div class="st"><b>17%</b><i>F2Pool’s share of blocks,<br>ready to signal</i></div>
</div>
<div class="tl">
${steps.map(([d, t, s, next]) => `<div class="row${next ? ' next' : ''}"><div class="d">${d}</div><div class="dot"></div><div class="line"></div><div class="tx"><b>${t}</b><i>${s}</i></div></div>`).join('')}
</div>
<p class="foot">No known attacks today. <span>The fix is being built before it’s needed.</span></p>
</body></html>`;

const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
fs.mkdirSync(DIR + 'out', {recursive: true}); fs.writeFileSync(DIR + 'out/post.html', html);
await p.goto('file://' + DIR + 'out/post.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(800);
await p.screenshot({path: DIR + 'hotcoin-btc-quantum-shield.png'});
await b.close();
console.log('done');
