// "Extreme fear playbook" carousel (format inspired by data-card hook breakdowns), 4:5 1080x1350 @2x. PREVIEW: cover + 2 cards.
// Data (Dec 6, 2026): Crypto Fear & Greed Index, api.alternative.me/fng (daily, from Feb 1, 2018; Dec 6 = 8, Dec 4 = 6).
//   BTC/USDT daily closes, Binance (data-api.binance.vision). BTC close Dec 6, 2026: $45,222.30.
// Card 1 (buy once at fear <= 10, hold 1 year): 76 days at <= 10 since 2018; 40 of them have a full year of data after:
//   median +13.8%, 55% up a year later. Examples: Mar 14 2020 (8) $5,172 -> $58,968 (+1,040%); Jun 18 2022 (6) $18,971 -> $26,340
//   (+39%); Feb 6 2018 (8) $7,652 -> $3,405 (-55%).
// Card 2 ($100 every Monday since Feb 5, 2018, valued at Dec 6, 2026 close): every week 460 buys, $46,000 -> $125,841 (2.7x);
//   only fear weeks (F&G < 25) 91 buys, $9,100 -> $28,523 (3.1x); only greed weeks (F&G >= 75) 46 buys, $4,600 -> $7,801 (1.7x).
// Run: PW_PATH=$(npm root -g)/playwright node social/fear-playbook/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BRAND = DIR + '../../hotcoin-tradfi/public/brand/';
const TOTAL = 10;

// background tint steps from near-white to brand lime
const TINTS = ['#F6FAF0', '#EEF7E1', '#E5F3D2', '#DDF0C2', '#D4ECB3', '#CCE9A4', '#C4E694', '#BCE27F', '#B8F26A', '#B8F26A'];

