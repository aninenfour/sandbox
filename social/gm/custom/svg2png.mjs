// Rasterize an official SVG mark to a transparent PNG at a given size (no redrawing). Usage: node custom/svg2png.mjs <in.svg> <out.png> <px>
import fs from 'fs'; import {createRequire} from 'module';
const require = createRequire(import.meta.url); const {chromium} = require(process.env.PW_PATH || 'playwright');
const [src, dst, px = '1200'] = process.argv.slice(2);
const svg = 'data:image/svg+xml;base64,' + fs.readFileSync(src).toString('base64');
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: +px, height: +px}});
await p.setContent(`<html><body style="margin:0;background:transparent"><img src="${svg}" style="width:${px}px;height:${px}px;display:block"></body></html>`);
await p.screenshot({path: dst, omitBackground: true}); await br.close(); console.log('ok', dst);
