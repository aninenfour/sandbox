# Original score for "Dot Club" (numpy/scipy only, no samples, no copyrighted material).
# 133 BPM four-on-the-floor club groove in F# (F#7 colour), heard muffled "through the wall" until the green light hits:
# then the low-pass opens with a riser and impact, and the logo lands on a bright sting.
# Timing matches scene.js: bar = 4 beats; T_GREEN = bar 7, T_CARD = bar 8, total 9 bars + 0.8 s tail.
# Usage: python3 social/dot-club/make-music.py  -> social/dot-club/out/music.wav
import numpy as np, soundfile as sf, pyloudnorm as pyln, os
from scipy import signal

SR = 48000
BPM = 132.02  # matched to the meme track (measured)
BEAT = 60 / BPM; BAR = 4 * BEAT; STEP = BEAT / 4
T_GREEN, T_CARD = 7 * BAR, 8 * BAR
DUR = 9 * BAR + .8
N = int(DUR * SR)
rng = np.random.default_rng(133)
t_all = np.arange(N) / SR
mix = np.zeros((N, 2))

def add(buf, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N: return
    seg = buf[: N - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i + len(seg), 0] += seg * gain * l * 1.414
    mix[i:i + len(seg), 1] += seg * gain * r * 1.414

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def note(m): return 440 * 2 ** ((m - 69) / 12)

# ---- instruments ----
def kick():
    n = int(.42 * SR); t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / .028); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / .19)
    click = rng.standard_normal(n) * np.exp(-t / .0025) * .35
    return np.tanh(1.6 * (body + click))

def clap():
    n = int(.3 * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    e = sum(np.exp(-np.maximum(t - o, 0) / .007) * (t >= o) for o in (0, .011, .022)) + .6 * np.exp(-t / .09)
    b, a = signal.butter(2, [900 / (SR / 2), 4200 / (SR / 2)], 'band')
    return signal.lfilter(b, a, x * e) * 1.4

def hat(open_=False):
    n = int((.16 if open_ else .05) * SR); t = np.arange(n) / SR
    b, a = signal.butter(2, 7000 / (SR / 2), 'high')
    return signal.lfilter(b, a, rng.standard_normal(n)) * np.exp(-t / (.05 if open_ else .012))

def bass(m, length):
    n = int(length * SR); t = np.arange(n) / SR; f = note(m)
    saw = 2 * ((t * f) % 1) - 1; sub = np.sin(2 * np.pi * f * t)
    x = .35 * sub + .65 * saw
    b, a = signal.butter(2, min(f * 10, 1600) / (SR / 2))
    x = signal.lfilter(b, a, x)
    e = np.minimum(1, t / .004) * np.minimum(1, (length - t) / .02).clip(0, 1)
    return np.tanh(1.8 * x * e)

def stab(ms, length, bright=1.0):
    n = int(length * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.08, 0.08):
            f = note(m + det); x += (2 * ((t * f + rng.random()) % 1) - 1)
    b, a = signal.butter(2, (1200 + 3000 * bright) / (SR / 2))
    return signal.lfilter(b, a, x / len(ms)) * env(n, .003, length * .35)

# ---- arrangement (16-step grid) ----
BASS_STEPS = {2: 0, 6: 0, 7: 0, 10: 0, 14: 0}           # syncopated sub under a four-on-the-floor kick
BASS_ROOT = [42, 42, 40, 37]                           # F#2 F#2 E2 C#2 per bar (F#7 colour); the kick carries the sub
F7 = [54, 58, 61, 64]                                      # F#3 A#3 C#4 E4
groove_end = T_CARD                                        # the groove stops when the logo lands
K, CL = kick(), clap()
nbars = int(np.ceil(groove_end / BAR))
for bar in range(nbars):
    for st in range(16):
        tt = bar * BAR + st * STEP
        if tt >= groove_end - 1e-6: break
        if st % 4 == 0: add(K, tt, .7)
        if st in (4, 12): add(CL, tt, .7, .1)
        if st % 4 == 2: add(hat(True), tt, .22, -.3)
        elif st % 2 == 1: add(hat(), tt, .12, .35)
        if st in BASS_STEPS:
            add(bass(BASS_ROOT[bar % 4], STEP * (1.6 if st in (7, 14) else .9)), tt, .55)
        if st in (3, 11) or (st == 6 and bar % 2):
            add(stab(F7, STEP * 1.6, bright=0.6 if tt < T_GREEN else 1.0), tt, .5, (-.4 if st == 3 else .4))
# fill on the last beat before the green: snare roll
for k in range(8):
    add(CL, T_GREEN - BEAT + k * BEAT / 8, .18 + .05 * k, 0)

# sidechain pump on everything but the kicks happens implicitly by the ducking curve below
duck = np.ones(N)
for bar in range(nbars):
    for q in range(4):
        tt = bar * BAR + q * BEAT
        if tt >= groove_end: break
        i = int(tt * SR); n = int(BEAT * SR); x = np.arange(min(n, N - i)) / SR
        duck[i:i + len(x)] = np.minimum(duck[i:i + len(x)], 1 - .35 * np.exp(-x / .09))

# ---- riser into the green, impact on the green, sting on the logo ----
rn = int((BEAT * 4) * SR); rt = np.arange(rn) / SR
riser = rng.standard_normal(rn) * (rt / rt[-1]) ** 2
b, a = signal.butter(2, [2000 / (SR / 2), 9000 / (SR / 2)], 'band'); riser = signal.lfilter(b, a, riser)
add(riser, T_GREEN - BEAT * 4, .35)
imp_n = int(1.6 * SR); it = np.arange(imp_n) / SR
impact = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-it / .05)) / SR) * np.exp(-it / .5) + rng.standard_normal(imp_n) * np.exp(-it / .25) * .25
add(np.tanh(1.4 * impact), T_GREEN, .8)
# logo sting: a bright F# add9 pluck chord plus a soft sub boom
sting = np.zeros(int(2.6 * SR)); st_t = np.arange(len(sting)) / SR
for i, m in enumerate([66, 70, 73, 78, 80, 85]):           # F#4 A#4 C#5 F#5 G#5 C#6
    f = note(m); d = i * .035
    sting += np.sin(2 * np.pi * f * np.maximum(st_t - d, 0)) * np.exp(-np.maximum(st_t - d, 0) / .9) * (st_t >= d) * (1 - .08 * i)
    sting += .3 * np.sin(4 * np.pi * f * np.maximum(st_t - d, 0)) * np.exp(-np.maximum(st_t - d, 0) / .3) * (st_t >= d)
