// HOUSE T3: promo / reward poster on a lime flood. Original: social/bth-welcome/render-candy.mjs
// (Welcome $BTH, the 15.9% ER giveaway). Russo One display + huge reward number, Inter Tight lines,
// one real object as hero on the right (official coin logo from CoinGecko, real product shot, or the team's 3D renders),
// frosted white card with the reward rows. Rewards wording must name the reward type (CLAUDE.md).
import { housePage, logo, C } from './house.mjs';
export default function promo(d) {
  const w = 1080, h = d.h || 1350, INK = '#0B0E11';
  const body = `<div data-qa="bg" class="ab" style="inset:0;background:radial-gradient(900px 900px at 92% 46%,#D9F7B0 0%,${C.lime} 55%,#A6E35A 100%)">
  ${d.object ? `<img src="${d.object}" style="position:absolute;right:${d.objRight ?? -120}px;top:${d.objTop ?? 380}px;width:${d.objW || 640}px;transform:rotate(${d.objRot ?? -12}deg);filter:drop-shadow(0 40px 60px rgba(11,14,17,.28))">` : ''}</div>
<div class="ab" style="left:72px;top:68px;display:flex;align-items:center;gap:18px">${logo(46, INK)}${d.partner ? `<span style="font:400 30px 'Russo One';color:rgba(11,14,17,.5)">×</span>${d.partner}` : ''}</div>
${d.tag ? `<div class="ab m" style="right:72px;top:76px;font-size:24px;font-weight:700;letter-spacing:2px;background:${INK};color:${C.lime};padding:10px 18px;border-radius:999px">${d.tag}</div>` : ''}
<div class="ab" style="left:72px;top:200px;font:400 ${d.h1Size || 88}px/0.98 'Russo One';letter-spacing:-1.5px;color:${INK}">${d.title}</div>
<div class="ab" style="left:64px;top:${d.bigTop || 440}px;font:400 ${d.bigSize || 230}px/0.9 'Russo One';letter-spacing:-8px;color:${INK}">${d.big}</div>
<div class="ab" style="left:72px;top:${(d.bigTop || 440) + (d.bigSize || 230) * 0.95 + 14}px;width:560px;font-size:42px;font-weight:800;letter-spacing:-.5px;line-height:1.12;color:${INK}">${d.sub}</div>
<div class="ab" style="left:52px;bottom:${d.rowsBottom || 120}px;display:flex;flex-direction:column;gap:12px;padding:24px 34px 24px 26px;border-radius:26px;background:rgba(255,255,255,.6);backdrop-filter:blur(8px);color:${INK}">
  ${d.rows.map(r => `<div style="display:flex;align-items:baseline;gap:20px"><div style="font:400 50px 'Russo One';letter-spacing:-1px;min-width:${d.rowW || 250}px">${r.v}</div><div style="font-size:31px;font-weight:700">${r.l}</div></div>`).join('')}
</div>
${d.foot ? `<div class="ab m" style="left:72px;bottom:56px;font-size:24px;font-weight:700;color:rgba(11,14,17,.7)">${d.foot}</div>` : ''}`;
  return { w, h, html: housePage({ w, h, body, lang: d.lang, bodyBg: C.lime, color: INK }) };
}
