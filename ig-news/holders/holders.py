"""HOW I SEE ___ HOLDERS: X carousel of one recurring Hotcoin line-art mascot (owner, Dec 7 2026).

Format (reference: a viral "How I see laptop owners" carousel, format only): 10 slides, 1080x1350, plain white,
header = the asset's full name only ("Bitcoin", "S&P 500": owner Dec 8, no logo, no ticker); one clean line-art
character in the middle, always the same base body and the same head-and-shoulders + laptop framing; outfit,
expression, props and stickers tell the joke; a short caption under it. Owner Dec 8 (3rd pass): every caption is
one or two normal, natural sentences (no list/stat format, no "Me:/Him:" dialogue, no fragments), always the same
font size (CAP_SIZE). Mix in sincere respect slides: the respect lives in the copy and in a proud, content face that
varies per slide (no repeated stamp; badge() stays available but is not for recurring use). Feed readability: every
figure must read at ~400 px wide, so any text on the art is >= 24 px, max 2 props.
Small "Hotcoin" wordmark bottom right. No CTA (X desk rule). 4th pass (Dec 8, owner's own lines) added: outfit
'leather' (biker jacket), eyes 'up' + mouth 'hmm' (puzzled), phone 'censor'/'stamp'/'quote'/'dip_q' screens, props
keyfob, upchart, shopping_bag, hearts. Never draw a brand logo on a prop (keys, phones, bags stay generic).
5th pass (Dec 12, ep2, TikTok only): outfit 'turtleneck', suit 'flower', extra 'glasses', phone 'comments' + wide
'99+' badge, mug 'w', gold_bars colours (silver), props boxes, barrel, crystal_ball, cake, rig, paper, phones. ep1 re-renders
pixel-identical.

Usage:
  python3 ig-news/holders/holders.py ig-news/holders/episodes/ep1.json [--out ig-news/media/<id>] [--only 1,3]

Spec (JSON, see episodes/ep1.json):
  {"id": "2026-12-07-holders-ep1", "title": "How I see ___ holders",
   "slides": [{"header": {"name": "Bitcoin"},                                         full name only
               "caption": ["First sentence.", "Second sentence."],                   1-2 lines, <= ~42 chars each
               "outfit": {"kind": "hoodie", "color": "#1F2226"},                       see OUTFITS
               "hair": "curl" | "fade" | "messy" | "none",
               "face": {"eyes": "dot", "brows": "normal", "mouth": "smile", "extras": ["sweat"]},
               "lid": {"logo": "BTC.svg"} | {"text": "GOLD"},                         laptop lid centre sticker
               "stickers": [{"text": "BOUGHT THE TOP", "x": 420, "y": 940, "rot": -8, "style": "dark"}],
               "props": [{"kind": "mug", "text": "HODL", "side": "right"}]}],       see PROPS
   "captions": {"ig": "...", "fb": "...", "tiktok": "...", "x": "..."}}
Every visible string sits in the spec, and every caption that gets scheduled (IG, FB, TikTok, X) goes in "captions"
before rendering: main() runs tools/lint_public_text.py on it and stops on an ERROR (owner rule Dec 5).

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
CAP_SIZE = 42   # every caption, every slide: same size (owner Dec 8; no per-slide override)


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
    elif kind == 'half':      # patient half-lids, pupils glancing right (at the phone)
        for x in (L, R):
            o += (f'<circle cx="{x + 6}" cy="{y + 4}" r="9" fill="{INK}"/>' +
                  P(f'M{x - 19},{y - 4} Q{x},{y - 9} {x + 19},{y - 4}', sw=SW + 1))
    elif kind == 'content':   # open, relaxed, smiling lower lids: quiet confidence
        for x in (L, R):
            o += (f'<ellipse cx="{x}" cy="{y + 2}" rx="9" ry="10" fill="{INK}"/><circle cx="{x - 3}" cy="{y - 2}" r="3" fill="#fff"/>' +
                  P(f'M{x - 18},{y - 6} Q{x},{y - 14} {x + 18},{y - 6}', sw=SW) +
                  P(f'M{x - 16},{y + 14} Q{x},{y + 6} {x + 16},{y + 14}', sw=SW2))
    elif kind == 'up':        # puzzled, thinking: pupils up and to the right
        for x in (L, R):
            o += (f'<circle cx="{x}" cy="{y}" r="16" fill="#fff" stroke="{INK}" stroke-width="{SW2}"/>'
                  f'<circle cx="{x + 6}" cy="{y - 6}" r="7.5" fill="{INK}"/>')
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
        'hmm': P(f'M522,{y + 10} Q540,{y + 2} 564,{y - 2}'),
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


def x_glasses(p):   # round reading glasses (ep2)
    o = ''
    for x in (EYE_L, EYE_R):
        o += f'<circle cx="{x}" cy="{EYE_Y + 2}" r="28" fill="#DDEBFF" fill-opacity=".35" stroke="{INK}" stroke-width="{SW}"/>'
    o += P(f'M{EYE_L + 28},{EYE_Y - 2} Q540,{EYE_Y - 14} {EYE_R - 28},{EYE_Y - 2}', sw=SW - 1)
    o += P(f'M{EYE_L - 28},{EYE_Y - 4} L414,{EYE_Y - 12}', sw=SW - 1) + P(mirror(f'M{EYE_L - 28},{EYE_Y - 4} L414,{EYE_Y - 12}'), sw=SW - 1)
    return o


def x_zzz(p):   # fast asleep, happily
    o = ''
    for i, (x, y, sz) in enumerate([(704, 372, 40), (750, 318, 52), (808, 252, 66)]):
        o += text(x, y, 'Z', sz, INK, 400, rot=-10, ls=0, family='Marker')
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
          'napkin': x_napkin, 'shiba_shoulder': x_shiba_shoulder, 'zzz': x_zzz, 'glasses': x_glasses}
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
    """Barber cape: straight flared sides (no sleeves), radiating folds, white paper neck strip + snap, clippings."""
    c = p.get('color', '#1F2226')
    cape = 'M150,1000 L292,748 C350,706 446,684 492,664 L588,664 C634,684 730,706 788,748 L930,1000 Z'
    o = P(cape, fill=c)
    for d in ('M470,690 L330,1000', 'M500,700 L450,1000', 'M580,700 L630,1000', 'M610,690 L750,1000',
              'M420,700 L230,1000', 'M660,700 L850,1000'):
        o += P(d, stroke=p.get('fold', '#4A525B'), sw=SW2)
    o += P('M486,646 L594,646 L600,684 L480,684 Z', fill='#fff', sw=SW2)               # paper neck strip
    o += f'<circle cx="582" cy="666" r="7" fill="{GREY2}" stroke="{INK}" stroke-width="2.4"/>'
    for x, y, r in ((420, 760, 20), (660, 772, -30), (380, 840, 60), (700, 860, 10), (470, 730, -50), (620, 740, 40)):
        o += f'<path d="M{x - 9},{y} L{x + 9},{y}" stroke="#fff" stroke-width="3" stroke-linecap="round" transform="rotate({r} {x} {y})" opacity=".8"/>'
    return o


def o_suit(p):
    c = p.get('color', '#26324A')
    o = P(TORSO, fill=c)
    o += P('M496,652 L540,760 L584,652 Z', fill='#fff')                                 # shirt
    o += P('M528,676 L552,676 L560,700 L548,800 L540,812 L532,800 L520,700 Z', fill=p.get('tie', GREEN), sw=SW2)  # tie
    o += P('M528,660 L540,676 L552,660', sw=SW2)
    lap = 'M496,652 L452,700 L486,720 L462,744 L536,860'
    o += P(lap, sw=SW) + P(mirror(lap), sw=SW)
    o += P('M300,850 C306,900 310,950 312,1000', stroke='#00000040', sw=SW2) + P(mirror('M300,850 C306,900 310,950 312,1000'), stroke='#00000040', sw=SW2)
    if p.get('flower'):     # wedding boutonniere on his left lapel (ep2)
        fx, fy = 640, 732
        o += P(f'M{fx - 4},{fy + 10} L{fx - 14},{fy + 44}', stroke='#4E9A2A', sw=5)
        for a in range(0, 360, 72):
            r = math.radians(a)
            o += f'<circle cx="{fx + 13 * math.cos(r):.1f}" cy="{fy + 13 * math.sin(r):.1f}" r="11" fill="{p["flower"]}" stroke="{INK}" stroke-width="2.4"/>'
        o += f'<circle cx="{fx}" cy="{fy}" r="7" fill="#FFE066" stroke="{INK}" stroke-width="2.4"/>'
    return o


def o_turtleneck(p):
    """Black turtleneck: rolled ribbed collar up the neck, plain body, soft shoulder shine (ep2)."""
    c = p.get('color', '#1B1D20')
    o = P(TORSO, fill=c)
    o += P('M488,604 C500,592 580,592 592,604 L598,690 C574,708 506,708 482,690 Z', fill=c)
    for y in (628, 652, 676):
        o += P(f'M492,{y} C516,{y + 10} 564,{y + 10} 588,{y}', stroke='#4A5058', sw=SW2)
    for d in ('M268,836 C286,790 318,758 360,740',):
        o += P(d, stroke='#fff', sw=7, extra='opacity=".22"') + P(mirror(d), stroke='#fff', sw=7, extra='opacity=".22"')
    o += P('M300,850 C306,900 310,950 312,1000', stroke='#4A5058', sw=SW2) + P(mirror('M300,850 C306,900 310,950 312,1000'), stroke='#4A5058', sw=SW2)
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


def o_leather(p):
    """Black biker leather jacket: wide notched lapels with silver snaps, white tee in the V, zip + pull, shine."""
    c, lap_c = p.get('color', '#1B1D20'), p.get('lapel', '#2B2F34')
    o = P(TORSO, fill=c)
    o += P('M498,652 L540,790 L582,652 Z', fill='#fff')                                    # white tee
    o += P('M506,654 Q540,684 574,654', stroke=GREY2, sw=SW2)                              # tee neckline
    lap = 'M498,650 L404,700 L446,724 L404,760 L480,790 L540,800 Z'
    o += P(lap, fill=lap_c) + P(mirror(lap), fill=lap_c)
    for d in ('M488,664 L420,700', 'M452,736 L420,758'):                                   # lapel shine
        o += P(d, stroke='#fff', sw=4, extra='opacity=".45"') + P(mirror(d), stroke='#fff', sw=4, extra='opacity=".45"')
    for x, y in ((424, 706), (424, 756)):                                                  # silver snaps
        for xx in (x, 2 * CX - x):
            o += f'<circle cx="{xx}" cy="{y}" r="7" fill="#D9DEE3" stroke="{INK}" stroke-width="2.4"/>'
    o += P('M598,676 L560,800', stroke='#9AA3AC', sw=4, extra='stroke-dasharray="3 5"')    # zip teeth
    o += (f'<g transform="rotate(-18 606 700)"><rect x="598" y="690" width="16" height="42" rx="5" fill="#D9DEE3" '
          f'stroke="{INK}" stroke-width="2.6"/><rect x="603" y="712" width="6" height="12" rx="2" fill="{INK}"/></g>')  # zip pull
    for d in ('M268,836 C286,790 318,758 360,740', 'M254,920 C258,890 262,872 268,856', 'M300,980 C300,950 302,930 306,912'):
        o += P(d, stroke='#fff', sw=7, extra='opacity=".38"') + P(mirror(d), stroke='#fff', sw=7, extra='opacity=".38"')
    o += P('M300,850 C306,900 310,950 312,1000', stroke='#4A5058', sw=SW2) + P(mirror('M300,850 C306,900 310,950 312,1000'), stroke='#4A5058', sw=SW2)
    return o


OUTFITS = {'leather': o_leather, 'hoodie': o_hoodie, 'tee': o_tee, 'cardigan': o_cardigan, 'cape': o_cape, 'puffer': o_puffer, 'shirt': o_shirt,
           'suit': o_suit, 'turtleneck': o_turtleneck}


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
    w, h = p.get('w', 96), 122     # w: wider mug for a longer word (ep2)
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
    if p.get('big'):        # one big readable word/number (top when a chart follows, else centred)
        t, sz, col = p['big']
        o += text(x, y - h / 2 + 58 if p.get('chart') else y + 6, t, sz, col, 800, ls=0)
    if p.get('chart'):
        pts = p['chart']
        cw, ch = w - 26, p.get('chart_h', 46)
        bx, by = x - cw / 2, y + h / 2 - 22
        d = 'M' + ' L'.join(f'{bx + i * cw / (len(pts) - 1):.1f},{by - v * ch:.1f}' for i, v in enumerate(pts))
        o += P(d, stroke=p.get('chart_color', RED), sw=p.get('chart_sw', 3.4))
    if p.get('notifs'):     # a stack of new-coin notification cards + a red unread badge
        cols = ['#F2A93B', '#7C5CFF', '#E5484D', '#3BB2F2', GREEN, '#F2D23B', '#FF8FC7']
        n = p['notifs']
        top, cw = y - h / 2 + 30, w - 26
        rh = (h - 46) / n
        for i in range(n):
            ry = top + i * rh
            o += f'<rect x="{x - cw / 2}" y="{ry}" width="{cw}" height="{rh - 7}" rx="7" fill="#EEF1F4" stroke="{INK}" stroke-width="2"/>'
            r = (rh - 7) / 2 - 5
            o += f'<circle cx="{x - cw / 2 + 8 + r}" cy="{ry + (rh - 7) / 2}" r="{r}" fill="{cols[i % len(cols)]}" stroke="{INK}" stroke-width="2"/>'
            lx = x - cw / 2 + 16 + 2 * r
            if p.get('censor'):  # coin name blacked out (the NSFW joke)
                o += f'<rect x="{lx - 2}" y="{ry + 4}" width="{x + cw / 2 - 8 - lx}" height="{rh - 15}" rx="2" fill="{INK}"/>'
            else:
                o += P(f'M{lx},{ry + (rh - 7) / 2 - 5} L{x + cw / 2 - 10},{ry + (rh - 7) / 2 - 5}', stroke=INK, sw=4)
                o += P(f'M{lx},{ry + (rh - 7) / 2 + 6} L{x + cw / 2 - 26},{ry + (rh - 7) / 2 + 6}', stroke=GREY2, sw=4)
    if p.get('quote'):      # a quote-repost: his one-word take on top, the quoted post boxed under it (no logo, no names)
        q = p['quote']
        top = y - h / 2 + 22
        o += f'<circle cx="{x - w / 2 + 34}" cy="{top + 22}" r="15" fill="{INK}"/>'
        o += text(x - w / 2 + 58, top + 23, q.get('text', 'This.'), q.get('size', 34), INK, 800, anchor='start', ls=0)
        bx0, by0, bw, bh = x - w / 2 + 16, top + 54, w - 32, h - 100
        o += f'<rect x="{bx0}" y="{by0}" width="{bw}" height="{bh}" rx="12" fill="#fff" stroke="{GREY3}" stroke-width="3"/>'
        o += f'<circle cx="{bx0 + 24}" cy="{by0 + 26}" r="13" fill="{GREY2}" stroke="{INK}" stroke-width="2"/>'
        o += P(f'M{bx0 + 46},{by0 + 26} L{bx0 + bw - 18},{by0 + 26}', stroke=INK, sw=6)
        for i, f in enumerate((1.0, 0.9, 0.72)):
            yy = by0 + 60 + i * 20
            o += P(f'M{bx0 + 16},{yy} L{bx0 + 16 + (bw - 32) * f:.1f},{yy}', stroke=GREY2, sw=7)
        if bh > 190:
            o += f'<rect x="{bx0 + 16}" y="{by0 + 124}" width="{bw - 32}" height="{bh - 140}" rx="8" fill="#E8EBEE" stroke="{GREY3}" stroke-width="2"/>'
            iy0, iy1 = by0 + 124, by0 + bh - 16
            o += P(f'M{bx0 + 22},{iy1 - 4} L{bx0 + bw / 2 - 10},{iy0 + 10} L{bx0 + bw / 2 + 14},{iy1 - 16} L{bx0 + bw - 40},{iy0 + 18} L{bx0 + bw - 22},{iy1 - 4}', stroke=GREY3, sw=3)
            o += f'<circle cx="{bx0 + 38}" cy="{iy0 + 14}" r="6" fill="{GREY3}"/>'
    if p.get('dip_q'):      # 'DIP' circled in red marker + a big question mark: the goal is unclear
        dy = y - h / 2 + 64
        o += text(x, dy, 'DIP', p.get('dip_size', 40), INK, 900, ls=0.5, family='Archivo, Manrope')
        o += f'<ellipse cx="{x}" cy="{dy}" rx="{w / 2 - 14}" ry="34" fill="none" stroke="{RED}" stroke-width="5" transform="rotate(-6 {x} {dy})"/>'
        o += P(f'M{x + w / 2 - 34},{dy - 26} Q{x + w / 2 - 18},{dy - 38} {x + w / 2 - 22},{dy - 20}', stroke=RED, sw=4)
        o += text(x, y + h / 2 - 72, '?', p.get('q_size', 110), INK, 400, ls=0, family='Marker')
    if p.get('comments'):   # an argument in the replies: alternating chat bubbles (no names, no logo) (ep2)
        n = p['comments']
        top, bh = y - h / 2 + 34, (h - 56) / n
        for i in range(n):
            mine = i % 2 == 1
            bw = w - 46
            bx0 = x - w / 2 + (30 if mine else 16)
            by0 = top + i * bh
            o += f'<rect x="{bx0}" y="{by0}" width="{bw}" height="{bh - 12}" rx="12" fill="{GREEN if mine else "#EEF1F4"}" stroke="{INK}" stroke-width="2.6"/>'
            for j, fr in enumerate((0.8, 0.55)):
                ly = by0 + (bh - 12) * (0.36 + 0.3 * j)
                o += P(f'M{bx0 + 14},{ly:.1f} L{bx0 + 14 + (bw - 28) * fr:.1f},{ly:.1f}', stroke=INK if mine else GREY3, sw=5)
    if p.get('badge') and len(p['badge']) > 2:   # wide pill for "99+"
        bx, by = x + w / 2 - 4, y - h / 2 + 4
        bw = text_w(p['badge'], 34, 900) + 30
        o += f'<rect x="{bx - bw / 2}" y="{by - 30}" width="{bw}" height="60" rx="30" fill="{RED}" stroke="{INK}" stroke-width="{SW2}"/>'
        o += text(bx, by + 1, p['badge'], 34, '#fff', 900, ls=0, family='Archivo, Manrope')
    elif p.get('badge'):      # red unread count on the corner
        bx, by = x + w / 2 - 4, y - h / 2 + 4
        o += f'<circle cx="{bx}" cy="{by}" r="30" fill="{RED}" stroke="{INK}" stroke-width="{SW2}"/>'
        o += text(bx, by + 1, p['badge'], 34, '#fff', 900, ls=0, family='Archivo, Manrope')
    if p.get('cobweb'):     # untouched for years
        cx0, cy0 = x + w / 2, y - h / 2
        for a in range(0, 91, 18):
            r = math.radians(90 + a)
            o += P(f'M{cx0},{cy0} L{cx0 + 70 * math.cos(r):.1f},{cy0 + 70 * math.sin(r):.1f}', stroke=GREY3, sw=2.6)
        for rr in (22, 42, 62):
            pts = [(cx0 + rr * math.cos(math.radians(90 + a)), cy0 + rr * math.sin(math.radians(90 + a))) for a in range(0, 91, 18)]
            o += P('M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in pts), stroke=GREY3, sw=2.4)
    if p.get('stamp'):      # a sticker slapped across the screen, e.g. CENSORED
        st = dict(p['stamp'])
        st.setdefault('x', x)
        st['y'] = y + st.get('dy', 0)
        o += sticker(st)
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
        o += P(f'M{ax},{ay} Q{(ax + bx) / 2 + 10},{(ay + by) / 2 + 20} {bx},{by}', stroke=RED, sw=p.get('string', 2.6))
    for i, n in enumerate(nodes[:len(pos)]):
        x, y = pos[i]
        if n == 'wallet':       # a drawn wallet card, no text
            o += f'<g transform="rotate({(-1) ** i * 6} {x} {y})">'
            o += f'<rect x="{x - 34}" y="{y - 24}" width="68" height="48" rx="8" fill="{p.get("wallet", "#6B7BD6")}" stroke="{INK}" stroke-width="3"/>'
            o += P(f'M{x - 34},{y - 10} L{x + 34},{y - 10}', sw=2.6)
            o += f'<rect x="{x + 10}" y="{y - 2}" width="24" height="16" rx="5" fill="#fff" stroke="{INK}" stroke-width="2.6"/>'
            o += f'<circle cx="{x + 20}" cy="{y + 6}" r="3.4" fill="{INK}"/></g>'
            o += f'<circle cx="{x}" cy="{y - 24}" r="6" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>'
            continue
        if n == '?':            # big hand-written question mark on a note
            o += f'<g transform="rotate(-6 {x} {y})"><rect x="{x - 36}" y="{y - 40}" width="72" height="80" fill="#FFE066" stroke="{INK}" stroke-width="3"/>'
            o += text(x, y + 2, '?', 64, RED, 400, ls=0, family='Marker') + '</g>'
            o += f'<circle cx="{x}" cy="{y - 40}" r="6" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>'
            continue
        ns = p.get('size', 13)
        tw = text_w(n, ns) + 18
        nh = ns * 1.6 + 6
        o += f'<g transform="rotate({(-1) ** i * 4} {x} {y})"><rect x="{x - tw / 2}" y="{y - nh / 2}" width="{tw}" height="{nh}" fill="#fff" stroke="{INK}" stroke-width="2.6"/>'
        o += text(x, y, n, ns, INK, 900, ls=0.3) + '</g>'
        o += f'<circle cx="{x}" cy="{y - nh / 2}" r="6" fill="{GREEN}" stroke="{INK}" stroke-width="2"/>'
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
    x, y = 540, 704
    lines = p.get('lines', ['BUS PASS'])
    sz = p.get('size', 24)
    w = max(text_w(t, sz) for t in lines) + 30
    hh = 22 + len(lines) * sz * 1.2
    o += f'<rect x="{x - w / 2}" y="{y - 6}" width="{w}" height="{hh}" rx="8" fill="#fff" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<rect x="{x - 12}" y="{y - 16}" width="24" height="14" rx="3" fill="{GREY2}" stroke="{INK}" stroke-width="2"/>'
    for i, t in enumerate(lines):
        o += text(x, y + 5 + sz * 0.6 + i * sz * 1.2, t, sz, INK, 900, ls=0.6)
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
    if p.get('label'):
        o += f'<rect x="{x - 36}" y="{y + 40}" width="72" height="34" rx="4" fill="#fff" stroke="{INK}" stroke-width="2.2"/>'
        o += text(x, y + 57, p['label'], 12, INK, 800, ls=1)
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


def pr_poster(p):
    """Taped MISSING poster on the wall (big type, simple dog face): reads at feed size."""
    x, y, rot = p.get('x', 210), p.get('y', 400), p.get('rot', -5)
    w, h = 250, 300
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
    for tx in (x - w / 2 + 10, x + w / 2 - 54):
        o += f'<rect x="{tx}" y="{y - h / 2 - 12}" width="44" height="24" fill="#FFE066" opacity=".9" stroke="{INK}" stroke-width="2" transform="rotate(-8 {tx + 22} {y - h / 2})"/>'
    o += text(x, y - h / 2 + 46, p.get('title', 'MISSING'), 40, INK, 900, ls=1, family='Archivo, Manrope')
    hx, hy = x, y + 8                           # dog face
    o += P(f'M{hx - 46},{hy - 24} L{hx - 40},{hy - 66} L{hx - 14},{hy - 42} Z', fill='#E9A55B', sw=SW2)
    o += P(f'M{hx + 46},{hy - 24} L{hx + 40},{hy - 66} L{hx + 14},{hy - 42} Z', fill='#E9A55B', sw=SW2)
    o += f'<ellipse cx="{hx}" cy="{hy}" rx="54" ry="46" fill="#E9A55B" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<ellipse cx="{hx}" cy="{hy + 18}" rx="34" ry="24" fill="#FFF6EA" stroke="{INK}" stroke-width="2.4"/>'
    o += f'<circle cx="{hx - 20}" cy="{hy - 8}" r="5.5" fill="{INK}"/><circle cx="{hx + 20}" cy="{hy - 8}" r="5.5" fill="{INK}"/>'
    o += f'<ellipse cx="{hx}" cy="{hy + 8}" rx="9" ry="6" fill="{INK}"/>'
    o += text(x, y + h / 2 - 52, p.get('line', 'DEV + DOG'), 30, INK, 900, ls=0.5, family='Archivo, Manrope')
    return o + '</g>'


def pr_barber_pole(p):
    x, y0, y1 = p.get('x', 196), p.get('y0', 560), p.get('y1', 1000)
    w = 74
    o = f'<defs><clipPath id="pole"><rect x="{x - w / 2}" y="{y0 + 40}" width="{w}" height="{y1 - y0 - 40}"/></clipPath></defs>'
    o += f'<rect x="{x - w / 2}" y="{y0 + 40}" width="{w}" height="{y1 - y0 - 40}" fill="#fff"/>'
    o += '<g clip-path="url(#pole)">'
    for i in range(-2, 14):
        yy = y0 + 40 + i * 56
        col = RED if i % 2 else '#3C64C8'
        o += f'<path d="M{x - w / 2 - 4},{yy + 40} L{x + w / 2 + 4},{yy} L{x + w / 2 + 4},{yy + 22} L{x - w / 2 - 4},{yy + 62} Z" fill="{col}"/>'
    o += '</g>'
    o += f'<rect x="{x - w / 2}" y="{y0 + 40}" width="{w}" height="{y1 - y0 - 40}" fill="none" stroke="{INK}" stroke-width="{SW}"/>'
    o += P(f'M{x - w / 2 - 8},{y0 + 40} C{x - w / 2 - 8},{y0} {x + w / 2 + 8},{y0} {x + w / 2 + 8},{y0 + 40} Z', fill=GREY2)
    o += f'<rect x="{x - w / 2 - 10}" y="{y0 + 34}" width="{w + 20}" height="14" rx="5" fill="{GREY2}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += P(f'M{x - w / 2 + 12},{y0 + 60} L{x - w / 2 + 12},{y1}', stroke='#fff', sw=6, extra='opacity=".6"')
    return o


def pr_plant(p):
    x, y = p.get('x', 250), p.get('y', 880)
    o = ''
    leaves = [(-70, -120, -20), (-20, -150, 0), (40, -130, 20), (70, -80, 40), (-80, -60, -40)]
    for dx, dy, r in leaves:
        lx, ly = x + dx * 0.55, y + dy * 0.55
        o += P(f'M{x},{y} Q{x + dx * 0.3},{y + dy * 0.6} {x + dx},{y + dy}', stroke=GREEN_D, sw=4)
        o += (f'<ellipse cx="{x + dx}" cy="{y + dy}" rx="30" ry="15" fill="{GREEN}" stroke="{INK}" stroke-width="{SW2}" '
              f'transform="rotate({math.degrees(math.atan2(dy, dx)):.0f} {x + dx} {y + dy})"/>')
    o += P(f'M{x - 56},{y} L{x - 44},{y + 110} L{x + 44},{y + 110} L{x + 56},{y} Z', fill='#E4A47C')
    o += f'<rect x="{x - 64}" y="{y - 6}" width="128" height="26" rx="6" fill="#D58F66" stroke="{INK}" stroke-width="{SW2}"/>'
    return o


def pr_bus_stop(p):
    x, y = p.get('x', 196), p.get('y', 470)
    o = f'<rect x="{x - 8}" y="{y}" width="16" height="{1000 - y}" fill="{GREY2}" stroke="{INK}" stroke-width="{SW2}"/>'
    w, h = 170, 170
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="18" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<path d="M{x - w / 2},{y - h / 2 + 18} Q{x - w / 2},{y - h / 2} {x - w / 2 + 18},{y - h / 2} L{x + w / 2 - 18},{y - h / 2} Q{x + w / 2},{y - h / 2} {x + w / 2},{y - h / 2 + 18} L{x + w / 2},{y - h / 2 + 52} L{x - w / 2},{y - h / 2 + 52} Z" fill="{GREEN}" stroke="{INK}" stroke-width="{SW}"/>'
    o += text(x, y - h / 2 + 28, p.get('text', 'BUS STOP'), 26, INK, 900, ls=1, family='Archivo, Manrope')
    bx, by = x, y + 34                          # bus front icon
    o += f'<rect x="{bx - 40}" y="{by - 44}" width="80" height="84" rx="14" fill="{INK}"/>'
    o += f'<rect x="{bx - 30}" y="{by - 34}" width="60" height="34" rx="5" fill="#fff"/>'
    o += f'<circle cx="{bx - 22}" cy="{by + 20}" r="7" fill="#FFE066"/><circle cx="{bx + 22}" cy="{by + 20}" r="7" fill="#FFE066"/>'
    o += f'<rect x="{bx - 34}" y="{by + 38}" width="16" height="14" rx="3" fill="{INK}"/><rect x="{bx + 18}" y="{by + 38}" width="16" height="14" rx="3" fill="{INK}"/>'
    return o


def pr_coin_stack(p):
    """Stacks of plain $1 stablecoins (a drawn coin, not a logo) + one upright coin in front."""
    x, base = p.get('x', 236), p.get('y', 990)
    col, edge = p.get('color', '#5CC9A0'), p.get('edge', '#2E9C74')
    o = ''
    for sx, n in ((-62, 7), (62, 10), (0, 13)):
        cx = x + sx
        for i in range(n):
            cy = base - 20 - i * 17
            o += f'<path d="M{cx - 50},{cy - 8} L{cx - 50},{cy + 6} A50,14 0 0 0 {cx + 50},{cy + 6} L{cx + 50},{cy - 8}" fill="{edge}" stroke="{INK}" stroke-width="2.6"/>'
            o += f'<ellipse cx="{cx}" cy="{cy - 8}" rx="50" ry="14" fill="{col}" stroke="{INK}" stroke-width="2.6"/>'
    fx, fy = x + p.get('front_dx', 40), base - 54
    o += f'<circle cx="{fx}" cy="{fy}" r="54" fill="{edge}" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<circle cx="{fx - 6}" cy="{fy - 4}" r="50" fill="{col}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<circle cx="{fx - 6}" cy="{fy - 4}" r="38" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>'
    o += text(fx - 6, fy - 2, p.get('text', '$1'), 38, INK, 900, ls=0, family='Archivo, Manrope')
    return o


def pr_gold_bars(p):
    x, base = p.get('x', 826), p.get('y', 990)
    fillc, edgec, txtc = p.get('color', '#F2C94C'), p.get('edge', '#B8902A'), p.get('text_color', '#7A5A00')
    lab_size = p.get('size', 24)
    o = ''
    def bar(cx, cy, lab=''):
        b = P(f'M{cx - 66},{cy} L{cx - 50},{cy - 46} L{cx + 50},{cy - 46} L{cx + 66},{cy} Z', fill=fillc)
        b += P(f'M{cx - 50},{cy - 46} L{cx - 40},{cy - 34} L{cx + 40},{cy - 34} L{cx + 50},{cy - 46}', stroke=edgec, sw=2.4)
        b += P(f'M{cx - 36},{cy - 40} L{cx - 6},{cy - 40}', stroke='#fff', sw=4, extra='opacity=".8"')
        if lab:
            b += text(cx, cy - 16, lab, lab_size, txtc, 900, ls=1, family='Archivo, Manrope')
        return b
    o += bar(x - 66, base - 4) + bar(x + 66, base - 4) + bar(x, base - 50, p.get('text', 'GOLD'))
    return o


def pr_shiba(p):
    """Seated Shiba Inu (Doge breed): broad round face, white cheek mask, small ears, eyebrow dots, curled tail."""
    x, y = p.get('x', 236), p.get('y', 760)      # head centre
    tan, cream = '#E9A55B', '#FFF6EA'
    o = ''
    o += f'<circle cx="{x + 74}" cy="{y + 128}" r="30" fill="{tan}" stroke="{INK}" stroke-width="{SW}"/>'      # curled tail
    o += f'<circle cx="{x + 74}" cy="{y + 128}" r="13" fill="{cream}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += P(f'M{x - 84},{y + 240} C{x - 96},{y + 150} {x - 70},{y + 82} {x},{y + 80} C{x + 70},{y + 82} {x + 96},{y + 150} {x + 84},{y + 240} Z', fill=tan)  # body
    o += P(f'M{x - 40},{y + 240} C{x - 46},{y + 160} {x - 24},{y + 100} {x},{y + 98} C{x + 24},{y + 100} {x + 46},{y + 160} {x + 40},{y + 240} Z', fill=cream, sw=SW2)  # bib
    for dx in (-34, 34):                         # front paws
        o += f'<ellipse cx="{x + dx}" cy="{y + 232}" rx="24" ry="14" fill="{cream}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<rect x="{x - 62}" y="{y + 72}" width="124" height="18" rx="9" fill="{RED}" stroke="{INK}" stroke-width="{SW2}"/>'    # collar
    o += f'<circle cx="{x}" cy="{y + 100}" r="12" fill="#F2C94C" stroke="{INK}" stroke-width="{SW2}"/>'
    for sg in (-1, 1):                           # ears: small, wide-set, rounded tips
        ex = x + sg * 58
        o += P(f'M{ex - sg * 30},{y - 50} L{ex + sg * 10},{y - 104} Q{ex + sg * 18},{y - 108} {ex + sg * 22},{y - 96} L{ex + sg * 28},{y - 34} Z', fill=tan)
        o += P(f'M{ex - sg * 12},{y - 52} L{ex + sg * 10},{y - 88} L{ex + sg * 14},{y - 46} Z', fill='#FFD9B0', sw=2.4)
    o += P(f'M{x - 98},{y + 4} C{x - 104},{y - 60} {x - 60},{y - 82} {x},{y - 82} C{x + 60},{y - 82} {x + 104},{y - 60} {x + 98},{y + 4} '
           f'C{x + 92},{y + 64} {x + 50},{y + 84} {x},{y + 84} C{x - 50},{y + 84} {x - 92},{y + 64} {x - 98},{y + 4} Z', fill=tan)        # broad head
    o += P(f'M{x - 94},{y + 16} C{x - 76},{y - 6} {x - 40},{y - 2} {x - 22},{y - 18} C{x - 8},{y - 6} {x + 8},{y - 6} {x + 22},{y - 18} '
           f'C{x + 40},{y - 2} {x + 76},{y - 6} {x + 94},{y + 16} C{x + 84},{y + 64} {x + 48},{y + 82} {x},{y + 82} C{x - 48},{y + 82} {x - 84},{y + 64} {x - 94},{y + 16} Z',
           fill=cream, sw=SW2)                   # white cheek mask (the Shiba tell)
    for sg in (-1, 1):
        o += f'<ellipse cx="{x + sg * 38}" cy="{y - 46}" rx="13" ry="8" fill="{cream}" stroke="{INK}" stroke-width="2"/>'   # eyebrow dots
        o += f'<ellipse cx="{x + sg * 38}" cy="{y - 22}" rx="9" ry="10" fill="{INK}"/><circle cx="{x + sg * 38 + 4}" cy="{y - 26}" r="3" fill="#fff"/>'
    o += f'<ellipse cx="{x}" cy="{y + 14}" rx="15" ry="10" fill="{INK}"/>'
    o += P(f'M{x},{y + 24} L{x},{y + 36} M{x - 20},{y + 38} Q{x - 10},{y + 48} {x},{y + 36} Q{x + 10},{y + 48} {x + 20},{y + 38}', sw=3.2)
    o += f'<ellipse cx="{x - 58}" cy="{y + 22}" rx="14" ry="8" fill="{BLUSH}" opacity=".8"/><ellipse cx="{x + 58}" cy="{y + 22}" rx="14" ry="8" fill="{BLUSH}" opacity=".8"/>'
    return o


def pr_breakfast(p):
    """Breakfast on the desk: plate with a fried egg and toast, a coffee mug behind it."""
    x, y = p.get('x', 236), p.get('y', 930)
    mx, my = x - 70, y - 128           # mug
    o = P(f'M{mx + 40},{my + 22} C{mx + 74},{my + 20} {mx + 74},{my + 70} {mx + 40},{my + 66}', sw=SW + 2)
    o += P(f'M{mx - 42},{my} L{mx - 38},{my + 100} L{mx + 38},{my + 100} L{mx + 42},{my} Z', fill=p.get('mug', '#fff'))
    o += f'<ellipse cx="{mx}" cy="{my}" rx="42" ry="9" fill="#6B4A32" stroke="{INK}" stroke-width="{SW2}"/>'
    for dx in (-12, 8):
        o += P(f'M{mx + dx},{my - 16} C{mx + dx - 10},{my - 32} {mx + dx + 10},{my - 44} {mx + dx},{my - 60}', stroke=GREY2, sw=SW2)
    o += f'<ellipse cx="{x}" cy="{y}" rx="118" ry="40" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'   # plate
    o += f'<ellipse cx="{x}" cy="{y + 2}" rx="84" ry="26" fill="none" stroke="{GREY2}" stroke-width="3"/>'
    tx, ty = x + 40, y - 6             # toast
    o += P(f'M{tx - 34},{ty + 14} L{tx - 36},{ty - 24} C{tx - 40},{ty - 44} {tx - 14},{ty - 52} {tx},{ty - 40} C{tx + 14},{ty - 52} {tx + 40},{ty - 44} {tx + 36},{ty - 24} L{tx + 34},{ty + 14} Z', fill='#E3A75E')
    o += P(f'M{tx - 26},{ty + 6} L{tx - 27},{ty - 22} C{tx - 28},{ty - 36} {tx - 12},{ty - 40} {tx},{ty - 30} C{tx + 12},{ty - 40} {tx + 28},{ty - 36} {tx + 27},{ty - 22} L{tx + 26},{ty + 6} Z', fill='#F6D79B', sw=2)
    ex, ey = x - 38, y + 2             # egg
    o += P(f'M{ex - 46},{ey} C{ex - 52},{ey - 22} {ex - 22},{ey - 30} {ex - 4},{ey - 22} C{ex + 18},{ey - 32} {ex + 50},{ey - 18} {ex + 42},{ey + 2} C{ex + 40},{ey + 18} {ex - 40},{ey + 20} {ex - 46},{ey} Z', fill='#fff', sw=SW2)
    o += f'<ellipse cx="{ex}" cy="{ey - 4}" rx="18" ry="13" fill="#FFC531" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<ellipse cx="{ex - 6}" cy="{ey - 9}" rx="5" ry="3" fill="#fff" opacity=".8"/>'
    return o


def pr_scissors(p):
    """Big open barber scissors (two blades, two ring handles): the clearest 'barber' icon at feed size."""
    x, y, rot = p.get('x', 846), p.get('y', 880), p.get('rot', -20)
    o = f'<g transform="rotate({rot} {x} {y})">'
    for sg in (-1, 1):
        o += P(f'M{x + sg * 30},{y + 40} L{x - sg * 26},{y - 120} L{x - sg * 12},{y - 122} L{x + sg * 6},{y + 10} Z', fill='#D9DEE3')   # blade
        o += P(f'M{x + sg * 6},{y + 10} L{x + sg * 30},{y + 40}', sw=10)
        o += f'<circle cx="{x + sg * 40}" cy="{y + 70}" r="28" fill="#fff" stroke="{INK}" stroke-width="10"/>'                      # ring
    o += f'<circle cx="{x}" cy="{y}" r="7" fill="{GREY3}" stroke="{INK}" stroke-width="2.6"/>'
    return o + '</g>'


def pr_keyfob(p):
    """Generic car key fob on a ring (no brand, no logo): lock / unlock / boot buttons."""
    x, y, rot = p.get('x', 240), p.get('y', 880), p.get('rot', -14)
    w, h = 104, 168
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<circle cx="{x}" cy="{y - h / 2 - 44}" r="38" fill="none" stroke="{GREY3}" stroke-width="9"/>'
    o += f'<circle cx="{x}" cy="{y - h / 2 - 44}" r="38" fill="none" stroke="{INK}" stroke-width="2.4"/>'
    o += f'<rect x="{x - 14}" y="{y - h / 2 - 18}" width="28" height="30" rx="8" fill="{GREY2}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="{w / 2}" fill="{INK}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += P(f'M{x - w / 2 + 16},{y - h / 2 + 40} C{x - w / 2 + 18},{y - h / 2 + 20} {x - 10},{y - h / 2 + 10} {x + 4},{y - h / 2 + 10}', stroke='#fff', sw=4, extra='opacity=".35"')
    for i, dy in enumerate((-34, 8, 50)):
        by = y + dy
        o += f'<circle cx="{x}" cy="{by}" r="17" fill="#3A4048" stroke="#5F6871" stroke-width="2.4"/>'
        if i == 0:      # closed padlock
            o += f'<rect x="{x - 8}" y="{by - 2}" width="16" height="12" rx="2" fill="#fff"/>' + P(f'M{x - 5},{by - 2} L{x - 5},{by - 7} A5,5 0 0 1 {x + 5},{by - 7} L{x + 5},{by - 2}', stroke='#fff', sw=2.6)
        elif i == 1:    # open padlock
            o += f'<rect x="{x - 8}" y="{by - 2}" width="16" height="12" rx="2" fill="#fff"/>' + P(f'M{x - 5},{by - 2} L{x - 5},{by - 9} A5,5 0 0 1 {x + 5},{by - 9}', stroke='#fff', sw=2.6)
        else:
            o += f'<circle cx="{x}" cy="{by}" r="5" fill="{RED}"/>'
    return o + '</g>'


def pr_upchart(p):
    """A white card with a big green up-and-to-the-right line and arrowhead (no numbers)."""
    x, y, rot = p.get('x', 850), p.get('y', 860), p.get('rot', 7)
    w, h = p.get('w', 180), p.get('h', 150)
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="16" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
    pts = [(0.0, 0.08), (0.18, 0.12), (0.32, 0.1), (0.48, 0.3), (0.6, 0.26), (0.78, 0.6), (0.94, 0.92)]
    bx, by, cw, ch = x - w / 2 + 22, y + h / 2 - 22, w - 44, h - 44
    xy = [(bx + a * cw, by - b * ch) for a, b in pts]
    d = 'M' + ' L'.join(f'{a:.1f},{b:.1f}' for a, b in xy)
    o += P(d + f' L{xy[-1][0]:.1f},{by} L{bx},{by} Z', fill=GREEN, stroke='none', sw=0, extra='opacity=".45"')
    o += P(d, stroke=GREEN_D, sw=8)
    ex, ey = xy[-1]
    o += P(f'M{ex - 30},{ey + 4} L{ex + 4},{ey - 6} L{ex - 2},{ey + 30}', stroke=GREEN_D, sw=8)
    return o + '</g>'


def pr_shopping_bag(p):
    """Fresh shopping bag: rope handle, tissue paper, a green band: he spent some of the gains."""
    x, base, rot = p.get('x', 236), p.get('y', 990), p.get('rot', -4)
    w, h = p.get('w', 156), p.get('h', 170)
    c = p.get('color', '#fff')
    o = f'<g transform="rotate({rot} {x} {base})">'
    top = base - h
    for dx, col, r in ((-22, GREEN, -12), (18, '#fff', 10)):
        o += P(f'M{x + dx - 30},{top + 8} L{x + dx - 16},{top - 38} L{x + dx + 4},{top - 18} L{x + dx + 18},{top - 42} L{x + dx + 30},{top + 8} Z',
               fill=col, sw=SW2, extra=f'transform="rotate({r} {x + dx} {top})"')
    o += P(f'M{x - w / 2},{top} L{x + w / 2},{top} L{x + w / 2 + 6},{base} L{x - w / 2 - 6},{base} Z', fill=c)
    o += f'<rect x="{x - w / 2 - 3}" y="{top + h * 0.42}" width="{w + 6}" height="{h * 0.2}" fill="{p.get("band", GREEN)}" stroke="{INK}" stroke-width="{SW2}"/>'
    o += P(f'M{x - 44},{top + 4} C{x - 50},{top - 86} {x + 50},{top - 86} {x + 44},{top + 4}', stroke=INK, sw=7)     # rope handle
    for hx in (x - 44, x + 44):
        o += f'<circle cx="{hx}" cy="{top + 14}" r="6" fill="#fff" stroke="{INK}" stroke-width="2.6"/>'
    if p.get('text'):
        o += text(x, top + h * 0.52, p['text'], p.get('size', 26), p.get('text_color', INK), 900, ls=2, family='Archivo, Manrope')
    return o + '</g>'


def pr_hearts(p):
    """Floating hearts: [x, y, size, rot] each (size = width in px)."""
    o = ''
    for x, y, sz, rot in p.get('hearts', [[330, 600, 60, -12]]):
        k = sz / 60
        d = (f'M{x},{y + 22 * k} C{x - 8 * k},{y + 14 * k} {x - 30 * k},{y} {x - 30 * k},{y - 12 * k} '
             f'C{x - 30 * k},{y - 26 * k} {x - 14 * k},{y - 32 * k} {x},{y - 18 * k} '
             f'C{x + 14 * k},{y - 32 * k} {x + 30 * k},{y - 26 * k} {x + 30 * k},{y - 12 * k} '
             f'C{x + 30 * k},{y} {x + 8 * k},{y + 14 * k} {x},{y + 22 * k} Z')
        o += f'<g transform="rotate({rot} {x} {y})">' + P(d, fill=p.get('color', '#FF6B81'), sw=SW2 + 0.6)
        o += P(f'M{x - 20 * k},{y - 14 * k} C{x - 20 * k},{y - 20 * k} {x - 14 * k},{y - 24 * k} {x - 8 * k},{y - 22 * k}', stroke='#fff', sw=3.2, extra='opacity=".8"') + '</g>'
    return o


# ------------------------------------------------------------------------------------------ props added for ep2
def pr_boxes(p):
    """A pile of plain cardboard parcels (tape + white shipping label; no brand, no logo)."""
    x, base = p.get('x', 230), p.get('y', 990)
    o = ''
    for cx, by, w, h, rot in ((x, base, 196, 112, 0), (x - 8, base - 112, 164, 96, -5), (x + 10, base - 206, 124, 78, 6)):
        o += f'<g transform="rotate({rot} {cx} {by})">'
        o += f'<rect x="{cx - w / 2}" y="{by - h}" width="{w}" height="{h}" rx="5" fill="#D9A866" stroke="{INK}" stroke-width="{SW}"/>'
        o += f'<rect x="{cx - w / 2 + 20}" y="{by - h}" width="26" height="{h}" fill="#C28C4C" stroke="{INK}" stroke-width="2.2"/>'
        lx, ly = cx + w / 2 - 66, by - h + 16
        o += f'<rect x="{lx}" y="{ly}" width="50" height="34" rx="3" fill="#fff" stroke="{INK}" stroke-width="2.2"/>'
        o += P(f'M{lx + 8},{ly + 12} L{lx + 40},{ly + 12} M{lx + 8},{ly + 23} L{lx + 30},{ly + 23}', stroke=GREY3, sw=3)
        o += '</g>'
    return o


def pr_barrel(p):
    """Steel oil drum with a big yellow OIL label and a drip."""
    x, base = p.get('x', 836), p.get('y', 990)
    w, h = p.get('w', 176), p.get('h', 236)
    c = p.get('color', '#2F353B')
    top = base - h
    o = f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{h + 20}" fill="{c}" stroke="{INK}" stroke-width="{SW}"/>'
    for ry in (top + h * 0.22, top + h * 0.78):
        o += P(f'M{x - w / 2},{ry:.1f} Q{x},{ry + 14:.1f} {x + w / 2},{ry:.1f}', stroke='#596169', sw=6)
    o += P(f'M{x - w / 2 + 22},{top + 24} L{x - w / 2 + 22},{base}', stroke='#fff', sw=8, extra='opacity=".22"')
    o += f'<ellipse cx="{x}" cy="{top}" rx="{w / 2}" ry="17" fill="#4A5158" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<ellipse cx="{x + 34}" cy="{top - 1}" rx="13" ry="6" fill="{INK}"/>'
    o += f'<rect x="{x - 62}" y="{top + h * 0.33}" width="124" height="66" rx="8" fill="#FFE066" stroke="{INK}" stroke-width="{SW2}"/>'
    o += text(x, top + h * 0.33 + 34, p.get('text', 'OIL'), 46, INK, 900, ls=2, family='Archivo, Manrope')
    o += P(f'M{x + w / 2 - 40},{top + 6} C{x + w / 2 - 40},{top + 30} {x + w / 2 - 34},{top + 44} {x + w / 2 - 40},{top + 60}', stroke=INK, sw=9)
    o += f'<path d="M{x + w / 2 - 40},{top + 66} C{x + w / 2 - 50},{top + 82} {x + w / 2 - 30},{top + 82} {x + w / 2 - 40},{top + 66} Z" fill="{INK}"/>'
    return o


def _sparkle(x, y, r, col):
    d = (f'M{x},{y - r} C{x + r * 0.15},{y - r * 0.15} {x + r * 0.15},{y - r * 0.15} {x + r},{y} '
         f'C{x + r * 0.15},{y + r * 0.15} {x + r * 0.15},{y + r * 0.15} {x},{y + r} '
         f'C{x - r * 0.15},{y + r * 0.15} {x - r * 0.15},{y + r * 0.15} {x - r},{y} '
         f'C{x - r * 0.15},{y - r * 0.15} {x - r * 0.15},{y - r * 0.15} {x},{y - r} Z')
    return P(d, fill=col, sw=2.6)


def pr_crystal_ball(p):
    """Fortune teller's crystal ball on a wooden stand, with sparkles (the 'oracle' pun)."""
    x, base = p.get('x', 230), p.get('y', 990)
    r = p.get('r', 92)
    cy = base - 74 - r + 16
    o = ('<defs><radialGradient id="cball" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#F3EEFF"/>'
         '<stop offset=".55" stop-color="#B9A6F5"/><stop offset="1" stop-color="#7A62D9"/></radialGradient></defs>')
    o += P(f'M{x - 78},{base} L{x - 58},{base - 74} L{x + 58},{base - 74} L{x + 78},{base} Z', fill='#8A5A3C')
    o += f'<rect x="{x - 70}" y="{base - 86}" width="140" height="22" rx="8" fill="#A8744E" stroke="{INK}" stroke-width="{SW2}"/>'
    o += f'<circle cx="{x}" cy="{cy}" r="{r}" fill="url(#cball)" stroke="{INK}" stroke-width="{SW}"/>'
    o += P(f'M{x - 40},{cy + 10} C{x - 30},{cy - 30} {x + 20},{cy - 30} {x + 22},{cy} C{x + 24},{cy + 24} {x - 6},{cy + 30} {x - 8},{cy + 10}', stroke='#fff', sw=5, extra='opacity=".75"')
    o += P(f'M{x - r * 0.62},{cy - r * 0.35} C{x - r * 0.5},{cy - r * 0.62} {x - r * 0.25},{cy - r * 0.78} {x - r * 0.02},{cy - r * 0.8}', stroke='#fff', sw=7, extra='opacity=".9"')
    for sx, sy, sr, col in ((x + r + 18, cy - r + 6, 22, '#FFE066'), (x - r - 14, cy - 30, 16, GREEN), (x + r - 2, cy + 40, 13, '#FFE066')):
        o += _sparkle(sx, sy, sr, col)
    return o


