# Paint AI artefacts out of the generated key frames (mouths, little legs): harmonic (Laplace) fill from the mask
# boundary plus high-frequency brush texture borrowed from a nearby patch, so the fill keeps the oil-paint grain.
# Usage: python3 social/dot-flash/paint-out.py   (reads ai/*-raw.png, writes ai/pose-*.png)
import numpy as np, os
from PIL import Image
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve
HERE = os.path.dirname(os.path.abspath(__file__)); AI = os.path.join(HERE, 'ai')

def harmonic(img, m):
    H, W = m.shape; idx = -np.ones((H, W), int); ys, xs = np.nonzero(m); idx[ys, xs] = np.arange(len(ys))
    n = len(ys); A = sparse.lil_matrix((n, n)); B = np.zeros((n, 3))
    for k, (y, x) in enumerate(zip(ys, xs)):
        A[k, k] = 4
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if m[yy, xx]: A[k, idx[yy, xx]] = -1
            else: B[k] += img[yy, xx]
    sol = spsolve(A.tocsr(), B); out = img.copy(); out[ys, xs] = sol; return out

def fix(name, ellipses, tex_off):
    img = np.asarray(Image.open(os.path.join(AI, name + '-raw.png')).convert('RGB')).astype(np.float64)
    S = img.shape[0]; yy, xx = np.mgrid[0:S, 0:S]; m = np.zeros((S, S), bool)
    for cx, cy, rx, ry in ellipses: m |= ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1
    out = harmonic(img, m)
    # borrow brush grain: high-pass of a shifted copy of the picture
    dy, dx = tex_off; sh = np.roll(img, (dy, dx), (0, 1)); hp = sh - ndimage.gaussian_filter(sh, (3, 3, 0))
    w = ndimage.gaussian_filter(m.astype(float), 3)[..., None]
    out = out + hp * w * .9
    feather = ndimage.gaussian_filter(m.astype(float), 2)[..., None]
    res = img * (1 - feather) + out * feather
    res[m] = out[m]
    Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(os.path.join(AI, name + '.png'))

fix('pose-a', [(632, 662, 80, 26)], (-70, -40))                          # the frown line under the eye
def clone(name, spots):
    # clone-stamp: cover each spot with a feathered patch of nearby background (fire/grass), better than a smooth fill on busy texture
    img = np.asarray(Image.open(os.path.join(AI, name + '-raw.png')).convert('RGB')).astype(np.float64); res = img.copy()
    S = img.shape[0]; yy, xx = np.mgrid[0:S, 0:S]
    for cx, cy, rx, ry, dx, dy in spots:
        w = ndimage.gaussian_filter((((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 < 1).astype(float), 4)[..., None]
        res = res * (1 - w) + np.roll(img, (-dy, -dx), (0, 1)) * w
    Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(os.path.join(AI, name + '.png'))

clone('pose-c', [(445, 757, 24, 30, -52, 4), (636, 724, 26, 32, 58, 6)])   # the two little legs under the ball
print('ok')
