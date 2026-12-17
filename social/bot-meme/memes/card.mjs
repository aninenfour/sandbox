// Renders the polaroid photo for the T-1000 meme: a green ROI card (square-ish, 600x610).
import { createRequire } from 'module'; const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW_PATH || 'playwright');
const out = process.argv[2];
const html = `<html><head><style>@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=JetBrains+Mono:wght@700&display=block');
body{margin:0;width:600px;height:610px;background:linear-gradient(160deg,#10301c,#07140c 60%,#0B0E11);font-family:'Inter Tight';color:#fff;overflow:hidden;position:relative}
</style></head><body>
<div style="position:absolute;left:44px;top:40px;font:700 58px 'JetBrains Mono';color:#7EC25A;letter-spacing:3px">ROI</div>
<div style="position:absolute;left:0;right:0;text-align:center;top:112px;font:900 156px/1 'Inter Tight';color:#17E58A;letter-spacing:-5px;text-shadow:0 0 40px rgba(23,229,138,.6)">+450%</div>
<svg style="position:absolute;left:0;top:300px" width="600" height="310"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17E58A" stop-opacity=".55"/><stop offset="1" stop-color="#17E58A" stop-opacity="0"/></linearGradient></defs>
<path d="M0,270 L60,250 L110,262 L170,220 L220,232 L280,180 L330,196 L390,120 L440,140 L500,60 L560,30 L600,10 L600,310 L0,310Z" fill="url(#g)"/>
<path d="M0,270 L60,250 L110,262 L170,220 L220,232 L280,180 L330,196 L390,120 L440,140 L500,60 L560,30 L600,10" fill="none" stroke="#17E58A" stroke-width="12" stroke-linejoin="round"/></svg>
</body></html>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 610 } });
await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out }); await b.close();
