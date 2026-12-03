"""Build review_contact_v2_zh.jpg from drafts_v2_zh (Simplified Chinese versions) (PIL; D frames pulled from the MP4 with ffmpeg)."""
from pathlib import Path
import subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).parent
D = HERE.parent / 'drafts_v2_zh'
F = HERE.parent.parent / 'assets' / 'fonts'
W, PAD = 2400, 40
def font(sz):
    f = ImageFont.truetype(str(F / 'Archivo.ttf'), sz)
    try: f.set_variation_by_name('Bold')
    except Exception: pass
    return f
tmp = Path(tempfile.mkdtemp())
for name, t in [('dend.jpg', 9.4)]:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', str(D / 'D_counter_1x1.mp4'), '-frames:v', '1', '-q:v', '2', str(tmp / name)], check=True)
rows = [
    ('ZH  A  Fri Dec 4  16:9 1600x900  event: stadium night + LED scoreboard  (pose: 2006 double fist)', [D / 'A_event_16x9.jpg'], 640),
    ('ZH  B  Sat Dec 5  1:1  luxe chrome magazine cover (OK sign)        D  Mon Dec 7  9.5 s MP4: frame 0 / 4.8 s / end (2005 ball on shoulder)',
     [D / 'B_ambassador_1x1.jpg', D / 'D_counter_frame0.jpg', D / 'D_counter_mid.jpg', tmp / 'dend.jpg'], 560),
    ('ZH  C  Sun Dec 6  carousel 4 x 1080x1350  Legend-style timeline (cover: 1998 ball under arm, slide 4: 2003 ball in both hands)',
     [D / ('C_carousel_%d.jpg' % i) for i in range(1, 5)], 700),
]
H = PAD + sum(70 + h + PAD for _, _, h in rows)
sheet = Image.new('RGB', (W, H), (18, 19, 19))
d = ImageDraw.Draw(sheet)
y = PAD
for label, files, h in rows:
    d.text((PAD, y), label, fill=(151, 231, 99), font=font(30))
    y += 70
    x = PAD
    for f in files:
        im = Image.open(f).convert('RGB')
        w = round(im.width * h / im.height)
        sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y))
        x += w + 24
    y += h + PAD
out = HERE.parent / 'review_contact_v2_zh.jpg'
sheet.save(out, quality=88)
print(out.name, sheet.size)
