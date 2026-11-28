# Original score for "Jazz for your Soul" (numpy/scipy only, no samples, no copyrighted material).
# Late-70s / early-80s smooth jazz-soul feel: FM electric piano (Rhodes-style), fretless bass, soft groove, gated 80s snare,
# a synthesized tenor-ish sax with breath, scoops, bends and vibrato. All notes and the solo are written here.
# Story sync (matches scene.js T): room 3.0, ask 10.4, aim 11.4 (build), BOOM 12.6 = sax solo + full band, logo 16.6, end 19.2.
# Usage: python3 social/dot-jazz/make-music.py -> social/dot-jazz/out/music.wav
import numpy as np, soundfile as sf, pyloudnorm as pyln, os
from scipy import signal

SR = 48000
BPM = 60 / (2.52 / 4)            # 95.24: one bar = 2.52 s, so the BOOM (12.6 s) lands on the downbeat of bar 5
BEAT = 60 / BPM; BAR = 4 * BEAT
T_ROOM, T_ASK, T_AIM, T_BOOM, T_END, DUR = 3.0, 10.4, 11.4, 12.6, 21.6, 24.0
PRE = bool(os.environ.get('PRE_ONLY'))  # only the build-up before the BOOM (for the mix with a supplied track)
N = int(DUR * SR)
rng = np.random.default_rng(80)
mix = np.zeros((N, 2)); rev_send = np.zeros((N, 2))
def note(m): return 440 * 2 ** ((m - 69) / 12)
NM = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
def m(s): return 12 * (int(s[-1]) + 1) + NM[s[:-1]]
def add(buf, t, g=1., pan=0., rev=0.):
    i = int(t * SR)
    if i >= N or i + len(buf) <= 0: return
    if i < 0: buf = buf[-i:]; i = 0
    seg = buf[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    mix[i:i + len(seg), 0] += seg * g * l; mix[i:i + len(seg), 1] += seg * g * r
    if rev: rev_send[i:i + len(seg), 0] += seg * g * rev * l; rev_send[i:i + len(seg), 1] += seg * g * rev * r

# ---------- instruments ----------
def rhodes(midi, dur, vel=1.):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; f = note(midi)
    idx = (1.8 * vel) * np.exp(-t / .35) + .25
    mod = np.sin(2 * np.pi * f * t) * idx
    body = np.sin(2 * np.pi * f * t + mod)
    tine = np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t / .03) * .25 * vel
    env = np.minimum(1, t / .004) * np.exp(-t / 1.6) * np.clip((dur + .25 - t) / .25, 0, 1)
    trem = 1 + .12 * np.sin(2 * np.pi * 4.2 * t)
    return (body + tine) * env * trem * .22 * vel

def chord(names, t, dur, vel=.8, rev=.25):
    for k, nm in enumerate(names): add(rhodes(m(nm), dur, vel * (1 - .06 * k)), t + .012 * k, 1, (-.35 + .7 * k / max(1, len(names) - 1)), rev)

def bass(midi, dur, slide_from=None, vel=1.):
    n = int((dur + .05) * SR); t = np.arange(n) / SR; f1 = note(midi)
    f = np.full(n, f1)
    if slide_from is not None: f0 = note(slide_from); k = np.clip(t / .09, 0, 1); f = f0 * (f1 / f0) ** k
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .35 * np.sin(2 * ph) + .12 * np.sin(3 * ph)
    env = np.minimum(1, t / .012) * np.exp(-t / 1.1) * np.clip((dur - t) / .06, 0, 1)
    b, a = signal.butter(2, 900 / (SR / 2)); return signal.lfilter(b, a, x * env) * .55 * vel

def kick(vel=1.):
    n = int(.4 * SR); t = np.arange(n) / SR
    return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(48 + 95 * np.exp(-t / .03)) / SR) * np.exp(-t / .22)) * vel

def snare80(vel=1.):  # big gated 80s snare: tone + noise into a short bright room that is cut off
    n = int(.42 * SR); t = np.arange(n) / SR
    x = .5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / .05) + rng.standard_normal(n) * np.exp(-t / .09)
    b, a = signal.butter(2, [400 / (SR / 2), 7000 / (SR / 2)], 'band'); x = signal.lfilter(b, a, x)
    ir = rng.standard_normal(int(.3 * SR)) * np.exp(-np.arange(int(.3 * SR)) / SR / .12)
    wet = signal.fftconvolve(x, ir)[:n] * .05
    gate = np.clip((.26 - t) / .03, 0, 1)
    return (x + wet) * gate * .9 * vel

def rim(vel=1.):
    n = int(.08 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 1700 * t) * np.exp(-t / .012) + .4 * rng.standard_normal(n) * np.exp(-t / .006)
    return x * .3 * vel

def hat(vel=1., open_=False):
    n = int((.25 if open_ else .06) * SR); t = np.arange(n) / SR
    b, a = signal.butter(2, 7500 / (SR / 2), 'high')
    return signal.lfilter(b, a, rng.standard_normal(n)) * np.exp(-t / (.09 if open_ else .015)) * .22 * vel

