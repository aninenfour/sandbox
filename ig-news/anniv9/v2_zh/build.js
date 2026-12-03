// Render the Simplified Chinese (ZH) versions of the Hotcoin 9th Anniversary v2 drafts (HTML/CSS -> Playwright at deviceScaleFactor 1, ffmpeg for the MP4).
// Usage: node ig-news/anniv9/v2_zh/build.js [A|B|C|D|all]      Output: ig-news/anniv9/drafts_v2_zh/
// Pages set window.READY (a promise) when their canvases are drawn. One browser, one page at a time (low memory).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const DIR = __dirname;
const OUT = path.join(DIR, '..', 'drafts_v2_zh');
fs.mkdirSync(OUT, { recursive: true });

const STATIC = [
  { key: 'A', html: 'A_event_16x9.html', w: 1600, h: 900, out: 'A_event_16x9.jpg' },
  { key: 'B', html: 'B_ambassador_1x1.html', w: 1080, h: 1080, out: 'B_ambassador_1x1.jpg' },
  { key: 'C', html: 'C_slide1.html', w: 1080, h: 1350, out: 'C_carousel_1.jpg' },
  { key: 'C', html: 'C_slide2.html', w: 1080, h: 1350, out: 'C_carousel_2.jpg' },
  { key: 'C', html: 'C_slide3.html', w: 1080, h: 1350, out: 'C_carousel_3.jpg' },
  { key: 'C', html: 'C_slide4.html', w: 1080, h: 1350, out: 'C_carousel_4.jpg' },
];

async function open(browser, html, w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('console', (m) => console.log('  [page]', m.text()));
  page.on('pageerror', (e) => console.log('  [page error]', e.message));
  await page.goto('file://' + path.join(DIR, html));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.READY || null);
  await page.waitForTimeout(250);
  return page;
}

async function shoot(browser, it) {
  const page = await open(browser, it.html, it.w, it.h);
  await page.screenshot({ path: path.join(OUT, it.out), type: 'jpeg', quality: 94 });
  await page.close();
  console.log('wrote', it.out);
}

async function animate(browser) {
  const W = 1080, H = 1080, FPS = 30, SECS = 9.5;
  const page = await open(browser, 'D_counter_1x1.html', W, H);
  const out = path.join(OUT, 'D_counter_1x1.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', '-r', String(FPS), out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(FPS * SECS);
  const MID = Math.round(4.8 * FPS);
  const only = process.env.FRAMES ? process.env.FRAMES.split(',').map(Number) : null;
  for (let i = 0; i < n; i++) {
    if (only && !only.includes(i)) continue;
    await page.evaluate((t) => window.setT(t), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (only) { fs.writeFileSync(path.join(OUT, `_D_f${i}.jpg`), buf); continue; }
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i === MID) fs.writeFileSync(path.join(OUT, 'D_counter_mid.jpg'), buf);
    if (i === 0) fs.writeFileSync(path.join(OUT, 'D_counter_frame0.jpg'), buf);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await page.close();
  if (only) fs.rmSync(out, { force: true });
  else console.log('wrote D_counter_1x1.mp4');
}

(async () => {
  const which = (process.argv[2] || 'all').toUpperCase();
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const it of STATIC) if (which === 'ALL' || which === it.key || which === it.out.toUpperCase()) await shoot(browser, it);
  if (which === 'ALL' || which === 'D') await animate(browser);
  await browser.close();
})();