def pr_cake(p):
    """Two-tier white wedding cake with pink icing and a heart topper."""
    x, base = p.get('x', 840), p.get('y', 990)
    o = f'<ellipse cx="{x}" cy="{base - 8}" rx="122" ry="20" fill="#E8EBEE" stroke="{INK}" stroke-width="{SW2}"/>'
    for w, h, by in ((196, 96, base - 14), (134, 76, base - 110)):
        o += f'<rect x="{x - w / 2}" y="{by - h}" width="{w}" height="{h}" rx="12" fill="#fff" stroke="{INK}" stroke-width="{SW}"/>'
        n = int(w / 28)
        d = f'M{x - w / 2 + 4},{by - h + 12}'
        for i in range(n):
            x0 = x - w / 2 + 4 + i * (w - 8) / n
            x1 = x0 + (w - 8) / n
            d += f' Q{(x0 + x1) / 2:.1f},{by - h + 34} {x1:.1f},{by - h + 12}'
        o += P(d + f' L{x + w / 2 - 4},{by - h + 4} L{x - w / 2 + 4},{by - h + 4} Z', fill='#FFC4D6', sw=2.6)
        o += f'<rect x="{x - w / 2}" y="{by - 24}" width="{w}" height="12" fill="#FFC4D6" stroke="{INK}" stroke-width="2.2"/>'
    ty = base - 186 - 40
    hd =(f'M{x},{ty + 22} C{x - 8},{ty + 14} {x - 30},{ty} {x - 30},{ty - 12} C{x - 30},{ty - 26} {x - 14},{ty - 32} {x},{ty - 18} '
          f'C{x + 14},{ty - 32} {x + 30},{ty - 26} {x + 30},{ty - 12} C{x + 30},{ty} {x + 8},{ty + 14} {x},{ty + 22} Z')
    o += P(f'M{x},{ty + 22} L{x},{base - 186}', sw=4) + P(hd, fill='#FF6B81', sw=SW2)
    return o


