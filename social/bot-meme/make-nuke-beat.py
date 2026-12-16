# Original score for the "bot trying to stop me" meme (12.4 s): soft tense pulse + rising ticks while leverage climbs,
# impact on the explosion (8.13 s), a falling "liquidated" tone, then a clean chime on the white end card (9.4 s).
# Kept quiet on purpose (peaks about -4 dBFS). Usage: make-nuke-beat.py <out.wav>
import sys, numpy as np, soundfile as sf
SR = 48000; DUR = 12.4; N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(11)
BOOM, LIQ, END = 244 / 30, 257 / 30, 281 / 30

def add(sig, at, pan=0.0, gain=1.0):
    i = int(at * SR); sig = sig[: max(0, N - i)] * gain
    L[i:i + len(sig)] += sig * (1 - max(0, pan)); R[i:i + len(sig)] += sig * (1 + min(0, pan))
def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def kick(g):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 45 + 90 * np.exp(-t / 0.03)
    return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12)) * g
def tone(f, dur, g, a=0.005, d=None):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env(n, a, d or dur * 0.5) * g

# tension: heartbeat pulse that speeds up, plus a low drone and soft ticks
t = 0.0
while t < BOOM - 0.1:
    k = t / BOOM; add(kick(0.28 + 0.25 * k), t); add(kick(0.16 + 0.15 * k), t + 0.16)
    t += 0.78 - 0.4 * k
n = int(BOOM * SR); tt = np.arange(n) / SR
drone = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt)) * (0.05 + 0.08 * tt / BOOM)
riser = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (tt / BOOM * 2.2)) / SR) * (tt / BOOM) ** 2.5 * 0.09
add(drone + riser, 0)
t = 0.4
while t < BOOM - 0.05:
    m = int(0.01 * SR); add(np.sin(2 * np.pi * 1800 * np.arange(m) / SR) * env(m, 0.0005, 0.004) * 0.1, t, pan=0.25)
    t += 0.36 * (1 - t / BOOM) + 0.07
# leverage step blips (match nuke.mjs steps)
for f0, fr in [(440, 40), (494, 70), (554, 100), (622, 130), (698, 170), (784, 205)]:
    add(tone(f0, 0.18, 0.09, d=0.06), fr / 30, pan=-0.2)
# impact
n = int(2.0 * SR); tt = np.arange(n) / SR
boom = np.tanh(1.4 * np.sin(2 * np.pi * (34 + 50 * np.exp(-tt / 0.09)) * tt) * np.exp(-tt / 0.6)) * 0.7
noise = np.convolve(rng.standard_normal(n), np.ones(40) / 40, 'same') * np.exp(-tt / 0.35) * 0.5
add(boom + noise, BOOM)
# liquidated: falling tone
n = int(0.8 * SR); tt = np.arange(n) / SR
add(np.sin(2 * np.pi * np.cumsum(330 * 2 ** (-tt * 1.6)) / SR) * env(n, 0.01, 0.35) * 0.18, LIQ)
# end card: clean chime chord + soft pad
for f0, dt in [(523.25, 0), (659.25, 0.07), (783.99, 0.14), (1046.5, 0.21)]:
    add(tone(f0, 2.2, 0.09, a=0.004, d=0.9), END + dt, pan=0.15 if f0 > 700 else -0.15)
n = int((DUR - END) * SR); tt = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * f * tt) for f in (261.63, 329.63, 392.0)) / 3 * np.minimum(1, tt / 0.5) * np.minimum(1, (DUR - END - tt) / 0.8) * 0.07
add(pad, END)
add(tone(1568, 1.2, 0.05, d=0.5), END + 1.6 + 0.4)  # second phrase sparkle
st = np.stack([L, R], 1); st *= 10 ** (-4 / 20) / np.max(np.abs(st))
sf.write(sys.argv[1], st.astype(np.float32), SR); print('beat ok')
