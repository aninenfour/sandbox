// Dot reply stickers: 12 transparent 512x512 PNGs from the vector master, plus a contact sheet.
// Run: PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/dot-stickers.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mascot } from '../kit/mascot.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');
const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out', 'dot-stickers');
mkdirSync(OUT, { recursive: true });
const set = [
  ['gm', 'neutral', 'wave'], ['bullish', 'happy', 'cheer'], ['bearish', 'sad', 'sit'], ['wen', 'up', 'stand'],
  ['side-eye', 'sideeye', 'hips'], ['shocked', 'shocked', 'shrug'], ['focused', 'focused', 'point'], ['angry', 'angry', 'hips'],
  ['sleepy', 'sleepy', 'sit'], ['smug', 'smug', 'hips'], ['idk', 'neutral', 'shrug'], ['this', 'focused', 'point'],
];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 512, height: 512 } });
for (const [name, expr, pose] of set) {
  await p.setContent(`<body style="margin:0;background:transparent;display:grid;place-items:center;width:512px;height:512px">${mascot({ expr, pose, size: 400, shadow: false })}</body>`);
  await p.screenshot({ path: join(OUT, `dot-${name}.png`), omitBackground: true });
}
const cells = set.map(([n, e, po]) => `<div style="text-align:center">${mascot({ expr: e, pose: po, size: 230, shadow: false })}<div style="font:600 22px 'JetBrains Mono',monospace;color:#A3ADA9;letter-spacing:.06em;text-transform:uppercase">${n}</div></div>`).join('');
const sheet = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
await sheet.setContent(`<body style="margin:0;background:#07090A;display:grid;grid-template-columns:repeat(6,1fr);gap:20px 0;padding:40px">${cells}</body>`);
await sheet.screenshot({ path: join(OUT, '..', '08-dot-sticker-sheet.png'), fullPage: true });
await b.close();
console.log('stickers ->', OUT);
