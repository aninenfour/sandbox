// GM Dec 8: bullish GM, Canva AI art (owner approved Canva for this GM). Bases exported from Canva design DAHdGvIli1s after
// deleting the slogan text Canva's layout step added on its own. Finish: the image as is + small official Hotcoin logo
// bottom-right (white or black per corner brightness). No text on the image, no generated logos.
// Usage (from social/gm): PW_PATH=... node custom/bull-gm-2026-12-08.mjs <n 1-4>
import fs from 'fs'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = new URL('..', import.meta.url).pathname, IN = DIR + 'inbox/dec8-bull', OUT = DIR + 'out/dec8';
fs.mkdirSync(OUT, {recursive: true});
const n = process.argv[2] || '1';
const LOGO = {'1': 'white', '2': 'white', '3': 'black', '4': 'white'}[n];
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden}</style></head><body>
<img src="${b64(`${IN}/base${n}.png`)}" style="position:absolute;inset:0;width:1080px;height:1350px">
<img src="${b64(DIR + `../../hotcoin-tradfi/public/brand/logo-official-${LOGO}.png`)}" style="position:absolute;right:56px;bottom:52px;height:30px;opacity:.92">
</body></html>`;
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForTimeout(200);
await p.screenshot({path: `${OUT}/bull${n}.jpg`, type: 'jpeg', quality: 92}); await br.close(); console.log('ok', n);
