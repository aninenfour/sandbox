# Original calm background for the BtcLesson video (56 s): soft electric-piano chords and a warm pad at 72 BPM,
# no drums, no effects. Quiet so the lesson reads first. Output: public/btccycle/lesson.wav (48 kHz stereo).
# Run: python3 scripts/make-btclesson-music.py
import numpy as np, soundfile as sf, os
SR = 48000; DUR = 56.0; BPM = 72; B = 60 / BPM
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(3)

def add(sig, at, pan=0.0, gain=1.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * (1 - max(0, pan)); R[i:i + len(sig)] += sig * (1 + min(0, pan))

def keys(freq, dur, g=0.12):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t / 0.4) + 0.12 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t / 0.2)
    trem = 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    return x * trem * np.minimum(1, t / 0.008) * np.exp(-t / 1.6) * g

def pad(freqs, dur, g=0.05):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for fq in freqs:
        for det in (-0.4, 0.4):
            x += np.sin(2 * np.pi * (fq + det) * t + rng.uniform(0, 6))
    return x * np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 1.5) * g / len(freqs)

def sub(freq, dur, g=0.09):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.minimum(1, t / 0.05) * np.exp(-t / 2.5) * g

# Fmaj7 - Em7 - Dm7 - Cmaj7 (two bars each), gentle broken chords
prog = [(87.31, [174.61, 220.0, 261.63, 329.63]), (82.41, [164.81, 196.0, 246.94, 293.66]),
        (73.42, [146.83, 174.61, 220.0, 261.63]), (65.41, [130.81, 164.81, 196.0, 246.94])]
bar = 4 * B; seg = 2 * bar
k = 0; t0 = 0.0
while t0 < DUR:
    root, tones = prog[k % 4]
    add(pad([x * 2 for x in tones], seg + 1.5), t0, gain=1.0)
    add(sub(root, seg * 0.6), t0)
    for b in range(8):                                   # one note per beat, broken chord up and down
        order = [0, 1, 2, 3, 2, 1, 2, 3][b]
        add(keys(tones[order] * 2, 2.4, 0.10 if b % 4 else 0.13), t0 + b * B, pan=(-0.25 if b % 2 else 0.25))
    t0 += seg; k += 1

mix = np.stack([L, R], 1)
n = np.arange(N)
fade = np.minimum(1, np.minimum(n / (1.5 * SR), (N - n) / (3.0 * SR)))[:, None]
mix = mix * fade
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.5
os.makedirs('public/btccycle', exist_ok=True)
sf.write('public/btccycle/lesson.wav', mix, SR)
print('wrote public/btccycle/lesson.wav')
