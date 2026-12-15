// HOUSE T1: industry-data "art template". Owner, Dec 2: "much much better, from now on this is the template".
// Original: social/viral-tests/stable-waffle-art.mjs (branch claude/beautiful-noether-8uelys). Same geometry:
// gallery background top ~760px, kicker + huge number + bold line + dim line on the free side, data on a frosted panel
// from ~y520 to 110px above the bottom, mono date bottom-left, white logo bottom-right. Mirrors for left-subject images.
import { housePage, galleryBg, logo, C } from './house.mjs';
export default function artData(d) {
  const w = 1080, h = 1350;
  const bg = galleryBg({ id: d.bg, textSide: d.textSide });
  const L = bg.textSide === 'left';
  const body = `${bg.html}
<div class="ab" style="${L ? 'left' : 'right'}:64px;top:64px;width:${d.headW || 640}px;text-align:${L ? 'left' : 'right'}">
  <div class="kick" style="color:${C.green}">${d.kicker}</div>
  <div class="hero" style="font-size:${d.heroSize || 150}px;margin-top:18px;color:${d.heroColor || C.paper}">${d.hero}</div>
  <div class="l1" style="margin-top:18px">${d.line1}</div>
  <div class="l2" style="margin-top:12px">${d.line2}</div>
</div>
<div class="ab panel" style="left:40px;right:40px;top:${d.panelTop || 520}px;bottom:110px;padding:28px 32px">${d.panel}</div>
<div class="ab m" style="left:64px;bottom:50px;font-size:24px;letter-spacing:2px;color:${C.dim}">${d.date}</div>
<div class="ab" style="right:64px;bottom:46px">${logo(32)}</div>`;
  return { w, h, bgName: bg.name, html: housePage({ w, h, body, lang: d.lang, css: d.css || '' }) };
}
