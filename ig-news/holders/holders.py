"""HOW I SEE ___ HOLDERS: X carousel of one recurring Hotcoin line-art mascot (owner, Dec 7 2026).

Format (reference: a viral "How I see laptop owners" carousel, format only): 10 slides, 1080x1350, plain white,
header = real logo (only a REAL file from ig-news/assets/logos, never drawn) + "$TICKER Name"; one clean line-art
character in the middle, always the same base body and the same head-and-shoulders + laptop framing; outfit,
expression, props and stickers tell the joke; a deadpan two-line caption under it (line 1 = setup, line 2 = twist).
Small "Hotcoin" wordmark bottom right. No CTA (X desk rule).

Usage:
  python3 ig-news/holders/holders.py ig-news/holders/episodes/ep1.json [--out ig-news/media/<id>] [--only 1,3]

Spec (JSON, see episodes/ep1.json):
  {"id": "2026-12-07-holders-ep1", "title": "How I see ___ holders",
   "slides": [{"header": {"cashtag": "$BTC", "name": "Bitcoin", "logo": "BTC.svg"},   logo optional (assets/logos)
               "caption": ["Setup line.", "Twist line."],                            1-3 lines, about 40 chars each
               "outfit": {"kind": "hoodie", "color": "#1F2226"},                       see OUTFITS
               "hair": "curl" | "fade" | "messy" | "none",
               "face": {"eyes": "dot", "brows": "normal", "mouth": "smile", "extras": ["sweat"]},
               "lid": {"logo": "BTC.svg"} | {"text": "GOLD"},                         laptop lid centre sticker
               "stickers": [{"text": "BOUGHT THE TOP", "x": 420, "y": 940, "rot": -8, "style": "dark"}],
               "props": [{"kind": "mug", "text": "HODL", "side": "right"}]}],       see PROPS
   "captions": {"x": "..."}}
Every visible string sits in the spec, so tools/lint_public_text.py can check it.

Writes OUT/01.jpg .. NN.jpg (1080x1350) + OUT/contact.jpg. Rendered with Playwright at 2x, downscaled (clean strokes).
"""
import argparse, base64, html as H, json, math, pathlib, re, sys

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
LOGOS = ROOT / 'assets' / 'logos'
FONTS = ROOT / 'assets' / 'fonts'
W, HGT = 1080, 1350

INK = '#16181A'
GREEN = '#97E763'
GREEN_D = '#4E9A2A'
GREY = '#E8EBEE'
GREY2 = '#C7CDD3'
GREY3 = '#8A939C'
BLUSH = '#FFC4C4'
RED = '#E5484D'
SW = 5          # main stroke
SW2 = 3.2       # detail stroke
CX = 540        # character centre line
CLIP_Y = 990    # art is cut flat here (like the reference)


def esc(s):
    return H.escape(str(s), quote=True)


def data_uri(p, crop=False):
    p = pathlib.Path(p)
    if crop and p.suffix.lower() == '.png':
        import io
        im = Image.open(p).convert('RGBA')
        bb = im.getbbox()
        if bb:
            im = im.crop(bb)
        buf = io.BytesIO()
        im.save(buf, 'PNG')
        return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
    mime = {'.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ttf': 'font/ttf'}[p.suffix.lower()]
    return f'data:{mime};base64,' + base64.b64encode(p.read_bytes()).decode()


def logo_aspect(p):
    p = pathlib.Path(p)
    if p.suffix.lower() == '.svg':
        t = p.read_text(errors='replace')[:4000]
        m = re.search(r'viewBox\s*=\s*["\']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)', t)
        if m and float(m.group(2)):
            return float(m.group(1)) / float(m.group(2))
        return 1.0
    im = Image.open(p)
    bb = im.convert('RGBA').getbbox() or (0, 0, im.width, im.height)
    return (bb[2] - bb[0]) / max(1, bb[3] - bb[1])


def mirror(path, cx=CX):
    """Mirror an absolute-coordinate path (M/L/C/Q/A-free) around x=cx."""
    out = []
    for tok in re.findall(r'[MLCQZ]|-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?', path):
        if ',' in tok:
            x, y = tok.split(',')
            out.append(f'{2 * cx - float(x):g},{y}')
        else:
            out.append(tok)
    return ' '.join(out)


