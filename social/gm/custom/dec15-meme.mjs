// Dec 15 GM, memeable morning-boost set (1:1). Backgrounds: fal google/nano-banana-3 (no text / logos),
// inbox/dec15-meme/{dog,cat,frog,capy}.jpg. Overlay: official symbol + thin line from the green dot only, no copy.
// Run: PW_PATH=$(npm root -g)/playwright node custom/dec15-meme.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BRAND = path.resolve(ROOT, '../../hotcoin-tradfi/public/brand');
const IN = path.join(ROOT, 'inbox/dec15-meme');
const OUT = path.join(ROOT, 'out/dec15');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => 'data:image/' + (p.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(p).toString('base64');
const sym = b64(path.join(BRAND, 'symbol-official-white.png'));

// symbol + line; dot centre (258,261)/328, r 58. edge: 'top' | 'bottom'
const H = 60, X = 64;
const mark = (edge, m = 64) => {
  const Y = edge === 'top' ? m : 1080 - m - H;
  return `<img src="${sym}" style="position:absolute;left:${X}px;top:${Y}px;height:${H}px;filter:drop-shadow(0 2px 10px rgba(0,0,0,.35))">
  <div style="position:absolute;left:${X + (316 / 328) * H + 6}px;top:${Y + (261 / 328) * H - 1}px;width:${1080 - X * 2 - H - 6}px;height:2px;background:linear-gradient(90deg,#7EC25A,rgba(126,194,90,.2));box-shadow:0 1px 6px rgba(0,0,0,.25)"></div>`;
};
const shots = { dog: ['bottom', 40], cat: ['bottom', 64], frog: ['top', 64], capy: ['top', 64] };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
for (const [name, [edge, m]] of Object.entries(shots)) {
  await page.setContent(`<!doctype html><html><head><style>*{margin:0;padding:0}body{width:1080px;height:1080px;overflow:hidden;position:relative}
    .bg{position:absolute;inset:0;width:1080px;height:1080px;object-fit:cover}</style></head><body>
    <img class="bg" src="${b64(path.join(IN, name + '.jpg'))}">${mark(edge, m)}</body></html>`, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(OUT, `meme-${name}.jpg`), type: 'jpeg', quality: 92 });
  console.log('ok', name);
}
await browser.close();
