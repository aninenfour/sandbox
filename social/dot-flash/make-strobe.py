# "Dot Charge" strobe loop from AI key art (fal nano-banana-pro edit of our character board; mouth painted out by hand,
# see ai/key-03.png). Image frames alternate with black frames like the reference; every image frame gets its own micro
# zoom/jitter/tilt, boiling fire (noise warp everywhere except the dot), light flicker and a deep-fried crunch.
# Usage: python3 social/dot-flash/make-strobe.py  -> out/strobe/*.png, out/hotcoin-dot-charge-ai.gif, out/hotcoin-dot-charge-ai.mp4
import numpy as np, os, io, subprocess
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'out'); FR = os.path.join(OUT, 'strobe'); os.makedirs(FR, exist_ok=True)
src = Image.open(os.path.join(HERE, 'ai', 'key-03.png')).convert('RGB'); S = src.size[0]
A = np.asarray(src).astype(np.float32) / 255
# the dot (and its glove/sword) must not boil: protect saturated greens + whites + the steel, everything else is fire
hsv = np.asarray(src.convert('HSV')).astype(np.float32)
h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
green = ((h > 70) & (h < 160) & (s > .35) & (v > .25))
protect = ndimage.binary_dilation(green, iterations=6)
yy, xx = np.mgrid[0:S, 0:S]
protect |= ((xx - 560) ** 2 + (yy - 360) ** 2 < 260 ** 2)            # the whole ball, eye and brow
protect |= ((yy > 420) & (yy < 900) & (xx > 280) & (xx < 880) & (v > .55) & (s < .35))  # glove and blade highlights
fireW = ndimage.gaussian_filter((~protect).astype(np.float32), 8)
rng = np.random.default_rng(9)
N = 12
def boil(img, k):
    n1 = ndimage.gaussian_filter(rng.standard_normal((S, S)), 14); n2 = ndimage.gaussian_filter(rng.standard_normal((S, S)), 14)
    n1 /= n1.std(); n2 /= n2.std(); amp = 7
    dy = (n1 * amp - 4) * fireW; dx = n2 * amp * .6 * fireW   # flames lick upward
    out = np.empty_like(img)
    for c in range(3): out[..., c] = ndimage.map_coordinates(img[..., c], [yy + dy, xx + dx], order=1, mode='reflect')
    return out
frames = []
for i in range(N):
    a = boil(A, i)
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    # camera: micro zoom / jitter / tilt; every 4th frame punches in on the dot
    punch = i % 4 == 2
    z = (1.28 if punch else 1.0 + rng.uniform(.01, .07)); ang = rng.uniform(-1.4, 1.4)
    cx, cy = (560, 380) if punch else (S / 2 + rng.uniform(-14, 14), S / 2 + rng.uniform(-14, 14))
    im = im.rotate(ang, resample=Image.BICUBIC, center=(cx, cy))
    z = max(z, 1.06)  # enough zoom that the rotated corners never show
    w = S / z; cx = min(max(cx, w / 2 + 30), S - w / 2 - 30); cy = min(max(cy, w / 2 + 30), S - w / 2 - 30)  # keep the crop inside the picture
    im = im.crop((cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2)).resize((S, S), Image.LANCZOS)
    # light flicker and colour push
    im = ImageEnhance.Brightness(im).enhance(rng.uniform(.88, 1.22))
    im = ImageEnhance.Color(im).enhance(rng.uniform(1.35, 1.75))
    im = ImageEnhance.Contrast(im).enhance(rng.uniform(1.15, 1.45))
    # deep fried: oversharpen, posterize a touch, JPEG crush
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=int(rng.uniform(160, 260)), threshold=2))
    arr = np.asarray(im).astype(np.float32); arr = np.round(arr / 255 * 9) / 9 * 255 * .35 + arr * .65; im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=int(rng.uniform(28, 45))); im = Image.open(b).convert('RGB')
    frames.append(im)
black = Image.new('RGB', (S, S), (0, 0, 0))
seq = []
for f in frames: seq += [f, black]   # image, black, image, black... like the reference strobe
for k, f in enumerate(seq): f.save(os.path.join(FR, f'f{k:03d}.png'))
FF = '/usr/bin/ffmpeg' if os.path.exists('/usr/bin/ffmpeg') else os.path.expanduser('~/.local/bin/ffmpeg')
rate = '100/3'  # 33.3 fps, as in the reference
subprocess.run([FF, '-loglevel', 'error', '-y', '-framerate', rate, '-i', os.path.join(FR, 'f%03d.png'),
  '-vf', 'scale=720:720:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=sierra2_4a', '-loop', '0', os.path.join(OUT, 'hotcoin-dot-charge-ai.gif')], check=True)
subprocess.run([FF, '-loglevel', 'error', '-y', '-stream_loop', '9', '-framerate', rate, '-i', os.path.join(FR, 'f%03d.png'),
  '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '100/3', '-movflags', '+faststart', os.path.join(OUT, 'hotcoin-dot-charge-ai.mp4')], check=True)
print('frames', len(seq), 'loop', round(len(seq) / (100 / 3), 2), 's')
