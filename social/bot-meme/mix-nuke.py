# Final audio for the bot-vs-me meme: his voice (separated from the template with demucs htdemucs, vocals stem),
# our original music ducked under the voice, and uisfx 0.4.0 sounds (CC0) on the button presses, the red-zone warning,
# the liquidation and the end card. Usage: mix-nuke.py <vocals.wav> <beat.wav> <uisfx sounds dir> <out.wav>
import sys, subprocess, numpy as np, soundfile as sf
VOC, BEAT, SFX, OUT = sys.argv[1:5]; SR = 48000; DUR = 464 / 30; N = int(SR * DUR)
def load(p):
    raw = subprocess.run(['/usr/bin/ffmpeg', '-loglevel', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
mix = np.zeros((N, 2))
def put(sig, t, g):
    i = int(t * SR); sig = sig[: max(0, N - i)]; mix[i:i + len(sig)] += sig * g
voc = load(VOC)[: int(8.15 * SR)]                      # template speech ends at the explosion
fade = np.minimum(1, np.arange(len(voc))[::-1] / (0.08 * SR))[:, None]; voc = voc * fade
beat = load(BEAT)[:N]
# duck music under the voice (envelope follower)
env = np.sqrt(np.convolve((voc ** 2).mean(1), np.ones(int(.12 * SR)) / int(.12 * SR), 'same'))
env = np.concatenate([env, np.zeros(max(0, len(beat) - len(env)))])[: len(beat)]
duck = 1 - 0.6 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
put(beat * duck[:, None], 0, 0.55)
put(voc, 0, 1.25)
S = lambda pack, name: load(f'{SFX}/{pack}/{name}.mp3')
for fr in (40, 70, 100, 130, 170, 205): put(S('mechanical', 'volume-change'), fr / 30, 0.8)   # slider drags
put(S('cinematic', 'warning'), 100 / 30, 0.45)          # 50x: into the red zone
put(S('mechanical', 'press'), 222 / 30, 0.9)            # Sell / Short
put(S('cinematic', 'error'), 284 / 30, 0.6)             # LIQUIDATED
for fr in (314, 318, 322, 326): put(S('soft', 'hover'), fr / 30, 0.35)   # end-card words
put(S('soft', 'hover'), 394 / 30, 0.35)                 # second line
put(S('glass', 'success'), 404 / 30, 0.5)               # Available now
peak = np.abs(mix).max(); mix *= 10 ** (-1.5 / 20) / peak
sf.write(OUT, mix.astype(np.float32), SR); print('mix ok, peak normalised to -1.5 dBFS')