def pr_rig(p):
    """Home Bitcoin mining rig: dark box with two spinning fans, green status LEDs, a MINER plate and heat waves."""
    x, base = p.get('x', 232), p.get('y', 990)
    w, h = p.get('w', 240), p.get('h', 196)
    top = base - h
    o = ''
    for i, dx in enumerate((-50, 0, 50)):
        o += P(f'M{x + dx},{top - 22} C{x + dx - 14},{top - 42} {x + dx + 14},{top - 58} {x + dx},{top - 78} C{x + dx - 14},{top - 96} {x + dx + 10},{top - 108} {x + dx},{top - 122}', stroke='#F28B3B', sw=5)
    o += f'<rect x="{x - w / 2}" y="{top}" width="{w}" height="{h + 20}" rx="12" fill="#3A4048" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x - 62}" y="{top + 12}" width="124" height="38" rx="6" fill="{GREEN}" stroke="{INK}" stroke-width="2.6"/>'
    o += text(x, top + 32, p.get('text', 'MINER'), 26, INK, 900, ls=2, family='Archivo, Manrope')
    for fx in (x - 58, x + 58):
        fy = top + 112
        o += f'<circle cx="{fx}" cy="{fy}" r="48" fill="#22262B" stroke="{INK}" stroke-width="{SW2}"/>'
        for a in range(0, 360, 72):
            r = math.radians(a)
            r2 = math.radians(a + 40)
            o += P(f'M{fx},{fy} Q{fx + 40 * math.cos(r):.1f},{fy + 40 * math.sin(r):.1f} {fx + 40 * math.cos(r2):.1f},{fy + 40 * math.sin(r2):.1f} Z', fill='#8A939C', sw=2)
        o += f'<circle cx="{fx}" cy="{fy}" r="11" fill="#C7CDD3" stroke="{INK}" stroke-width="2.4"/>'
    for i in range(3):
        o += f'<circle cx="{x - w / 2 + 18}" cy="{top + 18 + i * 14}" r="4.5" fill="{GREEN}" stroke="{INK}" stroke-width="1.6"/>'
    return o


