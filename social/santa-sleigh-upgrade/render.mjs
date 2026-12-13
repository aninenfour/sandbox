// "Santa finally upgraded his sleigh" (Dec 13, 2026): 2 images generated with fal google/nano-banana-3 ($0.089 for both),
// film-photo prompt, lime OG-wedge supercar with no badges, green Santa on a snowy roof. Upscaled to 1080x1350 with a caption
// in the same style as the December hedgehog meme. Inspired by a competitor's Christmas reel; our own scene, never named in copy.
// Run: PW_PATH=$(npm root -g)/playwright node social/santa-sleigh-upgrade/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const CAPTION = 'Santa finally upgraded<br>his sleigh';
fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
for (const k of ['a', 'b']) {
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=TikTok+Sans:wght@600&display=block">
<style>*{margin:0;padding:0}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover}
.cap{position:absolute;left:0;right:0;top:${k === 'a' ? 96 : 64}px;text-align:center;font:600 68px/1.12 'TikTok Sans';color:#fff;
  -webkit-text-stroke:7px #000;paint-order:stroke fill;letter-spacing:-0.3px}
</style></head><body><img class="bg" src="../gen/${k}.jpg"><div class="cap">${CAPTION}</div></body></html>`;
  fs.writeFileSync(DIR + `out/${k}.html`, html);
  const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
  await p.goto('file://' + DIR + `out/${k}.html`, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({path: DIR + `hotcoin-santa-sleigh-upgrade-${k}.jpg`, type: 'jpeg', quality: 92});
  await p.close();
}
await b.close();
console.log('ok');
