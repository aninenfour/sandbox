// Hotcoin v2 render engine with automatic QA. Every frame is checked before it is saved:
//  fonts really loaded (no silent fallback), no text outside the safe area, no clipped or overlapping text,
//  no text smaller than 24px on a 1080 canvas, no em dashes. Failing frames are reported, never silently shipped.
// Usage (from a batch script): import { renderAll } from './render.mjs'; await renderAll(jobs, outDir)
//   job = { name, w, h, html }   -> outDir/name.png (2x) + outDir/_qa.json
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const QA = (opts) => {
  const { w, h, safe, minPx } = opts;
  const issues = [];
  const fams = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, ''));
  const used = new Set();
  const blocks = [];
  const walker = document.createTreeWalker(document.getElementById('canvas'), NodeFilter.SHOW_TEXT);
  const bySel = new Map();
  while (walker.nextNode()) {
    const t = walker.currentNode; if (!t.textContent.trim()) continue;
    const el = t.parentElement; if (el.closest('[data-qa=bg],[data-qa=skip],svg')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
    used.add(cs.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    const fs = parseFloat(cs.fontSize) * (el.closest('[data-scale]') ? +el.closest('[data-scale]').dataset.scale : 1);
    const label = t.textContent.trim().slice(0, 40);
    if (fs < minPx && !el.closest('[data-qa=small-ok]')) issues.push(`tiny text ${fs.toFixed(0)}px: "${label}"`);
    if (/—/.test(t.textContent)) issues.push(`em dash: "${label}"`);
    const pad = parseFloat(cs.fontSize) * (parseFloat(cs.fontSize) > 80 ? 0.21 : 0.12);
    const r = document.createRange(); r.selectNodeContents(t);
    const rects = [...r.getClientRects()].filter(q => q.width > 0.5 && q.height > 0.5);
    for (const q of rects) {
      if (!el.closest('[data-bleed]') && (q.left < safe || q.top + pad < safe || q.right > w - safe || q.bottom - pad > h - safe))
        issues.push(`outside safe area: "${label}"`);
    }
    if (!bySel.has(el)) bySel.set(el, []); bySel.get(el).push(...rects.map(q => ({ l: q.left, t: q.top + pad, r: q.right, b: q.bottom - pad })));
  }
  // clipped containers
  for (const el of document.querySelectorAll('#canvas *')) {
    if (el.closest('[data-qa=bg],svg')) continue;
    const cs = getComputedStyle(el);
    if ((cs.overflow === 'hidden' || cs.textOverflow === 'ellipsis') && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) && el.textContent.trim())
      issues.push(`clipped: <${el.tagName.toLowerCase()} class="${el.className}">`);
  }
  // overlaps between different text blocks (shrink by 2px to ignore touching)
  const ents = [...bySel.entries()];
  for (let i = 0; i < ents.length; i++) for (let j = i + 1; j < ents.length; j++) {
    const [a, ra] = ents[i], [b, rb] = ents[j];
    if (a.contains(b) || b.contains(a)) continue;
    for (const p of ra) for (const q of rb) {
      const x = Math.min(p.r, q.r) - Math.max(p.l, q.l) - 4, y = Math.min(p.b, q.b) - Math.max(p.t, q.t) - 4;
      if (x > 0 && y > 0) { issues.push(`overlap: "${a.textContent.trim().slice(0, 24)}" x "${b.textContent.trim().slice(0, 24)}"`); break; }
    }
  }
  if (/[\u4e00-\u9fff]/.test(document.getElementById('canvas').innerText) && !fams.includes('Noto Sans SC')) issues.push('font not loaded (fallback!): Noto Sans SC for Chinese text');
  for (const f of used) if (!['system-ui'].includes(f) && !fams.includes(f)) issues.push(`font not loaded (fallback!): ${f}`);
  return { issues: [...new Set(issues)], fonts: [...used] };
};

export async function renderAll(jobs, outDir, { scale = 2, thumbs = true } = {}) {
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const report = {};
  for (const job of jobs) {
    const { name, w, h, html } = job;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    const file = join(outDir, `.${name}.html`); writeFileSync(file, html);
    await page.goto('file://' + file, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => !window.__busy, null, { timeout: 20000 });
    const qa = await page.evaluate(QA, { w, h, safe: job.safe ?? 40, minPx: (job.minPx ?? 24) * w / 1080 });
    await page.screenshot({ path: join(outDir, `${name}.png`), clip: { x: 0, y: 0, width: w, height: h } });
    report[name] = qa;
    console.log(`${qa.issues.length ? 'QA FAIL' : 'QA ok  '}  ${name}  [${qa.fonts.join(', ')}]${qa.issues.length ? '\n    - ' + qa.issues.join('\n    - ') : ''}`);
    await page.close();
  }
  await browser.close();
  writeFileSync(join(outDir, '_qa.json'), JSON.stringify(report, null, 1));
  return report;
}
