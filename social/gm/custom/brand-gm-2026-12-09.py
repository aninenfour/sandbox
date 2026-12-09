# GM Dec 9, "branding stuff": Canva AI morning photos (owner approved Canva Dec 9) with a BLANK surface, the official
# Hotcoin mark placed on that surface in code (no AI-drawn logo). Canva design DAHdMqt90sM, text Canva added was deleted
# before export; bases in inbox/dec9-brand/base1-4.png (2160x2700, gitignored).
# Marks: official SVGs rasterized by custom/svg2png.mjs (out/dec9/sym-*.png; sym-mono-ink = symbol-mono-white.svg filled ink) and logo-official-white.png. The mark is
# warped onto the surface plane (homography from the detected surface corners), lit by the photo's own shading and given
# the photo's grain, so it reads as printed/embossed rather than pasted.
# Usage (from social/gm): python3 custom/brand-gm-2026-12-09.py
import cv2, numpy as np
IN, OUT, BR = 'inbox/dec9-brand', 'out/dec9', '../../hotcoin-tradfi/public/brand'
# surface corners TL, TR, BR, BL in base px (detected by dark/lime segmentation, checked on the image)
JOBS = {
  1: dict(quad=[(373, 1185), (1771, 1192), (1767, 2137), (380, 2129)], mark='sym-white-lime', size=360, c=(.5, .5), alpha=.92),  # laptop lid
  2: dict(quad=[(271, 1146), (1270, 934), (1725, 2062), (607, 2322)], mark='sym-mono-ink', size=330, c=(.53, .44), alpha=.9),     # lime notebook: mono mark in ink (green dot vanished on lime)
  3: dict(quad=[(401, 600), (1217, 600), (1215, 1800), (405, 1800)], mark='wordmark', size=560, c=(.5, .47), alpha=.95),           # coffee bag
  4: dict(quad=[(595, 985), (1490, 989), (1504, 1880), (592, 1886)], mark='sym-white-lime', size=400, c=(.5, .5), alpha=.95),     # tile
}
def load_mark(name):
    if name == 'wordmark': m = cv2.imread(f'{BR}/logo-official-white.png', cv2.IMREAD_UNCHANGED)
    else: m = cv2.imread(f'{OUT}/{name}.png', cv2.IMREAD_UNCHANGED)
    ys, xs = np.where(m[..., 3] > 8); return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
for n, j in JOBS.items():
    base = cv2.imread(f'{IN}/base{n}.png').astype(np.float32)
    mk = load_mark(j['mark']); h, w = mk.shape[:2]
    q = np.float32(j['quad']); H = cv2.getPerspectiveTransform(np.float32([(0, 0), (1, 0), (1, 1), (0, 1)]), q)
    tw, lh = np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0])          # surface size in px
    mw = j['size']; mh = mw * h / w; su, sv = mw / 2 / tw, mh / 2 / lh
    uc, vc = j['c']; rect = np.float32([(uc - su, vc - sv), (uc + su, vc - sv), (uc + su, vc + sv), (uc - su, vc + sv)])
    dst = cv2.perspectiveTransform(rect[None], H)[0]
    M = cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), dst)
    warped = cv2.warpPerspective(mk, M, (base.shape[1], base.shape[0]), flags=cv2.INTER_CUBIC).astype(np.float32)
    a = cv2.GaussianBlur(warped[..., 3] / 255.0, (0, 0), 0.7)[..., None] * j['alpha']
    col = warped[..., :3]
    # photo shading: local luminance relative to the surface's median, so light streaks and shadows cross the mark
    L = cv2.GaussianBlur(cv2.cvtColor(base.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 18)
    poly = np.zeros(L.shape, np.uint8); cv2.fillConvexPoly(poly, q.astype(np.int32), 1)
    ref = np.median(L[poly > 0]); shade = np.clip(L / max(ref, 1), .55, 1.6)[..., None]
    grain = base - cv2.GaussianBlur(base, (0, 0), 2)
    ink = np.clip(col * (0.25 + 0.75 * shade) + grain * .8, 0, 255)
    out = base * (1 - a) + ink * a
    cv2.imwrite(f'{OUT}/brand{n}.jpg', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93]); print('ok', n, dst.astype(int).tolist())
