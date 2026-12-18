// Dec 18 GM: back-view tee in the snow from the Dec 17 merch drop (social/merch-snow/gen-jdm/89.jpg, fal render,
// anonymous back view). The AI-drawn mark on the tee was inpainted out and replaced with the official
// hotcoin-tradfi/public/brand/symbol-official-white.png (tee-fixed.png). Person cutout via rembg isnet-general-use.
// Inputs in social/gm/inbox/dec18-tee/ (gitignored): tee.jpg, cut.png, tee-fixed.png, cut-fixed.png.
// Run: PW_PATH=$(npm root -g)/playwright node social/gm/custom/dec18-tee.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const IN = path.join(ROOT, 'inbox/dec18-tee');
const BRAND = path.resolve(ROOT, '../../hotcoin-tradfi/public/brand');
const OUT = path.join(ROOT, 'out/dec18');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const photo = b64(path.join(IN, 'tee-fixed.png'));
const cut = b64(path.join(IN, 'cut-fixed.png'));
const word = b64(path.join(BRAND, 'logo-official-black.png'));
const INK = '#0B0E11', GREEN = '#7EC25A', LIME = '#B8F26A';
const S = 1080 / 1024; // source to stage
const DOT = [522 * S, 405 * S]; // green dot on the tee

const css = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1080px;overflow:hidden;background:#fff;font-family:'Inter Tight',sans-serif;color:${INK}}
.st{position:relative;width:1080px;height:1080px}
.full{position:absolute;inset:0;width:1080px;height:1080px}
.mono{font-family:'JetBrains Mono',monospace}
.wm{position:absolute;height:30px}`;

const variants = {
  // A: giant "gm." sitting behind the head, lime full stop echoes the dot on the tee
  a: `<img class="full" src="${photo}">
    <div style="position:absolute;left:110px;right:0;top:-34px;text-align:center;font-weight:800;font-size:330px;letter-spacing:-18px;line-height:1">gm<span style="color:${GREEN}">.</span></div>
    <img class="full" src="${cut}">
    <img class="wm" style="left:48px;bottom:44px" src="${word}">`,
  // B: thin green line from the dot on the tee out to the edge, along the horizon; small "gm" at its end
  b: `<img class="full" src="${photo}">
    <svg class="full" viewBox="0 0 1080 1080"><line x1="${DOT[0] + 6}" y1="${DOT[1]}" x2="1080" y2="${DOT[1]}" stroke="${GREEN}" stroke-width="2.4"/></svg>
    <div style="position:absolute;right:56px;top:${DOT[1] - 150}px;font-weight:800;font-size:150px;letter-spacing:-7px;line-height:1">gm</div>
    <div class="mono" style="position:absolute;right:60px;top:${DOT[1] + 18}px;font-size:19px;font-weight:700;letter-spacing:3px;color:#5b6168">FROM THE SNOW</div>
    <img class="wm" style="left:48px;bottom:44px" src="${word}">`,
  // C: editorial line top-left, quiet and clean
  c: `<img class="full" src="${photo}">
    <div style="position:absolute;left:56px;top:56px">
      <div class="mono" style="font-size:19px;font-weight:700;letter-spacing:3px;color:#5b6168">GM · DEC 18</div>
      <div style="margin-top:18px;font-weight:800;font-size:92px;letter-spacing:-4px;line-height:.95">Stay<br>cool<span style="color:${GREEN}">.</span></div>
    </div>
    <img class="wm" style="left:56px;bottom:44px" src="${word}">`,
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
for (const [k, body] of Object.entries(variants)) {
  await page.setContent(`<html><head><style>${css}</style></head><body><div class="st">${body}</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `tee-${k}.jpg`), type: 'jpeg', quality: 92 });
}
await browser.close();
console.log('done');
