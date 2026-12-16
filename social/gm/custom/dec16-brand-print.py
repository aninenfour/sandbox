"""Dec 16 GM, branded-object set (1:1). Backgrounds: fal google/nano-banana-3 with BLANK objects (no text/logos),
inbox/dec16-brand/{flatlay,cup,cap}.jpg + inbox/dec15-meme/cat.jpg. The OFFICIAL Hotcoin artwork
(hotcoin-tradfi/public/brand/logo-official-white.png, symbol-official-white.png) is printed onto the objects here:
cylinder warp for curved surfaces, light + texture taken from the surface so it reads as a real print. Never AI-drawn.
Run: python3 social/gm/custom/dec16-brand-print.py  -> social/gm/out/dec16/brand-<name>.jpg (2048px) + -1080.jpg
"""
import os
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
GM = os.path.dirname(HERE)
BRAND = os.path.join(GM, '../../hotcoin-tradfi/public/brand')
OUT = os.path.join(GM, 'out/dec16'); os.makedirs(OUT, exist_ok=True)
WORD = Image.open(os.path.join(BRAND, 'logo-official-white.png')).convert('RGBA')
SYM = Image.open(os.path.join(BRAND, 'symbol-official-white.png')).convert('RGBA')


def cyl(img, radius):
    """Wrap a flat logo around a vertical cylinder of `radius` px, seen head-on."""
    a = np.asarray(img).astype(float); h, w = a.shape[:2]
    tmax = (w / 2) / radius; ow = int(2 * radius * np.sin(tmax))
    xs = np.arange(ow) - ow / 2
    th = np.arcsin(np.clip(xs / radius, -1, 1)); src = np.clip((radius * th + w / 2).astype(int), 0, w - 1)
    out = a[:, src].copy(); out[..., 3] *= np.cos(th)[None, :] ** 0.25  # fade slightly toward the sides
    return Image.fromarray(out.astype(np.uint8))


def print_on(bg, logo, cx, cy, width, radius=None, opacity=.93, ink=(236, 236, 232), keep_dot=True):
    logo = logo.resize((width, round(logo.height * width / logo.width)), Image.LANCZOS)
    if radius: logo = cyl(logo, radius)
    logo = logo.filter(ImageFilter.GaussianBlur(.7))
    lw, lh = logo.size; x0, y0 = int(cx - lw / 2), int(cy - lh / 2)
    base = np.asarray(bg).astype(float)
    reg = base[y0:y0 + lh, x0:x0 + lw]
    L = reg.mean(2)
    Ls = np.asarray(Image.fromarray(L.astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(float) + 1
    Lt = np.asarray(Image.fromarray(L.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))).astype(float) + 1
    light = np.clip((Ls / np.median(Ls)) ** .6, .6, 1.15)          # broad light falloff across the surface
    tex = np.clip(Lt / Ls, .86, 1.14)                               # fabric / paper grain
    k = (light * tex)[..., None]
    la = np.asarray(logo).astype(float)
    col = la[..., :3] / 255.0
    green = (col[..., 1] > col[..., 0] + .15)[..., None]            # the official green dot keeps its colour
    inkc = np.where(green & keep_dot, col * 255, np.array(ink, float)[None, None, :])
    printed = np.clip(inkc * k, 0, 255)
    alpha = (la[..., 3:4] / 255.0) * opacity
    base[y0:y0 + lh, x0:x0 + lw] = reg * (1 - alpha) + printed * alpha
    return Image.fromarray(base.astype(np.uint8))


def save(img, name):
    img.save(os.path.join(OUT, f'brand-{name}.jpg'), quality=94)
    img.resize((1080, 1080), Image.LANCZOS).save(os.path.join(OUT, f'brand-{name}-1080.jpg'), quality=92)
    print('ok', name)


if __name__ == '__main__':
  IN = os.path.join(GM, 'inbox/dec16-brand')
  # flat black card (x 1236-1879, y ~1201-1843): full wordmark, like a business card
  save(print_on(Image.open(f'{IN}/flatlay.jpg').convert('RGB'), WORD, 1558, 1525, 470), 'flatlay')
  # coffee sleeve (x ~660-1395, y ~838-1410, centre x ~1027): wordmark wrapped round the cup
  save(print_on(Image.open(f'{IN}/cup.jpg').convert('RGB'), WORD, 1027, 1118, 440, radius=360), 'cup')
  # cap front panel (centre ~1025, 455): symbol only, curved
  save(print_on(Image.open(f'{IN}/cap.jpg').convert('RGB'), SYM, 1025, 452, 150, radius=260), 'cap')
  # cat hoodie, chest right of the drawstrings (viewer's view), above the paw: symbol only
  save(print_on(Image.open(os.path.join(GM, 'inbox/dec15-meme/cat.jpg')).convert('RGB'), SYM, 1255, 1090, 100, radius=420, opacity=.9), 'cat')
