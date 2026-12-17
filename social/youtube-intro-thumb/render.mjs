// Thumbnails for the "What is Hotcoin?" YouTube intro (Dec 17, 2026), 1280x720 @2x.
// Art: Ronaldinho campaign render (Hotcoin 9th anniversary, ig-news anniv9 assets); Joe frame from the Why Scripted interview (HK Web3 Festival 2026).
// Facts: 8.1M+ users, founded 2017 (Hotcoin Deck 2026 EN).
// Run: PW_PATH=$(npm root -g)/playwright node social/youtube-intro-thumb/render.mjs
import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const PUB = DIR + '../../hotcoin-tradfi/public/';
const u = p => 'file://' + p;
const css = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=JetBrains+Mono:wght@700&family=Instrument+Serif:ital@1&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1280px;height:720px;overflow:hidden;position:relative;background:#07090A;font-family:'Inter Tight',sans-serif;color:#F4F5F2}
.logo{position:absolute;left:64px;top:56px;height:44px}
h1{position:absolute;left:60px;top:150px;font-weight:900;font-size:138px;line-height:.9;letter-spacing:-5px;text-transform:uppercase}
h1 em{font-style:normal;color:#B8F26A}
.chip{position:absolute;left:64px;bottom:62px;font:700 34px 'JetBrains Mono';background:#B8F26A;color:#07090A;padding:14px 22px;border-radius:12px}`;
const A = `<style>${css}
.glow{position:absolute;right:-120px;top:-60px;width:900px;height:900px;background:radial-gradient(closest-side,rgba(126,194,90,.45),rgba(7,9,10,0))}
.hero{position:absolute;right:-70px;bottom:-170px;height:900px}</style>
<div class=glow></div><img class=hero src="${u(PUB + 'intro/img/r10_glass_symbol_1x1.png')}">
<img class=logo src="${u(PUB + 'brand/logo-official-white.png')}">
<h1>What is<br><em>Hotcoin?</em></h1><div class=chip>8.1M TRADERS · SINCE 2017</div>`;
const B = `<style>${css}
.ph{position:absolute;right:0;top:0;width:620px;height:720px;background:url(${u(DIR + 'joe.png')}) 50% 2%/110% auto no-repeat}
.fade{position:absolute;right:360px;top:0;width:280px;height:720px;background:linear-gradient(90deg,#07090A,rgba(7,9,10,0))}
.q{position:absolute;left:64px;bottom:150px;font:italic 46px 'Instrument Serif';color:#B8F26A}</style>
<div class=ph></div><div class=fade></div>
<img class=logo src="${u(PUB + 'brand/logo-official-white.png')}">
<h1>What is<br><em>Hotcoin?</em></h1><div class=chip>9 YEARS IN 5 MINUTES</div>`;
const fs = require('fs');
const b = await chromium.launch({args: ['--allow-file-access-from-files']});
const p = await b.newPage({viewport: {width: 1280, height: 720}, deviceScaleFactor: 2});
for (const [n, h] of [['a-ronaldinho', A], ['b-joe', B]]) {
  fs.writeFileSync(`${DIR}_${n}.html`, h);
  await p.goto(u(`${DIR}_${n}.html`), {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({path: `${DIR}thumb-${n}.png`});
}
await b.close();
for (const n of ['a-ronaldinho', 'b-joe']) fs.unlinkSync(`${DIR}_${n}.html`);
