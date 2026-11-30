// Hotcoin "Dot Charge" GIF: renders scene.html (three.js) with Playwright on the Mac GPU (ANGLE Metal) and pipes frames to ffmpeg.
// Sources / assets: all procedural; Hotcoin marks from official files only (see scene.js header). Music: original (numpy/scipy).
// Needs the three.js install in social/dot-3d (cd social/dot-3d && npm ci && npm i --no-save playwright).
// Usage (from repo root):
//   node social/dot-flash/render.mjs stills [45|916] [t1,t2,...]   -> out/still-*.jpg + out/contact-sheet[-916].jpg
//   node social/dot-flash/render.mjs video  [45|916]               -> out/dot-flash-silent[-916].mp4
// SPP=32 sub-frames per frame (AA + depth of field + soft shadows + motion blur), FPS=30. GPU=swiftshader forces software GL.
import {createRequire} from 'module';
import {spawn, execSync} from 'child_process';
import http from 'http';
import fs from 'fs';
import path from 'path';
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, '../..'), OUT = path.join(DIR, 'out');
const require = createRequire(path.join(ROOT, 'social/dot-3d/package.json'));
let pw; try { pw = require('playwright'); } catch { pw = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
const MODE = process.argv[2] || 'stills', FMT = process.argv[3] || '45';
const [W, H] = FMT === '916' ? [1080, 1920] : FMT === '11' ? [1024, 1024] : [1080, 1350], SUF = FMT === '916' ? '-916' : '';
const FPS = +process.env.FPS || 100 / 3, SPP = +process.env.SPP || 32;
const FFMPEG = fs.existsSync('/usr/bin/ffmpeg') ? '/usr/bin/ffmpeg' : 'ffmpeg';
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json'};
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream'}); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const SOFT = process.env.GPU === 'swiftshader';
const args = SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist', '--disable-gpu-watchdog', '--disable-renderer-backgrounding'];
const browser = await pw.chromium.launch(SOFT ? {args} : {args, channel: 'chromium'});
const page = await browser.newPage({viewport: {width: W, height: H}});
page.on('pageerror', (e) => console.error('PAGE ERROR', e.message));
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.error('console:', m.text().slice(0, 300)); });
const t0 = Date.now();
await page.goto(`http://127.0.0.1:${server.address().port}/social/dot-flash/scene.html?w=${W}&h=${H}&spp=${SPP}&fps=${FPS}${process.env.Q ? "&" + process.env.Q : ""}`);
const info = await page.waitForFunction(() => window.READY, null, {timeout: 120000}).then((h) => h.jsonValue());
const gl = await page.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'); const d = g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?'; });
console.log('gl:', gl, '| ready', JSON.stringify(info), `${Date.now() - t0}ms`);
fs.mkdirSync(OUT, {recursive: true});
const shot = () => page.screenshot({type: 'jpeg', quality: 95});
if (MODE === 'stills') {
  const times = (process.argv[4] || '0.3,1.8,4.2,6.0,8.1,10.2,12.0,13.0,13.9,15.4').split(',').map(Number);
  const files = [];
  for (const t of times) {
    const t1 = Date.now(); await page.evaluate((t) => window.setT(t), t);
    const f = path.join(OUT, `still${SUF}${process.env.TAG ? '-' + process.env.TAG : ''}-${t.toFixed(2)}.jpg`); fs.writeFileSync(f, await shot()); files.push(f);
    console.log('still', t, (Date.now() - t1) + 'ms');
  }
  const cols = Math.min(4, files.length), tw = 400, th = Math.round(tw * H / W), n = files.length;
  const inputs = files.map((f) => `-i "${f}"`).join(' ');
  let fc = files.map((_, i) => `[${i}:v]scale=${tw}:${th},drawtext=text='${times[i].toFixed(2)}s':x=12:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=6[v${i}]`).join(';');
  if (n > 1) fc += ';' + files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:layout=${files.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|')}:fill=black[out]`;
  else fc = fc.replace('[v0]', '[out]');
  execSync(`${FFMPEG} -loglevel error -y ${inputs} -filter_complex "${fc}" -map "[out]" -q:v 2 "${path.join(OUT, `contact-sheet${SUF}.jpg`)}"`);
  console.log('contact sheet ->', path.join(OUT, `contact-sheet${SUF}.jpg`));
} else {
  const out = path.join(OUT, `dot-flash-silent${SUF}.mp4`);
  const ff = spawn(FFMPEG, ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], {stdio: ['pipe', 'inherit', 'inherit']});
  const N = Math.round(info.dur * FPS), ts = Date.now();
  for (let i = 0; i < N; i++) {
    await page.evaluate((t) => window.setT(t), i / FPS);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 30 === 0) console.log(`frame ${i}/${N} ${((Date.now() - ts) / (i + 1)).toFixed(0)}ms/f`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log('wrote', out);
}
await browser.close(); server.close();
