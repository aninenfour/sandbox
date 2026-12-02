// New perpetual futures, Dec 2, 2026: one English poster for 5 markets (merges the team's VANA/BTR post and the
// YINN/LIN/APD post whose art was in Vietnamese). Frame, logo, title and coin badges are taken from the team's own
// approved posters (src/bg.png = poster 1 with the pedestal area cleared; src/<ticker>.png = badge crops); the
// pedestal and labels are redrawn here. Leverage per market from the team's captions: VANA 50x, BTR 10x, YINN 25x,
// LIN 20x, APD 20x. Trading opens Dec 2: VANA, BTR 20:00; YINN, LIN, APD 21:00 (UTC+8).
// Run: PW_PATH=$(npm root -g)/playwright node social/futures-2026-12-02/render.mjs -> out/futures-dec2-en.png (2400x2400)
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname);
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(`${DIR}/src/${f}`).toString('base64');
const M = [['vana', 'VANA/USDT', '50x'], ['btr', 'BTR/USDT', '10x'], ['yinn', 'YINN/USDT', '25x'], ['lin', 'LIN/USDT', '20x'], ['apd', 'APD/USDT', '20x']];
const X0 = 128, W = 944, COL = W / 5, TOP = 690, CW = 156;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}body{width:1200px;height:1200px;position:relative;overflow:hidden;background:url(${b64('bg.png')}) 0 0/1200px 1200px;font-family:Inter,sans-serif}
.coin{position:absolute;width:${CW}px;filter:drop-shadow(0 10px 14px rgba(0,0,0,.6))}
.lab{position:absolute;width:${COL}px;text-align:center;color:#F2F4EF}
.t{font-weight:700;font-size:21px;letter-spacing:.3px}.l{font-weight:500;font-size:14.5px;color:rgba(242,244,239,.78);margin-top:8px}.l b{color:#9BE15D;font-weight:700;font-size:19px}
</style></head><body>
<svg width="1200" height="1200" style="position:absolute;inset:0">
 <defs>
  <linearGradient id="side" x1="0" x2="1"><stop offset="0" stop-color="#0c0c0c"/><stop offset=".18" stop-color="#2a2a2a"/><stop offset=".5" stop-color="#3a3a3a"/><stop offset=".82" stop-color="#2a2a2a"/><stop offset="1" stop-color="#0c0c0c"/></linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></linearGradient>
  <radialGradient id="top" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#3d3d3d"/><stop offset=".7" stop-color="#1f1f1f"/><stop offset="1" stop-color="#121212"/></radialGradient>
  <filter id="glow" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
 </defs>
 <ellipse cx="600" cy="${TOP + 168}" rx="${W / 2 + 10}" ry="26" fill="#9BE15D" opacity=".35" filter="url(#glow)"/>
 <path d="M${X0} ${TOP} L${X0} ${TOP + 140} A${W / 2} 34 0 0 0 ${X0 + W} ${TOP + 140} L${X0 + W} ${TOP} Z" fill="url(#side)"/>
 <path d="M${X0} ${TOP} L${X0} ${TOP + 140} A${W / 2} 34 0 0 0 ${X0 + W} ${TOP + 140} L${X0 + W} ${TOP} Z" fill="url(#shade)"/>
 <path d="M${X0} ${TOP + 140} A${W / 2} 34 0 0 0 ${X0 + W} ${TOP + 140}" fill="none" stroke="#9BE15D" stroke-opacity=".55" stroke-width="2"/>
 <ellipse cx="600" cy="${TOP}" rx="${W / 2}" ry="40" fill="url(#top)" stroke="#5a5a5a" stroke-width="2"/>
 <ellipse cx="600" cy="${TOP + 3}" rx="${W / 2 - 6}" ry="36" fill="none" stroke="#9BE15D" stroke-opacity=".25" stroke-width="2"/>
 ${M.map((_, i) => `<ellipse cx="${X0 + COL * (i + .5)}" cy="${TOP + 6}" rx="52" ry="9" fill="#9BE15D" opacity=".45" filter="url(#glow)"/>`).join('')}
</svg>
${M.map(([k], i) => `<img class="coin" src="${b64(k + '.png')}" style="left:${X0 + COL * (i + .5) - CW / 2}px;top:${TOP - 158}px">`).join('')}
${M.map(([, t, lev], i) => `<div class="lab" style="left:${X0 + COL * i}px;top:${TOP + 62}px"><div class="t">${t}</div><div class="l">Up to <b>${lev}</b> leverage</div></div>`).join('')}
<script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script></body></html>`;
fs.mkdirSync(`${DIR}/out`, {recursive: true});
const br = await chromium.launch(); const p = await br.newPage({viewport: {width: 1200, height: 1200}, deviceScaleFactor: 2});
await p.setContent(html, {waitUntil: 'networkidle'}); await p.waitForSelector('body[data-done]'); await p.waitForTimeout(150);
await p.screenshot({path: `${DIR}/out/futures-dec2-en.png`}); await br.close(); console.log('ok');