def pr_paper(p):
    """A sheet (or a short stack) of paper with a bold title, then either a big figure or text lines (+ ticks)."""
    x, y, rot = p.get('x', 250), p.get('y', 880), p.get('rot', -6)
    w, h = p.get('w', 210), p.get('h', 260)
    o = f'<g transform="rotate({rot} {x} {y})">'
    for k in range(p.get('stack', 0), 0, -1):
        o += f'<rect x="{x - w / 2 + 8 * k}" y="{y - h / 2 - 6 * k}" width="{w}" height="{h}" rx="6" fill="#F4F1E8" stroke="{INK}" stroke-width="{SW2}"/>'
    o += P(f'M{x - w / 2},{y - h / 2} L{x + w / 2 - 34},{y - h / 2} L{x + w / 2},{y - h / 2 + 34} L{x + w / 2},{y + h / 2} L{x - w / 2},{y + h / 2} Z', fill='#fff')
    o += P(f'M{x + w / 2 - 34},{y - h / 2} L{x + w / 2 - 34},{y - h / 2 + 34} L{x + w / 2},{y - h / 2 + 34}', fill='#E8EBEE', sw=SW2)
    sz = p.get('size', 28)
    ty = y - h / 2 + 30 + sz * 0.5
    for t in p.get('title', []):
        o += text(x - 8, ty, t, sz, p.get('title_color', INK), 900, ls=0.5, family='Archivo, Manrope')
        ty += sz * 1.12
    ty += 10
    if p.get('big'):
        t, bsz, col = p['big']
        o += text(x, (ty + y + h / 2) / 2 - 4, t, bsz, col, 900, ls=1, family='Archivo, Manrope')
    else:
        n = p.get('lines', 4)
        gap = (y + h / 2 - 20 - ty) / max(1, n)
        for i in range(n):
            ly = ty + gap * (i + 0.5)
            lx = x - w / 2 + (58 if p.get('ticks') else 24)
            o += P(f'M{lx},{ly:.1f} L{x + w / 2 - 24 - (i % 2) * 30},{ly:.1f}', stroke=GREY2, sw=6)
            if p.get('ticks'):
                o += P(f'M{x - w / 2 + 20},{ly:.1f} L{x - w / 2 + 30},{ly + 10:.1f} L{x - w / 2 + 46},{ly - 10:.1f}', stroke=GREEN_D, sw=5)
    return o + '</g>'


