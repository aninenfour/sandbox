#!/usr/bin/env python3
"""Background set for What to Watch: the designer's 17 halftone classical images (owner, Nov 30 / Dec 1 2026).

  python3 social/daily/bgset.py      # re-creates bg/set/green/NN.jpg from bg/set/orig/NN.jpg

Each original duotone is mapped through its luminance onto the brand ink-to-green gradient
(#07090A > #14260F > #4F8A35 > #7EC25A > #D9F7B0), the same recolour as the first Athena background.
SET lists where the subject sits ('l' or 'r') so the poster keeps it visible and puts the list on the other side,
plus the CSS background offset that frames it.
"""
import os
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
STOPS = [(0, '#07090A'), (.22, '#14260F'), (.55, '#4F8A35'), (.78, '#7EC25A'), (1, '#D9F7B0')]

# id: (subject side, short name, x). Side = where the hero object is in the original 16:9 frame; x = CSS offset (px, at
# 1080 px image height) from that edge, negative pushes the image outward so more of its middle shows in the strip.
SET = {
    '01': ('l', 'caryatids', 0), '02': ('r', 'aqueduct', 0), '03': ('r', 'ruined arch', -400), '04': ('l', 'athena', -150),
    '05': ('l', 'colonnade', 0), '06': ('r', 'colossus foot', -300), '07': ('r', 'colosseum', 0), '08': ('l', 'ionic column', 0),
    '09': ('r', 'draped statue', 0), '10': ('l', 'horse frieze', 0), '11': ('r', 'bronze horse', -150), '12': ('r', 'pantheon dome', 0),
    '13': ('l', 'medusa', 0), '14': ('l', 'sounion temple', 0), '15': ('r', 'parthenon', 0), '16': ('r', 'hill temple', 0),
    '17': ('r', 'winged victory', -200),
}
# Subject sits low in the frame: the top-image layouts (hero, tiles) would cover it, so these only get split or panel.
LOW = {'02', '03', '10', '14', '16'}


def lut():
    rgb = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for _, h in STOPS]
    out = []
    for v in range(256):
        t = v / 255
        for k in range(len(STOPS) - 1):
            a, b = STOPS[k][0], STOPS[k + 1][0]
            if t <= b:
                f = (t - a) / (b - a)
                out.append(tuple(round(rgb[k][c] + (rgb[k + 1][c] - rgb[k][c]) * f) for c in range(3)))
                break
    return out


def main():
    src, dst = os.path.join(HERE, 'bg/set/orig'), os.path.join(HERE, 'bg/set/green')
    os.makedirs(dst, exist_ok=True)
    m = lut()
    for k in SET:
        g = ImageOps.autocontrast(Image.open(os.path.join(src, f'{k}.jpg')).convert('L'), cutoff=0.5)
        r, gg, b = ([c[i] for c in m] for i in range(3))
        img = Image.merge('RGB', (g.point(r), g.point(gg), g.point(b)))
        img.save(os.path.join(dst, f'{k}.jpg'), quality=86)
        print(k, SET[k][1])


if __name__ == '__main__':
    main()
