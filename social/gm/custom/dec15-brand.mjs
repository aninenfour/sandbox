// Dec 15 branded GM concepts (1:1). Backgrounds: fal nano-banana-3 (no text, no logos), in inbox/dec15-fal/.
// Logo: official Hotcoin symbol only (symbol-official-white.png / symbol-black.svg paths), never AI-drawn.
//   glass      : frosted lime "gm" letters on black + symbol with thin line
//   inflatable : black balloon "gm" on lime + black symbol with thin line
//   sunrise    : dark sea, the lime sun IS the logo dot (official 7 stroke drawn above it)
// Run: PW_PATH=$(npm root -g)/playwright node custom/dec15-brand.mjs
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const BRAND = path.resolve(ROOT, '../../hotcoin-tradfi/public/brand');
const IN = path.join(ROOT, 'inbox/dec15-fal');
const OUT = path.join(ROOT, 'out/dec15');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => 'data:image/' + (p.endsWith('png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(p).toString('base64');
const symWhite = b64(path.join(BRAND, 'symbol-official-white.png'));
// official symbol paths (from symbol-black.svg), viewBox 1.2 1.2 23.8 23.8
const STROKE = 'M2.28588 5.14427L5.12855 2.3016C6.54988 3.24916 7.97122 5.14427 12.5906 5.49962C16.842 5.82668 19.3419 3.24917 21.1186 1.94628L24.3166 5.14429L5.12855 24.3323L1.93054 21.1343L13.3012 9.76362C7.97121 10.119 4.41787 7.2763 2.28588 5.14427Z';
const DOT = 'M23.6 19.7892C23.6 22.0094 21.8001 23.8093 19.5798 23.8093C17.3595 23.8093 15.5597 22.0094 15.5597 19.7892C15.5597 17.5689 17.3595 15.769 19.5798 15.769C21.8001 15.769 23.6 17.5689 23.6 19.7892Z';

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;700;800&family=JetBrains+Mono:wght@500;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">`;
const base = `*{margin:0;padding:0;box-sizing:border-box}body{width:1080px;height:1080px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif}
.bg{position:absolute;inset:0;width:1080px;height:1080px;object-fit:cover}`;

// symbol (white PNG) + thin line from the green dot. dot centre (258,261)/328, r 58
const symLine = (X, Y, H, lineW, color = '126,194,90') => `
  <img src="${symWhite}" style="position:absolute;left:${X}px;top:${Y}px;height:${H}px">
  <div style="position:absolute;left:${X + (258 / 328) * H + (58 / 328) * H + 6}px;top:${Y + (261 / 328) * H - 1}px;width:${lineW}px;height:2px;background:linear-gradient(90deg,rgb(${color}),rgba(${color},.15))"></div>`;
// black symbol (official SVG paths) + line, for the lime background
const symLineBlack = (X, Y, H, lineW) => {
  const s = H / 23.8, dx = (19.58 - 1.2) * s, dy = (19.79 - 1.2) * s, r = 4.02 * s;
  return `<svg viewBox="1.2 1.2 23.8 23.8" style="position:absolute;left:${X}px;top:${Y}px;width:${H}px;height:${H}px"><path d="${STROKE}" fill="#0B0E11"/><path d="${DOT}" fill="#0B0E11"/></svg>
  <div style="position:absolute;left:${X + dx + r + 6}px;top:${Y + dy - 1}px;width:${lineW}px;height:2px;background:linear-gradient(90deg,#0B0E11,rgba(11,14,17,.12))"></div>`;
};

const pages = {
  glass: `<img class="bg" src="${b64(path.join(IN, 'glass.jpg'))}">
    ${symLine(80, 80, 60, 860)}
    <div style="position:absolute;left:80px;bottom:84px;font-family:'Instrument Serif';font-style:italic;font-size:64px;color:#fff;letter-spacing:-.5px">clear head, <span style="color:#B8F26A">green day.</span></div>`,
  inflatable: `<img class="bg" src="${b64(path.join(IN, 'inflatable.jpg'))}">
    ${symLineBlack(80, 80, 60, 860)}
    <div style="position:absolute;left:80px;bottom:84px;font-weight:800;font-size:60px;color:#0B0E11;letter-spacing:-1.5px">Pump the morning.</div>`,
  sunrise: (() => {
    // sun disc measured at (1212,1205) r 60.5 in the 2048px image -> (639,635) r 32 at 1080
    const cx = 639, cy = 635, r = 32, s = r / 4.02, X = cx - (19.58 - 1.2) * s, Y = cy - (19.79 - 1.2) * s, W = 23.8 * s;
    return `<img class="bg" src="${b64(path.join(IN, 'sunrise.jpg'))}">
    <svg viewBox="1.2 1.2 23.8 23.8" style="position:absolute;left:${X}px;top:${Y}px;width:${W}px;height:${W}px;filter:drop-shadow(0 0 18px rgba(184,242,106,.35))"><path d="${STROKE}" fill="#fff"/></svg>
    <div style="position:absolute;left:0;right:0;top:150px;text-align:center;font-weight:800;font-size:132px;color:#fff;letter-spacing:-4px">gm</div>
    <div style="position:absolute;left:0;right:0;top:318px;text-align:center;font-family:'Instrument Serif';font-style:italic;font-size:48px;color:rgba(255,255,255,.82)">the dot rises <span style="color:#B8F26A">again.</span></div>`;
  })(),
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
for (const [name, body] of Object.entries(pages)) {
  await page.setContent(`<!doctype html><html><head>${FONTS}<style>${base}</style></head><body>${body}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `brand-${name}.jpg`), type: 'jpeg', quality: 92 });
  console.log('ok', name);
}
await browser.close();
