#!/usr/bin/env python3
"""Dithered one-colour art for the app update carousel (Dec 15, 2026).

Sources are free Unsplash photos (see FOOTAGE_CREDITS.md): background removed with rembg (isnet-general-use),
then Floyd-Steinberg dithered on a coarse grid and scaled up with hard pixels, like the designer references.
Writes art/<name>-dark.png (lime dots = light, for ink backgrounds) and art/<name>-light.png (green dots = shade, for white).
  python3 social/app-update-nov-b/art/make_art.py [name ...]
"""
import os, sys
import numpy as np
from PIL import Image, ImageOps
from rembg import remove, new_session

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
# name: (file, crop box in 0..1 of the cut-out bbox or None, grid width in cells, gamma)
ART = {
    'column': ('column.jpg', None, 230, 1.0),
    'justice': ('justice.jpg', None, 260, 1.0),
}
LIME, GREEN = (184, 242, 106), (52, 120, 30)
CELL = 5  # output pixels per cell


def fs_dither(a):
    a = a.astype(np.float32).copy()
    h, w = a.shape
    out = np.zeros_like(a, dtype=bool)
    for y in range(h):
        for x in range(w):
            old = a[y, x]
            new = 1.0 if old >= 0.5 else 0.0
            out[y, x] = new > 0
            e = old - new
            if x + 1 < w: a[y, x + 1] += e * 7 / 16
            if y + 1 < h:
                if x > 0: a[y + 1, x - 1] += e * 3 / 16
                a[y + 1, x] += e * 5 / 16
                if x + 1 < w: a[y + 1, x + 1] += e * 1 / 16
    return out


def build(name, sess):
    f, crop, gw, gamma = ART[name]
    img = Image.open(os.path.join(SRC, f)).convert('RGB')
    cut = remove(img, session=sess)  # RGBA
    alpha = np.array(cut.split()[-1])
    ys, xs = np.where(alpha > 40)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    cut = cut.crop(box)
    if crop:
        W, H = cut.size
        cut = cut.crop((int(crop[0] * W), int(crop[1] * H), int(crop[2] * W), int(crop[3] * H)))
    gh = round(gw * cut.size[1] / cut.size[0])
    small = cut.resize((gw, gh), Image.LANCZOS)
    a = np.array(small.split()[-1]).astype(np.float32) / 255
    g = np.array(ImageOps.autocontrast(small.convert('L'), cutoff=1)).astype(np.float32) / 255
    g = g ** gamma
    mask = a > 0.5
    for mode, col, val in (('dark', LIME, g ** 1.6 * 0.8 + 0.02), ('light', GREEN, (1 - g) * 0.92 + 0.06)):
        dots = fs_dither(np.where(mask, val, 0)) & mask
        rgba = np.zeros((gh, gw, 4), np.uint8)
        rgba[dots] = (*col, 255)
        out = Image.fromarray(rgba, 'RGBA').resize((gw * CELL, gh * CELL), Image.NEAREST)
        out.save(os.path.join(HERE, f'{name}-{mode}.png'))
    print(name, gw * CELL, gh * CELL)


if __name__ == '__main__':
    sess = new_session('isnet-general-use')
    for n in (sys.argv[1:] or ART):
        build(n, sess)
