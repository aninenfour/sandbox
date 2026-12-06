# Cut-edge check for a solid cutout (art/solid-<slug>.png). A crop/cut edge is a perfectly straight opaque line on the
# bounding-box side (same opaque share over 3 rows/columns, >= 15% of the side). Real object edges (rounded, perspective)
# change row to row and are not flagged. Writes art/solid-<slug>.json {"cut": [...sides]}; grain.mjs bleeds a bottom cut
# off the poster edge and refuses (NEEDS REVIEW) any other cut side. Owner, Dec 6: cut figures must never show a hard edge.
# Usage: python3 proto/cutcheck.py <slug> [...]   (cutout-solid.py calls it automatically)
import sys, json, numpy as np
from PIL import Image
def sides(path):
    a = np.array(Image.open(path))[..., 3] > 128
    ys, xs = np.where(a); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); W, H = x1 - x0 + 1, y1 - y0 + 1
    lines = {'bottom': [a[y1 - k, x0:x1 + 1].sum() / W for k in range(3)], 'top': [a[y0 + k, x0:x1 + 1].sum() / W for k in range(3)],
             'left': [a[y0:y1 + 1, x0 + k].sum() / H for k in range(3)], 'right': [a[y0:y1 + 1, x1 - k].sum() / H for k in range(3)]}
    return [s for s, v in lines.items() if v[0] >= .15 and max(v) - min(v) < .02]
if __name__ == '__main__':
    for slug in sys.argv[1:]:
        cut = sides(f'art/solid-{slug}.png'); json.dump({'cut': cut}, open(f'art/solid-{slug}.json', 'w'))
        print(slug, 'cut edges:', cut or 'none')