def P(d, fill='none', stroke=INK, sw=SW, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def text(x, y, s, size=22, fill=INK, weight=800, anchor='middle', rot=0, ls=0.5, family='Manrope', extra=''):
    tr = f' transform="rotate({rot} {x} {y})"' if rot else ''
    return (f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{fill}" '
            f'text-anchor="{anchor}" letter-spacing="{ls}" dominant-baseline="central"{tr} {extra}>{esc(s)}</text>')


def text_w(s, size, weight=800):
    """Rough Manrope width (enough to size pills)."""
    k = 0.64 if weight >= 700 else 0.56
    w = 0
    for ch in str(s):
        w += size * (0.32 if ch in ' .,:;!|il1\'' else 0.86 if ch in 'MW%@' else k)
    return w


# ----------------------------------------------------------------------------------------------------------- body
HEAD = 'M540,318 C620,318 670,372 670,454 C670,534 622,596 540,598 C458,596 410,534 410,454 C410,372 460,318 540,318 Z'
EAR_L = 'M416,468 C390,452 372,482 384,510 C392,528 408,534 420,524'
EAR_L_IN = 'M400,486 C394,498 398,510 408,514'
NECK = 'M506,570 L506,662 L574,662 L574,570 Z'
TORSO = ('M226,1000 C230,850 258,760 356,724 C408,705 470,694 500,652 L580,652 C610,694 672,705 724,724 '
         'C822,760 850,850 854,1000 Z')
EYE_L, EYE_R, EYE_Y = 494, 586, 462


def body_back():
    ears = (P(EAR_L + ' Z', fill='#fff') + P(EAR_L_IN, sw=SW2) +
            P(mirror(EAR_L) + ' Z', fill='#fff') + P(mirror(EAR_L_IN), sw=SW2))
    return ears


def neck():
    return P(NECK, fill='#fff') + P('M512,600 C524,612 556,612 568,600', stroke=GREY2, sw=SW2)


def head():
    return P(HEAD, fill='#fff')


# ----------------------------------------------------------------------------------------------------------- hair
def hair(kind):
    if kind == 'none':
        return ''
    if kind == 'curl':      # the mascot's signature: neat side-swept cap + one curl on top
        cap = ('M412,448 C402,368 452,306 540,304 C628,304 680,368 668,448 C660,420 646,402 626,392 '
               'C596,414 540,420 494,400 C470,414 440,424 412,448 Z')
        curl = 'M548,308 C540,282 552,262 576,262 C596,262 602,282 588,292 C578,299 566,292 570,282'
        shine = P('M452,352 C470,330 494,320 514,318', stroke='#fff', sw=4, extra='opacity=".55"')
        return P(cap, fill=INK) + shine + P(curl, sw=6)
    if kind == 'fade':      # fresh barber fade with a hard part line
        cap = ('M414,430 C410,362 458,308 540,306 C624,306 672,362 666,430 C650,404 626,392 600,388 '
               'C560,392 500,392 470,398 C446,404 426,414 414,430 Z')
        fade = ('M412,440 C410,470 412,490 416,500 M668,440 C670,470 668,490 664,500')
        dots = ''.join(f'<circle cx="{x}" cy="{y}" r="2.2" fill="{GREY3}"/>' for x, y in
                       [(418, 452), (416, 468), (420, 482), (662, 452), (664, 468), (660, 482), (424, 440), (656, 440)])
        return (P(cap, fill=INK) + dots +
                P('M470,330 C490,322 512,318 530,318', stroke='#fff', sw=3))
    if kind == 'messy':     # slept-on, spikes
        cap = ('M410,452 C398,372 446,306 540,304 C630,304 682,372 670,452 C662,424 648,404 630,394 '
               'L622,412 L604,392 L584,414 L566,396 L546,418 L526,398 L506,420 L488,402 L472,424 L456,410 C440,424 424,434 410,452 Z')
        spikes = P('M470,318 L452,284 L494,306 L506,270 L528,302 L556,264 L566,302 L604,276 L602,312 L640,300 L626,330',
                   fill=INK, sw=4)
        return spikes + P(cap, fill=INK)
    raise ValueError(f'hair {kind}')


# ----------------------------------------------------------------------------------------------------------- face
def eyes(kind):
    L, R, y = EYE_L, EYE_R, EYE_Y
    o = ''
    if kind == 'dot':
        for x in (L, R):
            o += f'<ellipse cx="{x}" cy="{y}" rx="10" ry="13" fill="{INK}"/><circle cx="{x - 3}" cy="{y - 5}" r="3.4" fill="#fff"/>'
    elif kind == 'smug':      # heavy lids, pupils low
        for x in (L, R):
            o += P(f'M{x - 18},{y - 2} L{x + 18},{y - 2}', sw=SW) + P(f'M{x - 14},{y - 2} A14,12 0 0 0 {x + 14},{y - 2} Z', fill=INK, sw=2)
    elif kind == 'closed':    # happy ^ ^
        for x in (L, R):
            o += P(f'M{x - 16},{y + 6} Q{x},{y - 12} {x + 16},{y + 6}', sw=SW)
    elif kind == 'calm':      # serene closed, curved down
        for x in (L, R):
            o += P(f'M{x - 17},{y} Q{x},{y + 12} {x + 17},{y}', sw=SW) + P(f'M{x - 15},{y + 4} L{x - 20},{y + 9}', sw=2.6)
    elif kind == 'tired':     # half lids + bags
        for x in (L, R):
            o += (f'<circle cx="{x}" cy="{y + 4}" r="8" fill="{INK}"/>' +
                  P(f'M{x - 18},{y - 4} Q{x},{y - 8} {x + 18},{y - 4}', sw=SW) +
                  P(f'M{x - 17},{y + 20} Q{x},{y + 30} {x + 17},{y + 20}', stroke=GREY3, sw=SW2) +
                  P(f'M{x - 12},{y + 30} Q{x},{y + 37} {x + 12},{y + 30}', stroke=GREY2, sw=SW2))
    elif kind == 'wide':      # tiny pupils, too awake
        for x in (L, R):
            o += f'<circle cx="{x}" cy="{y}" r="17" fill="#fff" stroke="{INK}" stroke-width="{SW2}"/><circle cx="{x}" cy="{y}" r="4.5" fill="{INK}"/>'
    elif kind == 'side':      # suspicious side-eye, squinted
        for x in (L, R):
            o += (P(f'M{x - 17},{y - 3} Q{x},{y - 10} {x + 17},{y - 3}', sw=SW) +
                  P(f'M{x - 15},{y + 7} Q{x},{y + 11} {x + 15},{y + 7}', sw=SW2) +
                  f'<circle cx="{x + 9}" cy="{y + 2}" r="6" fill="{INK}"/>')
    elif kind == 'laser':     # glowing green eyes (the laser beams are an extra)
        for x in (L, R):
            o += (f'<circle cx="{x}" cy="{y}" r="15" fill="{GREEN}" stroke="{INK}" stroke-width="{SW2}"/>'
                  f'<circle cx="{x}" cy="{y}" r="5" fill="#fff"/>')
    elif kind == 'none':
        pass
    else:
        raise ValueError(f'eyes {kind}')
    return o


def brows(kind):
    L, R, y = EYE_L, EYE_R, EYE_Y - 36
    if kind == 'none':
        return ''
    shapes = {
        'normal': (f'M{L - 20},{y + 4} Q{L},{y - 6} {L + 20},{y + 2}', ),
        'raised': (f'M{L - 20},{y - 2} Q{L},{y - 16} {L + 20},{y - 4}', ),
        'worried': (f'M{L - 20},{y + 8} Q{L + 2},{y + 2} {L + 18},{y - 8}', ),
        'angry': (f'M{L - 20},{y - 6} Q{L},{y - 2} {L + 18},{y + 10}', ),
        'flat': (f'M{L - 20},{y + 2} L{L + 20},{y + 2}', ),
    }
    if kind == 'one_up':
        return (P(f'M{L - 20},{y + 6} Q{L},{y + 2} {L + 20},{y + 6}', sw=SW) +
                P(mirror(f'M{L - 20},{y - 10} Q{L},{y - 22} {L + 20},{y - 8}'), sw=SW))
    d = shapes[kind][0]
    return P(d, sw=SW) + P(mirror(d), sw=SW)


def mouth(kind):
    y = 542
    m = {
        'smile': P(f'M512,{y} Q540,{y + 22} 568,{y}'),
        'big_smile': P(f'M506,{y - 4} Q540,{y + 30} 574,{y - 4} Z', fill=INK) + P(f'M522,{y + 12} Q540,{y + 22} 558,{y + 12}', stroke='#F28B8B', sw=5),
        'smirk': P(f'M518,{y + 4} Q548,{y + 12} 572,{y - 8}'),
        'flat': P(f'M520,{y + 4} L560,{y + 4}'),
        'o': f'<ellipse cx="540" cy="{y + 6}" rx="9" ry="12" fill="{INK}"/>',
        'wobbly': P(f'M512,{y + 6} Q520,{y - 2} 528,{y + 6} Q536,{y + 14} 544,{y + 6} Q552,{y - 2} 560,{y + 6} Q566,{y + 12} 570,{y + 6}', sw=SW2 + 0.6),
        'frown': P(f'M516,{y + 12} Q540,{y - 4} 564,{y + 12}'),
        'grin': P(f'M508,{y - 2} Q540,{y + 24} 572,{y - 2} Q540,{y + 6} 508,{y - 2} Z', fill='#fff') + P(f'M540,{y + 3} L540,{y + 11}', sw=2.4),
        'none': '',
    }
    return m[kind]


def face_base(f):
    nose = P('M542,478 C532,500 534,510 550,508', sw=SW2 + 0.6)
    cheeks = '' if f.get('no_cheeks') else (
        f'<ellipse cx="466" cy="512" rx="20" ry="10" fill="{BLUSH}" opacity=".75"/>'
        f'<ellipse cx="614" cy="512" rx="20" ry="10" fill="{BLUSH}" opacity=".75"/>')
    return cheeks + brows(f.get('brows', 'normal')) + eyes(f.get('eyes', 'dot')) + nose + mouth(f.get('mouth', 'smile'))


# --------------------------------------------------------------------------------------------- face extras / hats
def x_sweat(p):
    return P('M652,396 C646,410 642,420 648,428 C654,434 664,430 664,420 C664,412 658,404 652,396 Z', fill='#CFEFFF', sw=SW2)


def x_lasers(p):
    o = ('<defs><linearGradient id="lz" x1="0" x2="1"><stop offset="0" stop-color="#97E763" stop-opacity=".95"/>'
         '<stop offset="1" stop-color="#97E763" stop-opacity="0"/></linearGradient>'
         '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>')
    for x, sgn in ((EYE_L, -1), (EYE_R, 1)):
        ang = math.radians(-14)
        L = 560
        ex, ey = x + sgn * L * math.cos(ang), EYE_Y + L * math.sin(ang)
        # tapered beam: wide at the far end
        nx, ny = -math.sin(ang) * 1, math.cos(ang) * 1
        w0, w1 = 7, 34
        pts = [(x + nx * w0, EYE_Y + ny * w0 * sgn), (ex + nx * w1, ey + ny * w1 * sgn),
               (ex - nx * w1, ey - ny * w1 * sgn), (x - nx * w0, EYE_Y - ny * w0 * sgn)]
        d = 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts) + ' Z'
        o += f'<g opacity=".55" filter="url(#glow)"><path d="{d}" fill="{GREEN}"/></g>'
        o += f'<path d="{d}" fill="{GREEN}" opacity=".55"/>'
    return o


def x_glow(p):   # phone light from below at 3 am
    return ('<defs><radialGradient id="pg" cx="50%" cy="100%" r="75%"><stop offset="0" stop-color="#97E763" stop-opacity=".55"/>'
            '<stop offset="1" stop-color="#97E763" stop-opacity="0"/></radialGradient>'
            f'<clipPath id="hc"><path d="{HEAD}"/></clipPath></defs>'
            '<rect x="400" y="430" width="280" height="180" fill="url(#pg)" clip-path="url(#hc)"/>')


def x_mustache(p):
    d = 'M540,516 C524,506 500,508 486,526 C500,532 522,532 540,522 C558,532 580,532 594,526 C580,508 556,506 540,516 Z'
    return P(d, fill=INK, sw=3)


def x_stubble(p):
    o = ''
    for i, (x, y) in enumerate([(486, 560), (500, 572), (516, 580), (564, 580), (580, 572), (594, 560), (530, 586), (550, 586), (474, 546), (606, 546)]):
        o += f'<circle cx="{x}" cy="{y}" r="2" fill="{GREY3}"/>'
    return o


