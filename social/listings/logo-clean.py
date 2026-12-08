# Clean, larger copies of issuer logos the owner supplied (Dec 8, 192 px PNGs, black mark on a light disc):
# keeps only the dark mark as alpha, upscales 4x and re-sharpens edges. No redrawing.
# Usage (from social/listings): python3 logo-clean.py <in.png> <out.png>
import sys, numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); a = np.array(im).astype(np.float32)
lum = a[..., :3].mean(axis=2); m = np.clip((225 - lum) / 190, 0, 1) * (a[..., 3] / 255)
big = Image.fromarray((m * 255).astype(np.uint8), 'L').resize((im.width * 4, im.height * 4), Image.BICUBIC)
b = np.array(big).astype(np.float32) / 255
b = 1 / (1 + np.exp(-(b - .5) * 14))          # sigmoid: crisp edge, still anti-aliased
out = np.zeros((*b.shape, 4), np.uint8); out[..., :3] = 17; out[..., 3] = (b * 255).astype(np.uint8)
Image.fromarray(out, 'RGBA').save(sys.argv[2]); print('ok', sys.argv[2], out.shape)
