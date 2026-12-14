// Pip, the Hotcoin dot, v2 canonical character (Dec 2026). One function, every surface.
// Body = logo dot green #7EC25A, accent lime #B8F26A, ink #0B0E11. No mouth, no teeth, ever.
// tier: 'flat' (videos, stickers, data posts) | 'gloss' (campaign heroes). Same geometry in both.
let N = 0;
export const MOODS = {
  // lt/lb: upper/lower lid cover (0 open, 1 shut). bl/br: brow end offsets, arch: brow middle (neg = up).
  neutral:   {lt: .16, lb: .06, bl: 0,   br: 0,   arch: -6,  by: 0,   pupil: 1,    look: [0, 0]},
  stare:     {lt: .50, lb: .14, bl: 0,   br: 0,   arch: 0,   by: 12,  pupil: .95,  look: [0, 2]},   // signature: "seen this chart before"
  happy:     {lt: .06, lb: .40, bl: 2,   br: 2,   arch: -12, by: -6,  pupil: 1.05, look: [0, 0]},
  excited:   {lt: 0,   lb: .10, bl: 0,   br: 0,   arch: -14, by: -16, pupil: 1.18, look: [0, -4]},
  surprised: {lt: 0,   lb: 0,   bl: 4,   br: 4,   arch: -18, by: -24, pupil: .62,  look: [0, 0]},
  skeptical: {lt: .40, lb: .12, bl: 8,   br: -16, arch: -2,  by: 6,   pupil: .9,   look: [12, 0]},
  worried:   {lt: .14, lb: .04, bl: 10,  br: 10,  arch: -16, by: -6,  pupil: .78,  look: [0, 6]},
  focused:   {lt: .34, lb: .26, bl: -6,  br: -6,  arch: 6,   by: 10,  pupil: .88,  look: [-8, 4]},
  sleepy:    {lt: .70, lb: .22, bl: 4,   br: 4,   arch: 0,   by: 14,  pupil: .9,   look: [0, 6]},
  rekt:      {lt: .30, lb: 0,   bl: 14,  br: 14,  arch: -20, by: -4,  pupil: .42,  look: [0, 12]},
  closed:    {lt: 1,   lb: 0,   bl: 2,   br: 2,   arch: -4,  by: 12,  pupil: 1,    look: [0, 0]},
};
export function pip({mood = 'neutral', tier = 'flat', size = 400, look, tilt = 0, squash = 1, tuft = true, shadow = true, onDark = false, plain = false, pupilGlyph = null} = {}) {
  const m = {...MOODS[mood]}; if (look) m.look = look;
  const id = 'p' + (N++);
  const G = '#7EC25A', L = '#B8F26A', D = '#3E7A27', INK = '#0B0E11';
  const body = tier === 'gloss' ? `url(#${id}b)` : G;
  const ex = 0, ey = -6, rx = 48, ry = 52;
  const top = ey - ry, bot = ey + ry;
  const ltY = top + m.lt * 2 * ry, lbY = bot - m.lb * 2 * ry;
  const [lx, ly] = m.look; const pr = 22 * m.pupil;
  const browY = top - 16 + m.by;
  const brow = `<path d="M-32 ${browY + m.bl} Q0 ${browY + m.arch} 32 ${browY + m.br}" stroke="${tier === 'gloss' ? '#2F6A1C' : D}" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  const closedLash = m.lt >= 1 ? `<path d="M${-rx + 4} ${ey - 6} Q0 ${ey + 8} ${rx - 4} ${ey - 6}" stroke="${D}" stroke-width="7" stroke-linecap="round" fill="none"/>` : '';
  const glyph = pupilGlyph ? `<text x="${lx}" y="${ey + ly + pr * .42}" text-anchor="middle" font-family="Inter Tight,Inter,sans-serif" font-weight="800" font-size="${pr * 1.25}" fill="${L}">${pupilGlyph}</text>` : '';
  const eye = plain ? '' : `
    <clipPath id="${id}c"><ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath>
    ${m.lt >= 1 ? '' : `<ellipse cx="${ex}" cy="${ey + 3}" rx="${rx + 4}" ry="${ry + 4}" fill="#2F6A1C" opacity="${tier === 'gloss' ? .16 : .22}"/>`}
    ${m.lt >= 1 ? '' : `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#FBFCF8"/>`}
    ${m.lt >= 1 ? '' : `<g clip-path="url(#${id}c)">
      <ellipse cx="${ex}" cy="${ey + 18}" rx="${rx}" ry="${ry}" fill="#E4EBDD" opacity="${tier === 'gloss' ? .9 : 0}"/>
      <circle cx="${ex + lx}" cy="${ey + ly}" r="${pr * 1.55}" fill="${D}"/>
      <circle cx="${ex + lx}" cy="${ey + ly}" r="${pr * 1.55 - 6}" fill="#5FA23A"/>
      <circle cx="${ex + lx}" cy="${ey + ly}" r="${pr}" fill="${INK}"/>
      ${glyph}
      ${pupilGlyph ? '' : `<circle cx="${ex + lx + pr * .42}" cy="${ey + ly - pr * .45}" r="${pr * .34}" fill="#fff"/><circle cx="${ex + lx - pr * .38}" cy="${ey + ly + pr * .42}" r="${pr * .14}" fill="#fff" opacity=".85"/>`}
      <path d="M${-rx - 10} ${top - 10} L${rx + 10} ${top - 10} L${rx + 10} ${ltY} Q0 ${ltY + 9} ${-rx - 10} ${ltY} Z" fill="${body}"/>
      ${m.lt > .02 ? `<path d="M${-rx - 4} ${ltY} Q0 ${ltY + 9} ${rx + 4} ${ltY}" stroke="${D}" stroke-width="5" fill="none"/>` : ''}
      <path d="M${-rx - 10} ${bot + 10} L${rx + 10} ${bot + 10} L${rx + 10} ${lbY} Q0 ${lbY - 10} ${-rx - 10} ${lbY} Z" fill="${body}"/>
      ${m.lb > .02 ? `<path d="M${-rx - 4} ${lbY} Q0 ${lbY - 10} ${rx + 4} ${lbY}" stroke="${D}" stroke-width="4" fill="none" opacity=".7"/>` : ''}
    </g>`}
    ${closedLash}${brow}`;
  const flame = tuft ? `<g transform="translate(0,-88)">
      <path d="M-26 6 C-34 -10 -26 -24 -15 -31 C-15 -21 -11 -15 -5 -13 C-9 -28 -2 -46 11 -58 C9 -41 19 -33 23 -21 C25 -27 25 -33 23 -38 C34 -27 36 -8 27 6 Z" fill="${tier === 'gloss' ? `url(#${id}f)` : L}" />
    </g>` : '';
  const defs = `<defs>
    <radialGradient id="${id}b" gradientUnits="userSpaceOnUse" cx="-34" cy="-46" r="150"><stop offset="0" stop-color="#E2FBA8"/><stop offset=".28" stop-color="#A9DC6E"/><stop offset=".62" stop-color="#7EC25A"/><stop offset="1" stop-color="#3B7524"/></radialGradient>
    <linearGradient id="${id}f" x1="0" y1="-58" x2="0" y2="6" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F1FFD0"/><stop offset=".5" stop-color="#B8F26A"/><stop offset="1" stop-color="#6FB34B"/></linearGradient>
    <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${L}" stop-opacity=".55"/><stop offset="1" stop-color="${L}" stop-opacity="0"/></radialGradient>
  </defs>`;
  const gloss = tier === 'gloss' ? `<ellipse cx="-46" cy="-62" rx="30" ry="16" transform="rotate(-35 -46 -62)" fill="#fff" opacity=".55"/><circle cx="0" cy="0" r="99" fill="none" stroke="${L}" stroke-opacity=".5" stroke-width="2"/>` : '';
  const sh = shadow ? `<ellipse cx="0" cy="${116}" rx="${70 * (2 - squash) * .9}" ry="10" fill="${onDark ? '#000' : INK}" opacity="${onDark ? .6 : .14}"/>` : '';
  const glow = tier === 'gloss' && onDark ? `<circle cx="0" cy="0" r="190" fill="url(#${id}g)"/>` : '';
  const vb = 170;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${-vb} ${-vb - 10} ${vb * 2} ${vb * 2}" style="overflow:visible">${defs}${glow}${sh}
    <g transform="translate(0 ${100 * (1 - squash)}) scale(${2 - squash} ${squash}) rotate(${tilt})">
      ${flame}<circle cx="0" cy="0" r="100" fill="${body}"/>${gloss}${eye}
    </g></svg>`;
}