def x_sleep_mask(p):   # pushed up on the forehead
    band = P('M412,404 C470,384 610,384 668,404', stroke=INK, sw=6)
    mask = ('M470,372 C486,358 520,360 540,374 C560,360 594,358 610,372 C622,384 620,408 604,414 '
            'C584,420 560,412 540,402 C520,412 496,420 476,414 C460,408 458,384 470,372 Z')
    return band + P(mask, fill=GREEN) + text(540, 392, p.get('text', 'zzz'), 15, INK, 800, ls=1)


def x_tinfoil(p):
    o = P('M420,382 L540,214 L660,382 C620,398 460,398 420,382 Z', fill='#E2E6EA')
    for d in ('M540,214 L500,300 L520,392', 'M540,214 L590,310 L566,394', 'M470,312 L500,300 L560,262',
              'M590,310 L630,340', 'M450,352 L520,340 L590,310', 'M520,340 L566,394', 'M610,352 L650,370'):
        o += P(d, stroke='#9AA3AC', sw=2.2)
    o += P('M540,214 L552,198', sw=4) + f'<circle cx="556" cy="192" r="8" fill="{GREEN}" stroke="{INK}" stroke-width="3"/>'
    return o


def x_bucket_hat(p):
    brim = P('M376,408 C420,372 660,372 704,408 C690,424 640,420 540,420 C440,420 390,424 376,408 Z', fill='#fff')
    crown = P('M432,392 C430,330 470,300 540,300 C610,300 650,330 648,392 C610,402 470,402 432,392 Z', fill='#fff')
    band = P('M434,378 C480,388 600,388 646,378', stroke=GREEN, sw=10) + P('M434,378 C480,388 600,388 646,378', sw=2)
    return crown + brim + band + text(540, 340, p.get('text', ''), 18, INK, 800, ls=1)


def x_binoculars(p):
    o = ''
    for x in (498, 582):
        o += (f'<rect x="{x - 36}" y="414" width="72" height="84" rx="20" fill="{INK}"/>'
              f'<circle cx="{x}" cy="436" r="29" fill="#2B3036" stroke="{INK}" stroke-width="{SW}"/>'
              f'<circle cx="{x}" cy="436" r="19" fill="#5F7F95"/><circle cx="{x - 7}" cy="428" r="5.5" fill="#fff" opacity=".85"/>'
              f'<path d="M{x - 22},{480} L{x + 22},{480}" stroke="#3A3F45" stroke-width="3" stroke-linecap="round"/>')
    o += f'<rect x="526" y="446" width="28" height="22" rx="4" fill="{INK}"/>'
    return o


def x_napkin(p):
    d = 'M500,652 L580,652 L604,742 L540,712 L476,742 Z'
    return P(d, fill='#fff') + P('M540,660 L540,708 M512,668 L496,722 M568,668 L584,722', stroke=GREY2, sw=2.4)


def x_shiba_shoulder(p):
    """Small Shiba plush sitting on the left shoulder."""
    x, y = 330, 650
    body = P(f'M{x - 52},{y + 80} C{x - 60},{y + 30} {x - 40},{y + 6} {x},{y + 4} C{x + 40},{y + 6} {x + 60},{y + 30} {x + 52},{y + 80} Z', fill='#F2B565')
    belly = P(f'M{x - 22},{y + 80} C{x - 22},{y + 50} {x + 22},{y + 50} {x + 22},{y + 80}', fill='#FFF3E0', sw=SW2)
    hd = P(f'M{x - 56},{y - 30} C{x - 60},{y - 80} {x - 30},{y - 96} {x},{y - 96} C{x + 30},{y - 96} {x + 60},{y - 80} {x + 56},{y - 30} '
           f'C{x + 50},{y + 6} {x - 50},{y + 6} {x - 56},{y - 30} Z', fill='#F2B565')
    earl = P(f'M{x - 50},{y - 70} L{x - 50},{y - 122} L{x - 14},{y - 94} Z', fill='#F2B565')
    earr = P(f'M{x + 50},{y - 70} L{x + 50},{y - 122} L{x + 14},{y - 94} Z', fill='#F2B565')
    ein = P(f'M{x - 44},{y - 82} L{x - 44},{y - 108} L{x - 26},{y - 94}', fill='#FFD9B0', sw=2.4) + P(f'M{x + 44},{y - 82} L{x + 44},{y - 108} L{x + 26},{y - 94}', fill='#FFD9B0', sw=2.4)
    muzzle = P(f'M{x - 30},{y - 20} C{x - 30},{y - 50} {x + 30},{y - 50} {x + 30},{y - 20} C{x + 30},{y + 2} {x - 30},{y + 2} {x - 30},{y - 20} Z', fill='#FFF3E0', sw=SW2)
    face = (f'<circle cx="{x - 22}" cy="{y - 52}" r="6" fill="{INK}"/><circle cx="{x + 22}" cy="{y - 52}" r="6" fill="{INK}"/>'
            f'<ellipse cx="{x}" cy="{y - 30}" rx="8" ry="6" fill="{INK}"/>' + P(f'M{x - 10},{y - 16} Q{x},{y - 8} {x + 10},{y - 16}', sw=2.6) +
            f'<path d="M{x - 40},{y - 72} q6,-6 12,0" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>'
            f'<path d="M{x + 28},{y - 72} q6,-6 12,0" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    tag = (f'<g transform="rotate(-10 {x + 30} {y + 50})"><rect x="{x + 14}" y="{y + 38}" width="54" height="26" rx="5" fill="#fff" stroke="{INK}" stroke-width="2.4"/>'
           + text(x + 41, y + 51, p.get('tag', 'wow'), 13, INK, 800) + '</g>')
    return body + belly + earl + earr + ein + hd + muzzle + face + tag


def raised_hands(o):
    """Both forearms up to the face (holding binoculars): sleeves in the outfit's fill + two simple hands."""
    pat = {'plaid': 'url(#plaid)', 'leaves': 'url(#leaf)'}.get(o.get('pattern', ''), o.get('color', '#fff'))
    sl = 'M290,830 C306,740 352,640 424,548 L496,576 C460,650 432,740 412,830 Z'
    out = P(sl, fill=pat) + P(mirror(sl), fill=pat)
    cuff = 'M424,548 L496,576 L506,552 L436,524 Z'
    out += P(cuff, fill='#fff') + P(mirror(cuff), fill='#fff')
    hand = 'M440,528 C426,508 432,478 458,470 C482,464 506,478 508,502 C510,524 496,540 474,542 C460,543 448,540 440,528 Z'
    out += P(hand, fill='#fff') + P(mirror(hand), fill='#fff')
    for d in ('M438,506 C446,502 456,502 464,506', 'M442,522 C450,518 460,518 468,522'):
        out += P(d, sw=SW2) + P(mirror(d), sw=SW2)
    return out


EXTRAS = {'sweat': x_sweat, 'lasers': x_lasers, 'glow': x_glow, 'mustache': x_mustache, 'stubble': x_stubble,
          'sleep_mask': x_sleep_mask, 'tinfoil': x_tinfoil, 'bucket_hat': x_bucket_hat, 'binoculars': x_binoculars,
          'napkin': x_napkin, 'shiba_shoulder': x_shiba_shoulder}
# extras drawn over the hair (hats), over the face (glasses), or under the head (lasers behind? no: on top)
HAT_EXTRAS = {'tinfoil', 'bucket_hat', 'sleep_mask'}


# ----------------------------------------------------------------------------------------------------------- outfits
def o_hoodie(p):
    c = p.get('color', '#2A2E33')
    line = p.get('line', '#59616A')
    hood = P('M404,708 C404,650 456,624 540,624 C624,624 676,650 676,708 C640,690 600,684 540,684 C480,684 440,690 404,708 Z', fill=c)
    o = P(TORSO, fill=c) + hood
    o += P('M452,700 C478,740 602,740 628,700', stroke=line, sw=SW2)               # hood rim
    o += P('M508,716 L502,792', stroke='#fff', sw=4) + P('M572,716 L578,792', stroke='#fff', sw=4)   # strings
    o += f'<rect x="496" y="786" width="12" height="20" rx="4" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>'
    o += f'<rect x="572" y="786" width="12" height="20" rx="4" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>'
    o += P('M300,840 C306,900 310,950 312,1000', stroke=line, sw=SW2) + P(mirror('M300,840 C306,900 310,950 312,1000'), stroke=line, sw=SW2)
    if p.get('text'):
        o += text(540, 762, p['text'], p.get('size', 26), p.get('text_color', GREEN), 800, ls=1)
    return o


