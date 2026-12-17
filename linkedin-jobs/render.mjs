// "Web3 Jobs Weekly": LinkedIn document post (PDF carousel) of hand-picked Moledao agency roles. 1080x1350 @2x.
// Style: white data post (team-approved best performer): white ground, big green number, bold line + grey line,
// hairline table, faint halftone art (here a dotted globe drawn in SVG, no outside imagery).
// Sources: Moledao public job API (api.moledao.io/api/career/list + /career/details, sourceType 1 = posted on
// Moledao), scanned by linkedin-jobs/scan.py; board totals from /career/seo-pages (path /jobs/). Issue 01 data:
// scan of Dec 15, 2026 05:50 UTC (data/moledao-2026-12-15.json): 182 live agency roles, 22,433 open jobs on the
// board, 1,663 new in 7 days. Korea Country Manager pay ($230K to 340K a year) checked on the live job page.
// Rival exchanges are never named (CLAUDE.md): their roles show as "Global exchange (confidential)".
// Run: PW_PATH=$(npm root -g)/playwright node linkedin-jobs/render.mjs issues/2026-12-15.json
//      -> linkedin-jobs/out/<date>/NN.png + NN.jpg + jobs-weekly-<date>.pdf
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH || 'playwright');
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '..');
const issueFile = path.resolve(DIR, process.argv[2] || 'issues/2026-12-15.json');
const I = JSON.parse(fs.readFileSync(issueFile, 'utf8'));
const stamp = path.basename(issueFile, '.json');
const OUT = path.join(DIR, 'out', stamp); fs.mkdirSync(OUT, {recursive: true});
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const LOGO = b64(`${ROOT}/hotcoin-tradfi/public/brand/logo-official-black.png`);
const INK = '#0B0E11', UP = '#17A86B', GRAY = '#6B7280', LINE = '#E6E8EB', LIME = '#B8F26A';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TOTAL = I.sections.length + 2;

