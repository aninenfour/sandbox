// PT 10/12 anniversary mirror: team trip video (main X post 2130894974892093914, 13:18 UTC+8 10/12) with its two English title cards
// replaced in pt-BR. Renders transparent 1280x720 overlay PNGs; ffmpeg blurs the English text band and lays these on top.
// Run: PW_PATH=$(npm root -g)/playwright node social/pt/anniv9_video_pt.mjs <outdir>
import {createRequire} from 'module';
const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PW_PATH);
const OUT = process.argv[2];
const css = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@800&display=block');
*{margin:0;padding:0}body{width:1280px;height:720px;background:transparent;font-family:'Inter Tight';display:flex;flex-direction:column;align-items:center;justify-content:center;text-shadow:0 2px 14px rgba(0,0,0,.55)}`;
const cards = {
  'ov-start': `<div style="font-size:60px;font-weight:800;color:#fff;letter-spacing:-.5px;margin-top:-4px">Viagem do time 2026</div>`,
  'ov-end': `<div style="font-size:40px;font-weight:800;color:#fff;margin-top:-6px">A jornada continua</div><div style="font-size:40px;font-weight:800;color:#B8F26A;margin-top:8px">Hotcoin 9 anos</div>`,
};
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1280, height: 720}});
for (const [k, h] of Object.entries(cards)) {
  await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${h}</body></html>`, {waitUntil: 'networkidle'});
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  await pg.screenshot({path: `${OUT}/${k}.png`, omitBackground: true});
}
await br.close(); console.log('ok');