def pr_phones(p):
    """Three generic phones fanned out, oldest (home button) to newest (notch). No logo."""
    x, base = p.get('x', 236), p.get('y', 990)
    o = ''
    for dx, rot, w, h, home in ((-62, -16, 96, 176, True), (0, -3, 104, 196, True), (64, 11, 114, 220, False)):
        cx, cy = x + dx, base - h / 2 - 20
        o += f'<g transform="rotate({rot} {cx} {cy + h / 2})">'
        o += f'<rect x="{cx - w / 2}" y="{cy - h / 2}" width="{w}" height="{h}" rx="{18 if home else 22}" fill="{INK}" stroke="{INK}" stroke-width="{SW2}"/>'
        sy0, sy1 = (cy - h / 2 + 24, cy + h / 2 - 34) if home else (cy - h / 2 + 8, cy + h / 2 - 8)
        o += f'<rect x="{cx - w / 2 + 8}" y="{sy0}" width="{w - 16}" height="{sy1 - sy0}" rx="{4 if home else 14}" fill="#DDEBFF"/>'
        for i in range(3):
            for j in range(3):
                ix = cx - w / 2 + 22 + j * (w - 44) / 2
                iy = sy0 + 22 + i * 30
                o += f'<rect x="{ix - 9}" y="{iy - 9}" width="18" height="18" rx="5" fill="{("#97E763", "#FFE066", "#FF8FC7", "#7CB8FF")[(i + j) % 4]}"/>'
        if home:
            o += f'<circle cx="{cx}" cy="{cy + h / 2 - 17}" r="10" fill="none" stroke="#8A939C" stroke-width="2.6"/>'
        else:
            o += f'<rect x="{cx - 16}" y="{cy - h / 2 + 14}" width="32" height="10" rx="5" fill="{INK}"/>'
        o += '</g>'
    return o


