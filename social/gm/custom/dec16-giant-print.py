"""Dec 16 GM, giant-coffee set (1:1). Backgrounds: fal google/nano-banana-3, cups with BLANK sleeves (no text/logos),
saved to inbox/dec16-giant/{street,ladder,dog,crane}.jpg (forklift.jpg dropped: visible faces in the background).
The OFFICIAL Hotcoin wordmark (hotcoin-tradfi/public/brand/logo-official-white.png) is printed on each sleeve with
print_on() from dec16-brand-print.py (cylinder warp + surface light/texture). Never AI-drawn.
Run: python3 social/gm/custom/dec16-giant-print.py  -> social/gm/out/dec16/giant-<name>.jpg (2048px) + -1080.jpg
"""
import importlib.util, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('bp', os.path.join(HERE, 'dec16-brand-print.py'))
bp = importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
IN = os.path.join(bp.GM, 'inbox/dec16-giant')


def save(img, name):
    img.save(os.path.join(bp.OUT, f'giant-{name}.jpg'), quality=94)
    img.resize((1080, 1080), Image.LANCZOS).save(os.path.join(bp.OUT, f'giant-{name}-1080.jpg'), quality=92)
    print('ok', name)


# (cx, cy, width, cylinder radius) in 2048px coords, measured on the sleeve, clear of hands/ladders/people
JOBS = {
    'street': (845, 1050, 430, 415),   # sleeve x ~595-1420, y ~760-1325; man's arm starts ~x 1100
    'ladder': (1462, 1150, 540, 435),  # sleeve x ~935-1805, y ~820-1470; ladder ends ~x 1125
    'dog':    (1370, 1120, 600, 410),  # sleeve x ~965-1775, y ~815-1425
    'crane':  (1011, 1250, 380, 240),  # sleeve x ~773-1250, y ~1075-1435
}
for name, (cx, cy, w, r) in JOBS.items():
    bg = Image.open(f'{IN}/{name}.jpg').convert('RGB')
    save(bp.print_on(bg, bp.WORD, cx, cy, w, radius=r), name)
