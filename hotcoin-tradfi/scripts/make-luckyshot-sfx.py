# Real-recording sound mix for LuckyShot (replaces the synthesized make-luckyshot-beat.py bed).
# All clips are CC0 from Freesound (previews in public/luckyshot/sfx/<id>.mp3, credits in FOOTAGE_CREDITS.md):
#   829454 stadium ambience + 829455 goal roar (itmightgetloud, Millerntor Stadium), 218318 referee whistle (SpliceSound),
#   261267 soccer kick (musita182), 816989 soccer net (Luisa_Sanchez), 830856 whoosh low (MeanRaccoon),
#   84322 flipCard (Splashdust), 646673 coin pickup (SoundDesignForYou), 878606 task complete pop (Qvantor),
#   546078 button pressed (StavSounds), music 625518 Taiko Body Vocal Beat 120BPM (szegvari).
# Timeline mirrors TL / pAt in src/luckyshot/LuckyShot.tsx. Output: public/luckyshot/beat.wav
import numpy as np, soundfile as sf, subprocess, sys
SR, FPS = 48000, 30
SFX = 'public/luckyshot/sfx/'
MUSIC = sys.argv[1] if len(sys.argv) > 1 else '625518'
TL = dict(spin1=84, r1=128, r1e=146, r2=190, r2e=208, spin2=262, spin2e=330, press=338, kick=346, hit=366, tasks=400, cta=540, end=660)
N = int(TL['end'] / FPS * SR); mix = np.zeros((N, 2))
s = lambda fr: fr / FPS

def load(i, start=0.0, dur=None):
    a = ['/usr/bin/ffmpeg', '-loglevel', 'error', '-ss', str(start), '-i', f'{SFX}{i}.mp3']
    if dur: a += ['-t', str(dur)]
    raw = subprocess.check_output(a + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def norm(x, peak=1.0): return x / (np.abs(x).max() + 1e-9) * peak
def fades(x, fi=0.0, fo=0.0):
    x = x.copy(); n = len(x)
    if fi: k = min(n, int(fi * SR)); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo: k = min(n, int(fo * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None]
    return x
def add(x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    x = x[:N - i] * g
    x = x * np.array([1 - max(0, pan), 1 + min(0, pan)])
    mix[i:i + len(x)] += x
db = lambda d: 10 ** (d / 20)
def gain_curve(points):  # [(t, dB)] -> per-sample gain
    t = np.arange(N) / SR; ts, ds = zip(*points); return db(np.interp(t, ts, ds))[:, None]

# 1) music: full from the top, dropped out for the shot (press -> hit), back in on the goal from a downbeat
mus = norm(load(MUSIC), 0.9)
part1 = fades(mus[:int(s(TL['press'] + 4) * SR)], 0.02, 0.25)
add(part1, 0.0, db(-9))
part2 = fades(mus[int(12.0 * SR):int(12.0 * SR) + int((s(TL['end']) - s(TL['hit'])) * SR)], 0.01, 1.2)
part2 = part2 * gain_curve([(0, 0), (s(TL['tasks'] - TL['hit']), 0), (s(TL['tasks'] - TL['hit']) + .5, -5), (s(TL['cta'] - TL['hit']) - .3, -5), (s(TL['cta'] - TL['hit']), 0), (30, 0)])[:len(part2)]
add(part2, s(TL['hit']), db(-9))

# 2) stadium ambience bed (real crowd), ducked under the task panel
amb = norm(load('829454', 45.0, s(TL['end']) + 0.2), 0.8)[:N]
amb = amb * gain_curve([(0, -3), (s(TL['press']), -3), (s(TL['kick']), 0), (s(TL['tasks']), -6), (s(TL['tasks']) + .6, -14), (s(TL['cta']) - .3, -14), (s(TL['cta']) + .4, -4), (s(TL['end']), -6)])[:len(amb)]
add(fades(amb, 0, 1.0), 0.0, db(-17))

# 3) referee whistle on frame 1 (first blast only)
add(fades(norm(load('218318', 0.08, 1.2), 0.9), 0.005, 0.5), 0.0, db(-12))

# 4) a soft card flip each time a prize card crosses the centre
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
flip = fades(norm(load('84322', 0.40, 0.4), 0.9), 0.002, 0.15)
prev, last = pAt(0), -1.0
for fr in range(1, TL['end']):
    v = pAt(fr)
    for k in range(int(np.floor(prev)) + 1, int(np.floor(v)) + 1):
        if s(fr) - last > 0.07:
            add(flip, s(fr), db(-20), pan=(-0.25 if k % 2 else 0.25)); last = s(fr)
    prev = v

# 5) soft coin chime when each grand prize lands
coin = fades(norm(load('646673'), 0.9), 0.002, 0.4)
for fr in (TL['spin1'], TL['r1e'], TL['r2e']): add(coin, s(fr), db(-19))

# 6) the shot: button, kick, whoosh, net, goal roar
add(fades(norm(load('546078'), 0.9), 0.002, 0.1), s(TL['press']), db(-14))
add(fades(norm(load('261267', 0.03, 0.6), 1.0), 0.001, 0.2), s(TL['kick']), db(-4))
add(fades(norm(load('830856'), 0.9), 0.01, 0.1), s(TL['kick'] + 6), db(-12))
add(fades(norm(load('816989', 0.10, 0.6), 0.95), 0.002, 0.2), s(TL['hit']) - 0.02, db(-6))
roar = fades(norm(load('829455', 15.05, 6.5), 0.95), 0.03, 2.5)
add(roar, s(TL['hit']) - 0.03, db(-8))

# 7) a clean pop per completed task (Tasks: done(k) = tasks + 34 + 20k, tick at +4)
pop = fades(norm(load('878606'), 0.9), 0.002, 0.15)
for k in range(4): add(pop, s(TL['tasks'] + 34 + k * 20 + 4), db(-14), pan=(-0.15 + k * 0.1))

# 8) finale: crowd lifts again (start of the goal clip, gentle) + coin chime on the link
add(fades(norm(load('829455', 0.0, 4.0), 0.9), 0.3, 1.5), s(TL['cta']), db(-16))
add(coin, s(TL['cta'] + 14), db(-20))

# master: soft clip, fade tail, normalise to -1 dBFS
fl = int(0.8 * SR); mix[-fl:] *= np.linspace(1, 0, fl)[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * db(-1)
sf.write('public/luckyshot/beat.wav', mix.astype(np.float32), SR)
print('ok', N / SR, 's, music', MUSIC)
