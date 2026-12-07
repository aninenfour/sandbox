"""9:16 Reel/Story layout rule (owner feedback, Dec 7: "hero bigger, text low, no empty footer").

One place for the numbers every vertical template uses (1080x1920):
    TOP      = 180   top reserve (status bar / IG header). Logo may sit just below it.
    HERO     = (180, 1350)   the person / photo / art / chart / dot scene fills roughly this band, big.
    TEXT_BASE = 1620  last headline baseline (1600..1640): text is anchored LOW, not mid-frame.
    BOTTOM   = 280   bottom reserve (y 1640..1920) only for the IG/TikTok caption overlay on the Reels tab.
    RIGHT    = 140   right strip (x 940..1080) kept clear below y=RIGHT_FROM for the like/comment buttons.
    GRID45   = (285, 1635)  IG profile-grid 4:5 centre crop; the headline must sit inside it.
4:5 cuts made from a 9:16 master (X / Telegram) use crop45(): a 1350 crop at y=GRID45[0] keeps the low headline.

draw(cover, out) writes the safezones.jpg check image (red = UI reserves, cyan lines = 4:5 grid crop).
"""
from PIL import Image, ImageDraw

W, H = 1080, 1920
TOP = 180
BOTTOM = 280
RIGHT = 140
RIGHT_FROM = 1000
HERO = (180, 1350)
TEXT_BASE = 1620
GRID45 = (285, 1635)
CROP45_Y = GRID45[0]                       # ffmpeg: crop=1080:1350:0:285
CROP45 = f'crop=1080:1350:0:{CROP45_Y}'


def draw(cover, out, half=False):
    im = Image.open(cover).convert('RGBA')
    sx, sy = im.width / W, im.height / H
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    red = dict(fill=(255, 0, 0, 70), outline=(255, 0, 0, 200), width=3)
    d.rectangle([0, 0, im.width, TOP * sy], **red)
    d.rectangle([0, (H - BOTTOM) * sy, im.width, im.height], **red)
    d.rectangle([(W - RIGHT) * sx, RIGHT_FROM * sy, im.width, (H - BOTTOM) * sy], **red)
    for y in GRID45:
        d.line([0, y * sy, im.width, y * sy], fill=(0, 220, 255, 230), width=4)
    d.line([0, TEXT_BASE * sy, im.width, TEXT_BASE * sy], fill=(255, 220, 0, 160), width=2)
    res = Image.alpha_composite(im, ov).convert('RGB')
    if half:
        res = res.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    res.save(out, quality=88)
