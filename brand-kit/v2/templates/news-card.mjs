// T2 NEWS CARD (ink). For @HotcoinResearch and the main feed: what happened, one number, why it matters.
// Headline in condensed display, ONE marked word, a real chart or number as the hero, a 2-line "why it matters".
import { page, header, lineChart, bgGrain, bgContour } from '../kit/kit.mjs';
export default function newsCard(d) {
  const w = 1080, h = 1350;
  const ch = d.series ? lineChart({ series: d.series, w: 936, h: 300, stroke: '#B8F26A', width: 5, fill: 'rgba(184,242,106,.07)', markers: d.markers || [] }) : null;
  const notes = (d.notes || []).map(n => `<div class="label" style="position:absolute;left:${ch.X(n.i) + (n.dx || 0)}px;top:${ch.Y(d.series[n.i]) + (n.dy || 0)}px;white-space:nowrap;${n.align === 'right' ? 'transform:translateX(-100%);' : ''}color:${n.color || 'var(--on-ink)'}">${n.text}</div>`).join('');
  const body = `<div class="safe">
  ${header({ tag: `<span class="muted">${d.tag}</span>` })}
  <div class="label kicker" style="margin-top:70px;color:var(--lime)">${d.kicker}</div>
  <div class="display" style="margin-top:26px">${d.headline}</div>
  <div class="body muted" style="margin-top:40px;max-width:880px">${d.sub}</div>
  <div style="position:relative;margin-top:auto">${ch ? ch.svg + notes : ''}</div>
  <div style="display:flex;gap:40px;align-items:flex-end;justify-content:space-between;margin-top:40px;padding-top:28px;border-top:2px solid var(--line)">
    <div><div class="label muted">${d.statLabel}</div><div class="num ${d.tone || ''}" style="font-size:120px;margin-top:14px">${d.stat}</div></div>
    <div class="small" style="max-width:430px;padding-bottom:8px"><span class="label" style="color:var(--lime)">Why it matters</span><br>${d.why}</div>
  </div></div>`;
  const bg = (d.contour ? bgContour({ series: d.contour, w, h, lines: 14, gap: 30, top: 0.02, amp: 0.3, opacity: 0.09 }) : '') + bgGrain({ opacity: 0.07 });
  return { w, h, html: page({ w, h, theme: 'ink', bg, body }) };
}
