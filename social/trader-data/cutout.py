#!/usr/bin/env python3
"""One-off: cut out the Unsplash objects for the editorial art (rembg isnet-general-use), grade them to grainy
black and white like the ForkLog / team halftone references. Output: art/<name>.png (RGBA). Credits in FOOTAGE_CREDITS.md.
Usage: python3 cutout.py <in.jpg> <name>"""
import sys, numpy as np
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
from rembg import remove, new_session
src, name = sys.argv[1], sys.argv[2]
gamma = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0   # >1 darkens light objects
im = Image.open(src).convert('RGB')
im.thumbnail((3200, 3200))
cut = remove(im, session=new_session('isnet-general-use'))
bbox = cut.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox(); cut = cut.crop(bbox)
rgb, a = cut.convert('RGB'), cut.getchannel('A')
g = ImageOps.grayscale(rgb)
g = ImageOps.autocontrast(g, cutoff=1)
g = ImageEnhance.Contrast(g).enhance(1.25)
g = g.point(lambda v: int(255 * (v / 255) ** gamma))
# film grain: clumpy noise made at half size and scaled up, stronger in the mid-tones like real film
n = np.array(g).astype(np.float32)
rng = np.random.default_rng(7)
h, w = n.shape
gr = Image.fromarray(np.clip(128 + rng.normal(0, 60, (h // 2 + 1, w // 2 + 1)), 0, 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
gr = np.array(gr.filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) - 128
mid = 1 - np.abs(n - 128) / 160
n = np.clip(n + gr * .55 * mid, 0, 255).astype(np.uint8)
g = Image.fromarray(n)
a = a.point(lambda v: 255 if v > 128 else (0 if v < 40 else v))        # crisp paper-cut edge
out = Image.merge('RGBA', (g, g, g, a))
out.save(f'/home/user/sandbox/social/trader-data/art/{name}.png')
print(name, out.size)
