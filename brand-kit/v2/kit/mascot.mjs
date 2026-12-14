// Hotcoin mascot v2: the flat vector master of the green one-eyed ball (from the Hotcoin 101 reference).
// Rules: ONE eye, NO mouth, NO eyebrows. Expression = top lid + bottom lid + pupil direction + pose.
// Free, consistent, animatable (every param is a number, so Remotion can tween it).
let uid = 0;
export const EXPRESSIONS = {
  neutral:   { lid: 0.18, tilt: 0,   low: 0,    look: [0, 0] },
  focused:   { lid: 0.42, tilt: 0,   low: 0.12, look: [0.2, 0.1] },
  sideeye:   { lid: 0.48, tilt: -6,  low: 0.1,  look: [0.9, 0.05] },
  shocked:   { lid: 0,    tilt: 0,   low: 0,    look: [0, 0], pupil: 0.6, eye: 1.06 },
  happy:     { lid: 0.04, tilt: 0,   low: 0.3,  look: [0, -0.35] },
  sad:       { lid: 0.36, tilt: 0,   low: 0,    look: [-0.1, 0.55], curve: 46 },
  angry:     { lid: 0.46, tilt: 0,   low: 0.14, look: [0, 0.15], curve: -62 },
  sleepy:    { lid: 0.58,  tilt: 0,   low: 0.14, look: [0, 0.4] },
  smug:      { lid: 0.36, tilt: -8,  low: 0.22, look: [-0.75, -0.1] },
  up:        { lid: 0.05, tilt: 0,   low: 0,    look: [0.1, -0.95] },
};
// arm angles in degrees from hanging down (0) to straight up (180); legs: stand | sit | jump
export const POSES = {
  stand: { l: 25, r: 25, legs: 'stand' },
  cheer: { l: 150, r: 150, legs: 'jump' },
  wave:  { l: 25, r: 140, legs: 'stand' },
  shrug: { l: 95, r: 95, legs: 'stand' },
  point: { l: 25, r: 95, legs: 'stand' },
  hips:  { l: 60, r: 60, legs: 'stand' },
  sit:   { l: 35, r: 35, legs: 'sit' },
};
export function mascot({ expr = 'neutral', pose = 'stand', size = 400, sticker = true, look, lid, low, tilt, shadow = true } = {}) {
  const e = { ...EXPRESSIONS[expr] || EXPRESSIONS.neutral };
  if (look) e.look = look; if (lid != null) e.lid = lid; if (low != null) e.low = low; if (tilt != null) e.tilt = tilt;
  const p = POSES[pose] || POSES.stand;
  const id = 'm' + (uid++);
  const cx = 200, cy = 236, R = 132;
  const ex = cx, ey = cy - 4, erx = 84 * (e.eye || 1), ery = 90 * (e.eye || 1);
  const ix = ex + e.look[0] * 34, iy = ey + e.look[1] * 36, ir = 44, pr = 21 * (e.pupil ? e.pupil / 0.6 * 0.55 : 1);
  const lidY = ey - ery + e.lid * ery * 2;            // top lid edge
  const lowY = ey + ery - e.low * ery * 2;            // bottom lid edge
  const arm = (side, deg) => {
    const sx = side < 0 ? cx - R + 14 : cx + R - 14, sy = cy + 34;
    const rot = side < 0 ? deg : -deg;
    return `<g transform="translate(${sx} ${sy}) rotate(${rot})"><rect x="-18" y="-8" width="36" height="92" rx="18" fill="url(#${id}b)" ${sticker ? 'stroke="#fff" stroke-width="10" paint-order="stroke"' : ''}/></g>`;
  };
  const legs = p.legs === 'sit'
    ? `<rect x="${cx - 92}" y="${cy + 92}" width="70" height="34" rx="17" fill="#5FA83C"/><rect x="${cx + 22}" y="${cy + 92}" width="70" height="34" rx="17" fill="#5FA83C"/>`
    : `<rect x="${cx - 62}" y="${cy + 96}" width="38" height="${p.legs === 'jump' ? 50 : 62}" rx="19" fill="#5FA83C" ${sticker ? 'stroke="#fff" stroke-width="10" paint-order="stroke"' : ''}/>
       <rect x="${cx + 24}" y="${cy + 96}" width="38" height="${p.legs === 'jump' ? 50 : 62}" rx="19" fill="#5FA83C" ${sticker ? 'stroke="#fff" stroke-width="10" paint-order="stroke"' : ''}/>`;
  const lift = p.legs === 'jump' ? -26 : 0;
  return `<svg viewBox="0 0 400 440" width="${size}" height="${size * 1.1}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
<defs>
  <radialGradient id="${id}b" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#B4EC84"/><stop offset=".55" stop-color="#7EC25A"/><stop offset="1" stop-color="#4F9A33"/></radialGradient>
  <radialGradient id="${id}w" cx="45%" cy="35%" r="75%"><stop offset=".6" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE8DA"/></radialGradient>
  <clipPath id="${id}c"><ellipse cx="${ex}" cy="${ey}" rx="${erx}" ry="${ery}"/></clipPath>
</defs>
${shadow ? `<ellipse cx="${cx}" cy="${cy + 172}" rx="${p.legs === 'jump' ? 80 : 110}" ry="14" fill="#000" opacity="${p.legs === 'jump' ? .14 : .22}"/>` : ''}
<g transform="translate(0 ${lift})">
${legs}
${p.l <= 100 ? arm(-1, p.l) : ''}${p.r <= 100 ? arm(1, p.r) : ''}
<path d="M${cx - 38} ${cy - R + 8} C ${cx - 40} ${cy - R - 52}, ${cx + 40} ${cy - R - 52}, ${cx + 38} ${cy - R + 8}" fill="none" stroke="${sticker ? '#fff' : 'none'}" stroke-width="30" stroke-linecap="round"/>
<path d="M${cx - 38} ${cy - R + 8} C ${cx - 40} ${cy - R - 52}, ${cx + 40} ${cy - R - 52}, ${cx + 38} ${cy - R + 8}" fill="none" stroke="#5FA83C" stroke-width="16" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}b)" ${sticker ? 'stroke="#fff" stroke-width="12"' : ''}/>
<ellipse cx="${cx - 52}" cy="${cy - 88}" rx="38" ry="16" transform="rotate(-28 ${cx - 52} ${cy - 88})" fill="#fff" opacity=".38"/>
<ellipse cx="${ex}" cy="${ey + 4}" rx="${erx + 9}" ry="${ery + 9}" fill="#3E7F27" opacity=".35"/>
<g clip-path="url(#${id}c)">
  <rect x="${ex - erx}" y="${ey - ery}" width="${erx * 2}" height="${ery * 2}" fill="url(#${id}w)"/>
  <circle cx="${ix}" cy="${iy}" r="${ir}" fill="#2F7A35"/><circle cx="${ix}" cy="${iy}" r="${ir - 8}" fill="#1D5525"/>
  <circle cx="${ix}" cy="${iy}" r="${pr}" fill="#07090A"/><circle cx="${ix - 13}" cy="${iy - 14}" r="8" fill="#fff"/><circle cx="${ix + 10}" cy="${iy + 11}" r="3.5" fill="#fff" opacity=".8"/>
  <g transform="rotate(${e.tilt} ${ex} ${lidY})">
    <path d="M${ex - erx - 40} ${ey - ery - 120} L${ex - erx - 40} ${lidY + (e.curve || 0) * 0.5} Q ${ex} ${lidY - (e.curve || 0)} ${ex + erx + 40} ${lidY + (e.curve || 0) * 0.5} L${ex + erx + 40} ${ey - ery - 120} Z" fill="url(#${id}b)"/>
    ${e.lid > 0.02 ? `<path d="M${ex - erx - 40} ${lidY + (e.curve || 0) * 0.5} Q ${ex} ${lidY - (e.curve || 0)} ${ex + erx + 40} ${lidY + (e.curve || 0) * 0.5}" fill="none" stroke="#2F6E22" stroke-width="10" stroke-linecap="round"/>` : ''}
  </g>
  ${e.low > 0.02 ? `<path d="M${ex - erx - 20} ${ey + ery + 40} L${ex - erx - 20} ${lowY + 18} Q ${ex} ${lowY - 26} ${ex + erx + 20} ${lowY + 18} L${ex + erx + 20} ${ey + ery + 40} Z" fill="url(#${id}b)"/>
  <path d="M${ex - erx - 20} ${lowY + 18} Q ${ex} ${lowY - 26} ${ex + erx + 20} ${lowY + 18}" fill="none" stroke="#2F6E22" stroke-width="8"/>` : ''}
</g>
<ellipse cx="${ex}" cy="${ey}" rx="${erx}" ry="${ery}" fill="none" stroke="#3E7F27" stroke-width="5"/>
${p.l > 100 ? arm(-1, p.l) : ''}${p.r > 100 ? arm(1, p.r) : ''}
</g></svg>`;
}