def o_tee(p):
    c = p.get('color', '#fff')
    o = P(TORSO, fill=c) + P('M496,654 Q540,704 584,654', sw=SW) + P('M492,650 Q540,712 588,650', stroke=GREY2 if c == '#fff' else '#00000033', sw=SW2)
    o += P('M300,840 C306,900 310,950 312,1000', stroke=GREY2, sw=SW2) + P(mirror('M300,840 C306,900 310,950 312,1000'), stroke=GREY2, sw=SW2)
    if p.get('text'):
        lines = p['text'] if isinstance(p['text'], list) else [p['text']]
        for i, t in enumerate(lines):
            o += text(540, 730 + i * 30, t, p.get('size', 26), p.get('text_color', INK), 800, ls=0.5)
    return o


def o_cardigan(p):
    c = p.get('color', '#CFD5DB')
    o = P(TORSO, fill=c)
    o += P('M496,652 L540,800 L584,652 Z', fill=p.get('shirt', '#fff'))             # shirt V
    o += P('M492,652 L536,800 M588,652 L544,800', sw=SW)
    o += P('M470,668 L520,820 M610,668 L560,820', stroke='#00000022', sw=8)           # knit placket
    for y in (740, 790):
        o += f'<circle cx="{526 - (y - 740) * 0.1}" cy="{y}" r="6" fill="#fff" stroke="{INK}" stroke-width="2.4"/>'
    o += P('M500,652 L522,676 L540,660 L558,676 L580,652', fill='#fff', sw=SW2)        # shirt collar
    for x in (300, 780):
        o += P(f'M{x},{850} C{x + 4},{900} {x + 6},{950} {x + 8},{1000}', stroke='#00000026', sw=SW2)
    return o


def o_cape(p):
    """Barber cape with a print (the cape flares over the shoulders)."""
    c = p.get('color', '#fff')
    cape = ('M200,1000 C210,860 250,770 350,730 C410,708 470,690 498,668 L582,668 C610,690 670,708 730,730 '
            'C830,770 870,860 880,1000 Z')
    o = P(cape, fill=c)
    o += '<defs><clipPath id="capeclip"><path d="' + cape + '"/></clipPath></defs><g clip-path="url(#capeclip)">'
    for i, (x, y) in enumerate(p.get('motifs', [(404, 722), (676, 722), (300, 800), (780, 806), (262, 900), (822, 900), (312, 960), (790, 960)])):
        if i % 2:
            o += (f'<circle cx="{x}" cy="{y}" r="14" fill="{GREEN}" stroke="{INK}" stroke-width="2.4"/>'
                  f'<circle cx="{x + 8}" cy="{y - 6}" r="12" fill="{c}"/>')  # crescent moon
        else:
            o += (f'<g transform="rotate(35 {x} {y})">' + P(f'M{x},{y - 18} C{x + 9},{y - 8} {x + 9},{y + 8} {x + 6},{y + 14} L{x - 6},{y + 14} C{x - 9},{y + 8} {x - 9},{y - 8} {x},{y - 18} Z', fill='#fff', sw=2.4)
                  + P(f'M{x - 4},{y + 16} L{x},{y + 26} L{x + 4},{y + 16}', fill=GREEN, sw=2) + '</g>')
    o += '</g>'
    o += P('M492,652 L588,652 L592,676 L488,676 Z', fill='#fff', sw=SW2)               # neck strip
    if p.get('text'):
        o += text(540, 742, p['text'], p.get('size', 26), p.get('text_color', INK), 800, ls=1.5)
    return o


def o_puffer(p):
    c = p.get('color', '#DDE2E7')
    o = P(TORSO, fill=c)
    for y, k in ((760, 0), (830, 0), (900, 0)):
        o += P(f'M{250 + (y - 760) * -0.1},{y} C{400},{y + 18} {680},{y + 18} {830 + (y - 760) * 0.1},{y}', stroke='#00000030', sw=SW2)
    o += P('M488,640 L488,690 C510,704 570,704 592,690 L592,640', fill=c, sw=SW)   # collar
    o += P('M540,700 L540,1000', sw=SW2)                                            # zip
    o += f'<rect x="533" y="704" width="14" height="22" rx="3" fill="{INK}"/>'
    return o


def o_shirt(p):  # flannel / patterned shirt with collar
    c = p.get('color', '#fff')
    pat = p.get('pattern', 'none')
    o = ''
    if pat == 'plaid':
        o += ('<defs><pattern id="plaid" width="56" height="56" patternUnits="userSpaceOnUse">'
              f'<rect width="56" height="56" fill="{c}"/><rect width="56" height="16" y="20" fill="#00000022"/>'
              '<rect width="16" height="56" x="20" fill="#00000022"/><rect width="56" height="3" y="44" fill="#ffffff55"/>'
              '<rect width="3" height="56" x="44" fill="#ffffff55"/></pattern></defs>')
        fill = 'url(#plaid)'
    elif pat == 'leaves':
        o += ('<defs><pattern id="leaf" width="90" height="90" patternUnits="userSpaceOnUse">'
              f'<rect width="90" height="90" fill="{c}"/>'
              '<path d="M20,30 C30,10 50,10 56,20 C46,30 30,34 20,30 Z" fill="#fff" opacity=".85"/>'
              '<path d="M60,74 C70,56 86,58 88,66 C80,76 70,78 60,74 Z" fill="#fff" opacity=".85"/>'
              '<circle cx="70" cy="30" r="5" fill="#16181A" opacity=".25"/><circle cx="22" cy="70" r="4" fill="#16181A" opacity=".25"/></pattern></defs>')
        fill = 'url(#leaf)'
    else:
        fill = c
    o += P(TORSO, fill=fill)
    o += P('M500,652 L470,700 L530,690 Z', fill='#fff', sw=SW2) + P(mirror('M500,652 L470,700 L530,690 Z'), fill='#fff', sw=SW2)  # collar
    o += P('M540,690 L540,1000', stroke='#00000040', sw=SW2)
    for y in (740, 800):
        o += f'<circle cx="548" cy="{y}" r="5" fill="#fff" stroke="{INK}" stroke-width="2"/>'
    return o


OUTFITS = {'hoodie': o_hoodie, 'tee': o_tee, 'cardigan': o_cardigan, 'cape': o_cape, 'puffer': o_puffer, 'shirt': o_shirt}


# ----------------------------------------------------------------------------------------------------------- laptop
LID = (346, 770, 734, 1010)   # x0, y0, x1, y1 (cut at CLIP_Y)


def laptop(lid, stickers):
    x0, y0, x1, y1 = LID
    o = f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="20" fill="{GREY}" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x0 + 12}" y="{y0 + 12}" width="{x1 - x0 - 24}" height="{y1 - y0}" rx="12" fill="none" stroke="#D3D8DD" stroke-width="3"/>'
    cx, cy = (x0 + x1) / 2, 880
    if lid.get('logo'):
        lp = LOGOS / lid['logo']
        a = logo_aspect(lp)
        if a > 1.6:     # wide wordmark: rounded white plate
            h = 54
            w = h * a
            o += f'<rect x="{cx - w / 2 - 22}" y="{cy - h / 2 - 18}" width="{w + 44}" height="{h + 36}" rx="16" fill="#fff" stroke="{INK}" stroke-width="3"/>'
            o += f'<image href="{data_uri(lp, True)}" x="{cx - w / 2}" y="{cy - h / 2}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid meet"/>'
        else:
            r = lid.get('r', 50)
            o += f'<circle cx="{cx}" cy="{cy}" r="{r + 10}" fill="#fff" stroke="{INK}" stroke-width="3"/>'
            o += f'<image href="{data_uri(lp, True)}" x="{cx - r}" y="{cy - r}" width="{2 * r}" height="{2 * r}" preserveAspectRatio="xMidYMid meet"/>'
    elif lid.get('text'):
        o += sticker({'text': lid['text'], 'x': cx, 'y': cy, 'rot': lid.get('rot', 0), 'style': lid.get('style', 'dark'), 'size': lid.get('size', 34)})
    for s in stickers:
        o += sticker(s)
    return o