// Dotted globe: lat/long dots on a tilted orthographic sphere, dot size follows a soft light from top left.
function globe(size = 900, step = 4.2) {
  const R = size / 2, tilt = -22 * Math.PI / 180, spin = 28 * Math.PI / 180; let dots = '';
  for (let lat = -84; lat <= 84; lat += step) {
    const n = Math.max(6, Math.round(360 / step * Math.cos(lat * Math.PI / 180)));
    for (let i = 0; i < n; i++) {
      const la = lat * Math.PI / 180, lo = i / n * 2 * Math.PI + spin;
      let x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
      const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      if (z2 < 0.02) continue;
      const light = Math.max(0, -0.45 * x + 0.55 * y2 + 0.7 * z2);
      const r = 0.8 + 3.4 * light * z2;
      dots += `<circle cx="${(R + x * R).toFixed(1)}" cy="${(R - y2 * R).toFixed(1)}" r="${r.toFixed(2)}"/>`;
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="${INK}">${dots}</svg>`;
}

const shell = (n, inner, art = '') => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=JetBrains+Mono:wght@500;700&display=block');
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#fff;color:${INK};font-family:'Inter Tight',sans-serif;overflow:hidden;position:relative}
.m{font-family:'JetBrains Mono',monospace}
.pill{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:19px;letter-spacing:2px;border:1.5px solid ${INK};border-radius:999px;padding:10px 20px;background:#fff;text-transform:uppercase;white-space:nowrap}
.kick{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:21px;letter-spacing:3px;color:${GRAY};text-transform:uppercase}
.row{display:grid;grid-template-columns:104px 1fr auto;column-gap:24px;align-items:start;padding:44px 0 42px;border-top:1.5px solid ${LINE}}
.row:last-child{border-bottom:1.5px solid ${LINE}}
.id{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:22px;letter-spacing:1px;background:${LIME};color:${INK};border-radius:8px;padding:7px 0;text-align:center;margin-top:4px}
.t{font-weight:700;font-size:44px;letter-spacing:-.9px;line-height:1.12}
.c{font-size:28px;color:${GRAY};margin-top:10px;line-height:1.3;font-weight:500}
.c b{color:${INK};font-weight:600}
.p{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:34px;color:${UP};text-align:right;white-space:nowrap;margin-top:4px}
.per{font-family:'JetBrains Mono',monospace;font-size:19px;color:${GRAY};text-align:right;margin-top:8px;letter-spacing:1px}
</style></head><body>
${art}
<img src="${LOGO}" style="position:absolute;left:72px;top:68px;height:40px">
<div class="m" style="position:absolute;right:72px;top:76px;font-weight:700;font-size:20px;letter-spacing:3px;color:${GRAY}">${String(n).padStart(2, '0')} / ${String(TOTAL).padStart(2, '0')}</div>
<div style="position:absolute;left:72px;right:72px;top:160px;bottom:72px;display:flex;flex-direction:column">${inner}</div>
</body></html>`;

const jobRow = j => `<div class="row"><div class="id">${j.id}</div>
  <div><div class="t">${esc(j.title)}</div><div class="c"><b>${esc(j.co)}</b> · ${esc(j.where)}</div></div>
  <div><div class="p">${esc(j.pay)}</div><div class="per">/ ${j.per.toUpperCase()}</div></div></div>`;

const pages = [];
// 1. Cover: the top pay as the hero number, then the 4 best-paid roles so slide 1 already lists roles and pay.
{
    const lead = [I.sections[0].jobs[0], I.sections[0].jobs[1], I.sections[1].jobs[0], I.sections[1].jobs[1]];
  pages.push(shell(1, `
  <div style="display:flex;gap:14px;align-items:center"><div class="pill">${esc(I.series || 'Web3 Jobs Weekly')} · No. ${String(I.issue).padStart(2, '0')}</div><div class="pill" style="border-color:${LINE};color:${GRAY}">${I.date}</div></div>
  <div class="kick" style="margin-top:58px">${esc(I.cover.bigLabel)}</div>
  <div style="display:flex;align-items:baseline;gap:18px;margin-top:8px"><div style="font-weight:800;font-size:210px;letter-spacing:-10px;line-height:.92;color:${UP}">${I.cover.big}</div><div class="m" style="font-weight:700;font-size:30px;color:${UP}">${I.cover.bigUnit}</div></div>
  <div style="font-weight:700;font-size:52px;letter-spacing:-1.6px;line-height:1.1;margin-top:26px">${esc(I.cover.h1)}<br><span style="color:${GRAY}">${esc(I.cover.h2)}</span></div>
  <div style="margin-top:auto">${lead.map(j => `<div style="display:flex;align-items:baseline;gap:20px;padding:20px 0;border-top:1.5px solid ${LINE}">
    <div class="m" style="font-weight:700;font-size:20px;color:${GRAY};width:52px">${j.id}</div>
    <div style="flex:1;font-weight:700;font-size:31px;letter-spacing:-.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(j.title)}</div>
    <div class="m" style="font-weight:700;font-size:27px;color:${UP};white-space:nowrap">${esc(j.pay)}<span style="color:${GRAY};font-size:18px"> /${j.per === 'year' ? 'YR' : 'MO'}</span></div></div>`).join('')}
    <div class="m" style="display:flex;justify-content:space-between;padding-top:22px;border-top:1.5px solid ${INK};font-weight:700;font-size:20px;letter-spacing:3px"><span>+ 8 MORE INSIDE</span><span>SWIPE →</span></div></div>`,
  `<div style="position:absolute;right:-330px;top:170px;opacity:.13">${globe(1040)}</div>`));
}
// 2..n. One section per page.
I.sections.forEach((s, i) => pages.push(shell(i + 2, `
  <div class="kick" style="margin-top:28px">${esc(s.kicker)}</div>
  <div style="font-weight:800;font-size:88px;letter-spacing:-3.5px;line-height:1;margin-top:16px;margin-bottom:44px">${esc(s.title)}</div>
  <div>${s.jobs.map(jobRow).join('')}</div>
  <div class="m" style="margin-top:auto;font-weight:700;font-size:20px;letter-spacing:3px;text-align:right">SWIPE →</div>`,
  `<div style="position:absolute;right:-560px;top:-520px;opacity:.10">${globe(1000)}</div>`)));
// Minimal last slide (owner, Dec 17): one ask, every code with its role, no partner name, no stats.
if (I.lastSlide) {
  const all = I.sections.flatMap(x => x.jobs);
  pages.push(shell(TOTAL, `
  <div style="font-weight:800;font-size:92px;letter-spacing:-4px;line-height:1;margin-top:40px;margin-bottom:48px">${esc(I.lastSlide.title)}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px 18px;margin-top:auto">${all.map(j => `<div style="display:flex;gap:18px;align-items:center;border:1.5px solid ${LINE};border-radius:18px;padding:16px 18px">
    <div class="m" style="font-weight:700;font-size:30px;background:${LIME};border-radius:12px;padding:10px 14px">${j.id}</div>
    <div style="font-weight:700;font-size:25px;letter-spacing:-.4px;line-height:1.15">${esc(j.short || j.title)}</div></div>`).join('')}</div>
  <div style="font-weight:800;font-size:44px;letter-spacing:-1.2px;margin-top:40px;display:flex;justify-content:space-between;align-items:center"><span>${esc(I.lastSlide.cta)}</span><span style="font-size:64px;color:${UP}">↓</span></div>`,
  `<div style="position:absolute;right:-380px;top:-300px;opacity:.08">${globe(900)}</div>`));
} else // Last: how to apply (the lead capture) + the hiring side.
pages.push(shell(TOTAL, `
  <div class="kick" style="margin-top:28px">How to apply</div>
  <div style="font-weight:800;font-size:88px;letter-spacing:-3.5px;line-height:1;margin-top:16px">Comment the code.</div>
  <div style="font-weight:700;font-size:44px;letter-spacing:-1.2px;line-height:1.15;margin-top:22px;color:${GRAY}">Every role above runs through Moledao.</div>
  <div style="display:flex;gap:18px;margin-top:44px">${['J01', 'J05', 'J11'].map(c => `<div class="m" style="font-weight:700;font-size:46px;background:${LIME};border-radius:14px;padding:18px 30px">${c}</div>`).join('')}
    <div class="m" style="font-weight:700;font-size:46px;border:2px dashed ${LINE};color:${GRAY};border-radius:14px;padding:16px 28px">J..</div></div>
  <div style="margin-top:56px">${[['Pick your roles', 'Comment the codes under this post. One comment can list several.'], ['Get the full role', 'A Moledao recruiter replies with the job, the pay and the next step.'], ['Apply and chat', 'Your profile goes straight to the hiring team through Moledao.']].map(([a, b], i) => `<div style="display:flex;gap:28px;align-items:baseline;padding:24px 0;border-top:1.5px solid ${LINE}">
    <div class="m" style="font-weight:700;font-size:26px;color:${UP};width:40px">${i + 1}</div>
    <div><div style="font-weight:700;font-size:36px;letter-spacing:-.8px">${a}</div><div style="font-size:26px;color:${GRAY};font-weight:500;margin-top:6px">${b}</div></div></div>`).join('')}</div>
  <div style="margin-top:auto;border-top:1.5px solid ${INK};padding-top:40px;display:grid;grid-template-columns:1fr 1fr;gap:48px">
    ${(I.apply.blocks || [
      {kick: 'Looking', big: I.apply.openJobs, green: true, text: `open AI, web3 and payments roles on moledao.io, ${I.apply.newJobs7d} new this week.`},
      {kick: 'Hiring', big: '"HIRE"', text: "Comment it and Moledao's team gets in touch about your open role."}]).map(b => `<div><div class="kick" style="color:${INK}">${esc(b.kick)}</div>
      <div style="font-weight:800;font-size:64px;letter-spacing:-2.5px;${b.green ? `color:${UP};` : ''}margin-top:12px">${esc(b.big)}</div>
      <div style="font-size:27px;font-weight:600;line-height:1.3;margin-top:8px">${esc(b.text)}</div></div>`).join('')}
  </div>
  ${I.footer === '' ? '' : `<div class="m" style="margin-top:44px;font-weight:700;font-size:20px;letter-spacing:3px;color:${GRAY}">${esc(I.footer ?? 'NEW ISSUE EVERY MONDAY · FOLLOW HOTCOIN')}</div>`}`,
  `<div style="position:absolute;right:-380px;top:-300px;opacity:.08">${globe(900)}</div>`));

const browser = await chromium.launch();
const pg = await browser.newPage({viewport: {width: 1080, height: 1350}, deviceScaleFactor: 2});
const files = [];
for (const [i, html] of pages.entries()) {
  const f = path.join(OUT, `p${i + 1}.html`); fs.writeFileSync(f, html);
  await pg.goto('file://' + f, {waitUntil: 'networkidle'}); await pg.evaluate(() => document.fonts.ready);
  // QA: nothing may overflow its box (text cut off) or leave the safe area.
  const bad = await pg.evaluate(() => [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect(); if (!r.width || e.tagName === 'svg' || e.closest('svg')) return false;
    const clip = e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'hidden' && !e.closest('[style*="opacity"]');
    return clip || (r.bottom > 1350 - 40 && !e.closest('[style*="opacity"]')) || r.right > 1080 - 40 && !e.closest('[style*="opacity"]') && e.tagName !== 'DIV';
  }).map(e => e.textContent.trim().slice(0, 40)));
  if (bad.length) console.log(`page ${i + 1} NEEDS REVIEW:`, bad);
  const png = path.join(OUT, `${String(i + 1).padStart(2, '0')}.png`);
  await pg.screenshot({path: png}); files.push(png);
  await pg.screenshot({path: png.replace('.png', '.jpg'), type: 'jpeg', quality: 92});
}
// PDF for LinkedIn's native document upload (one page per slide, image-only so fonts can't drift).
const pdfHtml = `<html><body style="margin:0">${files.map(f => `<img src="${b64(f)}" style="width:1080px;height:1350px;display:block;page-break-after:always">`).join('')}</body></html>`;
const pp = await browser.newPage(); await pp.setContent(pdfHtml, {waitUntil: 'load'});
await pp.pdf({path: path.join(OUT, `jobs-weekly-${stamp}.pdf`), width: '1080px', height: '1350px', printBackground: true, margin: {top: 0, right: 0, bottom: 0, left: 0}});
await browser.close();
console.log(`${pages.length} pages -> ${OUT}`);
