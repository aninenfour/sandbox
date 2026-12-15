// Hotcoin HOUSE kit: the team's own approved X styles, codified so they render the same way every time and pass QA.
// Built on what Alex approved (see /mnt/project-files/taste/design-taste-register.md and brand-kit/v2/README.md):
//  - Inter Tight for headlines and body, JetBrains Mono for kickers/dates/numbers in tables,
//    Unbounded or Russo One for promo/product display, Instrument Serif italic only as an accent (What to Watch title).
//  - The designer's 17 classical halftone backgrounds (green set) on ink, rotated, never the same two days running.
//  - Frosted dark data panel, white logo bottom-right, mono date bottom-left. No source lines on the graphic.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOGO } from '../kit/kit.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
export const ASSETS = join(HERE, '..', 'assets');

export const C = {
  ink: '#07090A', ink2: '#0B0E11', paper: '#F2F0E8', lime: '#B8F26A', green: '#7EC25A',
  up: '#5FD38D', down: '#FF6B6B',               // on dark (art template)
  gain: '#17A86B', loss: '#E5484D',             // on white (white data post)
  dim: 'rgba(242,240,232,.6)', line: 'rgba(255,255,255,.12)',
};

// Gallery: id -> [subject side in the 16:9 original, name, x offset]. Mirrors social/daily/bgset.py SET.
export const GALLERY = {
  '01': ['l', 'caryatids', 0], '02': ['r', 'aqueduct', 0], '03': ['r', 'ruined arch', -400], '04': ['l', 'athena', -150],
  '05': ['l', 'colonnade', 0], '06': ['r', 'colossus foot', -300], '07': ['r', 'colosseum', 0], '08': ['l', 'ionic column', 0],
  '09': ['r', 'draped statue', 0], '10': ['l', 'horse frieze', 0], '11': ['r', 'bronze horse', -150], '12': ['r', 'pantheon dome', 0],
  '13': ['l', 'medusa', 0], '14': ['l', 'sounion temple', 0], '15': ['r', 'parthenon', 0], '16': ['r', 'hill temple', 0],
  '17': ['r', 'winged victory', -200], btc1: ['r', 'stone bitcoin', 0],
};
export function gallery(id) {
  const f = join(ASSETS, 'gallery', `${id}.jpg`);
  if (!existsSync(f)) throw new Error(`gallery ${id} missing: run brand-kit/v2/scripts/fetch-gallery.sh`);
  return { uri: 'data:image/jpeg;base64,' + readFileSync(f).toString('base64'), side: GALLERY[id][0], name: GALLERY[id][1], x: GALLERY[id][2] };
}
export const img = (f, t = 'png') => `data:image/${t};base64,` + readFileSync(f).toString('base64');
export const logo = (h = 30, color = C.paper) => `<div style="height:${h}px;color:${color};display:flex">${LOGO.replace('<svg', `<svg style="height:${h}px;width:auto"`)}</div>`;

const FONTS = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700&family=Unbounded:wght@600;700;800&family=Russo+One&family=Instrument+Serif:ital@1&display=block">`;
const ZH = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@500;700;900&display=block">`;

/** One frame. Same QA contract as kit.page(): #canvas root, background layers marked data-qa="bg". */
export function housePage({ w = 1080, h = 1350, bodyBg = C.ink, color = C.paper, body = '', css = '', lang = 'en' }) {
  const sc = lang === 'zh' ? `,'Noto Sans SC'` : '';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">${FONTS}${lang === 'zh' ? ZH : ''}<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:${w}px;height:${h}px;overflow:hidden}
#canvas{position:relative;width:${w}px;height:${h}px;overflow:hidden;background:${bodyBg};color:${color};font-family:'Inter Tight'${sc},sans-serif;-webkit-font-smoothing:antialiased}
.m{font-family:'JetBrains Mono'${sc},monospace;font-variant-numeric:tabular-nums}
.ab{position:absolute}
.kick{font:700 24px 'JetBrains Mono'${sc};letter-spacing:3px;text-transform:uppercase}
.hero{font-weight:800;letter-spacing:-5px;line-height:.9;font-variant-numeric:tabular-nums}
.l1{font-weight:700;font-size:40px;letter-spacing:-.8px;line-height:1.15}
.l2{font-size:28px;color:${C.dim};line-height:1.35}
.panel{border-radius:22px;background:rgba(11,14,17,.72);backdrop-filter:blur(14px);border:1px solid ${C.line}}
.hl{color:${C.lime}}
${lang === 'zh' ? '.hero,.l1{letter-spacing:0} .l1{line-height:1.3}' : ''}
${css}</style></head><body><div id="canvas">${body}</div></body></html>`;
}

/** Gallery background block: image in the top `height` px, fades toward the text side and into the ink below. */
export function galleryBg({ id, height = 760, textSide, w = 1080 }) {
  const g = gallery(id);
  const subj = g.side === 'r' ? 'right' : 'left';
  textSide ??= g.side === 'r' ? 'left' : 'right';
  const dir = textSide === 'left' ? '90deg' : '270deg';
  return { textSide, name: g.name, html: `<div data-qa="bg" class="ab" style="inset:0">
<div class="ab" style="inset:0 0 auto 0;height:${height}px;background:url(${g.uri}) ${subj} ${Math.round(g.x * height / 1080)}px top 0/auto ${height}px no-repeat"></div>
<div class="ab" style="inset:0;background:linear-gradient(${dir},rgba(7,9,10,.92) 0%,rgba(7,9,10,.55) 55%,rgba(7,9,10,0) 85%)"></div>
<div class="ab" style="left:0;right:0;top:${height - 200}px;height:220px;background:linear-gradient(180deg,rgba(7,9,10,0),${C.ink})"></div>
<div class="ab" style="left:0;right:0;top:${height + 18}px;bottom:0;background:${C.ink}"></div></div>` };
}
