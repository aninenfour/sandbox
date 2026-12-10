# GM Dec 10, "our colours, more aura, more trading, new formats" (user; Canva approved Dec 10 for this set).
# Canva AI bases (design DAHdSyXykJw, media MAHdS_PsajY desk, MAHdS05Q6cI hoodie, MAHdSyOd-4M billboard), exported 2160x2880,
# auto-added slogan text deleted before export. Bases in inbox/dec10-aura/*.png (gitignored).
# The official Hotcoin mark is placed in code (no AI-drawn logo): warped onto the blank surface, lit by the photo's shading
# (printed marks) or kept emissive with a lime glow (the rooftop billboard). Output cropped to 4:5 (2160x2700).
# Usage (from social/gm): python3 custom/aura-gm-2026-12-10.py
import cv2, numpy as np
IN, OUT, BR = 'inbox/dec10-aura', 'out/dec10', '../../hotcoin-tradfi/public/brand'
JOBS = {   # quad TL, TR, BR, BL in base px; crop = rows kept for 4:5
  'desk':      dict(quad=[(872, 1650), (1335, 1650), (1335, 2255), (872, 2255)], mark='sym-white-lime', size=230, c=(.5, .46), alpha=.82, crop=(0, 2700)),
  'hoodie':    dict(quad=[(720, 1900), (1440, 1900), (1440, 2500), (720, 2500)], mark='sym-white-lime', size=250, c=(.5, .38), alpha=.55, crop=(180, 2880)),
  'billboard': dict(quad=[(574, 1194), (1678, 1240), (1678, 1698), (574, 1698)], mark='wordmark', size=760, c=(.5, .5), alpha=1, emissive=True, crop=(0, 2700)),
}
import os; os.makedirs(OUT, exist_ok=True)
def load_mark(name):
    m = cv2.imread(f'{BR}/logo-official-white.png' if name == 'wordmark' else f'out/dec9/{name}.png', cv2.IMREAD_UNCHANGED)
    ys, xs = np.where(m[..., 3] > 8); return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
for n, j in JOBS.items():
    base = cv2.imread(f'{IN}/{n}.png').astype(np.float32)
    mk = load_mark(j['mark']); h, w = mk.shape[:2]
    q = np.float32(j['quad']); H = cv2.getPerspectiveTransform(np.float32([(0, 0), (1, 0), (1, 1), (0, 1)]), q)
    tw, lh = np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0])
    mw = j['size']; mh = mw * h / w; su, sv = mw / 2 / tw, mh / 2 / lh
    uc, vc = j['c']; rect = np.float32([(uc - su, vc - sv), (uc + su, vc - sv), (uc + su, vc + sv), (uc - su, vc + sv)])
    dst = cv2.perspectiveTransform(rect[None], H)[0]
    M = cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), dst)
    warped = cv2.warpPerspective(mk, M, (base.shape[1], base.shape[0]), flags=cv2.INTER_CUBIC).astype(np.float32)
    a = cv2.GaussianBlur(warped[..., 3] / 255.0, (0, 0), 0.7)[..., None] * j['alpha']
    col = warped[..., :3]
    grain = base - cv2.GaussianBlur(base, (0, 0), 2)
    if j.get('emissive'):
        # lit sign: mark at full brightness plus a soft lime bloom spilling onto the panel
        glow = cv2.GaussianBlur(warped[..., 3] / 255.0, (0, 0), 28)[..., None]
        lime = np.float32([106, 242, 184])  # BGR of #B8F26A
        base = base + glow * lime * .55
        ink = np.clip(col + grain * .4, 0, 255)
    else:
        L = cv2.GaussianBlur(cv2.cvtColor(base.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 18)
        poly = np.zeros(L.shape, np.uint8); cv2.fillConvexPoly(poly, q.astype(np.int32), 1)
        ref = np.median(L[poly > 0]); shade = np.clip(L / max(ref, 1), .55, 1.6)[..., None]
        ink = np.clip(col * (0.25 + 0.75 * shade) + grain * .8, 0, 255)
    out = (base * (1 - a) + ink * a)[j['crop'][0]:j['crop'][1]]
    cv2.imwrite(f'{OUT}/aura-{n}.jpg', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93]); print('ok', n, out.shape, dst.astype(int).tolist())
