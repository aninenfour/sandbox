// Hedgehog meme edit: caption changed to "The feeling of trading in December" and a small Hotcoin logo printed on the mug.
// original.jpg = the team's image (1088x1344). clean.png = the same image with the old caption removed (text pixels masked
// and filled from the surrounding smoke). Caption re-set in TikTok Sans 600 (Google Fonts), white with a black outline.
// Mug logo: hotcoin-tradfi/public/brand/logo-official-black.png wrapped around the mug as a cylinder (canvas strips),
// blended with multiply so it takes the mug's own light and shading.
// Run: PW_PATH=$(npm root -g)/playwright node social/hedgehog-december/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const BR = 'file://' + DIR + '../../hotcoin-tradfi/public/brand/';

// mug geometry in image px: body centre x, body radius, logo centre y, printed (arc) width of the logo
const MUG = {cx: 517, r: 72, cy: 1012, arcW: 96, ellipse: 0.14};

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=TikTok+Sans:wght@600&display=block">
<style>*{margin:0;padding:0}body{width:1088px;height:1344px;position:relative;overflow:hidden}
.bg{position:absolute;inset:0;width:1088px;height:1344px}
.cap{position:absolute;left:0;right:0;top:104px;text-align:center;font:600 66px/1.12 'TikTok Sans';color:#fff;
  -webkit-text-stroke:7px #000;paint-order:stroke fill;letter-spacing:-0.3px}
canvas{position:absolute;left:0;top:0;mix-blend-mode:multiply;opacity:.78;filter:blur(.85px)}
</style></head><body>
<img class="bg" src="clean.png">
<canvas id="c" width="1088" height="1344"></canvas>
<div class="cap">The feeling of trading in<br>December</div>
<script>
const M = ${JSON.stringify(MUG)};
const logo = new Image();
logo.onload = () => {
  const c = document.getElementById('c').getContext('2d');
  const sw = logo.width, sh = logo.height;
  const h = M.arcW * sh / sw;                 // printed height
  const half = M.r * Math.sin((M.arcW / 2) / M.r); // projected half width
  for (let u = -Math.ceil(half); u <= Math.ceil(half); u += 0.5) {
    const th = Math.asin(Math.max(-1, Math.min(1, u / M.r)));
    const s = M.r * th;                       // arc position
    const sx = (s + M.arcW / 2) / M.arcW * sw;
    if (sx < 0 || sx >= sw) continue;
    const dy = M.cy - h / 2 - M.ellipse * M.r * (1 - Math.cos(th)) * -1 * 0 + M.ellipse * M.r * Math.cos(th) - M.ellipse * M.r;
    c.globalAlpha = 0.75 + 0.25 * Math.cos(th); // ink fades a little as the surface turns away
    c.drawImage(logo, sx, 0, Math.max(1, sw / M.arcW * 0.5 / Math.max(.2, Math.cos(th))), sh, M.cx + u, dy, 0.6, h);
  }
  document.title = 'ready';
};
logo.src = '${BR}logo-official-black.png';
</script></body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/edit.html', html);
fs.copyFileSync(DIR + 'clean.png', DIR + 'out/clean.png');
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1088, height: 1344}, deviceScaleFactor: 1});
await p.goto('file://' + DIR + 'out/edit.html', {waitUntil: 'networkidle'});
await p.waitForFunction(() => document.title === 'ready');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
await p.screenshot({path: DIR + 'hotcoin-december-trading.png'});
await b.close();
console.log('ok');
