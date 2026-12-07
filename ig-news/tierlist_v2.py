#!/usr/bin/env python3
"""Tier list v2 Reel (owner, Dec 1: the old dark tier list "sucks"; this is the full redo).

Look: very light background, the real Hotcoin symbol (assets/symbol-dark.svg) as a big faint watermark, the full title on
screen the whole time, flat tier colours, dark text. Motion (60 fps): each asset pops in BIG in the centre (real logo from
assets/logos/ + name + its multiple counting up + price line + tier pill), holds ~0.8 s, then glides with eased motion and a
scale-down into its slot in its tier row; then the next. Reveal order = the order of "items" (write them worst to best,
D first, S last, for suspense). Frame 0 = cover: title + empty board + hint ("Who made S tier?").

  python3 ig-news/tierlist_v2.py <dir with tier2.json> [--out DIR] [--only reel|tiktok|square]

tier2.json: {"title": ["10 assets ranked by return", "since ChatGPT launched"], "sub": "Nov 30, 2022 to Nov 27, 2026",
  "hint": "Who made S tier?", "music": "<mixkit id, tools/music.py pick>", "tiers": ["S","A","B","C","D"],
  "items": [{"name", "tier", "logo": "<file in assets/logos/ or the spec dir>", "mult": "1.8x" or "+35%"/"-64%" (percent change, losses in red), "detail": "4,080 to 7,297"}]}
Writes to DIR (default ig-news/media/<dir name>/): reel.mp4 (9:16, ends with the Hotcoin promo card, sliding up as in
reel.py), tiktok.mp4 (9:16, no promo card, §7c), reel_square.mp4 (1080x1080 for X, no promo card), cover.jpg (= frame 0),
cover_square.jpg, contact.jpg (one frame per 0.5 s of reel.mp4). 9:16 layout (owner, Dec 7 "hero bigger, text low, no
empty footer", numbers in tools/safezones.py): brand + disclaimer in one row under the 180 px top reserve, the board is the
hero (y 290 down, rows stretched to fill), the title + date line sit LOW under the board (last baseline ~y 1630), bottom
reserve 280 px for the caption overlay. The 1:1 cut keeps the title on top.
"""
import json, sys, math, pathlib, subprocess, shutil, base64
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent
FPS = 60
FD = '/usr/share/fonts/opentype/inter/'
BG = (242, 244, 247)
WM_OPACITY = 0.05
INK = (14, 16, 18)
MUTED = (91, 100, 112)
NEG = (214, 48, 49)  # percent losses ("-64%") in red
POS = (16, 138, 74)  # percent gains ("+35%") in green
TIER_COL = {'S': (255, 107, 107), 'A': (255, 160, 76), 'B': (255, 210, 77), 'C': (166, 219, 107), 'D': (108, 203, 160),
            'E': (120, 180, 230), 'F': (180, 160, 230)}
# timing (s): intro hold on the cover, per-item reveal period, pop, count-up, glide, final board hold, promo card
T_INTRO, T_ITEM, T_LAST_EXTRA = 0.7, 1.6, 0.4
POP, COUNT0, COUNT1, PILL0, GLIDE0, GLIDE1 = 0.28, 0.08, 0.62, 0.58, 0.98, 1.46
T_HOLD, T_HOLD_NOCTA, T_CTA, T_CTA_IN = 2.2, 3.2, 4.5, 0.9

# layouts: 9:16 (reel + tiktok) and 1:1 (X)
LAY = {
    'tall': dict(W=1080, H=1920, title_fs=66, title_y=None, title_lh=76, sub_fs=38, sub_gap=14, board_top=290, x0=60, x1=1020,
                 row_h=None, row_max=250, gap=14, lab_w=150, lab_fs=90, slot_x=242, cell=214, slot_logo=104, slot_name_fs=28,
                 slot_mult_fs=38, big_logo=300, big_name_fs=84, big_mult_fs=190, big_det_fs=42, pill_fs=44, big_cy=900, hint_fs=50,
                 wm=900, foot_y=None, foot_top=200, foot_fs=26, text_bottom=1630, text_right=940),
    'square': dict(W=1080, H=1080, title_fs=52, title_y=30, title_lh=62, sub_fs=30, sub_gap=10, board_top=208, x0=100, x1=980,
                   row_h=158, gap=10, lab_w=124, lab_fs=72, slot_x=258, cell=204, slot_logo=84, slot_name_fs=25, slot_mult_fs=31,
                   big_logo=210, big_name_fs=62, big_mult_fs=136, big_det_fs=32, pill_fs=34, big_cy=612, hint_fs=42,
                   wm=620, foot_y=None, foot_fs=22),
}


