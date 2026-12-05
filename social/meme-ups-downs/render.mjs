// "Your reds & greens will open doors" meme, 4:5 (1080x1350 @2x).
// Concept: a trending meme format (selfie stare + white card, "your ups & downs will open doors", a wave chart that
//   matches a key's teeth). Our version is drawn from scratch in code: candlesticks instead of a wave, and the key's
//   teeth are the same candles. No art copied from the reference.
// Photo: Unsplash 8frruN2Ugtg (man in a hood and sunglasses, by Black Scorpion Music), Unsplash License, logged in
//   hotcoin-tradfi/FOOTAGE_CREDITS.md. Face mostly covered by sunglasses; no endorsement implied.
// Run: PW_PATH=$(npm root -g)/playwright node social/meme-ups-downs/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const G = '#17A86B', R = '#E5484D';

// One candle series, used for both the chart and the key's teeth.
const closes = [50, 64, 52, 70, 57, 49, 66, 74, 60, 78, 68, 84, 72, 90];
const candles = closes.slice(1).map((c, i) => {
  const o = closes[i];
  return {o, c, h: Math.max(o, c) + 4 + (i % 3) * 2, l: Math.min(o, c) - 4 - ((i + 1) % 3) * 2};
});
const vMin = Math.min(...candles.map(k => k.l)), vMax = Math.max(...candles.map(k => k.h));

function chart(w, h) {
  const step = (w - 40) / candles.length, bw = step * 0.56;
  const y = v => h - 14 - (v - vMin) / (vMax - vMin) * (h - 28);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
  s += `<path d="M6 4 V${h - 4} H${w - 4}" fill="none" stroke="#0B0E11" stroke-width="2.5" stroke-linecap="round"/>`;
  s += `<rect x="8" y="${h - 12}" width="${w - 14}" height="8" fill="#e9e9e6"/>`;
  candles.forEach((k, i) => {
    const x = 30 + i * step, col = k.c >= k.o ? G : R;
    s += `<line x1="${x}" x2="${x}" y1="${y(k.h)}" y2="${y(k.l)}" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<rect x="${x - bw / 2}" y="${y(Math.max(k.o, k.c))}" width="${bw}" height="${Math.max(4, Math.abs(y(k.o) - y(k.c)))}" rx="2" fill="${col}"/>`;
  });
  return s + '</svg>';
}

function key(w, h) {
  // Bow (round head) on the left, blade to the right. The blade's teeth hang down and follow the candles.
  const bladeX0 = 170, bladeX1 = w - 36, top = 64, bot = 104;
  const step = (bladeX1 - 24 - bladeX0) / candles.length, bw = step * 0.92;
  const depth = v => 10 + (v - vMin) / (vMax - vMin) * 58;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
  // teeth first so the blade edge sits on top
  candles.forEach((k, i) => {
    const x = bladeX0 + 20 + i * step, col = k.c >= k.o ? G : R;
    const d1 = depth(Math.max(k.o, k.c)), d0 = depth(Math.min(k.o, k.c));
    s += `<line x1="${x}" x2="${x}" y1="${bot}" y2="${bot + d1 + 12}" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<rect x="${x - bw / 2}" y="${bot - 2}" width="${bw}" height="${d1 + 2}" fill="${col}" stroke="#0B0E11" stroke-width="1.5"/>`;
  });
  s += `<path d="M${bladeX0} ${top} H${bladeX1} L${w - 6} ${(top + bot) / 2} L${bladeX1} ${bot} H${bladeX0} Z" fill="#dedfdc" stroke="#0B0E11" stroke-width="2.5" stroke-linejoin="round"/>`;
  s += `<line x1="${bladeX0 + 10}" x2="${bladeX1 - 10}" y1="${(top + bot) / 2 - 4}" y2="${(top + bot) / 2 - 4}" stroke="#b9bab6" stroke-width="3" stroke-linecap="round"/>`;
  s += `<circle cx="96" cy="${(top + bot) / 2}" r="82" fill="#dedfdc" stroke="#0B0E11" stroke-width="2.5"/>`;
  s += `<circle cx="66" cy="${(top + bot) / 2}" r="18" fill="#ffffff" stroke="#0B0E11" stroke-width="2.5"/>`;
  return s + '</svg>';
}

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800&family=JetBrains+Mono:wght@600;700&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:#14181a}
.photo{position:absolute;left:-330px;top:-330px;width:1440px}
.card{position:absolute;left:520px;top:330px;width:520px;height:700px;background:#fbfbf9;box-shadow:0 30px 70px rgba(0,0,0,.45);
 display:flex;flex-direction:column;align-items:center;padding:64px 34px 0}
.t{font:800 31px 'Inter Tight';letter-spacing:2.5px;color:#0B0E11;text-align:center}
.lab{align-self:flex-start;margin:6px 0 0 24px;font:700 14px 'JetBrains Mono';letter-spacing:2px;color:#9a9b98}
.gap{height:58px}
.sig{position:absolute;left:0;right:0;bottom:26px;text-align:center;font:700 13px 'JetBrains Mono';letter-spacing:1px;color:#8a8b88}
</style></head><body>
<img class="photo" src="file://${DIR}guy.jpg">
<div class="card">
 <p class="t">YOUR REDS &amp; GREENS</p>
 <div style="height:30px"></div>
 ${chart(440, 150)}
 <p class="lab">PNL</p>
 <div class="gap"></div>
 <p class="t">WILL OPEN DOORS</p>
 <div style="height:28px"></div>
 ${key(450, 200)}
 <p class="sig">@HotcoinGlobal</p>
</div>
</body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/meme.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.goto('file://' + DIR + 'out/meme.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(800);
await p.screenshot({path: DIR + 'hotcoin-meme-reds-greens.png'});
await b.close();
console.log('done');
