# Sound bed for TextCutUnveil v2 (14.9 s @30fps timeline). Keeps the team's own text match cut audio (their ticks and
# final hit), reuses one of their ticks for the photo burst, and adds original synth parts: a soft air swell under the
# intro, a warm pad under the outro, and a low hit with a short shimmer at the logo reveal. No outside music.
# Needs public/textcut/cut.mp4 (the team's cut). Output: public/textcut/mix.wav (48 kHz stereo).
# Run: python3 scripts/make-textcut-audio.py
import numpy as np, soundfile as sf, subprocess, os

SR = 48000; FPS = 30
INTRO, CUT1, BURST, HOLD, OUTRO = 100, 119, 54, 25, 150
TOTAL = INTRO + CUT1 + BURST + HOLD + OUTRO
N = int(TOTAL / FPS * SR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(9)

def add(sig, at, gain=1.0, pan=0.0):
    if sig.ndim == 1: sig = np.stack([sig, sig], 1)
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig[:, 0] * (1 - max(0, pan)); R[i:i + len(sig)] += sig[:, 1] * (1 + min(0, pan))

def lowpass(x, a):
    y = np.zeros_like(x); s = 0.0
    for k in range(len(x)):
        s += a * (x[k] - s); y[k] = s
    return y

# the team's audio
raw = subprocess.run(['/usr/bin/ffmpeg', '-loglevel', 'error', '-i', 'public/textcut/cut.mp4', '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True, check=True).stdout
cut = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(float)
s1 = int(CUT1 / FPS * SR)
add(cut[:s1], INTRO / FPS)                                     # cards 1..119 with their ticks
tick = cut[int(2.4667 * SR): int(2.5667 * SR)].copy()          # one of their ticks
tick *= np.minimum(1, (len(tick) - np.arange(len(tick)))[:, None] / (0.01 * SR))
for k in range(BURST // 3):                                    # one tick per photo
    add(tick, (INTRO + CUT1 + k * 3) / FPS, gain=1.0, pan=(0.15 if k % 2 else -0.15))
add(cut[s1:], (INTRO + CUT1 + BURST) / FPS)                    # their final hold + hit

# intro: soft filtered-air swell rising into the first card
d = INTRO / FPS + 0.15; n = int(d * SR); t = np.arange(n) / SR
air = lowpass(rng.standard_normal(n), 0.03) * 6
env = (t / d) ** 2.2 * np.minimum(1, (d - t) / 0.08)
tone = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (220.0, 277.18, 329.63)) / 3
add(np.stack([air * env * 0.05 + tone * env * 0.03, lowpass(rng.standard_normal(n), 0.03) * 6 * env * 0.05 + tone * env * 0.03], 1), 0)
# highlighter hops in the question (stocks, gold, crypto, one account?) use their tick
for k, fr in enumerate((12, 22, 32, 46)):
    add(tick, fr / FPS, gain=0.8, pan=(-0.2, 0.2, -0.1, 0.0)[k])

# outro: warm pad, low hit at the logo, shimmer
o0 = (INTRO + CUT1 + BURST + HOLD) / FPS
d = OUTRO / FPS; n = int(d * SR); t = np.arange(n) / SR
pad = np.zeros(n)
for f in (110.0, 164.81, 220.0, 277.18, 329.63):
    for det in (-0.5, 0.5):
        pad += np.sin(2 * np.pi * (f + det) * t + rng.uniform(0, 6))
pad *= np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.6) * 0.012
add(pad, o0)
hit_t = o0 + 36 / FPS                                   # lime swipe on the answer box
n = int(2.5 * SR); t = np.arange(n) / SR
boom = np.sin(2 * np.pi * (48 + 30 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.7) * np.minimum(1, t / 0.004)
add(boom * 0.22, hit_t)
n = int(1.6 * SR); t = np.arange(n) / SR
shim = sum(np.sin(2 * np.pi * f * t) for f in (1318.5, 1760.0, 2637.0)) / 3 * np.exp(-t / 0.5) * np.minimum(1, t / 0.02)
add(shim * 0.02, hit_t + 0.02, pan=0.2)

add(tick, o0 + 78 / FPS, gain=0.7)                     # highlighter on 'One account.'
mix = np.stack([L, R], 1)
n = np.arange(N)
mix *= np.minimum(1, (N - n) / (0.8 * SR))[:, None]
peak = np.max(np.abs(mix)); mix = mix / peak * 0.89 if peak > 0.89 else mix
os.makedirs('public/textcut', exist_ok=True)
sf.write('public/textcut/mix.wav', mix.astype(np.float32), SR)
print('wrote public/textcut/mix.wav', round(N / SR, 2), 's, peak', round(float(np.max(np.abs(mix))), 3))
