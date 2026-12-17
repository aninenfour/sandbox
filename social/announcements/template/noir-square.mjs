// Noir 1:1 listing card (1080x1080): rich gradient, logos, no dates.
// Run: PW_PATH=$(npm root -g)/playwright node template/noir-square.mjs <dir> <scratch> <json>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const ROOT = '/home/user/sandbox';
const [DIR, SCR, JS] = process.argv.slice(2);
const A = JSON.parse(fs.readFileSync(DIR + '/' + JS, 'utf8'));
const f = (p) => 'file://' + p;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&subset=vietnamese&display=block');
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1080px;overflow:hidden;font-family:'Inter Tight',sans-serif;color:#F4F5F0}
.s{position:relative;width:1080px;height:1080px;overflow:hidden;padding:64px 70px;display:flex;flex-direction:column;
 background:radial-gradient(700px 520px at 92% 4%, rgba(126,194,90,.32), transparent 60%),
  radial-gradient(620px 520px at 0% 100%, rgba(38,84,140,.40), transparent 65%),
  radial-gradient(520px 360px at 60% 115%, rgba(184,242,106,.14), transparent 70%),
  linear-gradient(140deg,#0A1210 0%,#060A0C 45%,#0B0F1A 100%)}
.grain{position:absolute;inset:0;background:url(${f(ROOT + '/hotcoin-tradfi/public/grain.png')});opacity:.10;mix-blend-mode:overlay}
.lines{position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 1px,transparent 1px 46px)}
.sym{position:absolute;right:-140px;top:40px;width:620px;opacity:.06}
.top,.title,.list,.foot{position:relative}
.top{display:flex;justify-content:space-between;align-items:center}
.logo{height:38px}
.tag{display:inline-flex;align-items:center;gap:10px;font-family:'JetBrains Mono';font-weight:700;font-size:15px;letter-spacing:3px;text-transform:uppercase;color:#C9F59A}
.tag:before{content:'';width:9px;height:9px;border-radius:50%;background:#8EE04E;box-shadow:0 0 14px #8EE04E}
.title{margin-top:64px}
h1{font-weight:900;font-size:${A.h1Size || 86}px;line-height:.98;letter-spacing:-2.5px}
h1 em{font-style:normal;background:linear-gradient(90deg,#D8FF9C,#8EE04E);-webkit-background-clip:text;color:transparent}
.sub{font-size:24px;color:#A7B0AC;margin-top:18px;font-weight:500}
.list{margin-top:auto;margin-bottom:34px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;align-items:center;gap:24px;padding:18px 22px;border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08)}
.row img{width:92px;height:92px;border-radius:50%;box-shadow:0 0 0 3px rgba(255,255,255,.12),0 10px 26px rgba(0,0,0,.5);flex:none}
.nm{flex:1}
.nm b{font-weight:800;font-size:38px;letter-spacing:-.5px}
.nm b small{font-size:22px;color:#8C968F;font-weight:600;margin-left:4px}
.nm em{display:block;font-style:normal;font-size:19px;color:#9AA49E;margin-top:4px;font-weight:500}
.lev{font-family:'JetBrains Mono';font-weight:700;font-size:21px;color:#0B0E11;background:linear-gradient(90deg,#D8FF9C,#8EE04E);border-radius:10px;padding:8px 14px;white-space:nowrap}
.foot{display:flex;justify-content:space-between;font-size:15px;color:#6F7A74}
/* single item: hero card */
.hero .row{padding:44px 48px;border-radius:28px}
.hero .row img{width:180px;height:180px;box-shadow:0 0 0 4px rgba(255,255,255,.14),0 0 80px rgba(90,200,210,.35),0 18px 40px rgba(0,0,0,.55)}
.hero .hr{display:flex;align-items:center;gap:36px;width:100%}
.hero .nm b{font-size:96px;letter-spacing:-3px;line-height:1}
.hero .nm b small{font-size:44px;margin-left:6px}
.hero .nm em{font-size:28px;margin-top:12px}
.hero .lev{display:inline-block;font-size:28px;padding:10px 20px;border-radius:14px;margin-top:24px}
</style></head><body><div class="s"><div class="lines"></div><div class="grain"></div>
<img class="sym" src="${f(ROOT + '/hotcoin-tradfi/public/brand/symbol-official-white.png')}">
<div class="top"><img class="logo" src="${f(ROOT + '/hotcoin-tradfi/public/brand/logo-official-white.png')}"><span class="tag">${A.tag}</span></div>
<div class="title"><h1>${A.title}</h1><div class="sub">${A.sub}</div></div>
${A.items.length === 1 ? (() => { const o = A.items[0]; return `<div class="list hero"><div class="row"><div class="hr"><img src="${f(DIR + '/' + o.logo)}"><div class="nm"><b>${o.base}<small>/USDT</small></b><em>${o.n}</em><span class="lev">${o.lev}</span></div></div></div></div>`; })()
 : `<div class="list">${A.items.map((o) => `<div class="row"><img src="${f(DIR + '/' + o.logo)}"><div class="nm"><b>${o.base}<small>/USDT</small></b><em>${o.n}</em></div><span class="lev">${o.lev}</span></div>`).join('')}</div>`}
<div class="foot"><span>${A.footL}</span><span>${A.risk}</span></div>
</div></body></html>`;
const out = `${SCR}/${A.slug}.html`; fs.writeFileSync(out, html);
const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1080, height: 1080}});
await p.goto('file://' + out, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({path: `${DIR}/${A.slug}.png`}); await b.close(); console.log('ok', A.slug);
