# Newspaper / paper-collage cutout of an official studio photo (owner, Dec 6): zoomed to the upper body (never full body),
# a white paper bezel around the silhouette with a slightly uneven scissor edge, the bottom cut straight like a clipping,
# light paper grain. Input art/r10/cut-NN.png (proto/person-cut.py). Output art/r10/paper-NN.png (RGBA).
# Usage: python3 proto/paper-cut.py NN <keep fraction of height from the top, e.g. 0.5>
import sys, numpy as np, cv2
from PIL import Image
n, keep = sys.argv[1], float(sys.argv[2])
im = np.array(Image.open(f'art/r10/cut-{n}.png').convert('RGBA'))
H = im.shape[0]; im = im[:int(H * keep)]                   # zoom: keep the top part only
a = im[..., 3]
# trim empty columns after the crop
cols = np.where(a.max(0) > 0)[0]; im = im[:, cols.min():cols.max() + 1]; a = im[..., 3]
pad = 60; im = np.pad(im, ((pad, pad), (pad, pad), (0, 0))); a = im[..., 3]
rng = np.random.default_rng(int(n))
border = 22
m = (a > 100).astype(np.uint8) * 255
# close small gaps so the bezel reads as one clean scissor cut (no paper islands between fingers / under arms)
m2 = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45)))
d = cv2.dilate(m2, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * border + 1, 2 * border + 1)))
# uneven scissor edge: low-frequency wobble
noise = cv2.GaussianBlur(rng.normal(0, 1, d.shape).astype(np.float32), (0, 0), 9)
noise = (noise - noise.min()) / (noise.max() - noise.min())
edge = cv2.GaussianBlur(d.astype(np.float32) / 255, (0, 0), 5)
d = ((edge + (noise - .5) * .35) > .5).astype(np.uint8) * 255
# straight clipping at the bottom: the paper ends a little below the photo crop
bottom = im.shape[0] - pad + 18; d[bottom:] = 0
paper = np.zeros_like(im); paper[..., :3] = (248, 246, 240); paper[..., 3] = d
# paper grain
g = rng.normal(0, 6, d.shape); paper[..., :3] = np.clip(paper[..., :3].astype(np.float32) + g[..., None], 0, 255).astype(np.uint8)
out = Image.fromarray(paper, 'RGBA'); out.alpha_composite(Image.fromarray(im, 'RGBA'))
out = out.crop(out.getbbox()); out.save(f'art/r10/paper-{n}.png'); print(n, out.size)