def crash(vel=1.):
    n = int(2.4 * SR); t = np.arange(n) / SR
    b, a = signal.butter(2, 3500 / (SR / 2), 'high')
    return signal.lfilter(b, a, rng.standard_normal(n)) * np.exp(-t / .9) * .35 * vel

def sax(notes, t0):
    """notes: list of (start_beat, midi, dur_beats, scoop_semitones, bend_to (semis) or None, vel). Returns a mono buffer from t0."""
    end = max(s + d for s, _, d, *_ in notes) * BEAT + .8
    n = int(end * SR); t = np.arange(n) / SR
    f = np.zeros(n); amp = np.zeros(n); bright = np.zeros(n)
    for (sb, mi, db, scoop, bend, vel) in notes:
        a, b = int(sb * BEAT * SR), int((sb + db) * BEAT * SR); L = b - a; tt = np.arange(L) / SR
        base = note(mi) * np.ones(L)
        if scoop: base *= 2 ** (-scoop * np.exp(-tt / .06) / 12)                  # scoop up into the note
        if bend is not None: k = np.clip((tt - L / SR * .45) / (L / SR * .4), 0, 1); base *= 2 ** (bend * (k * k * (3 - 2 * k)) / 12)
        vib = 1 + .006 * np.sin(2 * np.pi * 5.6 * tt) * np.clip((tt - .18) / .25, 0, 1)
        f[a:b] = base * vib
        env = np.minimum(1, tt / .035) * np.clip((L / SR - tt) / .05, 0, 1) * (1 + .15 * np.exp(-tt / .08))
        amp[a:b] = np.maximum(amp[a:b], env * vel); bright[a:b] = np.maximum(bright[a:b], (.55 + .45 * np.exp(-tt / .25)) * vel)
    # legato: fill tiny gaps with the previous pitch so glides are smooth
    last = note(notes[0][1])
    for i in range(n):
        if f[i] == 0: f[i] = last
        else: last = f[i]
    amp = signal.lfilter([.01], [1, -.99], amp)  # smooth the envelope
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.zeros(n)
    for k in range(1, 18):
        x += np.sin(k * ph) * (1 / k ** (1.35 - .55 * bright)) * (1 if k % 2 else .7)
    breath = rng.standard_normal(n); bb, ba = signal.butter(2, [1800 / (SR / 2), 5200 / (SR / 2)], 'band'); breath = signal.lfilter(bb, ba, breath)
    x = x * amp + breath * amp * .08 + breath * .03 * (amp > .02) * np.exp(-amp * 3)
    # formants of a tenor sax-ish body
    out = np.zeros(n)
    for fc, q, g in [(520, 3, 1.0), (1250, 4, .7), (2600, 5, .45), (3900, 6, .2)]:
        b, a = signal.iirpeak(fc / (SR / 2), q); out += signal.lfilter(b, a, x) * g
    out = np.tanh(out * 1.8) * .42
    return out

# ---------- arrangement ----------
bar = lambda i: i * BAR
CH = {  # voicings (smooth jazz-soul, D minor centre)
    'Dm9': ['F3', 'A3', 'C4', 'E4'], 'G13': ['F3', 'B3', 'E4', 'A4'], 'Cmaj9': ['E3', 'G3', 'B3', 'D4'],
    'Bbmaj7': ['D3', 'F3', 'A3', 'C4'], 'A7b9': ['G3', 'Db4', 'F4', 'Bb4'], 'Dm11': ['C4', 'F4', 'G4', 'A4']}
ROOT = {'Dm9': 'D2', 'G13': 'G1', 'Cmaj9': 'C2', 'Bbmaj7': 'Bb1', 'A7b9': 'A1', 'Dm11': 'D2'}
prog = ['Dm9', 'G13', 'Cmaj9', 'Bbmaj7', 'A7b9', 'Dm9', 'G13', 'Bbmaj7', 'Dm9', 'G13']
for i, c in enumerate(prog):
    t = bar(i)
    if t >= T_END + .1 or (PRE and t >= T_BOOM - .01): break
    if i == 4:  # bar 4: stop-time stabs while the coins nod (ask), then tension under the aim
        for k in range(3): chord(CH[c], t + k * BEAT, BEAT * .45, .9, .2)
        chord(CH[c], T_AIM, T_BOOM - T_AIM - .12, .55, .35)
        add(bass(m('A1'), T_BOOM - T_AIM - .12, vel=.8), T_AIM)
        continue
    vel = .55 if t < T_ROOM else .75
    chord(CH[c], t, BAR * .95, vel)
    if i in (0, 2, 5, 6): chord(CH[c], t + 2.5 * BEAT, BEAT * 1.2, vel * .7)       # anticipations
    r = m(ROOT[c]); fifth = r + 7
    for (b0, mi, d, sl) in [(0, r, 1.4, r - 2), (1.5, r + 12, .45, None), (2, fifth, 1.4, None), (3.5, r + 10, .45, None)]:
        if t + b0 * BEAT < T_ROOM - .2 and b0 > 0: continue
        add(bass(mi, d * BEAT, sl, .9 if t >= T_ROOM else .6), t + b0 * BEAT)
