# GM Dec 7 (North Pole morning): cut the person / polar bear out of each Canva base so the horizon chart can pass BEHIND them.
# Usage (from social/gm): python3 custom/np-subject.py inbox/dec7-np/base1.png x0 y0 x1 y1   (box in 2160x2700 px around the subject)
# Writes <base>-subj.png (RGBA, full frame, alpha only inside the box). Needs rembg[cpu], opencv.
import sys, numpy as np, cv2
from rembg import remove, new_session
from PIL import Image
src = sys.argv[1]; x0, y0, x1, y1 = map(int, sys.argv[2:6])
im = Image.open(src).convert('RGB'); W, H = im.size
crop = im.crop((x0, y0, x1, y1))
a = np.array(remove(crop, session=new_session('isnet-general-use'), only_mask=True, post_process_mask=True))
a = cv2.GaussianBlur(a, (0, 0), 1.2)
full = np.zeros((H, W), np.uint8); full[y0:y1, x0:x1] = a
out = np.dstack([np.array(im), full]); Image.fromarray(out, 'RGBA').save(src.replace('.png', '-subj.png'))
print(src, 'mask px', int((full > 128).sum()))