add(sting / 4, T_CARD + .05, .9)
boom = np.sin(2 * np.pi * 46.25 * st_t) * np.exp(-st_t / .7) * np.minimum(1, st_t / .01)
add(boom, T_CARD, .6)

mix *= duck[:, None] ** .8

# ---- "through the wall" low-pass that opens when the green hits ----
def cutoff(tt):
    if tt < T_GREEN - BEAT: return 1500.0 + 300 * np.sin(tt * .5) ** 2
    k = np.clip((tt - (T_GREEN - BEAT)) / BEAT, 0, 1)
    return float(np.exp(np.log(1800) + (np.log(17000) - np.log(540)) * k ** 2))
out = np.zeros_like(mix); blk = 256
zi = None
for i in range(0, N, blk):
    fc = min(cutoff(i / SR), SR / 2 * .95)
    sos = signal.butter(2, fc / (SR / 2), output='sos')
    if zi is None: zi = np.zeros((sos.shape[0], 2, 2))
    for ch in range(2):
        out[i:i + blk, ch], zi[:, :, ch] = signal.sosfilt(sos, mix[i:i + blk, ch], zi=zi[:, :, ch])
# keep the sub weight when muffled (club through a wall is mostly low end) by blending in a little dry low band
b, a = signal.butter(2, 120 / (SR / 2)); low = signal.lfilter(b, a, mix, axis=0)
muff = np.array([1.0 if (i / SR) < T_GREEN - BEAT else max(0, 1 - ((i / SR) - (T_GREEN - BEAT)) / BEAT) for i in range(0, N, blk)])
out += .1 * low * np.repeat(muff, blk)[:N, None] + .05 * mix * np.repeat(muff, blk)[:N, None]  # a little air leaks through

# simple room reverb (exponential noise IR), more of it while muffled
ir_n = int(1.3 * SR); ir_t = np.arange(ir_n) / SR
ir = rng.standard_normal((ir_n, 2)) * np.exp(-ir_t / .32)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([signal.fftconvolve(out[:, c], ir[:, c])[:N] for c in range(2)], 1)
out = out + .22 * wet

# fade the last 0.3 s, loudness to -14 LUFS, peak at -1 dBFS
fade = np.ones(N); fn = int(.3 * SR); fade[-fn:] = np.linspace(1, 0, fn) ** 2; out *= fade[:, None]
meter = pyln.Meter(SR); out = pyln.normalize.loudness(out, meter.integrated_loudness(out), -14.0)
pk = np.abs(out).max(); lim = 10 ** (-1 / 20)
if pk > lim: out = np.tanh(out / pk * 1.2) / np.tanh(1.2) * lim
os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
dst = os.path.join(os.path.dirname(__file__), 'out', 'music.wav')
sf.write(dst, out.astype(np.float32), SR)
print('wrote', dst, f'{DUR:.2f}s', 'LUFS', round(meter.integrated_loudness(out), 1))
