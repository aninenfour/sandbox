// T7 WIDE 16:9 (1920x1080): X/YouTube banners, link cards, slides. Text panel left, one hero right.
import { page, header, bgGrain, bgDayGrid, mascot } from '../kit/kit.mjs';
export default function wide(d) {
  const w = 1920, h = 1080;
  const right = d.mascot ? `<div style="position:absolute;right:110px;bottom:70px;${d.flip ? 'transform:scaleX(-1)' : ''}">${mascot({ ...d.mascot, size: 640 })}</div>` : (d.right || '');
  const body = `<div class="safe" style="right:880px">
    ${header({ h: 44 })}
    <div style="margin-top:auto"><div class="label kicker" style="color:var(--lime);font-size:44px">${d.kicker}</div>
    <div class="display" style="font-size:150px;margin-top:28px">${d.title}</div>
    <div class="body muted" style="margin-top:34px;font-size:46px">${d.sub}</div>
    ${d.cta ? `<div style="margin-top:46px"><span class="cta" style="font-size:44px;padding:26px 40px">${d.cta} <i>→</i></span></div>` : ''}</div></div>${right}`;
  const bg = (d.grid ? bgDayGrid({ up: '#1C6B4B', down: '#7E2A31', ...d.grid, opacity: 0.35 }) : '') + bgGrain({ opacity: 0.06 });
  return { w, h, html: page({ w, h, theme: 'ink', bg, body }) };
}