def sticker(s):
    t, x, y = s['text'], s['x'], s['y']
    rot, size = s.get('rot', 0), s.get('size', 20)
    style = s.get('style', 'dark')
    bg, fg, st = {'dark': (INK, '#fff', INK), 'green': (GREEN, INK, INK), 'white': ('#fff', INK, INK),
                  'red': (RED, '#fff', INK), 'yellow': ('#FFE066', INK, INK)}[style]
    lines = t if isinstance(t, list) else [t]
    tw = max(text_w(l, size) for l in lines)
    pad = size * 0.7
    w, h = tw + 2 * pad, size * 1.25 * len(lines) + size * 0.7
    rx = h / 2 if (s.get('shape', 'pill') == 'pill' and len(lines) == 1) else 8
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="{rx}" fill="{bg}" stroke="{st}" stroke-width="2.6"/>'
    for i, l in enumerate(lines):
        ly = y - (len(lines) - 1) * size * 0.62 + i * size * 1.24
        o += text(x, ly, l, size, fg, 800, ls=0.6)
    o += '</g>'
    return o


# ----------------------------------------------------------------------------------------------------------- props
SIDE_X = {'right': 800, 'left': 280}


def pr_mug(p):
    x = p.get('x', SIDE_X[p.get('side', 'right')])
    y = p.get('y', 868)
    w, h = 96, 122
    c = p.get('color', '#fff')
    o = P(f'M{x + w / 2 - 4},{y + 26} C{x + w / 2 + 36},{y + 22} {x + w / 2 + 36},{y + 82} {x + w / 2 - 4},{y + 78}', sw=SW + 4)
    o += P(f'M{x + w / 2 - 4},{y + 26} C{x + w / 2 + 36},{y + 22} {x + w / 2 + 36},{y + 82} {x + w / 2 - 4},{y + 78}', stroke=c if c != '#fff' else '#fff', sw=SW - 2)
    o += P(f'M{x - w / 2},{y} L{x - w / 2 + 4},{y + h} L{x + w / 2 - 4},{y + h} L{x + w / 2},{y} Z', fill=c)
    o += f'<ellipse cx="{x}" cy="{y}" rx="{w / 2}" ry="10" fill="#6B4A32" stroke="{INK}" stroke-width="{SW2}"/>'
    if p.get('steam', True):
        for dx in (-16, 6):
            o += P(f'M{x + dx},{y - 18} C{x + dx - 10},{y - 34} {x + dx + 10},{y - 46} {x + dx},{y - 62}', stroke=GREY2, sw=SW2)
    fg = p.get('text_color', INK)
    lines = p['text'] if isinstance(p['text'], list) else [p['text']]
    for i, t in enumerate(lines):
        sz = p.get('size', 24) if i == 0 else p.get('size2', 12)
        o += text(x, y + 46 + i * 28 - (0 if i == 0 else 6), t, sz, fg if i == 0 else GREY3, 800, ls=0.5)
    return o


def pr_can(p):
    x, y = p.get('x', 790), p.get('y', 880)
    rot = p.get('rot', 0)
    o = f'<g transform="rotate({rot} {x} {y + 60})">'
    w, h = 58, 118
    o += P(f'M{x - w / 2},{y + 8} L{x - w / 2},{y + h} L{x + w / 2},{y + h} L{x + w / 2},{y + 8} Z', fill=p.get('color', INK))
    o += f'<ellipse cx="{x}" cy="{y + 8}" rx="{w / 2}" ry="8" fill="#D9DEE3" stroke="{INK}" stroke-width="{SW2}"/>'
    o += P(f'M{x - 10},{y + 6} L{x + 8},{y + 4}', sw=3)
    o += P(f'M{x + 4},{y + 34} L{x - 10},{y + 62} L{x + 4},{y + 62} L{x - 8},{y + 92}', stroke=GREEN, sw=5)
    o += text(x, y + 104, p.get('text', 'VOLT'), 13, '#fff', 800, ls=1.5)
    if p.get('crushed'):
        o += P(f'M{x - w / 2},{y + 50} L{x - w / 2 + 10},{y + 60} L{x - w / 2},{y + 72}', sw=SW2) + P(f'M{x + w / 2},{y + 40} L{x + w / 2 - 10},{y + 54} L{x + w / 2},{y + 66}', sw=SW2)
    return o + '</g>'


def pr_phone(p):
    x, y, rot = p['x'], p['y'], p.get('rot', 0)
    w, h = p.get('w', 92), p.get('h', 170)
    scr = p.get('screen', '#fff')
    o = f'<g transform="rotate({rot} {x} {y})">'
    if p.get('glow'):
        o += f'<rect x="{x - w / 2 - 14}" y="{y - h / 2 - 14}" width="{w + 28}" height="{h + 28}" rx="24" fill="{GREEN}" opacity=".35"/>'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="16" fill="{INK}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<rect x="{x - w / 2 + 7}" y="{y - h / 2 + 7}" width="{w - 14}" height="{h - 14}" rx="10" fill="{scr}"/>'
    o += f'<rect x="{x - 12}" y="{y - h / 2 + 12}" width="24" height="6" rx="3" fill="{INK}"/>'
    ly = y - h / 2 + 30
    for ln in p.get('lines', []):
        t, sz, col = (ln + [14, INK][len(ln) - 1:])[:3] if isinstance(ln, list) else (ln, 14, INK)
        ly += sz * 0.6
        o += text(x, ly, t, sz, col, 800, ls=0.2)
        ly += sz * 0.6 + 6
    if p.get('chart'):
        pts = p['chart']
        cw, ch = w - 26, 46
        bx, by = x - cw / 2, y + h / 2 - 22
        d = 'M' + ' L'.join(f'{bx + i * cw / (len(pts) - 1):.1f},{by - v * ch:.1f}' for i, v in enumerate(pts))
        o += P(d, stroke=p.get('chart_color', RED), sw=3.4)
    return o + '</g>'


def pr_frame(p):
    """Framed screenshot standing on the desk."""
    x, y, rot = p.get('x', 252), p.get('y', 800), p.get('rot', -6)
    w, h = 190, 236
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="6" fill="#E9C46A" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x - w / 2 + 14}" y="{y - h / 2 + 14}" width="{w - 28}" height="{h - 28}" rx="3" fill="#fff" stroke="{INK}" stroke-width="{SW2}"/>'
    o += text(x, y - h / 2 + 40, p.get('label', 'PORTFOLIO'), 12, GREY3, 800, ls=1.2)
    o += text(x, y - h / 2 + 68, p.get('value', '$40,000'), 30, INK, 800, ls=0)
    o += text(x, y - h / 2 + 96, p.get('change', '+7,900%'), 16, GREEN_D, 800, ls=0.3)
    pts = [0.02, 0.04, 0.03, 0.06, 0.05, 0.12, 0.2, 0.35, 0.5, 0.78, 1.0]
    cw, ch = w - 56, 80
    bx, by = x - cw / 2, y + h / 2 - 36
    d = 'M' + ' L'.join(f'{bx + i * cw / (len(pts) - 1):.1f},{by - v * ch:.1f}' for i, v in enumerate(pts))
    o += P(d + f' L{bx + cw},{by} L{bx},{by} Z', fill=GREEN, stroke='none', sw=0, extra='opacity=".35"')
    o += P(d, stroke=GREEN_D, sw=4)
    o += f'<rect x="{x - 62}" y="{y + h / 2 - 2}" width="124" height="22" rx="3" fill="#E9C46A" stroke="{INK}" stroke-width="2.4"/>'
    o += text(x, y + h / 2 + 9, p.get('plaque', 'NEVER FORGET'), 10, INK, 800, ls=0.8)
    return o + '</g>'


def pr_sign(p):
    """Cardboard sign leaning on the desk."""
    x, y, rot = p.get('x', 250), p.get('y', 850), p.get('rot', -7)
    w, h = p.get('w', 230), p.get('h', 160)
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += P(f'M{x - w / 2},{y - h / 2} L{x + w / 2 - 6},{y - h / 2 + 4} L{x + w / 2},{y + h / 2} L{x - w / 2 + 4},{y + h / 2 - 4} Z', fill='#D9B98C')
    o += P(f'M{x - w / 2 + 16},{y - h / 2 + 22} L{x - w / 2 + 44},{y - h / 2 + 18}', stroke='#B8956A', sw=2.4)
    lines = p['text']
    for i, t in enumerate(lines):
        sz = p.get('size', 25)
        o += text(x, y - (len(lines) - 1) * sz * 0.6 + i * sz * 1.2 - 8, t, sz, INK, 400, ls=0.6, family='Marker')
    if p.get('small'):
        o += text(x + 30, y + h / 2 - 22, p['small'], 12, '#6B4E2E', 700, ls=0.2)
    return o + '</g>'


