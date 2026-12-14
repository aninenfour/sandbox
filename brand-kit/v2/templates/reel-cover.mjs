// T6 REEL / TIKTOK COVER (9:16, 1080x1920). Safe zones: IG grid shows the centre 1080x1440 (3:4),
// IG/TikTok UI covers the top ~220px and bottom ~420px. All text lives in the centre band.
import { page, logo, bgGrain, bgTicker } from '../kit/kit.mjs';
export default function reelCover(d) {
  const w = 1080, h = 1920;
  const body = `
  <div style="position:absolute;left:72px;right:72px;top:240px;display:flex;justify-content:space-between;align-items:center">${logo(40)}<div class="tag"><span class="pill" style="color:var(--lime)">${d.series}</span></div></div>
  <div style="position:absolute;left:72px;right:72px;top:420px;bottom:480px;display:flex;flex-direction:column;justify-content:center">
    <div class="label kicker" style="color:var(--lime)">${d.kicker}</div>
    <div class="num ${d.tone || ''}" style="font-size:${d.heroSize || 300}px;margin-top:30px;margin-left:-8px">${d.hero}</div>
    <div class="display" style="font-size:${d.titleSize || 128}px;margin-top:26px">${d.title}</div>
    <div class="body muted" style="margin-top:34px">${d.sub}</div>
  </div>
  <div class="label muted" style="position:absolute;left:72px;bottom:440px">${d.ep}</div>`;
  return { w, h, html: page({ w, h, theme: 'ink', bg: bgTicker({ text: d.tape, opacity: d.tapeOpacity ?? 0.08, size: 44, lh: 70, rows: 30, mask: 'linear-gradient(#000 0 10%, transparent 24% 76%, #000 92%)' }) + bgGrain({ opacity: 0.07 }), body }) };
}
