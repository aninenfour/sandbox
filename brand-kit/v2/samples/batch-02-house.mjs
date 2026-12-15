// Batch 02: the same real data as batch-01, rebuilt on the HOUSE styles Alex approved (art template, photo news slide,
// lime promo). Purpose: side-by-side check of batch-01 (Claude's v2 look) vs the team's own look. Samples, not posts:
// several topics overlap data posts the team already ran (Dec 2, Dec 6, Dec 8, Dec 13), so do not post these as-is.
// Sources (every number):
//  BTC: Binance spot BTCUSDT daily candles (UTC), data-api.binance.vision, fetched 2026-12-14, through the Dec 13 close.
//       ATH high $126,199.63 on Oct 6, 2025; Dec 13 close $47,601.21 (-62.3%); 2026 open $87,648.21; 2026 low
//       $40,832.87 on Dec 5; YTD -45.7%.
//  Stablecoins: DefiLlama stablecoins.llama.fi/stablecoincharts/all, total pegged USD, fetched 2026-12-14.
//  Lucky draw: Hotcoin's own X posts (Dec 9 and Dec 12, 2026); prizes and end time as posted.
// Run: PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/batch-02-house.mjs [filter]
//      (needs brand-kit/v2/scripts/fetch-gallery.sh once)
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAll } from '../kit/render.mjs';
import { lineChart, fmt } from '../kit/kit.mjs';
import { C, gallery, img, ASSETS } from '../house/house.mjs';
import artData from '../house/art-data.mjs';
import newsPhoto from '../house/news-photo.mjs';
import promo from '../house/promo.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const btc = JSON.parse(readFileSync(join(ASSETS, 'btc-daily.json'), 'utf8'));
const S = btc.summary, daily = btc.daily;
const usd0 = (n) => fmt.usd(Math.round(n));

// ---- panel: BTC daily close, Jan 2025 to Dec 13 2026 ----
function btcPanel(t) {
  const closes = daily.map(r => r[2]);
  const iA = daily.findIndex(r => r[0] === S.ath.d), iE = closes.length - 1;
  const ch = lineChart({ series: closes, w: 936, h: 380, stroke: C.paper, width: 4, fill: 'rgba(126,194,90,.14)', min: 35000, max: 130000,
    markers: [{ i: iA, color: C.paper, ring: C.ink, r: 11 }, { i: iE, color: C.down, ring: C.ink, r: 11 }], grid: 3, gridColor: 'rgba(255,255,255,.08)' });
  const lab = (i, txt, col, dx, dy, right) => `<div class="m" style="position:absolute;left:${ch.X(i) + dx}px;top:${ch.Y(closes[i]) + dy}px;font-size:24px;font-weight:700;color:${col};white-space:nowrap;${right ? 'transform:translateX(-100%)' : ''}">${txt}</div>`;
  return `<div class="m" style="display:flex;justify-content:space-between;font-size:24px;letter-spacing:1px;color:${C.dim}"><span>${t.chartL}</span><span>${t.chartR}</span></div>
<div style="position:relative;margin-top:44px">${ch.svg}${lab(iA, t.ath, C.paper, 22, -16)}${lab(iE, t.now, C.down, -26, 22, true)}</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);margin-top:40px;border-top:1px solid ${C.line}">
${t.stats.map(([l, v, c]) => `<div style="padding-top:22px"><div class="m" style="font-size:24px;color:${C.dim}">${l}</div><div class="m" style="font-size:40px;font-weight:700;margin-top:8px;color:${c || C.paper}">${v}</div></div>`).join('')}</div>`;
}
const stats = [['2026 open', usd0(S.open2026)], ['2026 low', usd0(S.low2026.l)], ['YTD', fmt.pct(S.ytd), C.down]];

export const jobs = [];
jobs.push({ name: 'h01-art-btc-from-top', ...artData({ bg: '06',
  kicker: 'Bitcoin from its all-time high', hero: fmt.pct(S.fromAth), heroColor: C.down,
  line1: 'From $126,199 on Oct 6, 2025<br>to $47,601 at the Dec 13 close.', line2: 'Down 45.7% since Jan 1.',
  panel: btcPanel({ chartL: 'BTC DAILY CLOSE', chartR: 'JAN 2025 TO DEC 13, 2026', ath: 'ATH $126,199', now: 'DEC 13  $47,601', stats }),
  panelTop: 560, date: 'DEC 13, 2026' }) });

jobs.push({ name: 'h01b-art-btc-from-top-zh', ...artData({ bg: '06', lang: 'zh',
  kicker: '比特币距历史最高点', hero: fmt.pct(S.fromAth), heroColor: C.down,
  line1: '2025年10月6日 $126,199<br>12月13日收盘 $47,601', line2: '今年以来下跌 45.7%',
  panel: btcPanel({ chartL: 'BTC 日收盘价', chartR: '2025.1 至 2026.12.13', ath: '最高 $126,199', now: '12.13  $47,601',
    stats: [['2026 开盘', usd0(S.open2026)], ['2026 最低', usd0(S.low2026.l)], ['年初至今', fmt.pct(S.ytd), C.down]] }),
  panelTop: 560, date: '2026.12.13' }) });

