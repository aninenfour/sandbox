# X weighted length (twitter-text v3 rules): Latin incl. accents = 1, emoji/CJK = 2, any URL = 23.
# X Premium long posts allow 25,000, but Publer only sends them if the post has details.type long_post.
# Usage: python3 social/pt/xlen.py "caption"   (or pipe the caption on stdin)
import re, sys
def xlen(s):
    s = re.sub(r'https?://\S+', 'x' * 23, s)
    n = 0
    for ch in s:
        o = ord(ch)
        if o in (0x200d, 0xfe0f): continue
        n += 1 if (o <= 0x10FF or 0x2000 <= o <= 0x200D or 0x2010 <= o <= 0x201F or 0x2032 <= o <= 0x2037) else 2
    return n
t = sys.argv[1] if len(sys.argv) > 1 else sys.stdin.read()
n = xlen(t); print(n, 'OVER 280: must use long_post' if n > 280 else 'ok')