def badge(b):
    """Respect stamp: a design element (not a logo). Green, double border, slightly rotated."""
    x, y, rot = b.get('x', 850), b.get('y', 380), b.get('rot', -10)
    lines = b.get('text', ['MAD', 'RESPECT'])
    lines = lines if isinstance(lines, list) else [lines]
    sz = b.get('size', 40)
    tw = max(text_w(l, sz, 900) for l in lines) * 1.08
    w, h = tw + 56, sz * 1.18 * len(lines) + 40
    o = f'<g transform="rotate({rot} {x} {y})">'
    o += f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="14" fill="{GREEN}" stroke="{INK}" stroke-width="{SW}"/>'
    o += f'<rect x="{x - w / 2 + 9}" y="{y - h / 2 + 9}" width="{w - 18}" height="{h - 18}" rx="9" fill="none" stroke="{INK}" stroke-width="2.4"/>'
    for i, l in enumerate(lines):
        o += text(x, y - (len(lines) - 1) * sz * 0.59 + i * sz * 1.18, l, sz, INK, 900, ls=1.5, family='Archivo, Manrope')
    return o + '</g>'


PROPS = {'mug': pr_mug, 'can': pr_can, 'phone': pr_phone, 'frame': pr_frame, 'sign': pr_sign, 'note': pr_note,
         'clock': pr_clock, 'leash': pr_leash, 'corkboard': pr_corkboard, 'toycar': pr_toycar, 'ticket': pr_ticket,
         'lanyard': pr_lanyard, 'sock_gold': pr_sock_gold, 'newspaper': pr_newspaper, 'wine': pr_wine, 'book': pr_book,
         'chair': pr_chair, 'cup': pr_cup, 'barber': pr_barber, 'receipt': pr_receipt, 'poster': pr_poster,
         'barber_pole': pr_barber_pole, 'plant': pr_plant, 'bus_stop': pr_bus_stop, 'coin_stack': pr_coin_stack,
         'gold_bars': pr_gold_bars, 'shiba': pr_shiba, 'scissors': pr_scissors, 'breakfast': pr_breakfast,
         'keyfob': pr_keyfob, 'upchart': pr_upchart, 'shopping_bag': pr_shopping_bag, 'hearts': pr_hearts,
         'boxes': pr_boxes, 'barrel': pr_barrel, 'crystal_ball': pr_crystal_ball, 'cake': pr_cake, 'rig': pr_rig,
         'paper': pr_paper, 'phones': pr_phones}
