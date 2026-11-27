# Meme mix for "Dot Club": the reference meme's own track (cut from the user-supplied video, NOT original music,
# kept out of git: out/music-ref.wav) re-timed to our edit, plus our original riser, impact and logo sting.
# CLAUDE.md asks for original music; this file exists because the user asked for the meme's track. The original-score
# alternative is make-music.py. Choose at posting time.
# Input:  social/dot-club/out/music-ref.wav  (ffmpeg -i <meme.mp4> -vn -ac 2 -ar 48000 out/music-ref.wav)
# Output: social/dot-club/out/music-meme.wav
# Grid: 132.02 BPM, first kick of the reference at 0.326 s -> our t = 0. Our edit: green hit at bar 7, logo at bar 8, 9 bars + 0.8 s.
import numpy as np, soundfile as sf, pyloudnorm as pyln, os
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
BPM = 132.02; BEAT = 60 / BPM; BAR = 4 * BEAT
FIRST_KICK = 0.326
T_GREEN, T_CARD = 7 * BAR, 8 * BAR
DUR = 9 * BAR + .8
N = int(DUR * SR)
ref, sr = sf.read(os.path.join(HERE, 'out', 'music-ref.wav'))
assert sr == SR
ref = ref[int(FIRST_KICK * SR):]                       # their first kick lands on our frame 0
bar_n = lambda b: int(round(b * BAR * SR))

def xfade_append(a, b, ms=12):
    n = int(ms / 1000 * SR); w = np.linspace(0, 1, n)[:, None]
    return np.concatenate([a[:-n], a[-n:] * (1 - w) + b[:n] * w, b[n:]])

# bars 0-6 as they are, then bars 3-4 of their loop again (energy is flat), then a tail
song = ref[:bar_n(7)]
for _ in range(1): song = xfade_append(song, ref[bar_n(3):bar_n(5)])
if len(song) < N: song = np.concatenate([song, np.zeros((N - len(song), 2))])
song = song[:N].copy()
t = np.arange(N) / SR
# their track ducks out under the logo: fade over bar 8
fade = np.clip(1 - (t - T_CARD) / (BAR * .9), 0, 1) ** 1.5; song *= fade[:, None]

rng = np.random.default_rng(132)
fx = np.zeros((N, 2))
def add(buf, start, gain=1.0):
    i = int(start * SR); seg = buf[: N - i]
    fx[i:i + len(seg)] += (seg[:, None] if seg.ndim == 1 else seg) * gain
note = lambda m: 440 * 2 ** ((m - 69) / 12)
# riser into the green, impact on the green
rn = int(BEAT * 4 * SR); rt = np.arange(rn) / SR
b, a = signal.butter(2, [2000 / (SR / 2), 9000 / (SR / 2)], 'band')
add(signal.lfilter(b, a, rng.standard_normal(rn) * (rt / rt[-1]) ** 2), T_GREEN - BEAT * 4, .25)
it = np.arange(int(1.6 * SR)) / SR
impact = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-it / .05)) / SR) * np.exp(-it / .5) + rng.standard_normal(len(it)) * np.exp(-it / .25) * .25
add(np.tanh(1.4 * impact), T_GREEN, .55)
# logo sting: bright F# add9 pluck chord + soft sub boom (F# matches the track's centre)
st = np.arange(int(2.6 * SR)) / SR; sting = np.zeros(len(st))
for i, m in enumerate([66, 70, 73, 78, 80, 85]):
    d = i * .035; tt = np.maximum(st - d, 0); f = note(m)
    sting += (np.sin(2 * np.pi * f * tt) * np.exp(-tt / .9) * (1 - .08 * i) + .3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt / .3)) * (st >= d)
add(sting / 4, T_CARD + .05, .9)
add(np.sin(2 * np.pi * 46.25 * st) * np.exp(-st / .7) * np.minimum(1, st / .01), T_CARD, .5)

out = song + fx
end = np.ones(N); fn = int(.3 * SR); end[-fn:] = np.linspace(1, 0, fn) ** 2; out *= end[:, None]
meter = pyln.Meter(SR); out = pyln.normalize.loudness(out, meter.integrated_loudness(out), -14.0)
pk = np.abs(out).max(); lim = 10 ** (-1 / 20)
if pk > lim: out = np.tanh(out / pk * 1.2) / np.tanh(1.2) * lim
sf.write(os.path.join(HERE, 'out', 'music-meme.wav'), out.astype(np.float32), SR)
print('wrote out/music-meme.wav', f'{DUR:.2f}s')
