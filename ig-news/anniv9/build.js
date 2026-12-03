// Render the Hotcoin 9th Anniversary drafts (HTML/CSS -> Playwright, deviceScaleFactor 1).
// Usage: node ig-news/anniv9/build.js [A|B|C|D|all]
// Output: ig-news/anniv9/drafts/
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { spawnSync, spawn } = require('child_process');

const DIR = __dirname;
const OUT = path.join(DIR, 'drafts');
fs.mkdirSync(OUT, { recursive: true });

const STATIC = [
  { key: 'A', html: 'A_event_16x9.html', w: 1600, h: 900, out: 'A_event_16x9.jpg' },
  { key: 'B', html: 'B_ambassador_1x1.html', w: 1080, h: 1080, out: 'B_ambassador_1x1.jpg' },
  { key: 'C', html: 'C_slide1.html', w: 1080, h: 1350, out: 'C_carousel_1.jpg' },
  { key: 'C', html: 'C_slide2.html', w: 1080, h: 1350, out: 'C_carousel_2.jpg' },
  { key: 'C', html: 'C_slide3.html', w: 1080, h: 1350, out: 'C_carousel_3.jpg' },
  { key: 'C', html: 'C_slide4.html', w: 1080, h: 1350, out: 'C_carousel_4.jpg' },
];

async function shoot(browser, item) {
  const page = await browser.newPage({ viewport: { width: item.w, height: item.h }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(DIR, 'html', item.html));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, item.out), type: 'jpeg', quality: 93 });
  await page.close();
  console.log('wrote', item.out);
}

async function animate(browser) {
  const W = 1080, H = 1080, FPS = 30, SECS = 9;
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(DIR, 'html', 'D_counter_1x1.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const out = path.join(OUT, 'D_counter_1x1.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-r', String(FPS), out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = FPS * SECS;
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.setT(t), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i === 0) fs.writeFileSync(path.join(OUT, 'D_counter_frame0.jpg'), buf);
    if (i === Math.round(4.6 * FPS)) fs.writeFileSync(path.join(OUT, 'D_counter_mid.jpg'), buf);
    if (i === n - 1) fs.writeFileSync(path.join(OUT, 'D_counter_end.jpg'), buf);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await page.close();
  console.log('wrote D_counter_1x1.mp4');
}

(async () => {
  const which = (process.argv[2] || 'all').toUpperCase();
  const browser = await chromium.launch();
  for (const it of STATIC) if (which === 'ALL' || which === it.key) await shoot(browser, it);
  if (which === 'ALL' || which === 'D') await animate(browser);
  await browser.close();
})();