def pr_note(p):
    """Sticky note (with optional handwriting lines)."""
    x, y, rot = p['x'], p['y'], p.get('rot', 4)
    w = p.get('w', 118)
    lines = p['text']
    sz = p.get('size', 17)
    h = p.get('h', 26 + len(lines) * sz * 1.25)
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" fill="{p.get("color", "#FFE066")}" stroke="{INK}" stroke-width="2.6"/>'
    for i, t in enumerate(lines):
        o += text(x, y - (len(lines) - 1) * sz * 0.62 + i * sz * 1.24, t, sz, INK, 400, ls=0.4, family='Marker')
    return o + '</g>'


def pr_clock(p):
    x, y = p.get('x', 262), p.get('y', 880)
    o = f'<rect x="{x - 70}" y="{y - 40}" width="140" height="80" rx="14" fill="{INK}" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x - 60}" y="{y - 30}" width="120" height="60" rx="8" fill="#1F2A1A"/>'
    o += text(x - 8, y + 2, p.get('text', '3:04'), 34, GREEN, 800, ls=1, family='Archivo, Manrope')
    o += text(x + 46, y + 14, p.get('ampm', 'AM'), 12, GREEN, 800, ls=0.5)
    o += P(f'M{x - 50},{y + 40} L{x - 56},{y + 56} M{x + 50},{y + 40} L{x + 56},{y + 56}', sw=SW)
    return o


def pr_leash(p):
    """An empty leash hanging off the laptop corner: the dog has left."""
    x, y = p.get('x', 372), p.get('y', 776)
    cx, cy = p.get('cx', 296), p.get('cy', 890)
    d = f'M{x},{y} C{x - 30},{y + 40} {cx + 30},{cy - 90} {cx + 10},{cy - 30}'
    o = P(d, stroke=RED, sw=8) + P(d, stroke=INK, sw=2, extra='opacity=".35"')
    o += f'<circle cx="{x}" cy="{y}" r="7" fill="{GREY2}" stroke="{INK}" stroke-width="2.4"/>'
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="40" ry="30" fill="none" stroke="{RED}" stroke-width="11"/>'
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="40" ry="30" fill="none" stroke="{INK}" stroke-width="2.4"/>'
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="46" ry="36" fill="none" stroke="{INK}" stroke-width="2"/>'
    o += f'<circle cx="{cx + 8}" cy="{cy - 30}" r="6" fill="{GREY2}" stroke="{INK}" stroke-width="2"/>'
    o += P(f'M{cx - 4},{cy + 34} L{cx - 4},{cy + 44}', sw=2.4)
    o += f'<circle cx="{cx - 4}" cy="{cy + 62}" r="19" fill="{GREEN}" stroke="{INK}" stroke-width="2.6"/>'
    o += text(cx - 4, cy + 62, p.get('tag', 'gm'), 11, INK, 800, ls=0.2)
    return o


def pr_corkboard(p):
    x0, y0, w, h = p.get('x', 96), p.get('y', 268), 280, 250
    o = f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="8" fill="#D8B48A" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x0 + 10}" y="{y0 + 10}" width="{w - 20}" height="{h - 20}" rx="4" fill="#E7C9A2"/>'
    nodes = p.get('nodes', [])
    pos = [(x0 + 60, y0 + 50), (x0 + 200, y0 + 44), (x0 + 120, y0 + 120), (x0 + 220, y0 + 150), (x0 + 60, y0 + 196), (x0 + 170, y0 + 214)]
    edges = [(0, 2), (2, 3), (1, 4), (0, 3), (4, 5), (5, 1), (3, 0), (2, 5), (1, 2)]
    for a, b in edges:
        (ax, ay), (bx, by) = pos[a], pos[b]
        o += P(f'M{ax},{ay} Q{(ax + bx) / 2 + 10},{(ay + by) / 2 + 20} {bx},{by}', stroke=RED, sw=2.6)
    for i, n in enumerate(nodes[:len(pos)]):
        x, y = pos[i]
        tw = text_w(n, 13) + 18
        o += f'<g transform="rotate({(-1) ** i * 4} {x} {y})"><rect x="{x - tw / 2}" y="{y - 13}" width="{tw}" height="26" fill="#fff" stroke="{INK}" stroke-width="2.2"/>'
        o += text(x, y, n, 13, INK, 800, ls=0.3) + '</g>'
        o += f'<circle cx="{x}" cy="{y - 13}" r="5" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>'
    return o


def pr_toycar(p):
    x, y = p.get('x', 640), p.get('y', 744)
    o = P(f'M{x - 64},{y + 18} L{x - 60},{y - 2} C{x - 40},{y - 6} {x - 34},{y - 30} {x - 6},{y - 32} L{x + 26},{y - 32} C{x + 44},{y - 30} {x + 50},{y - 6} {x + 64},{y - 2} L{x + 66},{y + 18} Z', fill='#fff')
    o += P(f'M{x - 26},{y - 6} L{x - 4},{y - 26} L{x + 20},{y - 26} L{x + 34},{y - 6} Z', fill='#CFE4F2', sw=SW2)
    o += P(f'M{x + 6},{y - 26} L{x + 6},{y - 6}', sw=SW2)
    for wx in (x - 38, x + 40):
        o += f'<circle cx="{wx}" cy="{y + 18}" r="14" fill="{INK}"/><circle cx="{wx}" cy="{y + 18}" r="5" fill="{GREY2}"/>'
    o += f'<rect x="{x - 26}" y="{y - 48}" width="52" height="16" rx="4" fill="{GREEN}" stroke="{INK}" stroke-width="2.2"/>'
    o += text(x, y - 40, p.get('roof', 'TAXI'), 10, INK, 800, ls=0.8)
    o += f'<g transform="rotate(-8 {x + 92} {y + 6})"><rect x="{x + 66}" y="{y - 4}" width="56" height="22" rx="3" fill="#fff" stroke="{INK}" stroke-width="2"/>' + text(x + 94, y + 7, p.get('tag', 'TOY'), 10, INK, 800, ls=0.6) + '</g>'
    return o


def pr_ticket(p):
    x, y, rot = p.get('x', 800), p.get('y', 900), p.get('rot', 8)
    w, h = p.get('w', 170), 86
    o = f'<g transform="rotate({rot} {x} {y})">'
    d = (f'M{x - w / 2},{y - h / 2} L{x + w / 2},{y - h / 2} L{x + w / 2},{y - 10} A10,10 0 0 0 {x + w / 2},{y + 10} '
         f'L{x + w / 2},{y + h / 2} L{x - w / 2},{y + h / 2} L{x - w / 2},{y + 10} A10,10 0 0 0 {x - w / 2},{y - 10} Z')
    o += P(d, fill='#fff', sw=SW2)
    o += f'<rect x="{x - w / 2 + 2}" y="{y - h / 2 + 2}" width="{w - 4}" height="22" fill="{GREEN}"/>'
    lines = p.get('lines', ['BUS PASS', 'ROUTE 12', 'VALID 2019-2026'])
    o += text(x, y - h / 2 + 13, lines[0], 13, INK, 800, ls=1.2)
    for i, t in enumerate(lines[1:]):
        o += text(x, y - 2 + i * 20, t, 13 if i == 0 else 11, INK if i == 0 else GREY3, 800, ls=0.6)
    o += P(f'M{x + w / 2 - 26},{y - h / 2 + 26} L{x + w / 2 - 26},{y + h / 2 - 2}', stroke=GREY2, sw=2, extra='stroke-dasharray="4 5"')
    return o + '</g>'


def pr_lanyard(p):
    o = P('M486,656 L518,708', stroke=GREEN, sw=9) + P('M594,656 L562,708', stroke=GREEN, sw=9)
    o += P('M486,656 L518,708 M594,656 L562,708', sw=1.6, extra='opacity=".4"')
    x, y = 540, 706
    o += f'<rect x="{x - 46}" y="{y - 6}" width="92" height="60" rx="6" fill="#fff" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<rect x="{x - 10}" y="{y - 14}" width="20" height="14" rx="3" fill="{GREY2}" stroke="{INK}" stroke-width="2"/>'
    for i, t in enumerate(p.get('lines', ['MONTHLY', 'BUS PASS'])):
        o += text(x, y + 12 + i * 18, t, 13, INK, 800, ls=0.6)
    return o


