// Santa chimney meme, no caption, with a Hotcoin decal on the car (Dec 13, 2026).
// Base images: gen/a.jpg, gen/b.jpg (fal google/nano-banana-3, see render.mjs). Decal is the official black logo
// (hotcoin-tradfi/public/brand/logo-official-black.png) laid on the door with rotate/skew and multiply blend so the
// paint shading and grain show through like a real vinyl sticker.
// Run: PW_PATH=$(npm root -g)/playwright node social/santa-chimney/render-sticker.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const LOGO = DIR + '../../hotcoin-tradfi/public/brand/logo-official-black.png';
// cx, cy: decal centre in 1080x1350 space; w: decal width; rot: degrees; skew: degrees (follows panel perspective)
const SPOT = {
  a: {cx: 492, cy: 662, w: 190, rot: 35, skew: 0},
  b: {cx: 410, cy: 522, w: 170, rot: 19, skew: 0},
};
fs.mkdirSync(DIR + 'out', {recursive: true});
const b = await chromium.launch();
for (const [k, s] of Object.entries(SPOT)) {
  const h = s.w * 328 / 2003;
  const html = `<!doctype html><html><head><meta charset="utf-8">
<style>*{margin:0;padding:0}body{width:1080px;height:1350px;position:relative;overflow:hidden;background:#000}
.bg{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover}
.decal{position:absolute;left:${s.cx - s.w / 2}px;top:${s.cy - h / 2}px;width:${s.w}px;height:${h}px;
  transform:rotate(${s.rot}deg) skewX(${s.skew}deg);mix-blend-mode:multiply;opacity:.88;filter:blur(.35px)}
</style></head><body><img class="bg" src="../gen/${k}.jpg"><img class="decal" src="file://${LOGO}"></body></html>`;
  fs.writeFileSync(DIR + `out/sticker-${k}.html`, html);
  const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
  await p.goto('file://' + DIR + `out/sticker-${k}.html`, {waitUntil: 'networkidle'});
  await p.waitForTimeout(200);
  await p.screenshot({path: DIR + `hotcoin-santa-chimney-sticker-${k}.jpg`, type: 'jpeg', quality: 93});
  await p.close();
}
await b.close();
console.log('ok');
