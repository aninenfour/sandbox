// Illustrations for the Trustpilot integration team doc (Dec 15, 2026), EN + ZH.
// Trustpilot logo + star rating SVGs: official brand assets from cdn.trustpilot.net/brand-assets/4.1.0/.
// assets/inapp-official.png: Trustpilot's own In-App Review Collector image from their Product Updates blog
// (business.trustpilot.com/blog/releases-and-updates/product-updates), used for internal reference only.
// Hotcoin screens are simplified illustrations, not real UI.
// Run: PW_PATH=$(npm root -g)/playwright node social/trustpilot-guide/render-images.mjs
import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const DIR = new URL('.', import.meta.url).pathname;
const A = 'file://' + DIR + 'assets/';
const LOGO_W = 'file://' + DIR + '../../hotcoin-tradfi/public/brand/logo-official-white.png';
const SC = 'file://' + DIR + '../../hotcoin-tradfi/public/fonts/NotoSansSC-VF.ttf';

const T = {
  en: {
    ill: 'ILLUSTRATION',
    free: {nav: ['Markets', 'Trade', 'Futures', 'Earn'], cols: [['Company', 'About', 'Careers', 'Blog'], ['Support', 'Help center', 'Fees', 'API'], ['Products', 'Spot', 'Futures', 'Earn']],
      review: 'Review us on', tag: 'Free Review Collector button in the website footer',
      steps: ['User clicks the button', 'Trustpilot opens in a new tab', 'User logs in or signs up to Trustpilot', 'Writes the review (not verified)']},
    paid: {ok: 'Withdrawal successful', amt: '1,250.00 USDT', sent: 'Sent to your wallet', how: 'How was your experience?', review: 'Review us on',
      tell: 'Tell us more (optional)', ph: 'Fast withdrawal, smooth app...', submit: 'Submit review', s1: '1. Taps the stars', s2: '2. Writes and submits in the app',
      tag: 'Paid In-App Review Collector: user never leaves Hotcoin, no Trustpilot login, review is Verified'},
    code: {t1: 'Snippet 1: Trustpilot script', w1: 'Goes in the <head> of every page. Add it once.', t2: 'Snippet 2: the widget', w2: 'Goes in the <body>, exactly where the button should appear (e.g. footer).',
      page: 'Our web page', head: '<head>', body: '<body>', foot: 'footer'},
  },
  zh: {
    ill: '示意图',
    free: {nav: ['行情', '交易', '合约', '理财'], cols: [['公司', '关于我们', '加入我们', '博客'], ['支持', '帮助中心', '费率', 'API'], ['产品', '现货', '合约', '理财']],
      review: 'Review us on', tag: '免费版：网站页脚的 Review Collector 按钮',
      steps: ['用户点击按钮', '新标签页打开 Trustpilot', '用户需登录或注册 Trustpilot', '撰写评价（未认证）']},
    paid: {ok: '提币成功', amt: '1,250.00 USDT', sent: '已发送至您的钱包', how: '您的体验如何？', review: 'Review us on',
      tell: '说说您的感受（选填）', ph: '提币很快，App 很流畅……', submit: '提交评价', s1: '1. 点击星级', s2: '2. 在 App 内填写并提交',
      tag: '付费版 In-App Review Collector：用户无需离开 Hotcoin，无需登录 Trustpilot，评价自动认证'},
    code: {t1: '代码 1：Trustpilot 脚本', w1: '放在每个页面的 <head> 中，只需添加一次。', t2: '代码 2：组件代码', w2: '放在 <body> 中按钮要显示的位置（例如页脚）。',
      page: '我们的网页', head: '<head>', body: '<body>', foot: '页脚'},
  },
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const base = lang => `<style>
@font-face{font-family:SC;src:url(${SC})}
*{margin:0;padding:0;box-sizing:border-box}
body{width:900px;background:#fff;font-family:'Inter',${lang === 'zh' ? 'SC,' : ''}sans-serif;color:#0B0E11}
.mono{font-family:'JetBrains Mono',monospace}
.ill{position:absolute;top:12px;right:28px;font:600 10px 'JetBrains Mono';letter-spacing:1.5px;color:#8a8f98;background:#f1f2f4;padding:4px 8px;border-radius:4px}
.tp-collector{display:inline-flex;align-items:center;gap:8px;background:#fff;border:1px solid #dcdce6;border-radius:4px;padding:10px 16px;font:600 15px Inter;color:#191919;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.tp-collector img{height:22px}
</style>`;

const freeHtml = (lang, t) => `<!doctype html><html><head><meta charset="utf-8">${base(lang)}<style>
.wrap{position:relative;padding:44px 28px 26px;background:#F6F7F9}
.browser{background:#07090A;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.18)}
.bar{height:34px;background:#1a1d21;display:flex;align-items:center;gap:7px;padding:0 14px}
.dot{width:10px;height:10px;border-radius:50%;background:#3a3f45}
.url{margin-left:14px;flex:1;height:20px;border-radius:5px;background:#0B0E11;color:#8a8f98;font:12px 'JetBrains Mono';display:flex;align-items:center;padding-left:10px}
.nav{display:flex;align-items:center;gap:26px;padding:16px 26px;border-bottom:1px solid #1d2126}
.nav img{height:20px}.nav span{color:#c9ccd1;font-size:13px}
.hero{padding:26px 26px 22px}.h1{height:16px;width:340px;background:#1f2328;border-radius:4px;margin-bottom:10px}.h2{height:10px;width:250px;background:#171a1e;border-radius:4px}
.foot{background:#0B0E11;border-top:1px solid #1d2126;padding:24px 26px 26px;display:flex;justify-content:space-between;align-items:flex-start}
.cols{display:flex;gap:54px}.col div{color:#6d727a;font-size:12px;margin-bottom:8px}.col div:first-child{color:#e8eaed;font-weight:600}
.spot{position:relative;padding:10px;border:2px dashed #B8F26A;border-radius:10px}
.steps{display:flex;gap:10px;margin-top:20px}
.step{flex:1;background:#fff;border:1px solid #e3e5e8;border-radius:10px;padding:12px 12px;font-size:13px;line-height:1.35;color:#2b2f36}
.step b{display:block;font:700 11px 'JetBrains Mono';color:#7EC25A;margin-bottom:4px}
.step.warn{border-color:#F6465D55;background:#fff6f7}.step.warn b{color:#F6465D}
.tag{margin-top:16px;font-weight:700;font-size:16px}
</style></head><body><div class="wrap"><div class="ill">${t.ill}</div>
<div class="browser"><div class="bar"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="url">hotcoin.com</div></div>
<div class="nav"><img src="${LOGO_W}">${t.free.nav.map(n => `<span>${n}</span>`).join('')}</div>
<div class="hero"><div class="h1"></div><div class="h2"></div></div>
<div class="foot"><div class="cols">${t.free.cols.map(c => `<div class="col">${c.map(x => `<div>${x}</div>`).join('')}</div>`).join('')}</div>
<div class="spot"><div class="tp-collector">${t.free.review} <img src="${A}logo-black.svg"></div></div></div></div>
<div class="tag">${t.free.tag}</div>
<div class="steps">${t.free.steps.map((s, i) => `<div class="step${i === 2 ? ' warn' : ''}"><b>0${i + 1}</b>${s}</div>`).join('')}</div>
</div></body></html>`;

const phone = (inner) => `<div class="phone"><div class="notch"></div>${inner}</div>`;
const paidHtml = (lang, t) => `<!doctype html><html><head><meta charset="utf-8">${base(lang)}<style>
.wrap{position:relative;padding:44px 28px 24px;background:#F6F7F9}
.row{display:flex;gap:34px;justify-content:center}
.col{display:flex;flex-direction:column;align-items:center;gap:12px}
.cap{font-weight:700;font-size:15px}
.phone{width:300px;height:440px;background:#07090A;border-radius:38px;border:8px solid #22262b;position:relative;overflow:hidden;padding:44px 18px 18px;color:#fff}
.notch{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:90px;height:22px;background:#22262b;border-radius:12px}
.chk{width:54px;height:54px;border-radius:50%;background:#2DBD8522;border:2px solid #2DBD85;display:flex;align-items:center;justify-content:center;margin:14px auto 12px;color:#2DBD85;font-size:28px;font-weight:700}
.ok{text-align:center;font-weight:700;font-size:18px}.amt{text-align:center;font:600 22px 'JetBrains Mono';color:#B8F26A;margin-top:6px}.sent{text-align:center;color:#7d828a;font-size:12px;margin-top:4px}
.card{margin-top:26px;background:#fff;color:#191919;border-radius:14px;padding:16px 14px;text-align:center}
.how{font-size:13px;color:#555;margin-bottom:8px}
.rv{display:flex;align-items:center;justify-content:center;gap:6px;font-weight:700;font-size:15px;margin-bottom:10px}.rv img{height:19px}
.stars{height:34px}
.hand{position:absolute;font-size:30px}
.field{margin-top:10px;text-align:left;font-size:12px;color:#555}
.box{margin-top:6px;height:84px;border:1px solid #dcdce6;border-radius:8px;padding:8px;font-size:12px;color:#999;text-align:left}
.btn{margin-top:12px;background:#00b67a;color:#fff;font-weight:700;font-size:14px;border-radius:8px;padding:11px}
.tag{margin-top:18px;font-weight:700;font-size:16px;text-align:center}
</style></head><body><div class="wrap"><div class="ill">${t.ill}</div><div class="row">
<div class="col">${phone(`<img src="${LOGO_W}" style="height:16px;display:block;margin:0 auto"><div class="chk">✓</div><div class="ok">${t.paid.ok}</div><div class="amt">${t.paid.amt}</div><div class="sent">${t.paid.sent}</div>
<div class="card"><div class="how">${t.paid.how}</div><div class="rv">${t.paid.review} <img src="${A}logo-black.svg"></div><img class="stars" src="${A}stars-5.svg"></div>`)}<div class="cap">${t.paid.s1}</div></div>
<div class="col">${phone(`<img src="${LOGO_W}" style="height:16px;display:block;margin:0 auto"><div class="card" style="margin-top:18px"><div class="rv">${t.paid.review} <img src="${A}logo-black.svg"></div><img class="stars" src="${A}stars-5.svg">
<div class="field">${t.paid.tell}</div><div class="box">${t.paid.ph}</div><div class="btn">${t.paid.submit}</div></div>`)}<div class="cap">${t.paid.s2}</div></div>
</div><div class="tag">${t.paid.tag}</div></div></body></html>`;

const S1 = `<script type="text/javascript"
  src="//widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
  async></script>`;
const S2 = `<div class="trustpilot-widget"
  data-template-id="56278e9abfbbba0bdcd568bc"
  data-businessunit-id="OUR_ID_FROM_TRUSTPILOT"
  data-style-height="52px" data-style-width="100%">
  <a href="https://www.trustpilot.com/review/hotcoin.com">Trustpilot</a>
</div>`;
const codeHtml = (lang, t) => `<!doctype html><html><head><meta charset="utf-8">${base(lang)}<style>
.wrap{position:relative;padding:44px 28px 26px;background:#F6F7F9;display:flex;gap:24px;align-items:stretch}
.page{width:250px;background:#fff;border:1px solid #e3e5e8;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:10px}
.pt{font-weight:700;font-size:14px}
.blk{border-radius:8px;padding:10px;font:600 12px 'JetBrains Mono'}
.hd{background:#B8F26A33;border:2px solid #7EC25A;color:#2e5d12}
.bd{background:#f4f5f7;border:1px solid #e3e5e8;color:#555;flex:1;display:flex;flex-direction:column;gap:8px}
.ln{height:8px;background:#e3e5e8;border-radius:4px}
.ft{margin-top:auto;background:#0B0E1111;border:2px solid #0B0E11;border-radius:6px;padding:8px;color:#0B0E11}
.num{display:inline-flex;width:20px;height:20px;border-radius:50%;background:#0B0E11;color:#B8F26A;align-items:center;justify-content:center;font:700 11px 'JetBrains Mono';margin-right:6px}
.codes{flex:1;display:flex;flex-direction:column;gap:16px}
.win{background:#0B0E11;border-radius:10px;overflow:hidden}
.wb{display:flex;gap:6px;padding:9px 12px;background:#1a1d21;align-items:center}.wb i{width:9px;height:9px;border-radius:50%;background:#3a3f45}
.wb span{margin-left:8px;color:#e8eaed;font-weight:600;font-size:13px}
pre{padding:12px 14px;color:#B8F26A;font:12px/1.55 'JetBrains Mono';white-space:pre}
.where{padding:0 14px 12px;color:#9aa0a8;font-size:12.5px}
</style></head><body><div class="wrap"><div class="ill">${t.ill}</div>
<div class="page"><div class="pt">${t.code.page}</div><div class="blk hd"><span class="num">1</span>${esc(t.code.head)}</div>
<div class="blk bd">${esc(t.code.body)}<div class="ln"></div><div class="ln" style="width:70%"></div><div class="ln" style="width:85%"></div><div class="ft"><span class="num">2</span>${t.code.foot}</div></div></div>
<div class="codes">
<div class="win"><div class="wb"><i></i><i></i><i></i><span><span class="num">1</span>${esc(t.code.t1)}</span></div><pre>${esc(S1)}</pre><div class="where">${esc(t.code.w1)}</div></div>
<div class="win"><div class="wb"><i></i><i></i><i></i><span><span class="num">2</span>${esc(t.code.t2)}</span></div><pre>${esc(S2)}</pre><div class="where">${esc(t.code.w2)}</div></div>
</div></div></body></html>`;

fs.mkdirSync(DIR + 'out', {recursive: true});
fs.mkdirSync(DIR + 'img', {recursive: true});
const b = await chromium.launch();
for (const lang of ['en', 'zh']) {
  for (const [name, fn] of [['free', freeHtml], ['paid', paidHtml], ['code', codeHtml]]) {
    const f = DIR + `out/${name}-${lang}.html`;
    fs.writeFileSync(f, fn(lang, T[lang]));
    const p = await b.newPage({viewport: {width: 900, height: 600}, deviceScaleFactor: 2});
    await p.goto('file://' + f, {waitUntil: 'networkidle'});
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    await p.locator('.wrap').screenshot({path: DIR + `img/${name}-${lang}.png`});
    await p.close();
  }
}
await b.close();
console.log('ok');
