// "January / the entire year / December" kitten meme, relabelled for trading (Dec 17, 2026).
// Base image supplied by the user; right-hand text panels repainted with our labels. -45% ROI is a joke about manual trading, not data.
// Run: PW_PATH=$(npm root -g)/playwright node social/memes-dec/kitten.mjs <base.jpg> <out.png>
import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const [SRC, OUT] = process.argv.slice(2);
const img = 'data:image/jpeg;base64,' + fs.readFileSync(SRC).toString('base64');
const W = 1170, H = 1415, X = 643;
const panel = (y0, y1, bg, inner) => `<div style="position:absolute;left:${X}px;top:${y0}px;width:${W - X}px;height:${y1 - y0}px;background:${bg};display:grid;place-items:center;text-align:center;padding:0 30px">${inner}</div>`;
const html = `<html><head><style>@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@500;600;700&display=block');
body{margin:0;width:${W}px;height:${H}px;position:relative;font-family:'Noto Sans',sans-serif}</style></head><body>
<img src="${img}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px">
${panel(0, 417, '#fff', '<div style="font:600 76px/1.1 Noto Sans;color:#0B0E11">January</div>')}
${panel(417, 951, '#000', '<div style="font:500 62px/1.2 Noto Sans;color:#fff">Trading the<br>entire year</div>')}
${panel(951, H, '#fff', '<div><div style="font:600 76px/1.1 Noto Sans;color:#0B0E11">December</div><div style="font:700 60px/1.1 Noto Sans;color:#E5484D;margin-top:18px">-45% ROI</div></div>')}
</body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: OUT }); await b.close(); console.log('ok');
