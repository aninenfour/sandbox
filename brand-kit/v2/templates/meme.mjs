// T5 MEME. Native format wins: white caption bar on top (like a real post), image below, tiny logo only.
// Image = the mascot (free, on-model) or a licensed photo. No designed "meme posters", no impact font.
import { page, logo, mascot } from '../kit/kit.mjs';
export default function meme(d) {
  const w = 1080, h = d.h || 1350;
  const art = d.photo ? `<img src="${d.photo}" style="width:100%;height:100%;object-fit:cover">`
    : `<div style="position:absolute;inset:0;background:${d.sceneBg || 'radial-gradient(900px 700px at 50% 60%, #1A2412, #07090A 70%)'}"></div>
       ${d.scene || ''}
       <div style="position:absolute;left:50%;bottom:${d.mascotBottom ?? 40}px;transform:translateX(-50%);z-index:2">${mascot({ ...d.mascot, size: d.mascotSize || 560 })}</div>`;
  const body = `<div style="position:absolute;left:0;right:0;top:0;height:${d.capH || 300}px;background:#fff;color:#0B0E11;padding:56px 64px;display:flex;align-items:center">
      <div style="font-size:${d.capSize || 52}px;font-weight:600;line-height:1.18;letter-spacing:-.015em">${d.caption}</div></div>
    <div style="position:absolute;left:0;right:0;top:${d.capH || 300}px;bottom:0;overflow:hidden" data-qa="skip">${art}
      <div style="position:absolute;right:40px;bottom:40px;color:#fff;opacity:.85">${logo(30)}</div></div>`;
  return { w, h, html: page({ w, h, theme: 'ink', body }) };
}
