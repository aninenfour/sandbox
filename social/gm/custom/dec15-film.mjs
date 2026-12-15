// Dec 15 GM, film-photo set (1:1). Backgrounds: fal google/nano-banana-3, prompted as candid 35mm film shots,
// no text / logos / faces. inbox/dec15-film/{window-clean,street,mug,subway}.jpg
// window-clean.jpg = window.jpg with a faint laptop-lid logo painted out (PIL clone patch).
// Overlay: "gm" + one serif line, official symbol (symbol-official-white.png) with thin line from the green dot.
// Run: PW_PATH=$(npm root -g)/playwright node custom/dec15-film.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BRAND = path.resolve(ROOT, '../../hotcoin-tradfi/public/brand');
const IN = path.join(ROOT, 'inbox/dec15-film');
const OUT = path.join(ROOT, 'out/dec15');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => 'data:image/' + (p.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(p).toString('base64');
const sym = b64(path.join(BRAND, 'symbol-official-white.png'));

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">`;
const css = `*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif;background:#07090A}
.bg{position:absolute;inset:0;width:1080px;height:1080px;object-fit:cover}
.scrim-t{position:absolute;left:0;right:0;top:0;height:460px;background:linear-gradient(rgba(7,9,10,.72),rgba(7,9,10,0))}
.scrim-b{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(rgba(7,9,10,0),rgba(7,9,10,.7))}
.gm{font-weight:800;font-size:124px;line-height:.9;color:#fff;letter-spacing:-4px}
.line{font-family:'Instrument Serif';font-style:italic;font-size:50px;line-height:1.1;color:rgba(255,255,255,.9);margin-top:18px}
.line em{color:#B8F26A;font-style:italic}`;

// symbol bottom-left + thin line to the right. dot centre (258,261)/328, r 58
const H = 56, X = 72, Y = 1080 - 72 - H;
const symLine = `<img src="${sym}" style="position:absolute;left:${X}px;top:${Y}px;height:${H}px">
  <div style="position:absolute;left:${X + (316 / 328) * H + 6}px;top:${Y + (261 / 328) * H - 1}px;width:${1080 - X * 2 - H}px;height:2px;background:linear-gradient(90deg,#7EC25A,rgba(126,194,90,.15))"></div>`;

const shots = {
  window: ['window-clean.jpg', 'top:80px;right:72px;text-align:right', 'the city is still asleep.<br><em>you are not.</em>'],
  street: ['street.jpg', 'top:80px;left:72px', 'green light.<br><em>go.</em>'],
  mug: ['mug.jpg', 'top:80px;left:72px', 'first sip,<br><em>then charts.</em>'],
  subway: ['subway.jpg', 'top:80px;left:72px', 'everything moves.<br><em>you stay calm.</em>'],
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
for (const [name, [file, pos, line]] of Object.entries(shots)) {
  await page.setContent(`<!doctype html><html><head>${FONTS}<style>${css}</style></head><body>
    <img class="bg" src="${b64(path.join(IN, file))}"><div class="scrim-t"></div><div class="scrim-b"></div>
    <div style="position:absolute;${pos}"><div class="gm">gm</div><div class="line">${line}</div></div>
    ${symLine}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `film-${name}.jpg`), type: 'jpeg', quality: 92 });
  console.log('ok', name);
}
await browser.close();
