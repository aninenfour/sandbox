// Santa hedgehog meme (Dec 13, 2026): 2 images generated with fal google/nano-banana-3 (4:5, 1K, $0.089 for both),
// upscaled to 1080x1350. Caption in the same style as the December hedgehog meme (TikTok Sans 600, white, black outline)
// and a small Hotcoin logo wrapped on the mug (cylinder strips, multiply blend), as in social/hedgehog-december.
// Run: PW_PATH=$(npm root -g)/playwright node social/santa-hedgehog/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BR = 'file://' + DIR + '../../hotcoin-tradfi/public/brand/';
const K = 1080 / 895; // generated images are 895x1120
const CAPTION = 'Santa checking who\'s been<br>naughty with leverage';
// mug geometry in generated-image px: body centre x, radius, logo centre y, printed arc width
const SET = [
  {src: 'gen/a.jpg', out: 'hotcoin-santa-naughty-list-a', mug: {cx: 296, r: 29, cy: 711, arcW: 46}},
  {src: 'gen/b.jpg', out: 'hotcoin-santa-naughty-list-b', mug: {cx: 295, r: 35, cy: 694, arcW: 54}},
];

const page = (s) => {
  const M = {cx: s.mug.cx * K, r: s.mug.r * K, cy: s.mug.cy * K, arcW: s.mug.arcW * K, ellipse: 0.13};
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=TikTok+Sans:wght@600&display=block">
<style>*{margin:0;padding:0}body{width:1080px;height:1350px;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;width:1080px;height:1350px}
.cap{position:absolute;left:0;right:0;top:96px;text-align:center;font:600 64px/1.12 'TikTok Sans';color:#fff;
  -webkit-text-stroke:7px #000;paint-order:stroke fill;letter-spacing:-0.3px}
canvas{position:absolute;left:0;top:0;mix-blend-mode:multiply;opacity:.8;filter:blur(.6px)}
</style></head><body>
<img class="bg" src="../${s.src}">
<canvas id="c" width="1080" height="1350"></canvas>
<div class="cap">${CAPTION}</div>
<script>
const M = ${JSON.stringify(M)};
const logo = new Image();
logo.onload = () => {
  const c = document.getElementById('c').getContext('2d');
  const sw = logo.width, sh = logo.height, h = M.arcW * sh / sw;
  const half = M.r * Math.sin((M.arcW / 2) / M.r);
  for (let u = -Math.ceil(half); u <= Math.ceil(half); u += 0.5) {
    const th = Math.asin(Math.max(-1, Math.min(1, u / M.r)));
    const sx = (M.r * th + M.arcW / 2) / M.arcW * sw;
    if (sx < 0 || sx >= sw) continue;
    const dy = M.cy - h / 2 + M.ellipse * M.r * (Math.cos(th) - 1);
    c.globalAlpha = 0.75 + 0.25 * Math.cos(th);
    c.drawImage(logo, sx, 0, Math.max(1, sw / M.arcW * 0.5 / Math.max(.2, Math.cos(th))), sh, M.cx + u, dy, 0.6, h);
  }
  document.title = 'ready';
};
logo.src = '${BR}logo-official-black.png';
</script></body></html>`;
};

fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
for (const s of SET) {
  fs.writeFileSync(DIR + `out/${s.out}.html`, page(s));
  const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
  await p.goto('file://' + DIR + `out/${s.out}.html`, {waitUntil: 'networkidle'});
  await p.waitForFunction(() => document.title === 'ready');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({path: DIR + `${s.out}.jpg`, type: 'jpeg', quality: 92});
  await p.close();
}
await b.close();
console.log('ok');
