# Cuts the two people out of each template frame (rembg u2net_human_seg). Usage: nuke-cut.py <framesDir> <outDir>
import sys, os
from rembg import remove, new_session
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; s = new_session('u2net_human_seg'); os.makedirs(out, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not os.path.exists(f'{out}/{f}'): remove(Image.open(f'{src}/{f}'), session=s).save(f'{out}/{f}')
print('cut done')
