"""Build review_contact.jpg from the drafts (PIL)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
D = Path(__file__).parent / 'drafts'
F = Path(__file__).parent.parent / 'assets' / 'fonts'
W, PAD = 2400, 40
bg = (18, 19, 19)
def font(sz): 
    f = ImageFont.truetype(str(F / 'Archivo.ttf'), sz)
    try: f.set_variation_by_name('Bold')
    except Exception: pass
    return f
rows = [
    ('A  16:9 poster (1600x900): event, prize pool, 3 steps, end date', ['A_event_16x9.jpg'], 620),
    ('B  1:1 poster (1080x1080): ambassador + slogan          D  animation 1080x1080, 9 s: frames 0 s / 4.6 s / 9 s', ['B_ambassador_1x1.jpg', 'D_counter_frame0.jpg', 'D_counter_mid.jpg', 'D_counter_end.jpg'], 560),
    ('C  carousel 4 x 1080x1350: 9 years of Hotcoin, CTA on slide 4', ['C_carousel_%d.jpg' % i for i in range(1, 5)], 700),
]
H = PAD + sum(70 + h + PAD for _, _, h in rows)
sheet = Image.new('RGB', (W, H), bg)
d = ImageDraw.Draw(sheet)
y = PAD
for label, files, h in rows:
    d.text((PAD, y), label, fill=(151, 231, 99), font=font(34))
    y += 70
    x = PAD
    for f in files:
        im = Image.open(D / f).convert('RGB')
        w = round(im.width * h / im.height)
        sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))
        x += w + 24
    y += h + PAD
sheet.save(Path(__file__).parent / 'review_contact.jpg', quality=88)
print('review_contact.jpg', sheet.size)
