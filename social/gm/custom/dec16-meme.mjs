// Dec 16 GM, memeable morning-boost set (1:1), same look as dec15-meme.mjs. Backgrounds: fal google/nano-banana-3 (no text / logos),
// inbox/dec16-meme/{raccoon,sloth}.jpg (shiba and corgi rejected: anatomy / three-stripe tracksuit). Overlay: official symbol + thin line from the green dot only, no copy.
// Run: PW_PATH=$(npm root -g)/playwright node custom/dec16-meme.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BRAND = path.resolve(ROOT, '../../hotcoin-tradfi/public/brand');
const IN = path.join(ROOT, 'inbox/dec16-meme');
const OUT = path.join(ROOT, 'out/dec16');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => 'data:image/' + (p.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(p).toString('base64');
const sym = b64(path.join(BRAND, 'symbol-official-white.png'));

// symbol + line; dot centre (258,261)/328, r 58. edge: 'top' | 'bottom'
const H = 60, X = 64;
const STROKE = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const DOT = 'M23.6 19.7892C23.6 22.0094 21.8001 23.8093 19.5798 23.8093C17.3595 23.8093 15.5597 22.0094 15.5597 19.7892C15.5597 17.5689 17.3595 15.769 19.5798 15.769C21.8001 15.769 23.6 17.5689 23.6 19.7892Z';
const mark = (edge, m = 64, ink = 'white') => {
  const Y = edge === 'top' ? m : 1080 - m - H;
  if (ink === 'black') { const s = H / 23.8, dx = (19.58 - 1.2) * s, dy = (19.79 - 1.2) * s, r = 4.02 * s;
    return `<svg viewBox="1.2 1.2 23.8 23.8" style="position:absolute;left:${X}px;top:${Y}px;width:${H}px;height:${H}px"><path d="${STROKE}" fill="#0B0E11"/><path d="${DOT}" fill="#7EC25A"/></svg>
  <div style="position:absolute;left:${X + dx + r + 6}px;top:${Y + dy - 1}px;width:${1080 - X * 2 - H - 6}px;height:2px;background:linear-gradient(90deg,#7EC25A,rgba(126,194,90,.2))"></div>`; }
  return `<img src="${sym}" style="position:absolute;left:${X}px;top:${Y}px;height:${H}px;filter:drop-shadow(0 2px 10px rgba(0,0,0,.35))">
  <div style="position:absolute;left:${X + (316 / 328) * H + 6}px;top:${Y + (261 / 328) * H - 1}px;width:${1080 - X * 2 - H - 6}px;height:2px;background:linear-gradient(90deg,#7EC25A,rgba(126,194,90,.2));box-shadow:0 1px 6px rgba(0,0,0,.25)"></div>`;
};
const shots = { raccoon: ['top', 64, 'black'], sloth: ['bottom', 36, 'white'] };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
for (const [name, [edge, m, ink]] of Object.entries(shots)) {
  await page.setContent(`<!doctype html><html><head><style>*{margin:0;padding:0}body{width:1080px;height:1080px;overflow:hidden;position:relative}
    .bg{position:absolute;inset:0;width:1080px;height:1080px;object-fit:cover}</style></head><body>
    <img class="bg" src="${b64(path.join(IN, name + '.jpg'))}">${mark(edge, m, ink)}</body></html>`, { waitUntil: 'load' });
  await page.screenshot({ path: path.join(OUT, `dec16-meme-${name}.jpg`), type: 'jpeg', quality: 92 });
  console.log('ok', name);
}
await browser.close();
