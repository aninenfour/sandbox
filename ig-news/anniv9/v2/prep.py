"""Clean the pose cutouts for v2: remove leftover background residue, shave the edge 1 px, kill green/grey fringes.
Writes v2/prep/<pose>.png. Run: python3 ig-news/anniv9/v2/prep.py"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).parent
CUT = HERE.parent / 'cut'
OUT = HERE / 'prep'
OUT.mkdir(exist_ok=True)

def clean(name, fix=None):
    im = np.array(Image.open(CUT / name).convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3]
    if fix:
        fix(rgb, a)
    # shave 1 px and soften: min filter then a light blur on alpha only
    al = Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    a2 = np.array(al).astype(np.float32)
    # edge band = within ~5 px of transparency
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # olive glow left over from the Legend card rim light: peel it (up to ~14 px deep), keep lime/ball greens
    solid = Image.fromarray((a2 > 8).astype(np.uint8) * 255)
    deep = np.array(solid.filter(ImageFilter.MinFilter(29))) > 128
    band = (a2 > 0) & ~deep
    olive = band & (g - r > 8) & (g - r < 55) & (g - b > 18)
    olive = np.array(Image.fromarray(olive.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(3))) > 128
    olive &= band & ~((g - r >= 55))
    a2 = np.where(olive, 0, a2)
    a2 = np.array(Image.fromarray(a2.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32)
    # remaining 1-2 px green fringe: neutralise colour
    band2 = (a2 > 0) & (np.array(Image.fromarray((a2 > 250).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(5))) < 128)
    gf = band2 & (g > r + 15) & (g > b + 15) & (g - r < 55)
    lum = (0.3 * r + 0.59 * g + 0.11 * b)
    for c in range(3):
        rgb[..., c] = np.where(gf, lum * 0.6, rgb[..., c])
    out = np.dstack([rgb, a2]).clip(0, 255).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(OUT / name, optimize=True)
    print('wrote', OUT / name)

def fix_ok(rgb, a):
    # grey residue of the old card background under the left elbow
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w]
    reg = (yy > 860) & (xx < 360)
    mx, mn = rgb.max(-1), rgb.min(-1)
    grey = (mx - mn < 40) & (mx > 70)
    sat = mx - mn
    a[reg & (grey | ((a < 250) & (sat < 40)))] = 0

def fix_2006(rgb, a):
    # stray blocks under the arms at the very bottom
    h, w = a.shape
    a[h - 60:, :] = np.where(a[h - 60:, :] < 250, 0, a[h - 60:, :])

for n, f in [('pose_01_1998_ball_under_arm.png', None), ('pose_04_2003_ball_both_hands.png', None),
             ('pose_06_2005_ball_shoulder.png', None), ('pose_07_2006_double_fist.png', fix_2006),
             ('pose_08_2013_ok_sign.png', fix_ok)]:
    clean(n, f)
