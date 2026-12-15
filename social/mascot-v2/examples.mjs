// Pip in context: real post examples built on the v2 "Signal" templates (brand-kit/v2, PR #1) with Pip swapped in for Dot,
// rendered through the kit's QA renderer (font fallback, safe area, overlap, clipping, text under 24px, em dashes).
// Facts: Fear & Greed Index 6 on Dec 14, 2026, 32 straight days below 25 (alternative.me, see fng.json).
// Forex pip basics: a pip is 0.0001 for most pairs and 0.01 for yen pairs; on a standard lot (100,000 units) of a USD-quoted
// pair such as EUR/USD one pip is worth $10 (standard definition, e.g. Investopedia "Pip").
// Photo: Kin Li on Unsplash (unsplash.com/photos/GiWQkGhmLZs), free Unsplash licence; logged in hotcoin-tradfi/FOOTAGE_CREDITS.md.
// Run: PW_PATH=$(npm root -g)/playwright node social/mascot-v2/examples.mjs
import fs from 'fs';
import {execSync} from 'child_process';
const ROOT = '/home/user/sandbox', DIR = `${ROOT}/social/mascot-v2`;

// 1. the Signal kit: in the repo once PR #1 merges, else pulled from its branch into /tmp
let KIT = `${ROOT}/brand-kit/v2`;
if (!fs.existsSync(`${KIT}/kit/kit.mjs`)) {
  KIT = '/tmp/signal-kit/brand-kit/v2';
  fs.rmSync('/tmp/signal-kit', {recursive: true, force: true}); fs.mkdirSync('/tmp/signal-kit');
  execSync(`git -C ${ROOT} fetch -q origin claude/project-thread-xiiokj && git -C ${ROOT} archive FETCH_HEAD brand-kit/v2 | tar -x -C /tmp/signal-kit`);
  execSync(`cp -r ${ROOT}/brand-kit/logo /tmp/signal-kit/brand-kit/logo`);
}
// 2. swap Dot for Pip: same mascot() signature the templates call
fs.writeFileSync(`${KIT}/kit/mascot.mjs`, `// Pip shim (mascot v2, reconciled). Dot expression names map to Pip moods; poses become body tilt.
import {pip} from '${DIR}/pip.mjs';
const MAP = {sideeye: 'skeptical', sad: 'worried'};
const TILT = {point: -6, shrug: 0, hips: 4, wave: -4, cheer: 0, sit: 0, stand: 0};
export const EXPRESSIONS = {}; export const POSES = TILT;
export function mascot({expr = 'neutral', pose = 'stand', size = 400, sticker = true, look, hidden, tilt, mood} = {}) {
  if (hidden) return '';
  return pip({mood: mood || MAP[expr] || expr, size, sticker, look, tilt: tilt ?? TILT[pose] ?? 0, shadow: false});
}
`);
const {renderAll} = await import(`${KIT}/kit/render.mjs`);
const meme = (await import(`${KIT}/templates/meme.mjs`)).default;
const carousel = (await import(`${KIT}/templates/carousel.mjs`)).default;
const wide = (await import(`${KIT}/templates/wide.mjs`)).default;
const {pip} = await import(`${DIR}/pip.mjs`);

const PHOTO = `file://${DIR}/photos/city-window.jpg`;
const jobs = [];
jobs.push({name: 'ex-01-meme-window', ...meme({
  caption: 'Dec 14: day 32 of Extreme Fear.<br>Pip is still watching.',
  sceneBg: `linear-gradient(to bottom, rgba(7,9,10,0) 55%, rgba(7,9,10,.75)), url(${PHOTO}) center 30%/cover`,
  scene: `<div style="position:absolute;left:70px;bottom:-30px;z-index:3">${pip({mood: 'stare', size: 560, look: [.75, -.35], shadow: false})}</div>
          <div style="position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(to bottom,transparent,#07090A)"></div>`,
  mascot: {hidden: true},
})});
jobs.push({name: 'ex-02-meme-apy', ...meme({
  caption: 'Group chat: “guaranteed 40% APY, zero risk”<br>Pip:',
  sceneBg: 'radial-gradient(800px 700px at 50% 62%, #1A2412, #07090A 72%)',
  mascot: {mood: 'skeptical', sticker: false}, mascotSize: 700, mascotBottom: -60,
})});
jobs.push(...carousel({name: 'ex-03-what-is-a-pip', series: 'Pip explains', handle: '@HotcoinGlobal', slides: [
  {type: 'cover', kicker: 'Pip explains', title: `What is a pip<span class="sq"></span>`, sub: 'The smallest move a price can make, and the reason our mascot has its name.'},
  {type: 'number', kicker: '01 · Most currency pairs', hero: '0.0001', size: 250, line1: 'One pip on EUR/USD.', line2: '1.0850 to 1.0851 is one pip.'},
  {type: 'number', kicker: '02 · Yen pairs', hero: '0.01', line1: 'Pairs quoted in yen use two decimals.', line2: 'USD/JPY 150.00 to 150.01 is one pip.'},
  {type: 'number', kicker: '03 · What it is worth', hero: '$10', tone: 'up', line1: 'One pip on a standard lot of EUR/USD.', line2: '100,000 units. Smaller lots, smaller pips.'},
  {type: 'end', title: `Meet Pip<span class="sq"></span>`, sub: 'Small moves, calm eye. Not financial advice.', cta: 'hotcoin.com', expr: 'stare'},
]}));
jobs.push({name: 'ex-04-wide-meet-pip', ...wide({
  kicker: 'Meet Pip', title: `The calm one in a loud market<span class="sq"></span>`,
  sub: 'One eye on the chart. No mouth, no hype.', cta: 'hotcoin.com', mascot: {mood: 'stare', sticker: false},
})});

const report = await renderAll(jobs, `${DIR}/examples`);
for (const f of fs.readdirSync(`${DIR}/examples`)) if (f.startsWith('.')) fs.rmSync(`${DIR}/examples/${f}`);
process.exitCode = Object.values(report).some(r => r.issues.length) ? 1 : 0;
