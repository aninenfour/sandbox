# Union bbox of opaque pixels across a folder of PNG frames, as an ffmpeg crop filter (pad 8px, multiples of 4).
import glob, sys
from PIL import Image
d, W = sys.argv[1], int(sys.argv[2])
b = None
for f in glob.glob(f'{d}/*.png'):
    x = Image.open(f).getchannel('A').getbbox()
    if x: b = x if b is None else (min(b[0], x[0]), min(b[1], x[1]), max(b[2], x[2]), max(b[3], x[3]))
l, t, r, bt = max(0, b[0] - 8), max(0, b[1] - 8), min(W, b[2] + 8), min(W, b[3] + 8)
print(f'crop={(r - l) // 4 * 4}:{(bt - t) // 4 * 4}:{l}:{t},')
