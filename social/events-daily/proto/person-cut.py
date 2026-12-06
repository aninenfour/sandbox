# Cut out the official Ronaldinho studio photos (social/brand-assets/r10/NN.jpg, white background) -> art/r10/cut-NN.png (rembg mask only,
# no hole fill, so the gaps under the arms stay transparent). Usage: python3 proto/person-cut.py 10 09 06 02
import sys, numpy as np
from rembg import remove, new_session
from PIL import Image
s = new_session('isnet-general-use')
for n in sys.argv[1:]:
    import os; os.makedirs('art/r10', exist_ok=True)
    im = Image.open(f'../brand-assets/r10/{n}.jpg').convert('RGB'); im.thumbnail((1700, 1700))
    a = np.array(remove(im, session=s, only_mask=True, post_process_mask=True))
    out = Image.fromarray(np.dstack([np.array(im), a]), 'RGBA'); out = out.crop(out.getbbox()); out.save(f'art/r10/cut-{n}.png'); print(n, out.size)
