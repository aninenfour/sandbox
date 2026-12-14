// T4 ANNOUNCEMENT (lime flood). Campaigns, listings, launches. The only template allowed a lime background:
// it is the scroll-stopper, so use it max 2x a week. Ink text only on lime, never white.
import { page, header, bgHalftoneSymbol } from '../kit/kit.mjs';
export default function announcement(d) {
  const w = 1080, h = 1350;
  const body = `<div class="safe">
  ${header({ tag: `<span class="pill">${d.tag}</span>` })}
  <div class="label kicker" style="margin-top:70px">${d.kicker}</div>
  <div class="display" style="margin-top:26px;font-size:${d.titleSize || 170}px">${d.title}</div>
  <div style="margin-top:auto">
    ${d.items.map((it, k) => `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:30px;padding:24px 0;border-top:2px solid var(--line)">
      <div class="label" style="width:70px">${String(k + 1).padStart(2, '0')}</div><div class="h2" style="flex:1;font-size:52px">${it.t}</div><div class="label muted" style="text-align:right">${it.s}</div></div>`).join('')}
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:30px;padding-top:30px;border-top:2px solid var(--ink)">
    <div><div class="label muted">${d.whenLabel}</div><div class="h2" style="margin-top:8px">${d.when}</div></div>
    <span class="cta">${d.cta} <i>→</i></span></div></div>`;
  return { w, h, html: page({ w, h, theme: 'limebg', bg: bgHalftoneSymbol({ w, h, size: 900, x: 420, y: 80, color: '#07090A', opacity: 0.09, step: 18 }), body }) };
}
