// Design directions for the app update carousel: 3 looks x 2 sample slides, rendered into one sheet to choose from.
// Art: art/*.png (dithered from free Unsplash photos, see art/make_art.py). Headline font Unbounded, as in What to Watch.
// Run: PW_PATH=$(npm root -g)/playwright node social/app-update-nov-b/options.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const ROOT = DIR + '../../hotcoin-tradfi/public/';
const A = f => 'file://' + DIR + 'art/' + f;
const LOGO_W = 'file://' + ROOT + 'brand/logo-official-white.png';
const LOGO_B = 'file://' + ROOT + 'brand/logo-official-black.png';

const ic = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', mkt: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
  trade: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', tradfi: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3.2 3 13.8 0 17M12 3.5c-3 3.2-3 13.8 0 17"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M3 9h15"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const svg = (p, c, s = 44, w = 1.7) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

const V = {
  dark: {bg: '#07090A', fg: '#fff', sub: 'rgba(255,255,255,.62)', logo: LOGO_W, art: 'dark', glass: 'rgba(255,255,255,.07)', gb: 'rgba(255,255,255,.16)', mut: 'rgba(255,255,255,.45)', light: 'radial-gradient(60% 45% at 70% 40%,rgba(184,242,106,.16),transparent 70%)'},
  white: {bg: '#FFFFFF', fg: '#0B0E11', sub: 'rgba(11,14,17,.58)', logo: LOGO_B, art: 'light', glass: 'rgba(255,255,255,.55)', gb: 'rgba(11,14,17,.08)', mut: 'rgba(11,14,17,.45)', light: 'radial-gradient(55% 40% at 70% 45%,rgba(126,194,90,.10),transparent 70%)'},
  spot: {bg: '#050607', fg: '#fff', sub: 'rgba(255,255,255,.6)', logo: LOGO_W, art: 'dark', glass: 'rgba(20,24,28,.45)', gb: 'rgba(255,255,255,.14)', mut: 'rgba(255,255,255,.45)', light: 'radial-gradient(50% 60% at 78% 30%,rgba(184,242,106,.22),transparent 65%),radial-gradient(40% 30% at 20% 100%,rgba(126,194,90,.10),transparent 70%)'},
};

const base = v => `<style>@import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;position:relative;background:${v.bg};color:${v.fg};font-family:'Inter Tight',sans-serif}
.light{position:absolute;inset:0;background:${v.light}}
.logo{position:absolute;top:72px;left:76px;height:44px}
.tag{position:absolute;top:66px;right:76px;font:700 22px 'Unbounded';letter-spacing:.5px;background:#B8F26A;color:#0B0E11;padding:14px 22px 12px;border-radius:12px;transform:rotate(-3deg);box-shadow:0 10px 30px rgba(184,242,106,.25)}
.copy{position:absolute;left:76px}
h1{font:800 88px/1.02 'Unbounded';letter-spacing:-2px}
.sub{margin-top:30px;font:400 34px/1.35 'Inter Tight';color:${v.sub}}
.glass{position:absolute;background:${v.glass};backdrop-filter:blur(26px) saturate(160%);-webkit-backdrop-filter:blur(26px) saturate(160%);border:1px solid ${v.gb};border-radius:36px;overflow:hidden;
 box-shadow:0 40px 100px rgba(0,0,0,${v === V.white ? '.12' : '.55'}),inset 0 1px 0 rgba(255,255,255,${v === V.white ? '.9' : '.18'})}
.glass::before{content:'';position:absolute;inset:0;background:linear-gradient(125deg,rgba(255,255,255,${v === V.white ? '.7' : '.16'}) 0%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,${v === V.white ? '.35' : '.06'}) 100%);pointer-events:none}
.art{position:absolute;image-rendering:pixelated}
</style>`;

const tradfi = (k, v) => {
  const tabs = [['home', 'Home'], ['mkt', 'Markets'], ['trade', 'Trade'], ['tradfi', 'TradFi'], ['wallet', 'Assets']];
  const artCss = k === 'spot' ? 'right:-40px;top:150px;height:1300px' : k === 'white' ? 'right:70px;top:300px;height:1020px' : 'right:40px;top:250px;height:1120px';
  const box = k === 'spot' ? 'top:420px;width:560px' : 'top:190px;width:900px';
  return `<!doctype html><html><head><meta charset="utf-8">${base(v)}</head><body><div class="light"></div>
<img class="art" src="${A('column-' + v.art + '.png')}" style="${artCss}">
<img class="logo" src="${v.logo}"><div class="tag">APP UPDATE</div>
<div class="copy" style="${box}"><h1>TradFi gets its own tab.</h1>
<div class="sub" style="max-width:520px">Gold, oil, stocks and indices, one tap away.</div></div>
<div class="glass" style="left:76px;right:76px;bottom:90px;height:190px;display:flex;justify-content:space-around;align-items:center;padding:0 20px">
${tabs.map(([i, n]) => i === 'tradfi'
    ? `<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div style="width:120px;height:82px;border-radius:24px;background:#B8F26A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 50px rgba(184,242,106,.55)">${svg(ic[i], '#0B0E11', 48)}</div><span style="font:700 24px 'Inter Tight';color:${k === 'white' ? '#3E7A22' : '#B8F26A'}">${n}</span></div>`
    : `<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div style="height:82px;display:flex;align-items:center">${svg(ic[i], v.mut, 42)}</div><span style="font:500 23px 'Inter Tight';color:${v.mut}">${n}</span></div>`).join('')}
</div></body></html>`;
};

const privacy = (k, v) => {
  const artCss = k === 'spot' ? 'right:-120px;top:120px;height:1300px' : k === 'white' ? 'right:-60px;top:280px;height:1080px' : 'right:-80px;top:240px;height:1120px';
  const box = k === 'spot' ? 'top:400px;width:560px' : 'top:190px;width:640px';
  const blur = `filter:blur(14px);opacity:.9`;
  return `<!doctype html><html><head><meta charset="utf-8">${base(v)}</head><body><div class="light"></div>
<img class="art" src="${A('justice-' + v.art + '.png')}" style="${artCss}">
<img class="logo" src="${v.logo}"><div class="tag">APP UPDATE</div>
<div class="copy" style="${box}"><h1>Your balance, blurred.</h1>
<div class="sub" style="max-width:520px">Switch apps and Hotcoin covers your screen.</div></div>
<div class="glass" style="left:76px;width:600px;bottom:90px;height:330px;padding:44px 46px">
<div style="font:500 24px 'Inter Tight';color:${v.mut}">Total assets (USDT)</div>
<div style="margin-top:18px;font:700 64px 'JetBrains Mono';${blur}">128,406.52</div>
<div style="margin-top:14px;font:500 26px 'JetBrains Mono';color:#2DBD85;${blur}">+2,318.40 today</div>
<div style="position:absolute;right:40px;top:40px;width:84px;height:84px;border-radius:26px;background:#B8F26A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 50px rgba(184,242,106,.5)">${svg(ic.lock, '#0B0E11', 44, 2)}</div>
</div></body></html>`;
};

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.mkdirSync(DIR + 'options', {recursive: true});
const b = await chromium.launch();
for (const k of Object.keys(V)) for (const [n, fn] of [['tradfi', tradfi], ['privacy', privacy]]) {
  const f = DIR + `out/opt-${k}-${n}.html`;
  fs.writeFileSync(f, fn(k, V[k]));
  const p = await b.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 1});
  await p.goto('file://' + f, {waitUntil: 'networkidle'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(250);
  await p.screenshot({path: DIR + `options/${k}-${n}.png`});
  await p.close();
}
await b.close();
console.log('ok');
