# Original 100 BPM score for the BtcCycle chart video (15 s). Low, focused groove while the crosshair sweeps, a soft hit
# when the red shading lands (6.2 s), marker scribbles on the three hand-drawn rings (7.9 s, 8.7 s, 9.6 s), lift at the
# closing pill (12 s). Output: public/btccycle/beat.wav (48 kHz stereo). Run: python3 scripts/make-btccycle-beat.py
import numpy as np, soundfile as sf, os
SR = 48000; DUR = 15.0; BPM = 100; B = 60 / BPM
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(11)

def add(sig, at, pan=0.0, gain=1.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * (1 - max(0, pan)); R[i:i + len(sig)] += sig * (1 + min(0, pan))

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)

def kick(g=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 44 + 110 * np.exp(-t / 0.04); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(2.0 * np.sin(ph) * env(n, 0.001, 0.2)) * g

def hat(g=0.18, d=0.014):
    n = int(0.06 * SR); x = np.diff(np.concatenate([[0], rng.standard_normal(n)]))
    return x * env(n, 0.0005, d) * g

def rim():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1700 * t) * 0.5 + rng.standard_normal(n) * 0.25) * env(n, 0.0005, 0.02) * 0.35

def bass(freq, dur, g=0.32):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    return np.tanh(1.4 * x) * env(n, 0.01, dur * 0.7) * g

def pad(freqs, dur, g=0.06):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for fq in freqs:
        for det in (-0.6, 0.6):
            x += np.sin(2 * np.pi * (fq + det) * t + rng.uniform(0, 6))
    a = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8)
    return x * a * g / len(freqs)

def scribble(dur=0.55):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    x = np.convolve(x, np.ones(6) / 6, mode='same')                 # soft band
    wob = 0.55 + 0.45 * np.sin(2 * np.pi * 9 * t) ** 2               # pen strokes
    return x * wob * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.08) * 0.16

def hit():
    n = int(1.6 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 52 * t) * env(n, 0.002, 0.5) * 0.6 + rng.standard_normal(n) * env(n, 0.001, 0.08) * 0.25
    return np.tanh(x * 1.5)

def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.convolve(rng.standard_normal(n), np.ones(30) / 30, mode='same')
    return x * (t / dur) ** 2 * 0.5

# A minor: Am - F - C - G (one chord per bar of 4 beats)
chords = [(110.0, [220.0, 261.63, 329.63]), (87.31, [174.61, 220.0, 261.63]), (130.81, [261.63, 329.63, 392.0]), (98.0, [196.0, 246.94, 293.66])]
bar = 4 * B
nb = int(DUR / bar) + 1
for i in range(nb):
    root, tri = chords[i % 4]; t0 = i * bar
    add(pad(tri, bar + 0.4), t0, gain=1.0)
    if t0 >= 0.4:
        add(bass(root / 2, bar * 0.45), t0); add(bass(root / 2, bar * 0.3), t0 + 2.5 * B, gain=0.8)
for k in range(int(DUR / B)):
    t = k * B
    if t >= 0.4 and t < 13.6:
        if k % 4 in (0, 2): add(kick(0.9), t)
        if k % 4 == 3: add(rim(), t, pan=0.2)
        add(hat(), t + B / 2, pan=-0.3)
        if k % 2: add(hat(0.1, 0.01), t + 0.75 * B, pan=0.3)

add(riser(1.4), 4.8, gain=0.7)
add(hit(), 6.2, gain=0.9)
for at, pan in ((7.87, -0.2), (8.73, 0.1), (9.6, 0.3)):
    add(scribble(), at, pan=pan)
add(riser(1.0), 11.0, gain=0.5)
add(hit(), 12.0, gain=0.6)

mix = np.stack([L, R], 1)
fade = np.minimum(1, np.minimum(np.arange(N) / (0.05 * SR), (N - np.arange(N)) / (1.2 * SR)))[:, None]
mix = mix * fade
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.85
os.makedirs('public/btccycle', exist_ok=True)
sf.write('public/btccycle/beat.wav', mix, SR)
print('wrote public/btccycle/beat.wav')