# final chord under the logo
if not PRE: chord(['D3', 'F3', 'A3', 'C4', 'E4', 'G4'], T_END, 2.4, .7, .5)
if not PRE: add(bass(m('D2'), 2.2, vel=.8), T_END)

# drums: light groove from the room reveal, gated 80s snare after the BOOM
def groove(t0, t1, big=False):
    k = 0
    while True:
        t = t0 + k * BEAT / 2
        if t >= t1 - 1e-3: break
        pos = k % 8
        sw = .045 if k % 2 else 0                 # gentle swing on the off-eighths
        if pos in (0, 5) or (big and pos == 3): add(kick(.9 if big else .7), t)
        if pos in (2, 6): add(snare80(1.0) if big else rim(1.0), t, 1, .05, .35 if big else .1)
        add(hat(.8 if pos % 2 == 0 else .55, open_=(big and pos == 7)), t + sw, 1, .3)
        k += 1
groove(T_ROOM, T_ASK - .05)
for k in range(3): add(kick(.8), bar(4) + k * BEAT); add(snare80(.7), bar(4) + k * BEAT, 1, 0, .3)   # stop-time with the nods
# the build under the aim: snare roll crescendo, riser, then 120 ms of silence before the hit
roll = T_AIM
while roll < T_BOOM - .13:
    kk = (roll - T_AIM) / (T_BOOM - T_AIM); add(rim(.3 + .9 * kk), roll, 1, (-.2 + .4 * kk)); roll += BEAT / (4 + 8 * kk)
rn = int((T_BOOM - T_AIM - .12) * SR); rt = np.arange(rn) / SR
b, a = signal.butter(2, [1500 / (SR / 2), 8000 / (SR / 2)], 'band')
add(signal.lfilter(b, a, rng.standard_normal(rn)) * (rt / rt[-1]) ** 2.2 * .35, T_AIM)
# BOOM: full band hit, crash, then the gated-snare groove under the solo
if not PRE:
    add(kick(1.2), T_BOOM); add(snare80(1.3), T_BOOM, 1, 0, .4); add(crash(1.0), T_BOOM, 1, -.2, .4); add(crash(.7), T_BOOM + .01, 1, .3, .3)
    groove(T_BOOM + BEAT / 2, T_END - .05, big=True)
    add(crash(.6), T_END, 1, .2, .5)

# the solo (written here; D minor pentatonic / dorian over Dm9 - G13 - Bbmaj7), starts exactly on the BOOM
SOLO = [  # (beat, note, beats, scoop, bend, vel)
    (0.0, m('A4'), 1.0, 3, None, 1.0), (1.0, m('C5'), .5, 1, None, .85), (1.5, m('D5'), .5, 0, None, .9),
    (2.0, m('E5'), 1.0, 2, 1, 1.0), (3.0, m('E5'), .25, 0, None, .8), (3.25, m('D5'), .25, 0, None, .8),
    (3.5, m('C5'), .5, 0, None, .85), (4.0, m('A4'), .75, 1, None, .95), (4.75, m('G4'), .25, 0, None, .75),
    (5.0, m('A4'), .5, 0, None, .85), (5.5, m('C5'), .5, 1, None, .9), (6.0, m('D5'), 3.6, 2, None, 1.0),
    (9.6, m('D5'), .6, 0, -5, .7),
]
if not PRE: add(sax(SOLO, T_BOOM), T_BOOM, 1.0, -.05, .45)
# vinyl crackle for the period feel
cr = np.zeros(N); idx = rng.integers(0, N, 900); cr[idx] = rng.uniform(-.5, .5, len(idx)); cr += rng.standard_normal(N) * .004
b, a = signal.butter(2, [800 / (SR / 2), 9000 / (SR / 2)], 'band'); cr = signal.lfilter(b, a, cr)
mix += np.stack([cr, cr], 1) * .5

# room / plate reverb on the send
ir_n = int(2.2 * SR); ir_t = np.arange(ir_n) / SR
ir = rng.standard_normal((ir_n, 2)) * np.exp(-ir_t / .55)[:, None]; ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
mix += np.stack([signal.fftconvolve(rev_send[:, c], ir[:, c])[:N] for c in range(2)], 1) * .6
# warm 80s tone: gentle top roll-off, fade the tail, loudness -14 LUFS, peak -1 dBFS
b, a = signal.butter(1, 12000 / (SR / 2)); mix = signal.lfilter(b, a, mix, axis=0)
fade = np.ones(N); fn = int(1.4 * SR); fade[-fn:] = np.linspace(1, 0, fn) ** 2; mix *= fade[:, None]
meter = pyln.Meter(SR); mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0)
pk = np.abs(mix).max(); lim = 10 ** (-1 / 20)
if pk > lim: mix = np.tanh(mix / pk * 1.2) / np.tanh(1.2) * lim
os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'), exist_ok=True)
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'music-pre.wav' if PRE else 'music.wav')
sf.write(dst, mix.astype(np.float32), SR); print('wrote', dst, f'{DUR:.1f}s', f'{BPM:.2f} BPM')
