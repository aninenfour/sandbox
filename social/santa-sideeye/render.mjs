// Santa side-eye meme: real photo by Jamie Street (Unsplash duJvseqfcPQ, Unsplash License), cropped 4:5,
// caption in the same style as the December hedgehog meme (TikTok Sans 600, white, black outline).
// Run: PW_PATH=$(npm root -g)/playwright node social/santa-sideeye/render.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=TikTok+Sans:wght@600&display=block">
<style>*{margin:0;padding:0}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:#000}
.bg{position:absolute;left:0;top:-40px;width:1080px;height:1454px;object-fit:cover}
.cap{position:absolute;left:0;right:0;top:92px;text-align:center;font:600 66px/1.12 'TikTok Sans';color:#fff;
  -webkit-text-stroke:7px #000;paint-order:stroke fill;letter-spacing:-0.3px}
</style></head><body><img class="bg" src="../photo.jpg"><div class="cap">Santa checking who's been<br>naughty with leverage</div></body></html>`;
fs.mkdirSync(DIR + 'out', {recursive: true});
fs.writeFileSync(DIR + 'out/edit.html', html);
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
await p.goto('file://' + DIR + 'out/edit.html', {waitUntil: 'networkidle'});
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
await p.screenshot({path: DIR + 'hotcoin-santa-sideeye.jpg', type: 'jpeg', quality: 92});
await b.close();
console.log('ok');
