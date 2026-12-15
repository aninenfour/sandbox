// Pip, the Hotcoin dot. Mascot v2, reconciled (Dec 14, 2026): one character for every surface.
// Silhouette from Pip (lime flame tuft, no loop, no limbs, no mouth); eye and lid system from Dot (brand-kit/v2/kit/mascot.mjs,
// PR #1): ONE eye, NO mouth, NO eyebrows. Emotion = top lid (height, tilt, curve) + bottom lid + pupil + body tilt/squash.
// Body = logo-dot green #7EC25A with a soft top-left light; flame = lime #B8F26A. Every param is a number, so it animates.
let N = 0;
// lid/low: 0 open to 1 shut. tilt: top-lid rotation (deg). curve: top-lid bend (+ sad/worried, - angry). look: pupil offset -1..1.
export const MOODS = {
  neutral:   {lid: .16, low: .05, tilt: 0,   curve: 0,   look: [0, 0]},
  stare:     {lid: .48, low: .14, tilt: 0,   curve: 0,   look: [0, .1]},   // signature: "seen this chart before"
  happy:     {lid: .04, low: .34, tilt: 0,   curve: 0,   look: [0, -.3]},
  excited:   {lid: 0,   low: .12, tilt: 0,   curve: 0,   look: [0, -.2], pupil: 1.15},
  shocked:   {lid: 0,   low: 0,   tilt: 0,   curve: 0,   look: [0, 0], pupil: .6, eye: 1.05},
  skeptical: {lid: .46, low: .1,  tilt: -7,  curve: 0,   look: [.85, .05]},
  smug:      {lid: .36, low: .24, tilt: -8,  curve: 0,   look: [-.7, -.1]},
  worried:   {lid: .3,  low: 0,   tilt: 0,   curve: 40,  look: [-.1, .5], pupil: .85},
  angry:     {lid: .46, low: .14, tilt: 0,   curve: -80, look: [0, .15]},
  focused:   {lid: .4,  low: .14, tilt: 0,   curve: 0,   look: [.2, .1], pupil: .9},
  sleepy:    {lid: .62, low: .16, tilt: 0,   curve: 0,   look: [0, .4]},
  rekt:      {lid: .24, low: 0,   tilt: 6,   curve: 34,  look: [0, .8], pupil: .5},
  up:        {lid: .04, low: 0,   tilt: 0,   curve: 0,   look: [.1, -.95]},
  closed:    {lid: 1,   low: 0,   tilt: 0,   curve: 0,   look: [0, 0]},
};
export function pip({mood = 'neutral', size = 400, look, tilt = 0, squash = 1, tuft = true, shadow = true, onDark = false,
  plain = false, sticker = false, glow = false, pupilGlyph = null, flame: fl = {}, lid, low, tier} = {}) {
  const e = {...(MOODS[mood] || MOODS.neutral)}; if (look) e.look = look; if (lid != null) e.lid = lid; if (low != null) e.low = low;
  const id = 'p' + (N++);
  const G = '#7EC25A', L = '#B8F26A', LINE = '#2F6E22', INK = '#07090A';
  const ex = 0, ey = -4, rx = 56 * (e.eye || 1), ry = 60 * (e.eye || 1);
  const ix = ex + e.look[0] * 22, iy = ey + e.look[1] * 24, ir = 30 * (e.pupil || 1) ** .3, pr = 14 * (e.pupil || 1);
  const lidY = ey - ry + e.lid * ry * 2, lowY = ey + ry - e.low * ry * 2, c = e.curve;
  const out = sticker ? `stroke="#fff" stroke-width="9" paint-order="stroke"` : '';
  const glyph = pupilGlyph ? `<text x="${ix}" y="${iy + pr * .45}" text-anchor="middle" font-family="Mona Sans,Inter,sans-serif" font-weight="900" font-size="${pr * 1.4}" fill="${L}">${pupilGlyph}</text>` : '';
  const eye = plain ? '' : e.lid >= 1
    ? `<ellipse cx="${ex}" cy="${ey + 3}" rx="${rx + 6}" ry="${ry + 6}" fill="#3E7F27" opacity=".3"/><ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="url(#${id}b)" stroke="#3E7F27" stroke-width="3.5"/>
      <path d="M${-rx} ${ey + 4} Q0 ${ey + 22} ${rx} ${ey + 4}" stroke="${LINE}" stroke-width="6" stroke-linecap="round" fill="none"/>`
    : `<clipPath id="${id}c"><ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath>
    <ellipse cx="${ex}" cy="${ey + 3}" rx="${rx + 6}" ry="${ry + 6}" fill="#3E7F27" opacity=".3"/>
    <g clip-path="url(#${id}c)">
      <rect x="${-rx}" y="${ey - ry}" width="${rx * 2}" height="${ry * 2}" fill="url(#${id}w)"/>
      <circle cx="${ix}" cy="${iy}" r="${ir}" fill="#2F7A35"/><circle cx="${ix}" cy="${iy}" r="${ir - 5}" fill="#1D5525"/>
      <circle cx="${ix}" cy="${iy}" r="${pr}" fill="${INK}"/>${glyph}
      ${pupilGlyph ? '' : `<circle cx="${ix - pr * .6}" cy="${iy - pr * .65}" r="${Math.max(3.5, pr * .38)}" fill="#fff"/><circle cx="${ix + pr * .5}" cy="${iy + pr * .55}" r="2.2" fill="#fff" opacity=".8"/>`}
      <g transform="rotate(${e.tilt} ${ex} ${lidY})">
        <path d="M${-rx - 30} ${ey - ry - 80} L${-rx - 30} ${lidY + c * .3} Q0 ${lidY - c * .6} ${rx + 30} ${lidY + c * .3} L${rx + 30} ${ey - ry - 80} Z" fill="url(#${id}b)"/>
        ${e.lid > .02 ? `<path d="M${-rx - 30} ${lidY + c * .3} Q0 ${lidY - c * .6} ${rx + 30} ${lidY + c * .3}" fill="none" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>` : ''}
      </g>
      ${e.low > .02 ? `<path d="M${-rx - 14} ${ey + ry + 30} L${-rx - 14} ${lowY + 11} Q0 ${lowY - 16} ${rx + 14} ${lowY + 11} L${rx + 14} ${ey + ry + 30} Z" fill="url(#${id}b)"/>
      <path d="M${-rx - 14} ${lowY + 11} Q0 ${lowY - 16} ${rx + 14} ${lowY + 11}" fill="none" stroke="${LINE}" stroke-width="5"/>` : ''}
    </g>
    <ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="none" stroke="#3E7F27" stroke-width="3.5"/>`;
  const flame = tuft ? `<path transform="translate(0,-82) skewX(${fl.k || 0}) scale(${fl.sx || 1},${fl.s || 1}) translate(0,-6)" d="M-26 6 C-34 -10 -26 -24 -15 -31 C-15 -21 -11 -15 -5 -13 C-9 -28 -2 -46 11 -58 C9 -41 19 -33 23 -21 C25 -27 25 -33 23 -38 C34 -27 36 -8 27 6 Z" fill="url(#${id}f)" ${out}/>` : '';
  const sh = shadow ? `<ellipse cx="0" cy="114" rx="${66 * (2 - squash)}" ry="9" fill="#000" opacity="${onDark ? .5 : .13}"/>` : '';
  const halo = glow ? `<circle cx="0" cy="0" r="185" fill="url(#${id}g)"/>` : '';
  const vb = 170;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-vb} ${-vb - 10} ${vb * 2} ${vb * 2}" style="overflow:visible"><defs>
    <radialGradient id="${id}b" gradientUnits="userSpaceOnUse" cx="-32" cy="-44" r="160"><stop offset="0" stop-color="#B4EC84"/><stop offset=".5" stop-color="${G}"/><stop offset="1" stop-color="#4F9A33"/></radialGradient>
    <radialGradient id="${id}w" cx="45%" cy="35%" r="75%"><stop offset=".6" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE8DA"/></radialGradient>
    <linearGradient id="${id}f" x1="0" y1="-58" x2="0" y2="6" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#E4FFB8"/><stop offset=".55" stop-color="${L}"/><stop offset="1" stop-color="#8CCB5C"/></linearGradient>
    <radialGradient id="${id}g"><stop offset="0" stop-color="${L}" stop-opacity=".35"/><stop offset="1" stop-color="${L}" stop-opacity="0"/></radialGradient>
  </defs>${halo}${sh}
  <g transform="translate(0 ${100 * (1 - squash)}) scale(${2 - squash} ${squash}) rotate(${tilt})">
    ${flame}<circle cx="0" cy="0" r="100" fill="url(#${id}b)" ${sticker ? 'stroke="#fff" stroke-width="10"' : ''}/>
    <ellipse cx="-44" cy="-64" rx="26" ry="11" transform="rotate(-30 -44 -64)" fill="#fff" opacity=".38"/>${eye}
  </g></svg>`;
}
