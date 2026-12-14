// T3 CAROUSEL (ink, 4:5). Slide types: cover | number | grid | split | end. Same frame on every slide:
// logo top left, series + page top right, pager bottom. Cover asks a question the slides answer (sends/saves).
import { page, header, bgGrain, bgDayGrid, lineChart, mascot } from '../kit/kit.mjs';
const W = 1080, H = 1350;
const pager = (i, n) => `<div class="pager">${Array.from({ length: n }, (_, k) => `<span class="${k === i ? 'on' : ''}"></span>`).join('')}</div>`;
const frame = (d, i, n, inner, theme = 'ink', bg = '') => page({ w: W, h: H, theme, bg: bg + bgGrain({ opacity: 0.06 }), body: `<div class="safe">
  ${header({ tag: `<span class="muted">${d.series}</span><b>${String(i + 1).padStart(2, '0')}/${String(n).padStart(2, '0')}</b>` })}
  ${inner}
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:32px">${pager(i, n)}<div class="label muted">${i < n - 1 ? 'Swipe →' : d.handle}</div></div>
  </div>` });
// mini candle chart: rows [label, o, c, h, l, highlight?]
function candles(rows) {
  const W2 = 936, H2 = 300, min = Math.min(...rows.map(r => r[4])), max = Math.max(...rows.map(r => r[3]));
  const Y = v => 10 + (1 - (v - min) / (max - min)) * (H2 - 60), step = W2 / rows.length;
  return `<svg width="${W2}" height="${H2}" style="margin-top:auto;display:block">${rows.map((r, i) => {
    const x = i * step + step / 2, up = r[2] >= r[1], c = up ? '#2DBD85' : '#F6465D', op = r[5] ? 1 : 0.35;
    return `<g opacity="${op}"><line x1="${x}" x2="${x}" y1="${Y(r[3])}" y2="${Y(r[4])}" stroke="${c}" stroke-width="4"/>
      <rect x="${x - step * 0.3}" y="${Y(Math.max(r[1], r[2]))}" width="${step * 0.6}" height="${Math.max(4, Math.abs(Y(r[1]) - Y(r[2])))}" fill="${c}"/>
      <text x="${x}" y="${H2 - 6}" fill="#A3ADA9" font-family="JetBrains Mono" font-size="22" text-anchor="middle">${r[0]}</text></g>`;
  }).join('')}</svg>`;
}
export default function carousel(d) {
  const n = d.slides.length;
  return d.slides.map((s, i) => {
    let inner = '', theme = 'ink', bg = '';
    if (s.type === 'cover') {
      bg = s.grid ? bgDayGrid({ up: '#1C6B4B', down: '#7E2A31', ...s.grid, opacity: 0.6 }) : '';
      inner = `<div style="margin-top:auto"><div class="label kicker" style="color:var(--lime)">${s.kicker}</div>
        <div class="display" style="margin-top:28px;font-size:156px">${s.title}</div>
        <div class="body muted" style="margin-top:34px;max-width:820px">${s.sub}</div></div>`;
    } else if (s.type === 'number') {
      const ch = s.series ? lineChart({ series: s.series, w: 936, h: s.chartH || 400, stroke: s.tone === 'down' ? '#F6465D' : '#B8F26A', width: 5, markers: s.markers || [] }).svg : '';
      inner = `<div class="label kicker muted" style="margin-top:84px">${s.kicker}</div>
        <div class="num hero ${s.tone || ''}" style="margin-top:22px;margin-left:-8px;font-size:${s.size || 300}px">${s.hero}</div>
        <div class="h2" style="margin-top:30px">${s.line1}<br><span class="muted">${s.line2}</span></div>
        <div style="margin-top:auto">${ch}</div>`;
    } else if (s.type === 'grid') {
      inner = `<div class="label kicker muted" style="margin-top:84px">${s.kicker}</div>
        <div style="display:flex;align-items:baseline;gap:24px;margin-top:20px"><div class="num up" style="font-size:220px">${s.a}</div><div class="h2 muted">${s.aLabel}</div></div>
        <div style="margin-top:auto;position:relative;height:${s.gridH}px">${bgDayGrid(s.grid)}</div>
        <div class="body" style="margin-top:30px">${s.line}</div>`;
    } else if (s.type === 'split') {
      inner = `<div class="label kicker muted" style="margin-top:84px">${s.kicker}</div>
        <div class="h1" style="margin-top:22px">${s.title}</div>
        ${s.candles ? candles(s.candles) : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;margin-top:${s.candles ? '30px' : 'auto'};border-top:2px solid var(--line)">
          ${s.cells.map((c, k) => `<div style="padding:${k ? '30px 0 0 36px' : '30px 36px 0 0'};${k ? 'border-left:2px solid var(--line)' : ''}">
            <div class="label muted">${c.l}</div><div class="num ${c.tone}" style="font-size:150px;margin-top:20px">${c.v}</div><div class="small muted" style="margin-top:18px">${c.s}</div></div>`).join('')}
        </div><div class="body" style="margin-top:36px">${s.line}</div>`;
    } else if (s.type === 'end') {
      theme = 'limebg';
      inner = `<div style="margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:20px">
          <div><div class="display" style="font-size:150px;white-space:nowrap">${s.title}</div><div class="body muted" style="margin-top:30px;max-width:560px">${s.sub}</div></div>
          <div style="flex:none;margin-right:-20px">${mascot({ expr: s.expr || 'happy', pose: s.pose || 'point', size: 330, sticker: true })}</div></div>
        <div style="margin-top:44px"><span class="cta">${s.cta} <i>→</i></span></div>`;
    }
    return { name: `${d.name}-${String(i + 1).padStart(2, '0')}`, w: W, h: H, html: frame(d, i, n, inner, theme, bg) };
  });
}
