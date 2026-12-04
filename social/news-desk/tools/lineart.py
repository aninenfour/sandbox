# Turns a public-domain drawing or photo of the place into ink lines on a transparent background.
#   drawing mode: an architectural drawing/engraving, paper tone removed, lines kept as alpha.
#   photo mode:   a photo becomes a pen sketch (colour-dodge pencil method), dark strokes kept as alpha.
# python3 tools/lineart.py                      (default: the 1859 Capitol dome elevation, drawing mode)
# python3 tools/lineart.py in.jpg out.png photo [l t r b]   (crop box as fractions of width/height)
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

src = sys.argv[1] if len(sys.argv) > 1 else 'assets/src/dome-elev.jpg'
dst = sys.argv[2] if len(sys.argv) > 2 else 'assets/capitol-dome-lines.png'
mode = sys.argv[3] if len(sys.argv) > 3 else 'drawing'
box = [float(v) for v in sys.argv[4:8]] if len(sys.argv) > 7 else ([0, 0, 1, .885] if mode == 'drawing' else [0, 0, 1, 1])

im = Image.open(src).convert('L')
w, h = im.size
im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
a = np.asarray(im).astype(float)
if mode == 'drawing':
    bg = np.asarray(im.filter(ImageFilter.GaussianBlur(40))).astype(float)   # local paper tone
    ink = np.clip((bg - a - 14) / 60.0, 0, 1) ** 0.8                           # darker than the paper = ink
else:
    im = ImageOps.autocontrast(im, cutoff=1)
    a = np.asarray(im).astype(float)
    blur = np.asarray(ImageOps.invert(im).filter(ImageFilter.GaussianBlur(6))).astype(float)
    sketch = np.clip(a * 255.0 / np.maximum(255.0 - blur, 1), 0, 255)          # colour dodge = pencil lines
    ink = np.clip((235 - sketch) / 150.0, 0, 1) ** 0.9
alpha = Image.fromarray((ink * 255).astype('uint8'))
out = Image.new('RGBA', im.size, (11, 14, 17, 0))
out.putalpha(alpha)
out.save(dst)
print(dst, out.size)
