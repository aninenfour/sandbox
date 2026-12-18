// PT "pool split" card: one prize pool split into its events, stacked bar + one row per event with reward type tag.
// Input JSON: {kicker, total, unit, sub, parts:[{v (number), label, what, tag}], stamp, out}. Sources in the JSON _src.
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/pool_split.mjs <json>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const img = p => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
const L = img('/home/user/sandbox/hotcoin-tradfi/public/brand/logo-official-white.png');
const tot = J.parts.reduce((a, p) => a + p.v, 0);
const fmt = n => n.toLocaleString('de-DE');
const SH = ['#B8F26A', '#7EC25A', '#E8F9D0'];
const seg = J.parts.map((p, i) => `<i style="flex:${p.v};background:${SH[i]}"><b>${Math.round(p.v / tot * 100)}%</b></i>`).join('');
const rows = J.parts.map((p, i) => `<div class="r"><div class="n" style="color:${SH[i]}">${String(i + 1).padStart(2, '0')}</div>
<div class="m"><div class="v">${fmt(p.v)} <em>${J.unit}</em></div><div class="w">${p.what}</div></div><div class="t" style="border-color:${SH[i]};color:${SH[i]}">${p.tag}</div></div>`).join('');
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Martian+Mono:wght@400;600&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;background:#07090A;color:#fff;font-family:'Bricolage Grotesque';position:relative}
.wrap{position:absolute;inset:0;padding:76px 76px}
.k{font:600 20px 'Martian Mono';letter-spacing:3px;color:#B8F26A}
.h{margin-top:34px;font-weight:800;font-size:150px;letter-spacing:-6px;line-height:.9}
.h em{font-style:normal;font-size:64px;letter-spacing:-1px;color:#B8F26A;margin-left:10px}
.s{margin-top:22px;font-weight:500;font-size:40px;line-height:1.15;color:#cfd3d6;letter-spacing:-.5px}
.bar{margin-top:58px;display:flex;gap:6px;height:64px}
.bar i{display:flex;align-items:center;padding-left:18px;border-radius:10px;color:#07090A;font:600 22px 'Martian Mono'}
.r{display:flex;align-items:center;gap:26px;padding:42px 0;border-bottom:1px solid #22272b}
.r:first-of-type{margin-top:26px}
.n{font:600 26px 'Martian Mono';width:44px}
.m{flex:1}.v{font-weight:800;font-size:52px;letter-spacing:-1.5px}.v em{font-style:normal;font-size:26px;color:#8b9197;font-weight:700;letter-spacing:0}
.w{margin-top:6px;font-size:27px;line-height:1.25;color:#b9bec2;font-weight:500}
.t{border:2px solid;border-radius:40px;padding:10px 18px;font:600 17px 'Martian Mono';letter-spacing:1px;white-space:nowrap;text-transform:uppercase}
.ft{position:absolute;left:76px;right:76px;bottom:64px;display:flex;justify-content:space-between;align-items:center}
.ft img{height:36px}.ft span{font:400 19px 'Martian Mono';letter-spacing:2px;color:#8b9197}
</style></head><body><div class="wrap">
<div class="k">${J.kicker}</div>
<div class="h">${fmt(J.total)}<em>${J.unit}</em></div>
<div class="s">${J.sub}</div>
<div class="bar">${seg}</div>
${rows}
</div><div class="ft"><img src="${L}"><span>${J.stamp}</span></div></body></html>`;
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
await pg.setContent(html, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
await pg.screenshot({path: J.out}); await br.close(); console.log('ok', J.out);
