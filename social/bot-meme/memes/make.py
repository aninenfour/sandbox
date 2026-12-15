# Builds the two meme bases from the images the user supplied:
#  t1000-roi.png : T-1000 polaroid photo replaced by our green ROI card (perspective-warped, thumb kept on top)
#  anime-clean.png : hiding-girl meme upscaled 4x with the old labels inpainted out (new labels are drawn in the video/still)
import sys, numpy as np, cv2
from PIL import Image, ImageFilter
t1000, anime, card, outdir = sys.argv[1:5]
# --- T-1000
base = np.asarray(Image.open(t1000).convert('RGB')).astype(np.float32)
c = np.asarray(Image.open(card).convert('RGB')).astype(np.float32)
src = np.float32([[0, 0], [600, 0], [600, 610], [0, 610]])
dst = np.float32([[770.7, 159.3], [955.0, 147.3], [963.7, 335.3], [779.3, 347.3]])
M = cv2.getPerspectiveTransform(src, dst)
warp = cv2.warpPerspective(c, M, (1200, 600), flags=cv2.INTER_AREA)
mask = cv2.warpPerspective(np.ones((610, 600), np.float32), M, (1200, 600))
r, g, b = base[..., 0], base[..., 1], base[..., 2]
skin = (r > 140) & (r - b > 35) & (r > g) & (np.arange(600)[:, None] > 334) & (np.arange(1200)[None, :] > 895)
skin = cv2.dilate(skin.astype(np.uint8), np.ones((3, 3))).astype(np.float32)
skin = cv2.GaussianBlur(skin, (5, 5), 0)
m = cv2.GaussianBlur(mask, (3, 3), 0) * (1 - skin)
warp = cv2.GaussianBlur(warp, (3, 3), 0.8) * 0.92 + 8  # match the soft film look
out = base * (1 - m[..., None]) + warp * m[..., None]
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f'{outdir}/t1000-roi.png')
# --- anime: upscale then inpaint label rects (orig coords x 5-89 y 54-81, x 115-208 y 147-175)
im = Image.open(anime).convert('RGB').resize((960, 1024), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
a = np.asarray(im).copy()
mk = np.zeros(a.shape[:2], np.uint8)
lum = a.mean(-1)
for k, (x0, y0, x1, y1) in enumerate([(5, 52, 90, 83), (113, 145, 210, 177)]):
    X0, Y0, X1, Y1 = x0 * 4, y0 * 4, x1 * 4, y1 * 4
    # top label sits on a white wall: only the dark letters need removing; the lower one also has a white halo over the dress
    sub = (lum[Y0:Y1, X0:X1] < 120) if k == 0 else ((lum[Y0:Y1, X0:X1] < 110) | (lum[Y0:Y1, X0:X1] > 225))
    mk[Y0:Y1, X0:X1] = sub.astype(np.uint8) * 255
mk = cv2.dilate(mk, np.ones((7, 7), np.uint8))
res = cv2.inpaint(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), mk, 9, cv2.INPAINT_TELEA)
Image.fromarray(cv2.cvtColor(res, cv2.COLOR_BGR2RGB)).save(f'{outdir}/anime-clean.png')
print('ok')
