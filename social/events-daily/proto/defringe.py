# Usage (from social/events-daily): python3 proto/defringe.py <NN> [...]  -> art/r10/cut-NN-df.png
# Studio cutouts carry a thin white halo from the white backdrop. It is invisible on the dark KV but shows on lime (Dec 8).
# Fix: shrink the alpha 2 px, then rebuild edge colours from the solid interior (no backdrop white left in the fringe).
# HOLES: studio-white gaps rembg kept inside the figure (seed x, y in cut-NN.png px). Each seed is flooded over light,
# low-saturation pixels and made transparent. Teeth/eyes are never seeded. Add a seed when a new pose shows a white gap.
import sys, numpy as np, cv2
from PIL import Image
HOLES = {'09': [(138, 174)],   # gap between pointing hand, hat and neck (Dec 8)
         '02': [(109, 180), (84, 193), (126, 195), (130, 224), (134, 239), (103, 296)]}   # finger gaps + wrist (Dec 10)
for nn in sys.argv[1:]:
    im = np.array(Image.open(f'art/r10/cut-{nn}.png').convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3]
    for sx, sy in HOLES.get(nn, []):
        mn, mx = rgb.min(axis=2), rgb.max(axis=2)
        light = ((mn > 175) & (mx - mn < 30) & (a > 0)).astype(np.uint8)   # never flood the transparent background
        n, lab = cv2.connectedComponents(light, connectivity=8)
        if lab[sy, sx]:
            hole = cv2.dilate((lab == lab[sy, sx]).astype(np.uint8), np.ones((3, 3), np.uint8))
            a[hole > 0] = 0; print(nn, 'hole px', int(hole.sum()))
    solid = (a > 250).astype(np.uint8)
    a2 = cv2.erode(a, np.ones((5, 5), np.uint8), iterations=1)          # ~2 px in
    a2 = cv2.GaussianBlur(a2, (0, 0), 0.8)
    # colour of the nearest solid interior pixel, used wherever the pixel is not fully opaque
    inner = cv2.inpaint(rgb.clip(0, 255).astype(np.uint8), (1 - solid).astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA).astype(np.float32)
    w = (a2 / 255.0)[..., None]
    edge = (a < 250)[..., None]
    out_rgb = np.where(edge, inner, rgb)
    # where the figure touches the studio photo's left/right/top border (a fist, the hat), fade it out over ~14 px
    # so no straight crop line shows on the poster (cut-edge rule). The bottom stays: kv.mjs dissolves it into the base.
    hh, ww = a2.shape; F = 14.0
    ramp_x = np.clip(np.minimum(np.arange(ww), ww - 1 - np.arange(ww)) / F, 0, 1)
    ramp_y = np.clip(np.arange(hh) / F, 0, 1)
    a2 = (a2.astype(np.float32) * ramp_x[None, :] * ramp_y[:, None])
    out = np.dstack([out_rgb, a2]).clip(0, 255).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'art/r10/cut-{nn}-df.png'); print(nn, 'ok')
