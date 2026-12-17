// "Noir" announcement style: rich dark gradient, soft glows, grain; tickers as a clean list.
// Uses the same ann.json (cards). Writes <slug>-noir.png.
// Run: PW_PATH=$(npm root -g)/playwright node template/noir.mjs <announcement-dir> <scratch-dir>
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const ROOT = '/home/user/sandbox';
const [DIR, SCR] = process.argv.slice(2);
const A = JSON.parse(fs.readFileSync(DIR + '/' + (process.argv[4] || 'ann.json'), 'utf8'));
const f = (p) => 'file://' + p;
const split = (s) => { const m = s.match(/^(.+?)(\/?)(USDT|USDC)$/); return m ? [m[1], m[2] + m[3]] : [s, '']; };
const card = A.cards[0];
const L = Object.assign({footL: 'hotcoin.com · Announcements', unit: 'contracts'}, A.i18n || {});
const nameOf = (o) => (typeof o === 'string' ? o : o.t);
const items = card.items;
const cols = items.length > 5 ? 2 : 1;
const rich = items.some((o) => typeof o === 'object');
const NEW = A.tone === 'new';

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&subset=vietnamese&display=block');
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:900px;overflow:hidden;font-family:'Inter Tight',sans-serif;color:#F4F5F0}
.s{position:relative;width:1600px;height:900px;overflow:hidden;
 background:
  radial-gradient(900px 600px at 88% 8%, rgba(126,194,90,.30), transparent 60%),
  radial-gradient(700px 500px at 0% 100%, rgba(38,84,140,.38), transparent 65%),
  radial-gradient(600px 420px at 55% 120%, rgba(184,242,106,.14), transparent 70%),
  linear-gradient(135deg,#0A1210 0%,#060A0C 45%,#0B0F1A 100%)}
.grain{position:absolute;inset:0;background:url(${f(ROOT + '/hotcoin-tradfi/public/grain.png')});opacity:.10;mix-blend-mode:overlay}
.lines{position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 1px,transparent 1px 46px)}
.sym{position:absolute;right:-90px;top:120px;width:760px;opacity:.07;filter:blur(1px)}
.wrap{position:relative;height:100%;display:flex;padding:76px 84px}
.left{width:620px;display:flex;flex-direction:column}
.logo{height:40px;align-self:flex-start}
.tag{margin-top:auto;display:inline-flex;align-items:center;gap:10px;align-self:flex-start;font-family:'JetBrains Mono';font-weight:700;font-size:16px;letter-spacing:3px;text-transform:uppercase;color:${NEW ? '#C9F59A' : '#FF8A8A'}}
.tag:before{content:'';width:9px;height:9px;border-radius:50%;background:${NEW ? '#8EE04E' : '#FF5A5A'};box-shadow:0 0 14px ${NEW ? '#8EE04E' : '#FF5A5A'}}
h1{font-weight:900;font-size:${A.h1Size || 76}px;line-height:1;letter-spacing:-2.5px;margin-top:18px}
h1 em{font-style:normal;background:linear-gradient(90deg,#D8FF9C,#8EE04E);-webkit-background-clip:text;color:transparent}
.sub{font-size:24px;color:#A7B0AC;margin-top:16px;font-weight:500}
.times{margin-top:44px;display:flex;flex-direction:column;gap:14px}
.t{display:flex;align-items:baseline;gap:18px}
.t b{font-family:'JetBrains Mono';font-weight:700;font-size:30px;color:#fff;min-width:205px}
.t span{font-size:20px;color:#A7B0AC}
.t.warn span{color:#FFB4B4}
.note{margin-top:6px;display:inline-flex;align-self:flex-start;align-items:center;gap:10px;font-size:19px;font-weight:600;color:#FFC9C9;background:rgba(255,90,90,.12);border:1px solid rgba(255,90,90,.35);border-radius:10px;padding:9px 14px}
.right{flex:1;display:flex;align-items:center;justify-content:flex-end}
.panel{width:${cols === 2 ? 700 : rich ? 640 : 460}px;border-radius:22px;padding:28px 30px;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 80px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(6px)}
.ph{display:flex;justify-content:space-between;font-family:'JetBrains Mono';font-weight:700;font-size:14px;letter-spacing:2.5px;color:#8C968F;text-transform:uppercase;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,.1)}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);column-gap:34px}
.it{display:flex;align-items:baseline;gap:14px;padding:15px 2px;border-bottom:1px solid rgba(255,255,255,.07)}
.clogo{display:block;width:120px;height:120px;border-radius:50%;margin:26px 0 0 2px;box-shadow:0 0 0 4px rgba(255,255,255,.08),0 16px 40px rgba(0,0,0,.5)}
.hero{display:flex;align-items:baseline;gap:14px;padding:22px 4px 14px}
.hero b{font-weight:900;font-size:104px;letter-spacing:-3px;line-height:1}
.hero small{font-family:'JetBrains Mono';font-weight:700;font-size:34px;color:#7E8883}
.it.ri{align-items:center;padding:18px 2px}
.nm{flex:1;display:flex;flex-direction:column;gap:4px}
.nm div{display:flex;align-items:baseline;gap:10px}
.nm em{font-style:normal;font-size:17px;color:#9AA49E;font-weight:500}
.lev{font-family:'JetBrains Mono';font-weight:700;font-size:20px;color:#0B0E11;background:linear-gradient(90deg,#D8FF9C,#8EE04E);border-radius:8px;padding:6px 12px}
.it i{font-style:normal;font-family:'JetBrains Mono';font-size:14px;color:#5F6A64;width:22px}
.it b{font-weight:800;font-size:28px;letter-spacing:-.3px}
.it small{font-size:16px;color:#7E8883;font-weight:500;white-space:nowrap}
.foot{position:absolute;left:84px;right:84px;bottom:34px;display:flex;justify-content:space-between;font-size:15px;color:#6F7A74}
</style></head><body><div class="s"><div class="lines"></div><div class="grain"></div>
<img class="sym" src="${f(ROOT + '/hotcoin-tradfi/public/brand/symbol-official-white.png')}">
<div class="wrap">
 <div class="left">
  <img class="logo" src="${f(ROOT + '/hotcoin-tradfi/public/brand/logo-official-white.png')}">
  <span class="tag">${A.tag}</span>
  <h1>${A.noirTitle || A.title}</h1>
  <div class="sub">${A.title2} · ${A.sub}</div>
  <div class="times">${card.rows.filter(([k, v]) => !/cancel/i.test(v)).map(([k, v]) => `<div class="t ${/until/i.test(k) ? 'warn' : ''}"><b>${v.replace(' · ', ' ')}</b><span>${k}</span></div>`).join('')}${card.rows.some(([k, v]) => /cancel/i.test(v)) ? '<div class="note">All open orders will be cancelled after delisting</div>' : ''}</div>
 </div>
 <div class="right"><div class="panel">
  <div class="ph"><span>${card.head}</span><span>${items.length === 1 ? '' : items.length + ' ' + L.unit}</span></div>
  ${items.length === 1 ? (() => { const [b, q] = split(nameOf(items[0])); return `${A.logo ? `<img class="clogo" src="${f(DIR + '/' + A.logo)}">` : ''}<div class="hero"><b>${b}</b><small>${q}</small></div>`; })() : ''}<div class="grid" style="${items.length === 1 ? 'display:none' : ''}">${items.map((s, i) => { const [b, q] = split(nameOf(s)); return rich ? `<div class="it ri"><i>${String(i + 1).padStart(2, '0')}</i><div class="nm"><div><b>${b}</b><small>${q}</small></div><em>${s.n || ''}</em></div>${s.lev ? `<span class="lev">${s.lev}</span>` : ''}</div>` : `<div class="it"><i>${String(i + 1).padStart(2, '0')}</i><b>${b}</b><small>${q}</small></div>`; }).join('')}</div>
 </div></div>
</div>
<div class="foot"><span>${L.footL}</span><span>${A.risk || 'Trade responsibly. Futures carry high risk.'}</span></div>
</div></body></html>`;

const out = `${SCR}/${A.slug}-noir.html`; fs.writeFileSync(out, html);
const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1600, height: 900}});
await p.goto('file://' + out, {waitUntil: 'networkidle'}); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.screenshot({path: `${DIR}/${A.slug}-noir.png`}); await b.close(); console.log('ok noir');
