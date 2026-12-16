# Studio polish for the "What is Hotcoin" intro voiceover (ElevenLabs, voice "Eric").
# Per segment: 48 kHz, high-pass 80 Hz, gentle compression, a small-room impulse response mixed low,
# loudness to -18 LUFS. Also writes one continuous room-tone bed (quiet shaped noise) for the whole film,
# so pauses never fall to digital silence. Input: /tmp/vo/<id>.mp3 ; output: public/intro/vo/
import json, os, subprocess, sys
import numpy as np, soundfile as sf

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/intro/vo')
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vo'
rng = np.random.default_rng(7)

# small treated-room IR: 4 ms pre-delay, ~0.22 s exponential tail, darkened
n = int(0.35 * SR)
t = np.arange(n) / SR
ir = rng.standard_normal(n) * np.exp(-t / 0.045)
ir = np.convolve(ir, np.ones(12) / 12, mode='same')  # darken
ir[: int(0.004 * SR)] = 0
ir /= np.sqrt((ir ** 2).sum())
ir_path = '/tmp/room_ir.wav'
direct = np.zeros(n); direct[0] = 1.0
sf.write(ir_path, np.stack([direct + 0.09 * ir, direct + 0.09 * ir[::-1].copy()[::-1]], 1), SR)

ids = [s['id'] for s in json.load(open(os.path.join(ROOT, 'src/intro/script.json')))]
for i in ids:
    src = os.path.join(SRC, f'{i}.mp3')
    dst = os.path.join(OUT, f'{i}.wav')
    af = ('aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=80,lowshelf=f=180:g=1.5,'
          'equalizer=f=3200:t=q:w=1.2:g=-1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2'
          f'[a];amovie={ir_path},aresample=48000[ir];[a][ir]afir=dry=10:wet=10,'
          'loudnorm=I=-18:TP=-2:LRA=7')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-filter_complex', af, '-ar', '48000', dst], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst]))
    print(i, round(d, 2))

# room tone: brown-ish noise, low-passed, with a slow drift; about -60 dBFS RMS
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 300
N = int(dur * SR)
w = rng.standard_normal((N, 2)).astype(np.float32)
b = np.cumsum(w, 0); b -= np.convolve(b[:, 0], np.ones(4801) / 4801, mode='same')[:, None]
b = b.astype(np.float32)
k = np.ones(96, np.float32) / 96
for c in range(2):
    b[:, c] = np.convolve(b[:, c], k, mode='same')
b *= (1 + 0.15 * np.sin(np.arange(N) / SR * 2 * np.pi / 17))[:, None].astype(np.float32)
b *= 10 ** (-60 / 20) / np.sqrt((b ** 2).mean())
sf.write(os.path.join(OUT, 'roomtone.wav'), b, SR, subtype='PCM_16')
print('roomtone', dur)
