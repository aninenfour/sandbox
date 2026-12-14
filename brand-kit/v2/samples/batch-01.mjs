// Test batch 01 for visual identity v2. Every number below is real and sourced:
//  BTC: Binance spot BTCUSDT daily candles (UTC), data-api.binance.vision, fetched 2026-12-14, through the Dec 13 close.
//  Stablecoins: DefiLlama stablecoins.llama.fi/stablecoincharts/all, total pegged USD, fetched 2026-12-14 (Dec 13 values).
//  Anniversary lucky draw: Hotcoin's own X posts (Dec 9 and Dec 12, 2026); prizes and end time copied as posted.
//  Thodex: Faruk Fatih Özer sentenced to 11,196 years (Turkish court, Sept 2023; Reuters/AP), as in the Dec 13 daily reel.
// Run: PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/batch-01.mjs [filter]
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAll } from '../kit/render.mjs';
import { fmt } from '../kit/kit.mjs';
import dataPost from '../templates/data-post.mjs';
import newsCard from '../templates/news-card.mjs';
import carousel from '../templates/carousel.mjs';
import announcement from '../templates/announcement.mjs';
import meme from '../templates/meme.mjs';
import reelCover from '../templates/reel-cover.mjs';
import wide from '../templates/wide.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const btc = JSON.parse(readFileSync(join(HERE, '../assets/btc-daily.json'), 'utf8'));
const S = btc.summary;
const daily = btc.daily; // [date, o, c, h, l]
const athIdx = daily.findIndex(r => r[0] === S.ath.d);
const weekly = daily.filter((_, i) => i % 3 === 0 || i === athIdx || i === daily.length - 1);
const closes = weekly.map(r => r[2]);
const wAth = weekly.findIndex(r => r[0] === S.ath.d);

export const jobs = [];
jobs.push({ name: '01-data-btc-from-top', ...dataPost({
  tag: 'BTC · DEC 13, 2026', kicker: 'Bitcoin from its all-time high', tone: 'down',
  hero: fmt.pct(S.fromAth, 1).replace('−', '−'),
  line1: `$126,199 on Oct 6, 2025.`, line2: `${fmt.usd(S.close)} at the Dec 13 close.`,
  series: closes, markers: [{ i: wAth, color: '#0B0E11' }, { i: closes.length - 1, color: '#E5484D' }],
  notes: [{ i: wAth, text: 'ATH', dx: -20, dy: -62 }, { i: closes.length - 1, text: 'DEC 13', dx: -30, dy: 16, align: 'right', color: '#E5484D' }],
  stats: [{ l: '2026 open', v: fmt.usd(S.open2026) }, { l: '2026 low', v: fmt.usd(S.low2026.l) }, { l: 'YTD', v: fmt.pct(S.ytd), tone: 'down' }],
}) });

jobs.push({ name: '01b-data-btc-from-top-zh', ...dataPost({ lang: 'zh',
  tag: 'BTC · 2026.12.13', kicker: '比特币距历史最高点', tone: 'down', hero: fmt.pct(S.fromAth, 1),
  line1: '2025年10月6日：$126,199', line2: '12月13日收盘：$47,601',
  series: closes, markers: [{ i: wAth, color: '#0B0E11' }, { i: closes.length - 1, color: '#E5484D' }],
  notes: [{ i: wAth, text: '历史最高', dx: -40, dy: -62 }, { i: closes.length - 1, text: '12.13', dx: -30, dy: -64, align: 'right', color: '#E5484D' }],
  stats: [{ l: '2026 开盘', v: fmt.usd(S.open2026) }, { l: '2026 最低', v: fmt.usd(S.low2026.l) }, { l: '年初至今', v: fmt.pct(S.ytd), tone: 'down' }],
}) });

const stc = JSON.parse(readFileSync(join(HERE, '../assets/stablecoins-total.json'), 'utf8'));
const stcKeys = Object.keys(stc).filter(k => k >= '2025-12-13' && k <= '2026-12-13');
const stcSeries = stcKeys.map(k => stc[k]);
const stcPeak = stcKeys.reduce((a, k) => stc[k] > stc[a] ? k : a, stcKeys[0]);
jobs.push({ name: '02-news-stablecoins', ...newsCard({
  tag: 'Research · Dec 14, 2026', kicker: 'Stablecoin supply',
  headline: `The dollar pile is <span class="mark">shrinking</span>`,
  sub: `Total stablecoin supply fell from $304.9B to $281.1B in a year, after peaking at $312.3B in May.`,
  series: stcSeries, contour: stcSeries,
  markers: [{ i: stcKeys.indexOf(stcPeak), color: '#B8F26A', ring: '#07090A' }, { i: stcSeries.length - 1, color: '#F6465D', ring: '#07090A' }],
  notes: [{ i: stcKeys.indexOf(stcPeak), text: 'PEAK · MAY 17', dx: -90, dy: -66 }, { i: stcSeries.length - 1, text: 'DEC 13', dx: -30, dy: 14, align: 'right', color: '#F6465D' }],
  statLabel: '12-month change', stat: '−$23.8B', tone: 'down',
  why: 'Fewer stablecoins on-chain means less cash parked and ready to buy.',
}) });

