// Hotcoin v2 kit: page shell, logo, backgrounds and chart helpers. Templates import from here.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
export { mascot } from './mascot.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..');
export const BRAND = join(ROOT, '..', 'logo');
export const url = (p) => pathToFileURL(p).href;

const svgFill = (f) => readFileSync(join(BRAND, f), 'utf8').replace(/fill="#ffffff"/gi, 'fill="currentColor"').replace(/fill="#000000"/gi, 'fill="currentColor"');
export const LOGO = svgFill('hotcoin-logo-white.svg');      // recolourable via CSS color
export const SYMBOL = svgFill('hotcoin-symbol-white.svg');
export const logo = (h = 40) => `<div class="logo" style="height:${h}px">${LOGO}</div>`;
export const symbol = (h = 40, style = '') => `<div class="logo" style="height:${h}px;${style}">${SYMBOL}</div>`;

export const SIZES = { feed: [1080, 1350], square: [1080, 1080], wide: [1920, 1080], story: [1080, 1920] };

/** Full HTML document for one frame. theme: ink | paper | limebg */
// zh: Noto Sans SC is ~10MB split into 100 slices, so it loads from Google Fonts; the QA step fails the render if it did not load.
const ZH = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@500;700;900&display=block">`;
export function page({ w = 1080, h = 1350, theme = 'ink', bg = '', body = '', css = '', head = '', lang = 'en' }) {
  if (lang === 'zh') { head += ZH; css += `.display,.h1,.h2{letter-spacing:0} .display{line-height:1.08} .h2{line-height:1.2}`; }
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="${url(join(HERE, 'kit.css'))}">
<style>body{width:${w}px;height:${h}px} ${css}</style>${head}</head>
<body><div class="canvas ${theme}" id="canvas" style="width:${w}px;height:${h}px">
<div class="layer" data-qa="bg">${bg}</div>${body}</div></body></html>`;
}

export const header = ({ tag = '', right = '', h = 40 } = {}) =>
  `<div class="head">${logo(h)}<div class="tag">${tag}${right}</div></div>`;

/* ---------- backgrounds (pure code, no AI) ---------- */
export function bgGrain({ opacity = 0.09, freq = 0.9 } = {}) {
  return `<svg class="layer" width="100%" height="100%"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.4"/></filter><rect width="100%" height="100%" filter="url(#gr)" opacity="${opacity}"/></svg>`;
}
export function bgGlow({ x = '85%', y = '10%', r = 900, color = '#B8F26A', opacity = 0.18 } = {}) {
  return `<div class="layer" style="background:radial-gradient(${r}px ${r}px at ${x} ${y}, ${color}${Math.round(opacity * 255).toString(16).padStart(2, '0')}, transparent 70%)"></div>`;
}
/** A field of squares. cells: array of 1 (gain) / -1 (loss) / 0. */
export function bgDayGrid({ cells, cols = 25, size = 30, gap = 8, x = 0, y = 0, up = '#2DBD85', down = '#F6465D', zero = '#2A3034', opacity = 1, highlight = [] }) {
  let s = '';
  cells.forEach((v, i) => {
    const cx = x + (i % cols) * (size + gap), cy = y + Math.floor(i / cols) * (size + gap);
    const hl = highlight.includes(i);
    s += `<rect x="${cx}" y="${cy}" width="${size}" height="${size}" fill="${v > 0 ? up : v < 0 ? down : zero}" ${hl ? 'stroke="#fff" stroke-width="5"' : ''}/>`;
  });
  return `<svg class="layer" width="100%" height="100%" style="opacity:${opacity}">${s}</svg>`;
}
/** Topographic "price terrain": the real price line stacked into contour lines. */
export function bgContour({ series, w, h, lines = 18, gap = 26, top = 0.25, amp = 0.45, color = '#B8F26A', opacity = 0.16, width = 2 }) {
  const min = Math.min(...series), max = Math.max(...series);
  let out = '';
  for (let k = 0; k < lines; k++) {
    const pts = series.map((v, i) => [i / (series.length - 1) * w, h * top + (1 - (v - min) / (max - min)) * h * amp + k * gap]);
    out += `<path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${(1 - k / lines) * opacity}"/>`;
  }
  return `<svg class="layer" width="${w}" height="${h}">${out}</svg>`;
}
/** Faint ticker tape rows. */
export function bgTicker({ text = '$BTC $ETH $SOL $XRP $DOGE $HYPE $SUI $TON $BNB $AAPL $NVDA $TSLA XAU', rows = 22, size = 40, color = 'currentColor', opacity = 0.05, lh = 62, mask = '' } = {}) {
  let s = ''; for (let i = 0; i < rows; i++) s += `<div style="white-space:nowrap;margin-left:${-((i * 137) % 400)}px">${(text + ' ').repeat(6)}</div>`;
  return `<div class="layer" style="font-family:var(--mono);font-weight:700;font-size:${size}px;line-height:${lh}px;color:${color};opacity:${opacity};overflow:hidden;${mask ? `-webkit-mask-image:${mask};mask-image:${mask}` : ''}">${s}</div>`;
}
/** Halftone of the Hotcoin symbol (or any svg mask) as a dot field. */
export function bgHalftoneSymbol({ w, h, size = 1100, x, y, step = 18, color = 'currentColor', opacity = 0.08 }) {
  x ??= w - size * 0.62; y ??= (h - size) / 2;
  const id = 'hs' + Math.random().toString(36).slice(2, 7);
  return `<svg class="layer" width="${w}" height="${h}" style="color:inherit"><defs>
<pattern id="${id}p" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="${step * 0.3}" fill="${color}"/></pattern>
<mask id="${id}m"><g transform="translate(${x} ${y}) scale(${size / 328})" style="color:#fff">${SYMBOL.replace(/<\/?svg[^>]*>/g, '')}</g></mask></defs>
<rect width="${w}" height="${h}" fill="url(#${id}p)" mask="url(#${id}m)" opacity="${opacity}"/></svg>`;
}

/* ---------- charts ---------- */
export function lineChart({ series, w, h, stroke = '#B8F26A', width = 5, fill = null, pad = 0, markers = [], min, max, grid = 0, gridColor = 'rgba(127,127,127,.18)' }) {
  min ??= Math.min(...series); max ??= Math.max(...series);
  const X = (i) => pad + i / (series.length - 1) * (w - pad * 2);
  const Y = (v) => pad + (1 - (v - min) / (max - min)) * (h - pad * 2);
  const d = series.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  let g = ''; for (let k = 1; k <= grid; k++) g += `<line x1="0" x2="${w}" y1="${h * k / (grid + 1)}" y2="${h * k / (grid + 1)}" stroke="${gridColor}" stroke-width="2" stroke-dasharray="4 8"/>`;
  const f = fill ? `<path d="${d} L${X(series.length - 1)} ${h} L${X(0)} ${h} Z" fill="${fill}"/>` : '';
  const m = markers.map(({ i, color = stroke, r = 12, ring = '#fff' }) => `<circle cx="${X(i)}" cy="${Y(series[i])}" r="${r}" fill="${color}" stroke="${ring}" stroke-width="5"/>`).join('');
  return { svg: `<svg width="${w}" height="${h}" style="overflow:visible;display:block">${g}${f}<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>${m}</svg>`, X, Y };
}
export const fmt = {
  usd: (n, d = 0) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }),
  bn: (n, d = 1) => '$' + n.toFixed(d) + 'B',
  pct: (n, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d) + '%',
  date: (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
};
