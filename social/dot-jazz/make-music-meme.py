# Soundtrack with the user-supplied track (NOT original music; kept out of git, the repo is public; see CLAUDE.md).
# Our original build-up (make-music.py PRE_ONLY=1: corridor groove, stop-time nods, roll + riser, silence) up to the BOOM,
# then the supplied track from its first strong onset (0.205 s in the clip) landing exactly on the cut at 12.6 s, fading under the logo.
# Input: out/music-ref.wav (ffmpeg -i <track.mp3> -ac 2 -ar 48000 out/music-ref.wav), out/music-pre.wav. Output: out/music-meme.wav
import numpy as np, soundfile as sf, pyloudnorm as pyln, os
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000
T_BOOM, T_END, DUR, ONSET = 12.6, 21.6, 24.0, .205
pre, _ = sf.read(os.path.join(HERE, 'out', 'music-pre.wav')); ref, sr = sf.read(os.path.join(HERE, 'out', 'music-ref.wav')); assert sr == SR
N = int(DUR * SR); out = np.zeros((N, 2)); out[:min(N, len(pre))] += pre[:N] * .5  # build-up sits about 6 dB under the track so the hit lands
start = int((ONSET - .05) * SR); seg = ref[start:].copy(); fi = int(.008 * SR); seg[:fi] *= np.linspace(0, 1, fi)[:, None]
i0 = int((T_BOOM - .05) * SR); L = min(len(seg), N - i0); out[i0:i0 + L] += seg[:L] * 1.0
t = np.arange(N) / SR; fade = np.clip(1 - (t - (T_END + .6)) / (DUR - (T_END + .6)), 0, 1) ** 1.5; out *= fade[:, None]
meter = pyln.Meter(SR); out = pyln.normalize.loudness(out, meter.integrated_loudness(out), -14.0)
pk = np.abs(out).max(); lim = 10 ** (-1 / 20)
if pk > lim: out = np.tanh(out / pk * 1.2) / np.tanh(1.2) * lim
sf.write(os.path.join(HERE, 'out', 'music-meme.wav'), out.astype(np.float32), SR)
print('wrote out/music-meme.wav', DUR, 's; supplied track covers', round(L / SR, 2), 's from the BOOM')
