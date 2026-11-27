# Soundtrack for "Dot Club": the meme's own track, cut from the user-supplied video at the user's request.
# NOT original music (CLAUDE.md asks for original); the audio and the final video stay out of git (the repo is public).
# No added effects: the track plays from frame 0 exactly as in the meme; one of its own bars is looped on a beat boundary
# to cover the logo hold, then it fades out.
# Input:  social/dot-club/out/music-ref.wav  (ffmpeg -i <meme.mp4> -vn -ac 2 -ar 48000 out/music-ref.wav)
# Output: social/dot-club/out/music-meme.wav
# Grid (matches scene.js): 132.02 BPM, first kick at 0.326 s, logo at beat 28, video length = logo + 2.4 s.
import numpy as np, soundfile as sf, os

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
BPM = 132.02; BEAT = 60 / BPM; T0 = .326
T_CARD = T0 + 28 * BEAT; DUR = T_CARD + 2.4
N = int(round(DUR * SR))
ref, sr = sf.read(os.path.join(HERE, 'out', 'music-ref.wav')); assert sr == SR
at = lambda beat: int(round((T0 + beat * BEAT) * SR))
cut = at(31)                                   # last whole beat in the clip
song = ref[:cut]
loop = ref[at(15):at(23)]                      # two of its own bars, same phase in the bar
n = int(.015 * SR); w = np.linspace(0, 1, n)[:, None]
song = np.concatenate([song[:-n], song[-n:] * (1 - w) + loop[:n] * w, loop[n:]])
song = song[:N] if len(song) >= N else np.concatenate([song, np.zeros((N - len(song), 2))])
t = np.arange(N) / SR
fade = np.clip(1 - (t - (T_CARD + .7)) / (DUR - (T_CARD + .7)), 0, 1) ** 1.6   # fades out under the logo
song = song * fade[:, None]
sf.write(os.path.join(HERE, 'out', 'music-meme.wav'), song.astype(np.float32), SR)
print('wrote out/music-meme.wav', f'{DUR:.2f}s', 'peak', round(float(np.abs(song).max()), 3))