const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;color:#0B0E11;font-family:'Inter Tight'}
.top{position:absolute;left:64px;right:64px;top:56px;display:flex;justify-content:space-between;align-items:center}
.n{font:700 26px 'JetBrains Mono';letter-spacing:1px}
.pill{font:700 19px 'JetBrains Mono';letter-spacing:3px;border:2px solid rgba(11,14,17,.35);border-radius:40px;padding:7px 18px}
.k{font:700 21px 'JetBrains Mono';letter-spacing:3px;color:rgba(11,14,17,.6)}
.h{font:900 82px/1.02 'Inter Tight';letter-spacing:-2.5px;margin-top:14px}
.h span{color:#17A86B}
.rule{height:2px;background:rgba(11,14,17,.14);margin:44px 0 38px}
.big{font:900 210px/.9 'Inter Tight';letter-spacing:-8px;color:#17A86B;margin-top:10px}
.big.dark{color:#0B0E11}
.cap{font:600 29px/1.3 'Inter Tight';color:rgba(11,14,17,.72);margin-top:12px}
.boxes{display:flex;gap:16px;margin-top:24px}
.box{flex:1;border:2px solid rgba(11,14,17,.16);border-radius:20px;padding:20px 24px;background:rgba(255,255,255,.55)}
.box b{display:block;font:900 52px 'Inter Tight';letter-spacing:-1.5px}
.box i{display:block;font-style:normal;font:600 22px 'Inter Tight';color:rgba(11,14,17,.6);margin-top:2px}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:16px}
.chip{font:700 27px 'Inter Tight';background:#fff;border-radius:40px;padding:14px 24px;box-shadow:0 1px 0 rgba(11,14,17,.08)}
.chip.g{background:#17A86B;color:#fff}.chip.r{background:#E5484D;color:#fff}
.ex{display:flex;flex-direction:column;gap:12px;margin-top:16px}
.e{background:#fff;border-radius:20px;padding:22px 26px;font:700 28px/1.3 'Inter Tight';display:flex;justify-content:space-between;align-items:center;gap:16px}
.e em{font-style:normal;font:900 32px 'Inter Tight';white-space:nowrap}
.e em.g{color:#17A86B}.e em.r{color:#E5484D}
.logo{position:absolute;right:64px;bottom:48px;height:30px}
.wrap{position:absolute;left:64px;right:64px;top:130px}
`;

const page = (tint, inner, n) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@700&display=block">
<style>${css}</style></head><body style="background:${tint}">
<div class="top"><span class="n">${n}</span><span class="pill">DEC 2026</span></div>
<div class="wrap">${inner}</div>
<img class="logo" src="file://${BRAND}logo-official-black.png">
</body></html>`;

const cover = `
  <div class="k" style="margin-top:40px">CRYPTO FEAR &amp; GREED INDEX · DEC 6</div>
  <div style="display:flex;align-items:flex-end;gap:22px;margin-top:6px">
    <div class="big" style="font-size:330px;letter-spacing:-16px;color:#E5484D">8</div>
    <div style="font:800 46px/1.05 'Inter Tight';padding-bottom:40px;color:#E5484D">/ 100<br><span style="color:#0B0E11">Extreme<br>Fear</span></div>
  </div>
  <div style="height:22px;border-radius:12px;background:linear-gradient(90deg,#E5484D,#F5A623 35%,#E8E3B0 50%,#7EC25A 70%,#17A86B);position:relative;margin-top:26px">
    <div style="position:absolute;left:8%;top:-14px;width:8px;height:50px;border-radius:4px;background:#0B0E11"></div></div>
  <div class="rule"></div>
  <p class="h" style="font-size:96px">10 ways to play<br><span>extreme fear</span></p>
  <p class="cap" style="font-size:34px;margin-top:26px">Each one tested on 8 years of real Bitcoin data. Some work. Some don't.</p>`;

const card1 = `
  <div class="k">STRATEGY</div>
  <p class="h">Buy once when fear <span>hits 10 or lower</span></p>
  <div class="rule"></div>
  <div class="k">UP ONE YEAR LATER</div>
  <div class="big dark">55%</div>
  <p class="cap">Of all days at fear 10 or lower since 2018. A coin flip, not a sure thing.</p>
  <div class="boxes"><div class="box"><b>+13.8%</b><i>Median 1-year return</i></div><div class="box"><b>76</b><i>Days at 10 or lower</i></div></div>
  <div class="rule"></div>
  <div class="k">REAL TIMES, 1 YEAR LATER</div>
  <div class="ex">
    <div class="e">Mar 14, 2020 · fear 8 · $5,172<em class="g">+1,040%</em></div>
    <div class="e">Jun 18, 2022 · fear 6 · $18,971<em class="g">+39%</em></div>
    <div class="e">Feb 6, 2018 · fear 8 · $7,652<em class="r">−55%</em></div>
  </div>`;

const card2 = `
  <div class="k">STRATEGY</div>
  <p class="h">$100 a week, <span>only when people panic</span></p>
  <div class="rule"></div>
  <div class="k">MONEY MULTIPLIED</div>
  <div class="big">3.1x</div>
  <p class="cap">Buying BTC only in weeks with fear under 25, since Feb 2018.</p>
  <div class="boxes"><div class="box"><b>$9,100</b><i>Put in, 91 weeks</i></div><div class="box"><b>$28,523</b><i>Worth today</i></div></div>
  <div class="rule"></div>
  <div class="k">SAME $100, DIFFERENT TIMING</div>
  <div class="chips"><span class="chip g">Fear weeks only 3.1x</span><span class="chip">Every week 2.7x</span><span class="chip r">Greed weeks only 1.7x</span></div>
  <div class="ex" style="margin-top:22px">
    <div class="e">Every Monday since 2018<em>$46,000 → $125,841</em></div>
  </div>`;

const slides = [[TINTS[0], cover], [TINTS[1], card1], [TINTS[2], card2]];
fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
for (const [i, [tint, inner]] of slides.entries()) {
  fs.writeFileSync(DIR + `out/p${i + 1}.html`, page(tint, inner, `${String(i + 1).padStart(2, '0')}/${TOTAL}`));
  await p.goto('file://' + DIR + `out/p${i + 1}.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.screenshot({path: DIR + `preview-${i + 1}.png`});
}
await b.close();
console.log('done');
