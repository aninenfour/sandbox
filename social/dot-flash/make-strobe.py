# "Dot Charge" strobe loop from AI key art (fal nano-banana-pro edits of our character board; mouth/legs painted out,
# see ai/*.png and paint-out.py). ONE locked composition, the light does all the work: image frames alternate with black
# frames like the reference, every image frame gets its own light look (hot, blood, green aura pulse, blown-out flash,
# embers-only, fire flare, RGB split), boiling fire (noise warp everywhere except the dot), tiny camera shake, deep-fried crunch.
# No pose cuts and no punch-ins: changing the shot reads as a screamer, not a light show.
# Usage: python3 social/dot-flash/make-strobe.py  [KEY=pose-a.png]  -> out/strobe/*.png, out/hotcoin-dot-charge-ai.gif/.mp4
import numpy as np, os, io, subprocess
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'out'); FR = os.path.join(OUT, 'strobe'); os.makedirs(FR, exist_ok=True)
BALLS = {'key-03.png': (560, 360, 260), 'pose-a.png': (575, 540, 215), 'pose-c.png': (570, 580, 120)}  # dot circle per key art
KEY = os.environ.get('KEY', 'key-03.png'); BX, BY, BR = BALLS[KEY]
src = Image.open(os.path.join(HERE, 'ai', KEY)).convert('RGB'); S = src.size[0]
A = np.asarray(src).astype(np.float32) / 255
# the dot (and its glove/sword) must not boil: protect saturated greens + whites + the steel, everything else is fire
hsv = np.asarray(src.convert('HSV')).astype(np.float32)
h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
green = ((h > 70) & (h < 160) & (s > .35) & (v > .25))
protect = ndimage.binary_dilation(green, iterations=6)
yy, xx = np.mgrid[0:S, 0:S]
# the dot itself: biggest green blob, holes (eye, brow) filled; centre and radius measured from it
lab, nl = ndimage.label(ndimage.binary_opening(green, iterations=3)); sizes = ndimage.sum(green, lab, range(1, nl + 1))
ball = ndimage.binary_fill_holes(lab == 1 + int(np.argmax(sizes)))
BY, BX = ndimage.center_of_mass(ball); BR = np.sqrt(ball.sum() / np.pi)
print('dot centre', int(BX), int(BY), 'radius', int(BR))
protect |= ball
protect |= ndimage.binary_dilation((v > .55) & (s < .35), iterations=3)   # glove and blade highlights
fireW = ndimage.gaussian_filter((~protect).astype(np.float32), 8)
dotW = ndimage.gaussian_filter(ball.astype(np.float32), 4)[..., None]    # the dot keeps its green through colour looks
r = np.sqrt((xx - BX) ** 2 + (yy - BY) ** 2) / BR
rng = np.random.default_rng(9)

def boil(img):
    n1 = ndimage.gaussian_filter(rng.standard_normal((S, S)), 14); n2 = ndimage.gaussian_filter(rng.standard_normal((S, S)), 14)
    n1 /= n1.std(); n2 /= n2.std(); amp = 7
    dy = (n1 * amp - 4) * fireW; dx = n2 * amp * .6 * fireW   # flames lick upward
    out = np.empty_like(img)
    for c in range(3): out[..., c] = ndimage.map_coordinates(img[..., c], [yy + dy, xx + dx], order=1, mode='reflect')
    return out

