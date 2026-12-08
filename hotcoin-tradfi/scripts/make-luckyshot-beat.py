# Original bed for LuckyShot: stadium air + referee whistle, ticks as each prize card passes centre,
# a light groove, kick thud + net swish + crowd roar on the goal, chimes as tasks tick, bass hit on the finale.
# Mirrors TL / pAt in src/luckyshot/LuckyShot.tsx.
import numpy as np, soundfile as sf, os
SR, FPS = 48000, 30
TL = dict(spin1=84, r1=128, r1e=146, r2=190, r2e=208, spin2=262, spin2e=330, press=338, kick=346, hit=366, tasks=400, cta=540, end=660)
N = int(TL['end'] / FPS * SR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(11)
def add(x, at, pan=0.0, g=1.0):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i] * g
    L[i:i + len(x)] += x * (1 - max(0, pan)); R[i:i + len(x)] += x * (1 + min(0, pan))
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, k):  # one-pole lowpass, k in (0,1)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
c01 = lambda x: max(0.0, min(1.0, x))
io = lambda x: (4 * c01(x) ** 3 if c01(x) < .5 else 1 - (-2 * c01(x) + 2) ** 3 / 2)
out = lambda x: 1 - (1 - c01(x)) ** 4
def pAt(f):
    T = TL
    if f < T['spin1']: return -14 + 14 * out(f / T['spin1'])
    if f < T['r1']: return 0
    if f < T['r1e']: return io((f - T['r1']) / (T['r1e'] - T['r1']))
    if f < T['r2']: return 1
    if f < T['r2e']: return 1 + io((f - T['r2']) / (T['r2e'] - T['r2']))
    if f < T['spin2']: return 2
    if f < T['spin2e']: return 2 + 10 * io((f - T['spin2']) / (T['spin2e'] - T['spin2']))
    if f < T['cta']: return 12
    return 12 + (f - T['cta']) / 40
s = lambda fr: fr / FPS

# stadium air: filtered noise bed, ducked under the task panel
n = N; air = lp(rng.standard_normal(n), 0.02) * 0.9
shape = np.ones(n); t = np.arange(n) / SR
shape *= np.interp(t, [0, 0.4, s(TL['tasks']), s(TL['tasks']) + .5, s(TL['cta']), s(TL['cta']) + .6, s(TL['end'])], [0.5, 1, 1, .35, .35, 1, .8])
add(air * shape * 0.22, 0)
# referee whistle at the top
m = int(0.55 * SR); tt = np.arange(m) / SR
wh = np.sin(2 * np.pi * 2900 * tt + (60 / 34) * np.sin(2 * np.pi * 34 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * tt))
add(wh * np.minimum(1, tt / 0.01) * np.minimum(1, (tt[-1] - tt) / 0.06) * 0.11, 0.02)
# ticks each time a card crosses centre
prev = pAt(0)
for fr in range(1, TL['end']):
    v = pAt(fr)
    for k in range(int(np.floor(prev)) + 1, int(np.floor(v)) + 1):
        m = int(0.03 * SR); tt = np.arange(m) / SR
        add(np.sin(2 * np.pi * (1500 + (k % 5) * 110) * tt) * env(m, 0.0005, 0.007) * 0.3, s(fr), pan=(-0.25 if k % 2 else 0.25))
    prev = v
# landing chimes on the three grand prizes
for fr in (TL['spin1'], TL['r1e'], TL['r2e']):
    m = int(1.4 * SR); tt = np.arange(m) / SR
    add(sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1318.5, 1), (1975.5, .5), (2637, .25)]) * env(m, 0.002, 0.35) * 0.16, s(fr))
    add(np.tanh(np.sin(2 * np.pi * (42 + 60 * np.exp(-tt / 0.05)) * tt) * np.exp(-tt / 0.35) * 1.5) * 0.45, s(fr))
# groove 0 .. tasks end (120 bpm), with a fill into the kick
B = 0.5
for k in range(int(s(TL['cta']) / B)):
    a = 0.6 + k * B
    if a > s(TL['press']) - 0.1 and a < s(TL['tasks']): continue
    m = int(0.3 * SR); tt = np.arange(m) / SR
    add(np.sin(2 * np.pi * (48 + 80 * np.exp(-tt / 0.03)) * tt) * env(m, 0.002, 0.12) * 0.5, a)
    hh = int(0.04 * SR); add(np.diff(np.concatenate([[0], rng.standard_normal(hh)])) * env(hh, 0.001, 0.01) * 0.07, a + B / 2, pan=0.3)
    if k % 2 == 1:
        sn = int(0.18 * SR); add(lp(rng.standard_normal(sn), 0.35) * env(sn, 0.001, 0.05) * 0.18, a)
chords = [[220, 277.2, 329.6], [246.9, 311.1, 370], [196, 246.9, 293.7], [220, 277.2, 329.6]]
for j, a in enumerate(np.arange(0.6, s(TL['end']), 2.0)):
    m = int(2.2 * SR); tt = np.arange(m) / SR
    sg = sum(np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) for f in chords[j % 4]) / 6
    add(sg * np.minimum(1, tt / 0.3) * np.minimum(1, (m / SR - tt) / 0.5) * 0.11, a)
