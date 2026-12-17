# Recolour the cyan burned-in captions on the kept xQc frames to brand lime (#B8F26A).
import sys, numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
r, g, b = im[..., 0], im[..., 1], im[..., 2]
mx, mn = im.max(-1), im.min(-1)
sat = (mx - mn) / (mx + 1e-6)
# cyan: blue and green both high, red low
cyan = np.clip(((np.minimum(g, b) - r) - 0.12) / 0.25, 0, 1) * np.clip((sat - 0.25) / 0.25, 0, 1) * np.clip((b - 0.25) / 0.2, 0, 1)
lum = 0.2 * r + 0.55 * g + 0.25 * b
lime = np.array([0xB8, 0xF2, 0x6A], np.float32) / 255
tgt = np.clip(lime[None, None, :] * (lum[..., None] / 0.78) ** 0.9, 0, 1)
out = im * (1 - cyan[..., None]) + tgt * cyan[..., None]
Image.fromarray((out * 255).astype(np.uint8)).save(dst)