def look(a, name):
    """a: float RGB 0..1. Each look is a different light, the picture stays put."""
    if name == 'hot':      # yellow-orange heat wash
        g = a * np.array([1.12, 1.02, .72]) * 1.08
    elif name == 'blood':  # deep red light, dot keeps half its green
        g = a * np.array([1.25, .62, .5]); g = g * (1 - dotW * .5) + a * dotW * .5
    elif name == 'aura':   # green aura pulse from the dot, world dimmed
        rim = np.exp(-((r - 1.05) / .22) ** 2)[..., None] * (1 - dotW)       # soft glow hugging the silhouette
        halo = np.exp(-(r / 2.2) ** 2)[..., None] * (1 - dotW)
        g = a * (.5 + .5 * dotW) + rim * np.array([.49, .76, .35]) * .85 + halo * np.array([.3, .62, .2]) * .45
        g = g * (1 - dotW) + np.clip(a * 1.12 + np.array([0, .05, 0]), 0, 1) * dotW   # the dot lit from inside
    elif name == 'bleach': # blown-out camera flash
        g = 1 - (1 - np.clip(a * 1.55, 0, 1)) ** 1.6
    elif name == 'embers': # lights out, only the fire glows
        lum = a.mean(-1, keepdims=True); g = a * np.clip((lum - .45) / .4, 0, 1) ** 1.4 * 1.3
        g = g * (1 - dotW) + a * .8 * dotW   # the dot stays readable in the dark
    elif name == 'flare':  # a fire flare blooming from a random corner
        fx, fy = rng.choice([S * .1, S * .9]), rng.uniform(S * .05, S * .35)
        d = np.sqrt((xx - fx) ** 2 + (yy - fy) ** 2) / S
        g = a + np.exp(-(d / .38) ** 2)[..., None] * np.array([1.0, .78, .35]) * .75
    elif name == 'chroma': # RGB split shake
        g = a.copy(); o = int(rng.integers(7, 12))
        g[..., 0] = np.roll(a[..., 0], o, 1); g[..., 2] = np.roll(a[..., 2], -o, 1)
    return np.clip(g, 0, 1)

LOOKS = ['hot', 'blood', 'aura', 'bleach', 'embers', 'flare', 'chroma', 'aura',
         'blood', 'hot', 'bleach', 'aura', 'embers', 'flare', 'blood', 'chroma']
frames = []
for i, name in enumerate(LOOKS):
    a = look(boil(A), name)
    im = Image.fromarray((a * 255).astype(np.uint8))
    # camera: tiny shake only, the shot stays locked
    z = 1.0 + rng.uniform(.035, .06); ang = rng.uniform(-.8, .8)
    cx, cy = S / 2 + rng.uniform(-8, 8), S / 2 + rng.uniform(-8, 8)
    im = im.rotate(ang, resample=Image.BICUBIC, center=(cx, cy))
    w = S / z; im = im.crop((cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2)).resize((S, S), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(rng.uniform(1.3, 1.6))
    im = ImageEnhance.Contrast(im).enhance(rng.uniform(1.12, 1.35))
    # deep fried: oversharpen, posterize a touch, JPEG crush
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=int(rng.uniform(160, 240)), threshold=2))
    arr = np.asarray(im).astype(np.float32); arr = np.round(arr / 255 * 9) / 9 * 255 * .35 + arr * .65; im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=int(rng.uniform(30, 45))); im = Image.open(b).convert('RGB')
    frames.append(im)
black = Image.new('RGB', (S, S), (0, 0, 0))
seq = []
for f in frames: seq += [f, black]   # image, black, image, black... like the reference strobe
for f in os.listdir(FR): os.remove(os.path.join(FR, f))
for k, f in enumerate(seq): f.save(os.path.join(FR, f'f{k:03d}.png'))
FF = '/usr/bin/ffmpeg' if os.path.exists('/usr/bin/ffmpeg') else os.path.expanduser('~/.local/bin/ffmpeg')
rate = '100/3'  # 33.3 fps, as in the reference
tag = '' if KEY == 'key-03.png' else '-' + KEY.split('.')[0]
subprocess.run([FF, '-loglevel', 'error', '-y', '-framerate', rate, '-i', os.path.join(FR, 'f%03d.png'),
  '-vf', 'scale=720:720:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a', '-loop', '0', os.path.join(OUT, f'hotcoin-dot-charge-ai{tag}.gif')], check=True)
subprocess.run([FF, '-loglevel', 'error', '-y', '-stream_loop', '9', '-framerate', rate, '-i', os.path.join(FR, 'f%03d.png'),
  '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '100/3', '-movflags', '+faststart', os.path.join(OUT, f'hotcoin-dot-charge-ai{tag}.mp4')], check=True)
print('frames', len(seq), 'loop', round(len(seq) / (100 / 3), 2), 's')