def pr_sock_gold(p):
    sc = p.get('scale', 1.0)
    x0, y0 = p.get('x', 812), p.get('y', 846)
    return f'<g transform="translate({x0} {y0}) scale({sc}) translate({-x0} {-y0})">' + _sock(p, x0, y0) + '</g>'


def _sock(p, x, y):
    sock = (f'M{x - 34},{y} L{x - 34},{y + 96} C{x - 34},{y + 130} {x - 10},{y + 146} {x + 24},{y + 146} '
            f'C{x + 52},{y + 146} {x + 64},{y + 128} {x + 56},{y + 108} C{x + 48},{y + 96} {x + 34},{y + 94} {x + 30},{y + 80} L{x + 30},{y} Z')
    bar = P(f'M{x - 26},{y - 38} L{x + 22},{y - 38} L{x + 30},{y + 6} L{x - 34},{y + 6} Z', fill='#F2C94C') + P(f'M{x - 16},{y - 30} L{x + 12},{y - 30}', stroke='#fff', sw=3)
    o = bar + P(sock, fill='#fff')
    for yy in (y + 10, y + 22):
        o += P(f'M{x - 34},{yy} L{x + 30},{yy}', stroke=GREEN, sw=5)
    o += text(x - 2, y + 2 - 18, p.get('bar', '999.9'), 10, '#7A5A00', 800, ls=0.4)
    return o


def pr_newspaper(p):
    x, y, rot = p.get('x', 262), p.get('y', 860), p.get('rot', -8)
    w, h = 200, 190
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2 + 8}" y="{y - h / 2 + 8}" width="{w}" height="{h}" fill="#EFEDE6" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" fill="#F8F6F0" stroke="{INK}" stroke-width="{SW2}"/>'
    o += text(x, y - h / 2 + 18, p.get('masthead', 'THE DAILY DOOM'), 12, INK, 800, ls=1, family='Georgia, serif')
    o += P(f'M{x - w / 2 + 10},{y - h / 2 + 30} L{x + w / 2 - 10},{y - h / 2 + 30}', sw=2)
    for i, t in enumerate(p.get('headline', ['COLLAPSE', 'NEXT YEAR'])):
        o += text(x, y - h / 2 + 56 + i * 30, t, 26, INK, 800, ls=0, family='Archivo, Manrope')
    o += text(x, y - h / 2 + 122, p.get('date', 'EST. 1987'), 11, GREY3, 800, ls=1)
    for i in range(3):
        o += P(f'M{x - w / 2 + 14},{y + 44 + i * 12} L{x + w / 2 - 14 - (i % 2) * 30},{y + 44 + i * 12}', stroke=GREY2, sw=3)
    return o + '</g>'


def pr_wine(p):
    x, y = p.get('x', 812), p.get('y', 820)
    o = P(f'M{x - 34},{y} C{x - 38},{y + 54} {x - 18},{y + 76} {x},{y + 78} C{x + 18},{y + 76} {x + 38},{y + 54} {x + 34},{y} Z', fill='#fff')
    o += P(f'M{x - 35},{y + 30} C{x - 30},{y + 66} {x + 30},{y + 66} {x + 35},{y + 30} Z', fill='#B23A48', sw=SW2)
    o += P(f'M{x},{y + 78} L{x},{y + 150} M{x - 30},{y + 152} L{x + 30},{y + 152}', sw=SW)
    return o


def pr_book(p):
    x, y, rot = p.get('x', 268), p.get('y', 900), p.get('rot', -4)
    w, h = 210, 120
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="6" fill="{p.get("color", "#2F4858")}" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x - w / 2}" y="{y + h / 2 - 22}" width="{w}" height="22" fill="#F4F1E8" stroke="{INK}" stroke-width="{SW2}"/>'
    for i in range(1, 5):
        o += P(f'M{x - w / 2 + 6},{y + h / 2 - 22 + i * 4.4} L{x + w / 2 - 6},{y + h / 2 - 22 + i * 4.4}', stroke=GREY2, sw=1.2)
    for i, t in enumerate(p.get('title', ['WAR & PEACE'])):
        o += text(x, y - 22 + i * 24, t, 19, '#F4F1E8', 800, ls=1, family='Georgia, serif')
    o += P(f'M{x + 60},{y - h / 2} L{x + 60},{y - h / 2 - 34} L{x + 72},{y - h / 2 - 26} L{x + 84},{y - h / 2 - 34} L{x + 84},{y - h / 2}', fill=GREEN, sw=2.4)
    if p.get('note'):
        o += text(x + 72, y - h / 2 - 48, p['note'], 12, INK, 800, ls=0.3)
    o += P(f'M{x - w / 2 + 4},{y - h / 2 - 2} C{x - w / 2 + 30},{y - h / 2 - 20} {x - w / 2 + 50},{y - h / 2 - 6} {x - w / 2 + 70},{y - h / 2 - 2}', stroke=GREY2, sw=2)  # dust
    return o + '</g>'


def pr_chair(p):
    """Striped lawn-chair back behind the character."""
    x0, y0, x1 = 318, 512, 762
    o = f'<defs><clipPath id="chairc"><rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{1000 - y0}" rx="26"/></clipPath></defs>'
    o += f'<g clip-path="url(#chairc)"><rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{1000 - y0}" fill="#fff"/>'
    i, x = 0, x0
    while x < x1:
        if i % 2 == 0:
            o += f'<rect x="{x}" y="{y0}" width="37" height="{1000 - y0}" fill="{GREEN}"/>'
        x += 37
        i += 1
    o += '</g>'
    o += f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{1000 - y0}" rx="26" fill="none" stroke="{INK}" stroke-width="{SW}"/>'
    o += P(f'M{x0 - 14},{y0 + 30} L{x0 - 14},1000 M{x1 + 14},{y0 + 30} L{x1 + 14},1000', stroke='#B8BFC6', sw=12)
    o += P(f'M{x0 - 14},{y0 + 30} L{x0 - 14},1000 M{x1 + 14},{y0 + 30} L{x1 + 14},1000', sw=2.4)
    return o


def pr_cup(p):   # lemonade with straw
    x, y = p.get('x', 812), p.get('y', 850)
    o = P(f'M{x + 6},{y - 6} L{x + 30},{y - 70}', stroke=GREEN, sw=8) + P(f'M{x + 6},{y - 6} L{x + 30},{y - 70}', sw=2)
    o += P(f'M{x - 40},{y} L{x - 32},{y + 140} L{x + 32},{y + 140} L{x + 40},{y} Z', fill='#FFF5B8')
    o += P(f'M{x - 40},{y} L{x - 38},{y + 26} L{x + 38},{y + 26} L{x + 40},{y} Z', fill='#fff', sw=SW2)
    o += f'<circle cx="{x - 28}" cy="{y - 2}" r="22" fill="#FFE066" stroke="{INK}" stroke-width="{SW2}"/>' + P(f'M{x - 28},{y - 20} L{x - 28},{y + 16} M{x - 44},{y - 2} L{x - 12},{y - 2}', stroke='#E8C43A', sw=2.4)
    for (cx, cy) in ((x - 12, y + 60), (x + 12, y + 84)):
        o += f'<rect x="{cx - 12}" y="{cy - 12}" width="24" height="24" rx="5" fill="#fff" stroke="{INK}" stroke-width="2.4" opacity=".9"/>'
    return o


def pr_barber(p):   # comb + scissors in a jar
    x, y = p.get('x', 812), p.get('y', 858)
    o = P(f'M{x - 10},{y} L{x - 30},{y - 96}', stroke=INK, sw=10) + P(f'M{x - 10},{y} L{x - 30},{y - 96}', stroke='#3A3F45', sw=5)
    for i in range(7):  # comb
        cx = x + 12 + i * 6
        o += P(f'M{cx},{y - 20 - i * 10} L{cx + 10},{y - 22 - i * 10}', sw=2)
    o += P(f'M{x + 10},{y} L{x + 52},{y - 84}', sw=10, stroke=INK)
    # scissors
    o += P(f'M{x - 4},{y - 10} L{x + 18},{y - 110} M{x + 18},{y - 10} L{x - 2},{y - 110}', stroke='#9AA3AC', sw=6)
    o += f'<circle cx="{x - 6}" cy="{y + 4}" r="0" fill="none"/>'
    o += P(f'M{x - 46},{y - 10} L{x - 40},{y + 130} L{x + 40},{y + 130} L{x + 46},{y - 10} Z', fill='#CFEFFF', extra='opacity=".95"')
    o += P(f'M{x - 46},{y - 10} L{x - 40},{y + 130} L{x + 40},{y + 130} L{x + 46},{y - 10}', sw=SW)
    o += f'<rect x="{x - 36}" y="{y + 40}" width="72" height="34" rx="4" fill="#fff" stroke="{INK}" stroke-width="2.2"/>'
    o += text(x, y + 57, p.get('label', 'CLEAN'), 12, INK, 800, ls=1)
    return o


