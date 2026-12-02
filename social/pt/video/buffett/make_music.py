# Original music for the Buffett tribute (generated, no samples): slow piano-like arpeggio over a soft pad, 32 s, gentle fade.
import numpy as np, soundfile as sf
SR = 44100; DUR = 32
t = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t)
def note(f, start, length, amp):
    i0 = int(start * SR); n = int(length * SR); tt = np.arange(n) / SR
    env = np.exp(-tt * 2.2) * (1 - np.exp(-tt * 80))
    w = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.6 for k in (1, 2, 3, 4))
    seg = out[i0:i0 + n]; seg += amp * env[:len(seg)] * w[:len(seg)]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 52, 55, 60], [55, 59, 62, 67]]  # Am F C G
beat = 0.75
for bar in range(10):
    ch = prog[bar % 4]
    for k in range(4):
        st = bar * 4 * beat * 0.8 + k * beat * 0.8
        if st < DUR - 2: note(hz(ch[k] + 12), st, 3.0, 0.16)
    st = bar * 4 * beat * 0.8
    for m in ch[:3]:
        i0 = int(st * SR); n = int(3.2 * SR); tt = np.arange(n) / SR
        env = np.sin(np.pi * np.clip(tt / 3.2, 0, 1)) ** 2
        seg = out[i0:i0 + n]; seg += 0.05 * env[:len(seg)] * np.sin(2 * np.pi * hz(m) * tt[:len(seg)])
fade = np.ones_like(t); fade[-int(3 * SR):] = np.linspace(1, 0, int(3 * SR)); fade[:int(.5 * SR)] = np.linspace(0, 1, int(.5 * SR))
out = out * fade; out /= np.abs(out).max() * 1.25
sf.write('music.wav', np.stack([out, out], 1), SR)
print('ok')
