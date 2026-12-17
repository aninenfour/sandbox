#!/usr/bin/env python3
"""One-off: cut out the Unsplash objects for the editorial art (rembg isnet-general-use), grade them to grainy
black and white like the ForkLog / team halftone references. Output: art/<name>.png (RGBA). Credits in FOOTAGE_CREDITS.md.
Usage: python3 cutout.py <in.jpg> <name>"""
import sys, numpy as np
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
from rembg import remove, new_session
src, name = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
im.thumbnail((1600, 1600))
cut = remove(im, session=new_session('isnet-general-use'))
bbox = cut.getbbox(); cut = cut.crop(bbox)
rgb, a = cut.convert('RGB'), cut.getchannel('A')
g = ImageOps.grayscale(rgb)
g = ImageOps.autocontrast(g, cutoff=1)
g = ImageEnhance.Contrast(g).enhance(1.25)
n = np.array(g).astype(np.int16)
rng = np.random.default_rng(7)
n = np.clip(n + rng.normal(0, 14, n.shape), 0, 255).astype(np.uint8)   # film grain
g = Image.fromarray(n)
a = a.point(lambda v: 255 if v > 128 else (0 if v < 40 else v))        # crisp paper-cut edge
out = Image.merge('RGBA', (g, g, g, a))
out.save(f'/home/user/sandbox/social/trader-data/art/{name}.png')
print(name, out.size)