const y26 = daily.filter(r => r[0] >= '2026-01-01');
const cells = y26.map(r => Math.sign(r[2] - r[1]));
const iWorst = y26.findIndex(r => r[0] === S.worst[0]), iBest = y26.findIndex(r => r[0] === S.best[0]);
const y26c = y26.map(r => r[2]);
jobs.push(...carousel({ name: '03-carousel-btc-2026', series: 'Year in review', handle: '@HotcoinGlobal', slides: [
  { type: 'cover', kicker: 'Through the Dec 13 close', title: `Bitcoin’s 2026 in 4 numbers<span class="sq"></span>`, sub: 'Number 3 happened in 48 hours.',
    grid: { cells, cols: 25, size: 34, gap: 8, x: 72, y: 170, zero: '#2A3034' } },
  { type: 'number', kicker: '01 · Year to date', hero: fmt.pct(S.ytd), tone: 'down', line1: '$87,648 on Jan 1.', line2: '$47,601 at the Dec 13 close.',
    series: y26c, markers: [{ i: 0, color: '#F4F6F5', ring: '#07090A' }, { i: y26c.length - 1, color: '#F6465D', ring: '#07090A' }] },
  { type: 'grid', kicker: '02 · Green days', a: String(S.green), aLabel: `of ${S.days} days closed green`, gridH: 520,
    grid: { cells, cols: 25, size: 30, gap: 7.4, highlight: [iWorst, iBest] }, line: `${S.red} closed red. Outlined: the two days in number 3.` },
  { type: 'split', kicker: '03 · 48 hours', title: 'The worst day and the best day were back to back.',
    cells: [{ l: 'Feb 5', v: fmt.pct(S.worst[1]), tone: 'down', s: 'Worst day of 2026' }, { l: 'Feb 6', v: fmt.pct(S.best[1]), tone: 'up', s: 'Best day of 2026' }],
    candles: y26.filter(r => r[0] >= '2026-02-01' && r[0] <= '2026-02-10').map(r => ['FEB ' + +r[0].slice(8), r[1], r[2], r[3], r[4], r[0] === '2026-02-05' || r[0] === '2026-02-06']),
    line: 'Selling the first day meant missing the second.' },
  { type: 'number', kicker: '04 · The low', hero: '$40,833', size: 250, line1: 'Lowest price of 2026.', line2: 'Dec 5, intraday.',
    series: y26.slice(-60).map(r => r[4]), tone: 'down', markers: [{ i: y26.slice(-60).findIndex(r => r[0] === '2026-12-05'), color: '#F6465D', ring: '#07090A' }] },
  { type: 'end', title: `Your move<span class="sq"></span>`, sub: 'Spot, futures and live charts in one app. Not financial advice.', cta: 'hotcoin.com', expr: 'happy', pose: 'point' },
] }));

jobs.push({ name: '04-announce-lucky-draw', ...announcement({
  tag: '9th Anniversary', kicker: 'Lucky draw · only 1 of each', title: `One Porsche.<br>One Rolex.<br>One BTC<span class="sq"></span>`, titleSize: 150,
  items: [{ t: 'Porsche 911 Carrera GTS', s: '1 winner' }, { t: 'Rolex Datejust 41', s: '1 winner' }, { t: '1 BTC', s: '1 winner' }],
  whenLabel: 'Ends', when: 'Dec 30, 08:00 UTC', cta: 'Enter on hotcoin.com',
}) });

const redGlow = `<svg style="position:absolute;inset:0" width="1080" height="1050"><path d="M0 220 L120 260 L200 240 L300 380 L380 350 L470 520 L560 470 L660 640 L760 600 L860 800 L1080 900" fill="none" stroke="#F6465D" stroke-width="10" opacity=".55"/></svg>`;
jobs.push({ name: '05-meme-healthy-correction', ...meme({
  caption: 'BTC in 2026: −45.7%<br>Me, every morning: “healthy correction”',
  scene: redGlow, mascot: { expr: 'smug', pose: 'hips' }, mascotSize: 640, mascotBottom: -40,
}) });
jobs.push({ name: '06-meme-3am', ...meme({
  caption: 'me at 3am refreshing the chart like it owes me money',
  scene: redGlow + `<div style="position:absolute;left:50%;bottom:-170px;transform:translateX(-50%) rotate(-4deg);z-index:3;width:300px;height:420px;border-radius:44px;background:#0B0E11;border:10px solid #2A3034;box-shadow:0 0 120px 30px rgba(246,70,93,.35)">
      <svg width="280" height="400" style="position:absolute;left:0;top:0"><rect x="14" y="14" width="252" height="372" rx="30" fill="#1A0C0E"/><path d="M30 120 L80 140 L110 130 L150 210 L180 200 L220 290 L250 300" fill="none" stroke="#F6465D" stroke-width="9" stroke-linejoin="round"/></svg></div>`,
  sceneBg: 'radial-gradient(700px 600px at 50% 70%, #3A1418, #07090A 75%)', mascot: { expr: 'sleepy', pose: 'stand', look: [0, 0.6] }, mascotSize: 560, mascotBottom: 120,
}) });

jobs.push({ name: '07-reel-cover-thodex', ...reelCover({
  series: 'Money stories', kicker: 'Turkey · 2021', hero: '11,196', tone: 'down', heroSize: 290,
  title: 'years in prison for one crypto boss', sub: 'The Thodex story and the 3 red flags everyone missed.',
  ep: 'Watch to the end', tape: 'FREE DOGE · WITHDRAWALS PAUSED · BACK IN 4 DAYS · 390,000 USERS ·',
}) });

jobs.push({ name: '09-wide-banner', ...wide({
  kicker: 'Trading since 2017', title: `Crypto, stocks, gold.<br>One account<span class="sq"></span>`,
  sub: 'Spot, futures and TradFi in one app.', cta: 'hotcoin.com',
  mascot: { expr: 'smug', pose: 'point' }, flip: true,
}) });

const only = process.argv[2];
await renderAll(only ? jobs.filter(j => j.name.includes(only)) : jobs, join(HERE, 'out'));