def pr_receipt(p):
    x, y, rot = p['x'], p['y'], p.get('rot', -6)
    lines = p['lines']
    w, h = p.get('w', 120), 30 + len(lines) * 20
    o = f'<g transform="rotate({rot} {x} {y})">'
    n = int(w / 10)
    zig = ' '.join(f'L{x + w / 2 - i * w / n:.1f},{y + h / 2 + (7 if i % 2 else 0)}' for i in range(n + 1))
    o += P(f'M{x - w / 2},{y - h / 2} L{x + w / 2},{y - h / 2} {zig} Z', fill='#fff', sw=2.4)
    for i, t in enumerate(lines):
        o += text(x, y - h / 2 + 22 + i * 20, t, 12, INK, 800, ls=0.4)
    return o + '</g>'


PROPS = {'mug': pr_mug, 'can': pr_can, 'phone': pr_phone, 'frame': pr_frame, 'sign': pr_sign, 'note': pr_note,
         'clock': pr_clock, 'leash': pr_leash, 'corkboard': pr_corkboard, 'toycar': pr_toycar, 'ticket': pr_ticket,
         'lanyard': pr_lanyard, 'sock_gold': pr_sock_gold, 'newspaper': pr_newspaper, 'wine': pr_wine, 'book': pr_book,
         'chair': pr_chair, 'cup': pr_cup, 'barber': pr_barber, 'receipt': pr_receipt}
BACK_PROPS = {'corkboard', 'chair'}
CHEST_PROPS = {'lanyard'}


# ----------------------------------------------------------------------------------------------------------- slide
def character_svg(s):
    f = s.get('face', {})
    ex = f.get('extras', [])
    props = s.get('props', [])
    out = [f'<defs><clipPath id="art"><rect x="0" y="0" width="{W}" height="{CLIP_Y}"/></clipPath></defs><g clip-path="url(#art)">']
    out += [PROPS[p['kind']](p) for p in props if p['kind'] in BACK_PROPS]
    out.append(neck())
    o = s.get('outfit', {'kind': 'tee'})
    out.append(OUTFITS[o['kind']](o))
    out += [EXTRAS[e](f) for e in ex if e == 'napkin']
    out += [PROPS[p['kind']](p) for p in props if p['kind'] in CHEST_PROPS]
    out.append(body_back())
    out.append(head())
    if 'bucket_hat' not in ex:
        out.append(hair(s.get('hair', 'curl')))
    out.append(face_base(f))
    out += [EXTRAS[e](f) for e in ex if e in ('glow', 'mustache', 'stubble', 'sweat')]
    if 'binoculars' in ex:
        out.append(raised_hands(o) + x_binoculars(f))
    out += [EXTRAS[e](f) for e in ex if e in HAT_EXTRAS]
    out += [EXTRAS[e](f) for e in ex if e == 'lasers']
    out += [EXTRAS[e](f) for e in ex if e == 'shiba_shoulder']
    out.append(laptop(s.get('lid', {}), s.get('stickers', [])))
    out += [PROPS[p['kind']](p) for p in props if p['kind'] not in BACK_PROPS | CHEST_PROPS]
    out.append('</g>')
    return '\n'.join(out)


def slide_html(s, idx, total, wordmark_uri):
    hd = s['header']
    logo = ''
    if hd.get('logo'):
        lp = LOGOS / hd['logo']
        if not lp.exists():
            sys.exit(f'logo file missing: {lp} (owner rule: never draw a logo; drop "logo" to show text only)')
        a = logo_aspect(lp)
        h = 66 if a < 1.6 else 50
        logo = f'<img src="{data_uri(lp, True)}" style="height:{h}px;width:{h * a:.0f}px;object-fit:contain">'
    cash = f'<span class="cash">{esc(hd["cashtag"])}</span>' if hd.get('cashtag') else ''
    cap = ''.join(f'<div>{esc(l)}</div>' for l in s['caption'])
    font = lambda n, f: f"@font-face{{font-family:'{n}';src:url('{data_uri(FONTS / f)}');font-weight:100 900}}"
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
{font('Manrope', 'Manrope.ttf')}{font('Archivo', 'Archivo.ttf')}{font('Marker', 'PermanentMarker.ttf')}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:{W}px;height:{HGT}px;background:#fff;overflow:hidden;font-family:Manrope,sans-serif;color:{INK};position:relative}}
.hd{{position:absolute;top:92px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:22px;height:80px}}
.hd .nm{{font-size:62px;font-weight:800;letter-spacing:-1.2px;white-space:nowrap}}
.hd .cash{{color:{INK};margin-right:16px}}
svg{{position:absolute;left:0;top:0}}
.cap{{position:absolute;top:{s.get('cap_top', 1062)}px;left:70px;right:70px;text-align:center;font-size:{s.get('cap_size', 42)}px;font-weight:500;line-height:1.36;letter-spacing:-0.3px;color:#1B1D1F}}
.wm{{position:absolute;right:56px;bottom:50px;height:30px;opacity:.92}}
</style></head><body>
<div class="hd">{logo}<div class="nm">{cash}{esc(hd["name"])}</div></div>
<svg width="{W}" height="{HGT}" viewBox="0 0 {W} {HGT}" xmlns="http://www.w3.org/2000/svg">{character_svg(s)}</svg>
<div class="cap">{cap}</div>
<img class="wm" src="{wordmark_uri}">
</body></html>'''


def dark_wordmark():
    """The real Hotcoin wordmark (assets/logo-official-white.png) recoloured to ink; the green dot stays green."""
    im = Image.open(ROOT / 'assets' / 'logo-official-white.png').convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and not (g > r + 30):          # white parts -> ink
                px[x, y] = (0x16, 0x18, 0x1A, a)
    import io
    buf = io.BytesIO()
    im.save(buf, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def contact(paths, out):
    ims = [Image.open(p) for p in paths]
    cols = 5
    tw, th = 360, 450
    rows = math.ceil(len(ims) / cols)
    sheet = Image.new('RGB', (cols * tw + (cols + 1) * 12, rows * th + (rows + 1) * 12), '#D9DDE1')
    for i, im in enumerate(ims):
        t = im.resize((tw, th), Image.LANCZOS)
        sheet.paste(t, (12 + (i % cols) * (tw + 12), 12 + (i // cols) * (th + 12)))
    sheet.save(out, quality=90)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('spec')
    ap.add_argument('--out')
    ap.add_argument('--only', help='comma list of 1-based slide numbers')
    a = ap.parse_args()
    spec = json.loads(pathlib.Path(a.spec).read_text())
    out = pathlib.Path(a.out or ROOT / 'media' / spec['id'])
    out.mkdir(parents=True, exist_ok=True)
    only = {int(x) for x in a.only.split(',')} if a.only else None
    wm = dark_wordmark()
    from playwright.sync_api import sync_playwright
    paths = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = b.new_page(viewport={'width': W, 'height': HGT}, device_scale_factor=2)
        for i, s in enumerate(spec['slides'], 1):
            jp = out / f'{i:02d}.jpg'
            paths.append(jp)
            if only and i not in only:
                continue
            html = slide_html(s, i, len(spec['slides']), wm)
            pg.set_content(html, wait_until='load')
            pg.wait_for_timeout(150)
            png = out / f'_{i:02d}.png'
            pg.screenshot(path=str(png), full_page=False)
            Image.open(png).convert('RGB').resize((W, HGT), Image.LANCZOS).save(jp, quality=93, subsampling=0)
            png.unlink()
            print('wrote', jp)
        b.close()
    if all(p.exists() for p in paths):
        contact(paths, out / 'contact.jpg')
        print('wrote', out / 'contact.jpg')


if __name__ == '__main__':
    main()