# build into the kick
m = int(s(TL['kick'] - TL['spin2']) * SR); tt = np.arange(m) / SR; x = tt / tt[-1]
add((lp(rng.standard_normal(m), 0.25) * 0.5 + np.sin(2 * np.pi * np.cumsum(180 * 2 ** (x * 2)) / SR) * 0.2) * x ** 2.5 * 0.25, s(TL['spin2']))
# button click + kick thud
m = int(0.05 * SR); tt = np.arange(m) / SR
add(np.sin(2 * np.pi * 2400 * tt) * env(m, 0.0005, 0.01) * 0.25, s(TL['press']))
m = int(0.5 * SR); tt = np.arange(m) / SR
add(np.tanh(np.sin(2 * np.pi * (55 + 120 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.12) * 2.2) * 0.75, s(TL['kick']))
add(lp(rng.standard_normal(m), 0.5) * env(m, 0.001, 0.02) * 0.35, s(TL['kick']))
# whoosh in flight
m = int(s(TL['hit'] - TL['kick']) * SR); tt = np.arange(m) / SR
add(lp(rng.standard_normal(m), 0.18) * np.sin(np.pi * tt / tt[-1]) ** 2 * 0.5, s(TL['kick']), pan=0.1)
# goal: net swish, bass drop, crowd roar
m = int(0.4 * SR); add(lp(rng.standard_normal(m), 0.6) * env(m, 0.005, 0.12) * 0.3, s(TL['hit']))
m = int(1.6 * SR); tt = np.arange(m) / SR
add(np.tanh(np.sin(2 * np.pi * (36 + 70 * np.exp(-tt / 0.06)) * tt) * np.exp(-tt / 0.6) * 1.8) * 0.8, s(TL['hit']))
m = int(2.6 * SR); tt = np.arange(m) / SR
roar = lp(rng.standard_normal(m), 0.06) * 2.2 + lp(rng.standard_normal(m), 0.15) * 0.8
add(roar * np.minimum(1, tt / 0.15) * np.exp(-tt / 1.1) * 0.28, s(TL['hit']), pan=-0.1)
add(lp(rng.standard_normal(m), 0.06) * 2.0 * np.minimum(1, tt / 0.2) * np.exp(-tt / 1.0) * 0.24, s(TL['hit']) + 0.03, pan=0.2)
m = int(1.4 * SR); tt = np.arange(m) / SR
add(sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(880, 1), (1318.5, .7), (1760, .4)]) * env(m, 0.002, 0.45) * 0.18, s(TL['hit']))
# task panel: soft pad + a chime per completed task (t = done(k)+4 ... matches Tasks)
m = int(s(TL['cta'] - TL['tasks']) * SR); tt = np.arange(m) / SR
pad = sum(np.sin(2 * np.pi * f * tt) for f in [220, 329.6, 440, 554.4]) / 4
add(pad * np.minimum(1, tt / 0.5) * np.minimum(1, (tt[-1] - tt) / 0.5) * 0.12, s(TL['tasks']))
for k in range(4):
    fr = TL['tasks'] + 34 + k * 20 + 4
    m = int(0.8 * SR); tt = np.arange(m) / SR
    base = [659.3, 740, 830.6, 987.8][k]
    add((np.sin(2 * np.pi * base * tt) + 0.5 * np.sin(2 * np.pi * base * 2 * tt)) * env(m, 0.002, 0.18) * 0.2, s(fr), pan=(-0.2 + k * 0.13))
for k in range(int(s(TL['cta'] - TL['tasks']) / B)):
    a = s(TL['tasks']) + 0.4 + k * B
    hh = int(0.04 * SR); add(np.diff(np.concatenate([[0], rng.standard_normal(hh)])) * env(hh, 0.001, 0.01) * 0.06, a + B / 2, pan=0.3)
# finale: bass hit, groove back, whistle-free tail
at = s(TL['cta'])
m = int(2.0 * SR); tt = np.arange(m) / SR
add(np.tanh(np.sin(2 * np.pi * (40 + 70 * np.exp(-tt / 0.06)) * tt) * np.exp(-tt / 0.5) * 1.6) * 0.75, at)
add(sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1046.5, 1), (1568, .6), (2093, .35)]) * env(m, 0.002, 0.5) * 0.2, at)
for k in range(int((s(TL['end']) - at - 0.6) / B)):
    a = at + 0.5 + k * B; mm = int(0.3 * SR); tt = np.arange(mm) / SR
    add(np.sin(2 * np.pi * (48 + 80 * np.exp(-tt / 0.03)) * tt) * env(mm, 0.002, 0.12) * 0.45, a)
    hh = int(0.04 * SR); add(np.diff(np.concatenate([[0], rng.standard_normal(hh)])) * env(hh, 0.001, 0.01) * 0.07, a + B / 2, pan=0.3)
# master: fade tail, normalise
fade = np.ones(N); fl = int(0.8 * SR); fade[-fl:] = np.linspace(1, 0, fl)
st = np.stack([L * fade, R * fade], 1); st = np.tanh(st * 1.2); st /= np.max(np.abs(st)) / 0.89
os.makedirs('public/luckyshot', exist_ok=True)
sf.write('public/luckyshot/beat.wav', st.astype(np.float32), SR)
print('ok', st.shape[0] / SR, 's')