def font(name, size):
    return ImageFont.truetype(FD + name, size)


def ease_io(t):  # easeInOutCubic
    t = min(max(t, 0.0), 1.0)
    return 4 * t * t * t if t < .5 else 1 - (-2 * t + 2) ** 3 / 2


def ease_out(t):
    t = min(max(t, 0.0), 1.0)
    return 1 - (1 - t) ** 3


def ease_back(t, k=1.2):
    t = min(max(t, 0.0), 1.0)
    return 1 + (k + 1) * (t - 1) ** 3 + k * (t - 1) ** 2


def sstep(a, b, t):
    t = min(max((t - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)


def text_img(text, f, fill):
    asc, desc = f.getmetrics()
    w = math.ceil(f.getlength(text))
    im = Image.new('RGBA', (w + 8, asc + desc + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((4, 4), text, font=f, fill=fill)
    return im


class Sprite:
    """An RGBA image with pre-shrunk levels so any scale draws sharp and alias-free, at sub-pixel positions."""
    LEVELS = [0.84 ** k for k in range(12)]

    def __init__(self, im):
        self.levels = [(1.0, im)] + [(f, im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS))
                                     for f in self.LEVELS[1:] if im.width * f >= 4]

    def draw(self, canvas, cx, cy, scale=1.0, alpha=1.0):
        if alpha <= 0.004 or scale <= 0.01:
            return
        f, im = self.levels[0]
        for lf, lim in self.levels:
            if lf >= scale - 1e-6:
                f, im = lf, lim
        r = scale / f
        w, h = im.width * r, im.height * r
        x0, y0 = cx - w / 2, cy - h / 2
        ix, iy = math.floor(x0), math.floor(y0)
        pw, ph = math.ceil(w + (x0 - ix)) + 1, math.ceil(h + (y0 - iy)) + 1
        if abs(r - 1) < 1e-4 and abs(x0 - ix) < 1e-3 and abs(y0 - iy) < 1e-3:
            patch = im
        else:
            patch = im.convert('RGBa').transform((pw, ph), Image.AFFINE, (1 / r, 0, (ix - x0) / r, 0, 1 / r, (iy - y0) / r),
                                                 resample=Image.BICUBIC).convert('RGBA')
        if alpha < 0.999:
            a = patch.getchannel('A').point(lambda v: int(v * alpha + .5))
            patch = patch.copy(); patch.putalpha(a)
        # clip to the canvas
        sx, sy = max(0, -ix), max(0, -iy)
        if sx or sy or ix + patch.width > canvas.width or iy + patch.height > canvas.height:
            patch = patch.crop((sx, sy, min(patch.width, canvas.width - ix), min(patch.height, canvas.height - iy)))
            ix, iy = ix + sx, iy + sy
        canvas.alpha_composite(patch, (ix, iy))


def rasterize_svgs(paths, size=640):
    """SVG -> transparent PNG via Chromium (the logos are real files; this only rasterizes them)."""
    from playwright.sync_api import sync_playwright
    out = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = b.new_page(viewport={'width': size, 'height': size})
        for sp in paths:
            d = 'data:image/svg+xml;base64,' + base64.b64encode(pathlib.Path(sp).read_bytes()).decode()
            pg.set_content(f'<html><body style="margin:0;background:transparent"><img src="{d}" style="width:{size}px;height:{size}px;object-fit:contain;display:block"></body></html>')
            pg.wait_for_load_state('networkidle')
            tmp = pathlib.Path('/tmp') / f'tl2_{pathlib.Path(sp).stem}.png'
            pg.screenshot(path=str(tmp), omit_background=True)
            out[str(sp)] = Image.open(tmp).convert('RGBA')
        b.close()
    return out


def load_logo(path, svgs):
    im = svgs[str(path)] if str(path).endswith('.svg') else Image.open(path).convert('RGBA')
    bb = im.getbbox()
    return im.crop(bb) if bb else im


def logo_disc(logo, d):
    """White disc + soft shadow + the real logo inside (contain, ~70% of the disc)."""
    pad = int(d * 0.12)
    S = d + 2 * pad
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    sh = Image.new('L', (S, S), 0)
    ImageDraw.Draw(sh).ellipse((pad, pad + d * 0.035, pad + d, pad + d + d * 0.035), fill=46)
    sh = sh.filter(ImageFilter.GaussianBlur(d * 0.045))
    im.paste((20, 30, 40, 255), (0, 0), sh)
    disc = Image.new('L', (S * 4, S * 4), 0)
    ImageDraw.Draw(disc).ellipse((pad * 4, pad * 4, (pad + d) * 4, (pad + d) * 4), fill=255)
    disc = disc.resize((S, S), Image.LANCZOS)
    white = Image.new('RGBA', (S, S), (255, 255, 255, 255)); white.putalpha(disc)
    im.alpha_composite(white)
    ring = Image.new('L', (S * 4, S * 4), 0)
    ImageDraw.Draw(ring).ellipse((pad * 4, pad * 4, (pad + d) * 4, (pad + d) * 4), outline=255, width=max(4, d // 40))
    ring = ring.resize((S, S), Image.LANCZOS)
    im.paste((226, 230, 235, 255), (0, 0), ring)
    inner = d * 0.66
    k = inner / max(logo.width, logo.height)
    lg = logo.resize((max(1, round(logo.width * k)), max(1, round(logo.height * k))), Image.LANCZOS)
    im.alpha_composite(lg, (round(S / 2 - lg.width / 2), round(S / 2 - lg.height / 2)))
    return im


def rrect(size, r, fill):
    w, h = size
    m = Image.new('L', (w * 3, h * 3), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 3 - 1, h * 3 - 1), r * 3, fill=255)
    m = m.resize((w, h), Image.LANCZOS)
    im = Image.new('RGBA', (w, h), fill[:3] + (255,))
    if len(fill) == 4:
        m = m.point(lambda v: v * fill[3] // 255)
    im.putalpha(m)
    return im


class Board:
    def __init__(self, spec, sdir, mode, svgs):
        L = self.L = LAY[mode]
        self.W, self.H = L['W'], L['H']
        self.spec = spec
        tiers = spec['tiers']
        if L.get('text_bottom'):   # Dec 7 layout: title block anchored low, rows stretched to fill the board area above it
            L = self.L = dict(L)
            L['title_y'] = L['text_bottom'] - len(spec['title']) * L['title_lh'] - L['sub_gap'] - L['sub_fs']
            n = len(tiers)
            L['row_h'] = min(L['row_max'], (L['title_y'] - 36 - L['board_top'] - (n - 1) * L['gap']) // n)
        self.row_y = {t: L['board_top'] + i * (L['row_h'] + L['gap']) for i, t in enumerate(tiers)}
        self.board_bot = L['board_top'] + len(tiers) * L['row_h'] + (len(tiers) - 1) * L['gap']
        # static layer: background, watermark, title, empty rows
        base = Image.new('RGBA', (self.W, self.H), BG + (255,))
        d = ImageDraw.Draw(base)
        y = L['title_y']
        tcx, tmax = (L['x0'] + L['text_right']) / 2 if L.get('text_right') else self.W / 2, (L['text_right'] - L['x0'] - 20) if L.get('text_right') else 10 ** 4
        fs = L['title_fs']                 # 9:16: the low title stays left of the like/comment strip (x <= 940)
        while fs > 44 and max(font('InterDisplay-ExtraBold.otf', fs).getlength(t) for t in spec['title']) > tmax:
            fs -= 2
        tf = font('InterDisplay-ExtraBold.otf', fs)
        for line in spec['title']:
            d.text((tcx, y), line, font=tf, fill=INK, anchor='ma')
            y += L['title_lh']
        d.text((tcx, y + L['sub_gap']), spec['sub'], font=font('Inter-SemiBold.otf', L['sub_fs']), fill=MUTED, anchor='ma')
        lf = font('InterDisplay-Black.otf', L['lab_fs'])
        for t in tiers:
            ry = self.row_y[t]
            base.alpha_composite(rrect((L['x1'] - L['x0'] + 2, L['row_h'] + 2), 25, (17, 24, 39, 16)), (L['x0'] - 1, ry - 1))
            base.alpha_composite(rrect((L['x1'] - L['x0'], L['row_h']), 24, (255, 255, 255)), (L['x0'], ry))
        # the real Hotcoin symbol as a big faint watermark (one flat tone, ~5.5% opacity) over the white rows, under the items
        wm = svgs[str(ROOT / 'assets' / 'symbol-dark.svg')]
        wm = wm.crop(wm.getbbox()).resize((L['wm'], round(L['wm'] * wm.height / wm.width)), Image.LANCZOS)
        a = wm.getchannel('A').point(lambda v: int(v * WM_OPACITY))
        g = Image.new('RGBA', wm.size, INK + (255,)); g.putalpha(a)
        base.alpha_composite(g, ((self.W - wm.width) // 2, (L['board_top'] + self.board_bot - wm.height) // 2))
        for t in tiers:
            ry = self.row_y[t]
            base.alpha_composite(rrect((L['lab_w'], L['row_h']), 24, TIER_COL[t]), (L['x0'], ry))
            d.text((L['x0'] + L['lab_w'] / 2, ry + L['row_h'] / 2 + 2), t, font=lf, fill=INK, anchor='mm')
        if L.get('foot_top'):  # 9:16: brand left + disclaimer right, one row under the top reserve (not key content)
            sym = svgs[str(ROOT / 'assets' / 'symbol-dark.svg')]
            sym = sym.crop(sym.getbbox()).resize((44, 44), Image.LANCZOS)
            fy = L['foot_top']
            base.alpha_composite(sym, (L['x0'], fy))
            d.text((L['x0'] + 56, fy + 22), 'Hotcoin', font=font('InterDisplay-Bold.otf', 34), fill=INK, anchor='lm')
            d.text((L['x1'], fy + 22), 'Price change only. Not financial advice.', font=font('Inter-Medium.otf', L['foot_fs']), fill=MUTED, anchor='rm')
        if L['foot_y']:  # below the safe zone: brand + disclaimer (not key content)
            sym = svgs[str(ROOT / 'assets' / 'symbol-dark.svg')]
            sym = sym.crop(sym.getbbox()).resize((44, 44), Image.LANCZOS)
            hf = font('InterDisplay-Bold.otf', 34)
            wtxt = f'Hotcoin'
            tw = hf.getlength(wtxt)
            x = (self.W - (44 + 12 + tw)) / 2
            base.alpha_composite(sym, (round(x), L['foot_y']))
            d.text((x + 56, L['foot_y'] + 22), wtxt, font=hf, fill=INK, anchor='lm')
            d.text((self.W / 2, L['foot_y'] + 70), 'Price change only. Not financial advice.', font=font('Inter-Medium.otf', L['foot_fs']), fill=MUTED, anchor='ma')
        self.base = base
        self.board, self.baked = base.copy(), 0  # base + landed items
        sy = self.row_y[tiers[0]] + L['row_h'] / 2
        self.hint = Sprite(text_img(spec.get('hint', ''), font('InterDisplay-Bold.otf', L['hint_fs']), (150, 158, 168, 255)))
        self.hint_xy = ((L['x0'] + L['lab_w'] + L['x1']) / 2, sy)
        # per-item sprites + slots
        fill = {t: 0 for t in tiers}
        self.items = []
        nf, mf = font('Inter-SemiBold.otf', L['slot_name_fs']), font('InterDisplay-ExtraBold.otf', L['slot_mult_fs'])
        bnf, bmf, bdf = font('InterDisplay-ExtraBold.otf', L['big_name_fs']), font('InterDisplay-Black.otf', L['big_mult_fs']), font('Inter-SemiBold.otf', L['big_det_fs'])
        pf = font('InterDisplay-ExtraBold.otf', L['pill_fs'])
        self.mult_cache, self.bmf = {}, bmf
        for it in spec['items']:
            lp = ROOT / 'assets' / 'logos' / it['logo']
            if not lp.exists():
                lp = sdir / it['logo']
            logo = load_logo(lp, svgs)
            k = fill[it['tier']]; fill[it['tier']] += 1
            ry = self.row_y[it['tier']]
            cx = L['slot_x'] + k * L['cell'] + L['cell'] / 2
            if cx + L['cell'] / 2 > L['x1'] - 10:
                sys.exit(f'too many items in tier {it["tier"]}')
            rh = L['row_h']
            sl = L['slot_logo']
            disc = logo_disc(logo, L['big_logo'])
            top = ry + (rh - (sl + L['slot_name_fs'] * 1.25 + L['slot_mult_fs'] * 1.2)) / 2
            slot = dict(logo=(cx, top + sl / 2), name=(cx, top + sl + L['slot_name_fs'] * 0.72),
                        mult=(cx, top + sl + L['slot_name_fs'] * 1.25 + L['slot_mult_fs'] * 0.62))
            pill_t = text_img(f'{it["tier"]} TIER', pf, INK + (255,))
            pill = rrect((pill_t.width + 44, round(L['pill_fs'] * 1.62)), round(L['pill_fs'] * 0.4), TIER_COL[it['tier']])
            pill.alpha_composite(pill_t, ((pill.width - pill_t.width) // 2, (pill.height - pill_t.height) // 2 + 1))
            pct = it['mult'].endswith('%')  # "+35%" / "-64%" (percent change) or "8.9x" (multiple)
            mv = float(it['mult'].rstrip('x%').replace('\u2212', '-'))
            mcol = (NEG if mv < 0 else POS) if pct else INK
            self.items.append(dict(
                it=it, mult=mv, pct=pct, mcol=mcol, slot=slot,
                disc=Sprite(disc), disc_scale_slot=sl / L['big_logo'], disc_pad=disc.width / L['big_logo'],
                name_big=Sprite(text_img(it['name'], bnf, INK + (255,))),
                det_big=Sprite(text_img(it.get('detail', ''), bdf, MUTED + (255,))),
                pill=Sprite(pill),
                name_s=Sprite(text_img(it['name'], nf, (57, 65, 75, 255))),
                mult_s=Sprite(text_img(it['mult'], mf, mcol + (255,)))))
        # big layout offsets relative to the logo centre (scale 1)
        bl = L['big_logo']
        self.off = dict(name=bl / 2 + L['big_name_fs'] * 0.62 + 28, mult=bl / 2 + L['big_name_fs'] * 1.1 + L['big_mult_fs'] * 0.58 + 26)
        self.off['det'] = self.off['mult'] + L['big_mult_fs'] * 0.52 + L['big_det_fs'] * 0.6 + 8
        self.off['pill'] = self.off['det'] + L['big_det_fs'] * 0.7 + L['pill_fs'] * 0.81 + 26
        group_h = bl / 2 + self.off['pill'] + L['pill_fs'] * 0.81
        self.big_c = (self.W / 2, L['big_cy'] - group_h / 2 + bl / 2)
        vt, vb = L['board_top'] - 22, self.board_bot + 22
        self.veil_box = (L['x0'] - 30, vt, L['x1'] + 30, vb)
        self.veils = {}

    def mult_sprite(self, s, col=INK):
        if (s, col) not in self.mult_cache:
            self.mult_cache[(s, col)] = Sprite(text_img(s, self.bmf, col + (255,)))
        return self.mult_cache[(s, col)]

    def veil(self, a):
        q = int(a * 255 * 0.95)
        if q not in self.veils:
            x0, y0, x1, y1 = self.veil_box
            self.veils[q] = Image.new('RGBA', (x1 - x0, y1 - y0), BG + (q,))
        return self.veils[q]

    def starts(self):
        n = len(self.items)
        return [T_INTRO + i * T_ITEM for i in range(n)]

    def reveal_end(self):
        st = self.starts()
        return st[-1] + GLIDE1 + T_LAST_EXTRA + 0.25

    def frame(self, t):
        """Board + reveals at time t (before the end card)."""
        st = self.starts()
        n = len(self.items)
        # bake items whose landing finished
        while getattr(self, 'baked', 0) < n and t >= self.land_t(self.baked) + 0.3:
            self.bake(self.baked)
        cv = self.board.copy()
        hint_a = 1 - sstep(st[-1] - 0.05, st[-1] + 0.2, t)
        self.hint.draw(cv, *self.hint_xy, 1.0, hint_a)
        va = 0.0
        active = []
        for i in range(getattr(self, 'baked', 0), n):
            tau = t - st[i]
            if tau < 0:
                break
            g0, g1 = self.glide(i)
            va = max(va, sstep(0, 0.2, tau) * (1 - sstep(g0 + 0.12, g1 - 0.04, tau)))
            active.append((i, tau))
        if va > 0.004:
            cv.alpha_composite(self.veil(va), self.veil_box[:2])
        for i, tau in active:
            self.draw_item(cv, i, tau)
        return cv

    def glide(self, i):
        x = T_LAST_EXTRA if i == len(self.items) - 1 else 0
        return GLIDE0 + x, GLIDE1 + x

    def land_t(self, i):
        return self.starts()[i] + self.glide(i)[1]

    def bake(self, i):
        o = self.items[i]
        s = o['slot']
        o['disc'].draw(self.board, *s['logo'], o['disc_scale_slot'])
        o['name_s'].draw(self.board, *s['name'])
        o['mult_s'].draw(self.board, *s['mult'])
        self.baked = i + 1

    def draw_item(self, cv, i, tau):
        o = self.items[i]
        g0, g1 = self.glide(i)
        s = o['slot']
        bx, by = self.big_c
        if tau < g0:
            sc = 0.72 + 0.28 * ease_back(tau / POP)
            al = sstep(0, 0.16, tau)
            lx, ly, ls, ta = bx, by, sc, al
        else:
            e = ease_io((tau - g0) / (g1 - g0))
            lx = bx + (s['logo'][0] - bx) * e
            ly = by + (s['logo'][1] - by) * e
            ls = 1 + (o['disc_scale_slot'] - 1) * e
            sc, ta = ls, 1 - sstep(g0, g0 + 0.2, tau)  # big text gone before the board shows through
            if tau > g1:  # small settle bump on landing
                u = min((tau - g1) / 0.22, 1)
                ls = o['disc_scale_slot'] * (1 + 0.08 * math.sin(math.pi * u))
            al = 1
        # big texts follow the logo, scaled with the group, fading out during the glide
        if ta > 0.004:
            o['name_big'].draw(cv, lx, ly + self.off['name'] * sc, sc, ta)
            cu = sstep(0, 1, (tau - COUNT0) / (COUNT1 - COUNT0)) if tau < COUNT1 else 1
            if o['pct']:  # percent change counts from 0
                v = o['mult'] * ease_out(cu)
                ms = o['it']['mult'] if cu >= 1 else f'{v:+.0f}%'
            else:
                v = 1 + (o['mult'] - 1) * ease_out(cu) if cu < 1 else o['mult']
                ms = o['it']['mult'] if cu >= 1 else f'{v:.1f}x'
            self.mult_sprite(ms, o['mcol']).draw(cv, lx, ly + self.off['mult'] * sc, sc, ta)
            o['det_big'].draw(cv, lx, ly + self.off['det'] * sc, sc, ta * sstep(0.2, 0.45, tau))
            pa = sstep(PILL0, PILL0 + 0.12, tau)
            ps = 0.6 + 0.4 * ease_back((tau - PILL0) / 0.22, 1.6) if tau < PILL0 + 0.22 else 1
            o['pill'].draw(cv, lx, ly + self.off['pill'] * sc, sc * ps, ta * pa)
        sa = sstep(g0 + (g1 - g0) * 0.55, g1 + 0.05, tau)
        o['name_s'].draw(cv, *s['name'], 1, sa)
        o['mult_s'].draw(cv, *s['mult'], 1, sa)
        o['disc'].draw(cv, lx, ly, ls, al)


def cta_card(post_for_cta):
    """The same Hotcoin promo card reel.py ends with (green gradient, "Trade crypto & US stocks", live app card)."""
    import reel, render, cta
    from playwright.sync_api import sync_playwright
    g = vars(render)
    render.SYM = reel.uri(ROOT / 'assets' / 'symbol.svg')
    grain = ROOT.parent / 'hotcoin-tradfi/public/grain.png'
    cta_css = cta.CSS.replace('GRAIN', reel.uri(grain) if grain.exists() else '')
    base_css = (render.CSS % {'g': render.GREEN, 'r': render.RED}).replace('GRAIN', '')
    CSS = reel.CSS + reel.STYLE_CSS['frame']
    card = cta.s_end(g)({}, post_for_cta)
    body = (f'<div class="ctab"><div class="ctat">Trade crypto<br>&amp; <span>US stocks</span></div><div class="ctas">Register on Hotcoin · link in bio</div>'
            f'<div class="holder">{card}</div></div>')
    css = base_css + cta_css + CSS + '.holder .slide{transform:none;overflow:visible}.holder .cta .h1,.holder .cta .sub,.holder .cta .top{display:none}.holder .cta{background:transparent}.holder .cta .ring,.holder .cta .gr{display:none}'
    tmp = pathlib.Path('/tmp/tl2_cta.png')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=1)
        pg.set_content(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{body}</body></html>')
        pg.wait_for_load_state('networkidle')
        pg.screenshot(path=str(tmp))
        b.close()
    return Image.open(tmp).convert('RGBA')


def encode(bd, path, cta_im, hold, music, cover=None):
    T = bd.reveal_end() + hold + (T_CTA - T_CTA_IN if cta_im is not None else 0)
    nfr = round(T * FPS)
    track = ROOT / 'assets' / 'music' / f'{music}.mp3'
    if not track.exists():
        track = pathlib.Path(subprocess.run([sys.executable, str(ROOT / 'tools' / 'music.py'), 'get', str(music)], capture_output=True, text=True, check=True).stdout.split('\n')[0])
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{bd.W}x{bd.H}', '-r', str(FPS), '-i', '-',
           '-i', str(track), '-filter_complex', f'[1:a]atrim=0:{T:.3f},afade=t=in:d=0.3,afade=t=out:st={T-1.4:.3f}:d=1.4,volume=0.9[a]',
           '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS),
           '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', f'{T:.3f}', str(path)]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    bd.board, bd.baked = bd.base.copy(), 0
    t_cta = bd.reveal_end() + hold
    last = None
    for k in range(nfr):
        t = k / FPS
        if t < bd.reveal_end() + 0.05 or last is None:
            last = bd.frame(t).convert('RGB')
        im = last
        if cta_im is not None and t >= t_cta:  # promo card slides up (as in reel.py)
            u = ease_io((t - t_cta) / T_CTA_IN)
            im = last.copy(); im.paste(cta_im.convert('RGB'), (0, round(bd.H * (1 - u))))
        if k == 0 and cover:
            im.save(cover, quality=93)
        pr.stdin.write(im.tobytes())
    pr.stdin.close(); pr.wait()
    if pr.returncode:
        sys.exit('ffmpeg failed')
    return T


def main():
    sdir = pathlib.Path(sys.argv[1]).resolve()
    spec = json.loads((sdir / 'tier2.json').read_text())
    out = pathlib.Path(sys.argv[sys.argv.index('--out') + 1]).resolve() if '--out' in sys.argv else ROOT / 'media' / sdir.name
    shots = [float(x) for x in sys.argv[sys.argv.index('--shots') + 1].split(',')] if '--shots' in sys.argv else None
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    out.mkdir(parents=True, exist_ok=True)
    assert chr(0x2014) not in json.dumps(spec, ensure_ascii=False), 'no em dashes (house rule)'
    svgs = [ROOT / 'assets' / 'symbol-dark.svg'] + [ROOT / 'assets' / 'logos' / it['logo'] if (ROOT / 'assets' / 'logos' / it['logo']).exists() else sdir / it['logo']
                                                   for it in spec['items'] if it['logo'].endswith('.svg')]
    svgs = rasterize_svgs(svgs)
    res = {}
    if shots:  # debug stills: python3 tierlist_v2.py <dir> --shots 0,1.2,3 [--only square]
        bd = Board(spec, sdir, 'square' if only == 'square' else 'tall', svgs)
        for t in sorted(shots):
            bd.frame(t).convert('RGB').save(out / f'shot_{only or "tall"}_{t:05.2f}.png')
        return
    if only in (None, 'reel'):
        bd = Board(spec, sdir, 'tall', svgs)
        res['reel'] = encode(bd, out / 'reel.mp4', cta_card(sdir), T_HOLD, spec['music'], out / 'cover.jpg')
        n = math.ceil(res['reel'] * 2)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(out / 'reel.mp4'), '-vf', f'fps=2,scale=180:-1,tile=8x{math.ceil(n / 8)}',
                        '-frames:v', '1', '-q:v', '3', str(out / 'contact.jpg')], check=True)
    if only in (None, 'tiktok'):
        bd = Board(spec, sdir, 'tall', svgs)
        res['tiktok'] = encode(bd, out / 'tiktok.mp4', None, T_HOLD_NOCTA, spec['music'])
    if only in (None, 'square'):
        bd = Board(spec, sdir, 'square', svgs)
        res['square'] = encode(bd, out / 'reel_square.mp4', None, T_HOLD_NOCTA, spec['music'], out / 'cover_square.jpg')
    for k, v in res.items():
        print(k, f'{v:.2f}s')


if __name__ == '__main__':
    main()
