// T1 DATA POST (paper). The team's best performer, rebuilt on the v2 kit.
// One hero number in gain/loss colour, a bold line + a grey line, one clean chart, max 3 stats on hairlines.
import { page, header, lineChart, bgHalftoneSymbol } from '../kit/kit.mjs';
export default function dataPost(d) {
  const w = 1080, h = 1350;
  const ch = lineChart({ series: d.series, w: 936, h: 330, stroke: '#0B0E11', width: 4, fill: 'rgba(11,14,17,.04)', grid: 3, gridColor: '#E3E6E3', markers: d.markers || [] });
  const notes = (d.notes || []).map(n => `<div class="label" style="position:absolute;left:${ch.X(n.i) + (n.dx || 0)}px;top:${ch.Y(d.series[n.i]) + (n.dy || 0)}px;white-space:nowrap;${n.align === 'right' ? 'transform:translateX(-100%);' : ''}"><span style="color:${n.color || 'inherit'}">${n.text}</span></div>`).join('');
  const body = `<div class="safe">
  ${header({ tag: `<span class="pill">${d.tag}</span>` })}
  <div class="label kicker muted" style="margin-top:64px">${d.kicker}</div>
  <div class="num hero ${d.tone}" style="margin-top:18px;margin-left:-10px">${d.hero}</div>
  <div class="h2" style="margin-top:26px">${d.line1}<br><span class="muted">${d.line2}</span></div>
  <div style="position:relative;margin-top:auto;margin-bottom:34px">${ch.svg}${notes}</div>
  <div class="stats" style="grid-template-columns:repeat(${d.stats.length},1fr);border-top:2px solid var(--line)">
    ${d.stats.map(s => `<div class="stat"><div class="label muted l">${s.l}</div><div class="v ${s.tone || ''}">${s.v}</div></div>`).join('')}
  </div></div>`;
  return { w, h, html: page({ w, h, lang: d.lang, theme: 'paper', bg: bgHalftoneSymbol({ w, h, size: 760, x: 560, y: 150, color: '#0B0E11', opacity: 0.07, step: 14 }), body }) };
}