BACK_PROPS = {'corkboard', 'chair', 'poster', 'barber_pole', 'bus_stop'}
CHEST_PROPS = {'lanyard'}


# ----------------------------------------------------------------------------------------------------------- slide
def prop(p):
    """Render a prop; optional "scale" grows it around its anchor (ax/ay, else x/side and y)."""
    o = PROPS[p['kind']](p)
    sc = p.get('scale')
    if not sc:
        return o
    ax = p.get('ax', p.get('x', SIDE_X.get(p.get('side', ''), CX)))
    ay = p.get('ay', p.get('y', 990))
    return f'<g transform="translate({ax} {ay}) scale({sc}) translate({-ax} {-ay})">{o}</g>'


def character_svg(s):
    f = s.get('face', {})
    ex = f.get('extras', [])
    props = s.get('props', [])
    out = [f'<defs><clipPath id="art"><rect x="0" y="0" width="{W}" height="{CLIP_Y}"/></clipPath></defs><g clip-path="url(#art)">']
    out += [prop(p) for p in props if p['kind'] in BACK_PROPS]
    out.append(neck())
    o = s.get('outfit', {'kind': 'tee'})
    out.append(OUTFITS[o['kind']](o))
    out += [EXTRAS[e](f) for e in ex if e == 'napkin']
    out += [prop(p) for p in props if p['kind'] in CHEST_PROPS]
    out.append(body_back())
    out.append(head())
    if 'bucket_hat' not in ex:
        out.append(hair(s.get('hair', 'curl')))
    out.append(face_base(f))
    out += [EXTRAS[e](f) for e in ex if e in ('glow', 'mustache', 'stubble', 'sweat', 'zzz', 'glasses')]
    if 'binoculars' in ex:
        out.append(raised_hands(o) + x_binoculars(f))
    out += [EXTRAS[e](f) for e in ex if e in HAT_EXTRAS]
    out += [EXTRAS[e](f) for e in ex if e == 'lasers']
    out += [EXTRAS[e](f) for e in ex if e == 'shiba_shoulder']
    out.append(laptop(s.get('lid', {}), s.get('stickers', [])))
    out += [prop(p) for p in props if p['kind'] not in BACK_PROPS | CHEST_PROPS]
    if s.get('badge'):
        out.append(badge(s['badge']))
    out.append('</g>')
    return '\n'.join(out)


