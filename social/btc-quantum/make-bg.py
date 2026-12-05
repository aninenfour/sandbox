# Faint halftone bitcoin coin for the background of the post-quantum post (white data-post style).
# Source photo: Unsplash iGYiBhdNTpE (gold bitcoin, Andre Francois McKenzie), downloaded to hotcoin-tradfi/public/textcut/p06.jpg.
# Run: python3 social/btc-quantum/make-bg.py
import numpy as np, subprocess
S = 1100
raw = subprocess.run(['/usr/bin/ffmpeg', '-loglevel', 'error', '-i', 'hotcoin-tradfi/public/textcut/p06.jpg', '-vf', f'scale={S}:{S}',
                      '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
L = np.frombuffer(raw, np.uint8).reshape(S, S).astype(float) / 255
lo, hi = np.percentile(L, [3, 97]); L = np.clip((L - lo) / (hi - lo), 0, 1) ** 2.4
yy, xx = np.mgrid[0:S, 0:S].astype(float); cell = 11.0
u = (xx + yy) / np.sqrt(2); v = (xx - yy) / np.sqrt(2)
du = u - (np.floor(u / cell) + .5) * cell; dv = v - (np.floor(v / cell) + .5) * cell
r = cell * .7 * np.sqrt(np.clip(L, 0, 1))          # bright parts of the coin become dots
m = np.clip(r - np.sqrt(du ** 2 + dv ** 2) + .6, 0, 1)
a = (m * 255).astype(np.uint8)                       # alpha mask, dots coloured in CSS via mask-image
rgba = np.dstack([np.full_like(a, 23), np.full_like(a, 168), np.full_like(a, 107), a])
subprocess.run(['/usr/bin/ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{S}x{S}', '-i', '-',
                'social/btc-quantum/bg-btc.png'], input=rgba.tobytes(), check=True)
print('ok')
