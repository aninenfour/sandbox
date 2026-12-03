"""Subset Noto Sans SC (variable) to the characters used by the v2_zh pages.
Usage: python3 ig-news/anniv9/v2_zh/subset_font.py /path/to/NotoSansSC[wght].ttf
Full font: Google Fonts, ofl/notosanssc/NotoSansSC[wght].ttf (SIL OFL 1.1).
Writes static instances (Chromium did not apply the wght axis of the variable subset, so CJK rendered light):
fonts/NotoSansSC-anniv9-{500,700,900}.ttf"""
import sys, string
from pathlib import Path
from fontTools import subset
from fontTools.varLib import instancer
HERE = Path(__file__).parent
chars = set(string.printable) | set('×·■，。：、（）！？“”「」')
for f in HERE.glob('*.html'):
    chars |= set(f.read_text(encoding='utf-8'))
for f in HERE.glob('*.css'):
    chars |= set(f.read_text(encoding='utf-8'))
chars = ''.join(sorted(c for c in chars if c.isprintable()))
opts = subset.Options(); opts.layout_features = ['*']; opts.name_IDs = ['*']; opts.notdef_outline = True
for old in (HERE / 'fonts').glob('NotoSansSC-anniv9-*.ttf'):
    old.unlink()
for wght in (500, 700, 900):
    font = subset.load_font(sys.argv[1], opts)
    s = subset.Subsetter(opts); s.populate(text=chars); s.subset(font)
    font = instancer.instantiateVariableFont(font, {'wght': wght})
    out = HERE / 'fonts' / f'NotoSansSC-anniv9-{wght}.ttf'
    subset.save_font(font, str(out), opts)
    print(out.name, out.stat().st_size, 'bytes,', len(chars), 'chars')