// ---- stablecoins, mirrored layout on a left-subject background ----
const stc = JSON.parse(readFileSync(join(ASSETS, 'stablecoins-total.json'), 'utf8'));
const days = Object.keys(stc).filter(d => d >= '2025-06-01').sort();
const sv = days.map(d => stc[d]); // already in $B
const iPk = sv.indexOf(Math.max(...sv)), iNow = sv.length - 1, iYr = days.indexOf('2025-12-13');
{
  const ch = lineChart({ series: sv, w: 936, h: 380, stroke: C.paper, width: 4, fill: 'rgba(126,194,90,.14)', min: 240, max: 320,
    markers: [{ i: iPk, color: C.green, ring: C.ink, r: 11 }, { i: iNow, color: C.down, ring: C.ink, r: 11 }], grid: 3, gridColor: 'rgba(255,255,255,.08)' });
  const lab = (i, txt, col, dx, dy, right) => `<div class="m" style="position:absolute;left:${ch.X(i) + dx}px;top:${ch.Y(sv[i]) + dy}px;font-size:24px;font-weight:700;color:${col};white-space:nowrap;${right ? 'transform:translateX(-100%)' : ''}">${txt}</div>`;
  const panel = `<div class="m" style="display:flex;justify-content:space-between;font-size:24px;letter-spacing:1px;color:${C.dim}"><span>TOTAL USD STABLECOIN SUPPLY</span><span>JUN 2025 TO DEC 13</span></div>
<div style="position:relative;margin-top:60px">${ch.svg}${lab(iPk, 'PEAK $' + sv[iPk].toFixed(1) + 'B · ' + fmt.date(days[iPk]).replace(/, \d+$/, '').toUpperCase(), C.green, 0, -64, true)}${lab(iNow, 'NOW $' + sv[iNow].toFixed(1) + 'B', C.down, -10, 26, true)}</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);margin-top:56px;border-top:1px solid ${C.line}">
${[['Dec 13, 2025', '$' + sv[iYr].toFixed(1) + 'B'], ['Peak', '$' + sv[iPk].toFixed(1) + 'B'], ['Dec 13, 2026', '$' + sv[iNow].toFixed(1) + 'B', C.down]].map(([l, v, c]) => `<div style="padding-top:22px"><div class="m" style="font-size:24px;color:${C.dim}">${l}</div><div class="m" style="font-size:40px;font-weight:700;margin-top:8px;color:${c || C.paper}">${v}</div></div>`).join('')}</div>`;
  jobs.push({ name: 'h02-art-stablecoins', ...artData({ bg: '04',
    kicker: 'Stablecoin supply', hero: '−$' + (sv[iYr] - sv[iNow]).toFixed(1) + 'B', heroColor: C.paper, heroSize: 140,
    line1: 'less stablecoin cash<br>than a year ago.', line2: `$${sv[iYr].toFixed(1)}B to $${sv[iNow].toFixed(1)}B. Peak was $${sv[iPk].toFixed(1)}B.`,
    panel, panelTop: 560, date: 'DEC 13, 2026', headW: 600 }) });
}

// ---- photo news slide (gallery stone-bitcoin as the hero image) ----
jobs.push({ name: 'h03-news-btc-2026', ...newsPhoto({ photo: gallery('btc1').uri, photoPos: 'right center', photoH: 920, pager: '1/5',
  kicker: 'BTC · 2026 so far', size: 92, title: `Bitcoin's 2026<br>in <span class="hl">4 numbers.</span>`,
  text: `From <b>${usd0(S.open2026)}</b> on Jan 1 to <b>$47,601</b> at the Dec 13 close. The low came on Dec 5 at <b>${usd0(S.low2026.l)}</b>.` }) });

// ---- promo on lime (anniversary lucky draw) ----
jobs.push({ name: 'h04-promo-lucky-draw', ...promo({ tag: 'LUCKY DRAW',
  title: 'Anniversary<br>lucky draw', big: '1 BTC', sub: 'is one of the<br>3 grand prizes.',
  object: img(join(ASSETS, 'coins/bitcoin.png')), objW: 500, objRight: -150, objTop: 600, bigSize: 200,
  rows: [{ v: 'Porsche', l: '911 Carrera GTS' }, { v: 'Rolex', l: 'Datejust 41' }, { v: '1 BTC', l: 'Bitcoin' }],
  foot: 'ENDS DEC 30, 08:00 UTC', rowsBottom: 130 }) });

const only = process.argv[2];
await renderAll(only ? jobs.filter(j => j.name.includes(only)) : jobs, join(HERE, 'out'));
