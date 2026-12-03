# Builds the photo-burst plates for TextCutUnveil (public/textcut/b01.jpg ...), 1080x1080.
#  - Franklin $100 close-ups and market photos (Unsplash, see FOOTAGE_CREDITS.md) are turned into rotated halftone
#    duotones in brand colours so they sit with the team's Greek engraving plates.
#  - The team's 8 Greek halftone plates (public/textcut/raw/g1..g8.jpg, 2048x1152) are only square-cropped.
# Needs public/textcut/raw/*.jpg and public/textcut/p*.jpg. Run: python3 scripts/make-textcut-plates.py
import numpy as np, subprocess

S = 1080
D = 'public/textcut/'

def load(path, crop):  # crop = (x, y, size) in source pixels
    x, y, s = crop
    raw = subprocess.run(['/usr/bin/ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'crop={s}:{s}:{x}:{y},scale={S}:{S}:flags=lanczos',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(S, S, 3).astype(float) / 255

def save(img, path):
    data = (np.clip(img, 0, 1) * 255).astype(np.uint8).tobytes()
    subprocess.run(['/usr/bin/ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{S}x{S}', '-i', '-',
                    '-q:v', '2', path], input=data, check=True)

def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255

def boxblur(a, r):
    c = np.cumsum(np.cumsum(np.pad(a, ((r + 1, r), (r + 1, r)), mode='edge'), 0), 1)
    k = 2 * r + 1
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

rng = np.random.default_rng(4)
yy, xx = np.mgrid[0:S, 0:S].astype(float)

def halftone(rgb, paper, ink, cell=9.0, dark_is_ink=True, gamma=1.0):
    L = rgb @ np.array([0.299, 0.587, 0.114])
    lo, hi = np.percentile(L, [2, 98]); L = np.clip((L - lo) / (hi - lo + 1e-6), 0, 1) ** gamma
    L = boxblur(L, 3)
    t = (1 - L) if dark_is_ink else L                       # how much "ink" each spot wants
    u = (xx + yy) / np.sqrt(2); v = (xx - yy) / np.sqrt(2)  # 45 degree screen
    du = u - (np.floor(u / cell) + 0.5) * cell; dv = v - (np.floor(v / cell) + 0.5) * cell
    dist = np.sqrt(du ** 2 + dv ** 2)
    r = cell * 0.72 * np.sqrt(np.clip(t, 0, 1))
    m = np.clip(r - dist + 0.6, 0, 1)                       # anti-aliased dot
    m = np.clip(m + (rng.random((S, S)) - 0.5) * 0.12, 0, 1)
    out = hexc(paper) * (1 - m[..., None]) + hexc(ink) * m[..., None]
    grain = boxblur(rng.standard_normal((S, S)), 1) * 0.05  # paper tooth
    return out * (1 + grain[..., None])

INK, LIME, CREAM, GREEN, BLUE = '#0B0E11', '#B8F26A', '#F1E9D8', '#1E6B3C', '#2341C9'
FR = 'public/textcut/raw/'
plates = [
    ('halftone', D + 'p07.jpg', (0, 0, 1300), CREAM, INK, True),          # stock exchange facade
    ('halftone', FR + 'f1.jpg', (300, 0, 1200), INK, LIME, False),         # Franklin eyes, lime on ink
    ('plate', FR + 'g1.jpg', (848, 0, 1152)),                               # discobolus
    ('halftone', FR + 'f4.jpg', (440, 50, 1100), CREAM, GREEN, True),      # Franklin, green on cream
    ('halftone', D + 'p01.jpg', (0, 0, 1300), INK, LIME, False),           # red candles chart
    ('plate', FR + 'g2.jpg', (896, 0, 1152)),                               # athena
    ('halftone', FR + 'f3.jpg', (388, 154, 800), LIME, INK, True),         # Franklin, ink on lime
    ('plate', FR + 'g4.jpg', (700, 0, 1152)),                               # ionic column
    ('halftone', D + 'p05.jpg', (0, 0, 1300), CREAM, INK, True),           # gold bars
    ('halftone', FR + 'f5.jpg', (508, 684, 1200), BLUE, CREAM, False),     # Franklin, cream on blue
    ('plate', FR + 'g3.jpg', (896, 0, 1152)),                               # amphora
    ('plate', FR + 'g6.jpg', (848, 0, 1152)),                               # profile head
    ('halftone', FR + 'f8.jpg', (640, 497, 700), CREAM, INK, True),        # Franklin, ink on cream
    ('halftone', D + 'p12.jpg', (0, 0, 1300), INK, LIME, False),           # bitcoin on gold
    ('plate', FR + 'g7.jpg', (0, 0, 1152)),                                 # apollo
    ('halftone', FR + 'f2.jpg', (463, 190, 560), LIME, INK, True),         # Franklin bill, ink on lime
    ('plate', FR + 'g5.jpg', (0, 0, 1152)),                                 # kylix
    ('plate', FR + 'g8.jpg', (896, 0, 1152)),                               # spartan helmet (lime, last)
]
for i, p in enumerate(plates, 1):
    if p[0] == 'plate':
        img = load(p[1], p[2])
    else:
        img = halftone(load(p[1], p[2]), p[3], p[4], dark_is_ink=p[5])
    save(img, f'{D}b{i:02d}.jpg')
print('wrote', len(plates), 'plates')
