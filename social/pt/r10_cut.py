# Cut the official Ronaldinho studio photos (social/brand-assets/r10/NN.jpg, white background) for kv_ambassador.mjs.
# rembg mask only (no hole fill: the gaps under the arms stay transparent). Output social/pt/art/r10/cut-NN.png (gitignored).
# Usage (from repo root): python3 social/pt/r10_cut.py 10 09 08 02 07
import sys, os, numpy as np
from rembg import remove, new_session
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'brand-assets', 'r10'); OUT = os.path.join(HERE, 'art', 'r10')
os.makedirs(OUT, exist_ok=True); s = new_session('isnet-general-use')
for n in sys.argv[1:]:
    im = Image.open(os.path.join(SRC, f'{n}.jpg')).convert('RGB'); im.thumbnail((1700, 1700))
    a = np.array(remove(im, session=s, only_mask=True, post_process_mask=True))
    out = Image.fromarray(np.dstack([np.array(im), a]), 'RGBA'); out = out.crop(out.getbbox()); out.save(os.path.join(OUT, f'cut-{n}.png')); print(n, out.size)