def slide_html(s, idx, total, wordmark_uri):
    hd = s['header']   # owner Dec 8: full name only, no logo, no ticker (cashtags live in the X caption)
    cap = ''.join(f'<div>{esc(l)}</div>' for l in s['caption'])
    font = lambda n, f: f"@font-face{{font-family:'{n}';src:url('{data_uri(FONTS / f)}');font-weight:100 900}}"
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
{font('Manrope', 'Manrope.ttf')}{font('Archivo', 'Archivo.ttf')}{font('Marker', 'PermanentMarker.ttf')}
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:{W}px;height:{HGT}px;background:#fff;overflow:hidden;font-family:Manrope,sans-serif;color:{INK};position:relative}}
.hd{{position:absolute;top:92px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:22px;height:80px}}
.hd .nm{{font-size:70px;font-weight:800;letter-spacing:-1.4px;white-space:nowrap}}
svg{{position:absolute;left:0;top:0}}
.cap{{position:absolute;top:{s.get('cap_top', 1062)}px;left:70px;right:70px;text-align:center;font-size:{CAP_SIZE}px;white-space:nowrap;font-weight:500;line-height:1.36;letter-spacing:-0.3px;color:#1B1D1F}}
.wm{{position:absolute;right:56px;bottom:50px;height:30px;opacity:.92}}
</style></head><body>
<div class="hd"><div class="nm">{esc(hd["name"])}</div></div>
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
    sys.path.insert(0, str(ROOT / 'tools')); import lint_public_text  # owner rule Dec 5: no competitors, cashtags
    lint_public_text.guard(spec, 'holders.py: ')  # slides + every caption in spec['captions'] (ig, fb, tiktok, x)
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
            wide = pg.evaluate("[...document.querySelectorAll('.cap div')].map(d => d.scrollWidth).filter(w => w > %d)" % (W - 140))
            if wide:
                sys.exit(f'slide {i}: caption line too wide for one line at {CAP_SIZE}px ({wide}); shorten it')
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
