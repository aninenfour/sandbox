// HOUSE T2: news / explainer slide with a real photo on top and the story set low.
// Original: social/btc-quantum-carousel/render-v2.mjs ("Why is everyone talking about it this week?").
// Rules kept: one real image as hero (real photo, official seal, real footage still or a gallery background),
// headline in Inter Tight 800 with the key words in lime, plain spoken body copy, logo top-left, pager top-right.
import { housePage, logo, C } from './house.mjs';
export default function newsPhoto(d) {
  const w = 1080, h = 1350;
  const body = `<div data-qa="bg" class="ab" style="inset:0">
  <div class="ab" style="inset:0 0 auto 0;height:${d.photoH || 900}px;background:url(${d.photo}) ${d.photoPos || 'center'}/cover no-repeat"></div>
  <div class="ab" style="left:0;right:0;top:${(d.photoH || 900) - 420}px;height:440px;background:linear-gradient(180deg,rgba(7,9,10,0),${C.ink} 92%)"></div>
  <div class="ab" style="inset:0 0 auto 0;height:220px;background:linear-gradient(180deg,rgba(7,9,10,.75),rgba(7,9,10,0))"></div></div>
<div class="ab" style="left:64px;top:60px">${logo(36)}</div>
${d.pager ? `<div class="ab m" style="right:64px;top:64px;font-size:24px;color:${C.dim}">${d.pager}</div>` : ''}
<div class="ab" style="left:64px;right:64px;bottom:${d.bottom || 84}px">
  ${d.kicker ? `<div class="kick" style="color:${C.lime};margin-bottom:22px">${d.kicker}</div>` : ''}
  <div style="font-weight:800;font-size:${d.size || 76}px;letter-spacing:-3px;line-height:1">${d.title}</div>
  ${d.text ? `<div style="font-size:31px;line-height:1.4;margin-top:28px;color:rgba(242,240,232,.88)">${d.text}</div>` : ''}
</div>`;
  return { w, h, html: housePage({ w, h, body, lang: d.lang, css: `b{color:${C.lime};font-weight:800}` }) };
}
