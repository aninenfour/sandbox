"""MEME REACT, two-beat version (owner, Dec 16: "video must have a joke ... first part: when you realise how deep we
crashed from ATH, then different gif with aura football moment: then you realize that you can buy more cheaper ...
music also start with this and then some banger"). Setup beat, hard cut, punchline beat: each beat has its own
green-screen clip, its own top line and its own music; the music switches exactly on the visual cut.
The news stats live in the caption only, never on screen.

Usage:
  python3 ig-news/memebeats.py ig-news/posts/<id>/spec.json --out ig-news/media/<id>

spec.json (paths relative to the spec file):
  {"beats": [
     {"clip": "meme_a.mp4", "start": 0.0, "end": 3.83, "speed": 0.85,      one pass of start..end (never looped)
      "text": "When you check how far $BTC fell from the ATH",            top line, *word* = yellow marker
      "bg": "cold" | "aura",                                              background behind the keyed person
      "scale": 1.9, "x": -550, "y": -460,                                 clip placement (source px -> screen)
      "crop": [x, y, w, h],                                               optional source crop (cut lines)
      "zoom": 0.05,                                                       slow push-in over the beat (0 = off)
      "key": "auto", "similarity": 0.25, "blend": 0.06, "grade": "cold" | "warm" | "",
      "music": {"path": "sad_violin.mp3", "start": 0.6, "lufs": -15}},   music for this beat; starts on the cut
     {...}],
   "band_bottom": 720}                                                    white meme band y 0..band_bottom

Layout (tools/safezones.py): white meme band with big black text, text block between y 285 and band_bottom - 40
(inside the 4:5 grid crop, under the 180 px IG header), auto-fit to <= 3 lines; the keyed person fills the rest.
Checks printed per beat: a cut edge of the source (flat body cut inside the green) that would be visible on screen.
Writes OUT/memereact.mp4 (music), OUT/memereact_nomusic.mp4, cover.jpg (= frame 0), thumb_tiktok.jpg,
contact.jpg (4 fps), safezones.jpg, beat<N>_band.png.
"""
import argparse, base64, html as H, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT)); sys.path.insert(0, str(ROOT / 'tools'))
from memereact import subject_edges, run, sample_key, W, HGT, FPS   # noqa: E402

BG = {
    'cold': 'radial-gradient(ellipse 80% 55% at 50% 62%,#3A4A5E 0%,#1D2733 55%,#0B1016 100%)',
    'aura': 'radial-gradient(circle 560px at 50% 58%,#FFE08A 0%,#F2A93B 30%,#8A4B12 62%,#1A0F06 100%)',
}
GRADE = {'cold': 'eq=saturation=0.72:brightness=-0.02,colorbalance=bs=0.06:bm=0.03',
         'warm': 'eq=saturation=1.12:contrast=1.06,colorbalance=rs=0.04:rm=0.03', '': ''}


def _b64(p, mime):
    return f'data:{mime};base64,' + base64.b64encode(pathlib.Path(p).read_bytes()).decode()


def render_layers(beat, band_bottom, bg_png, band_png):
    """Background (gradient + faint Hotcoin symbol) and the white meme band with the auto-fit line."""
    from playwright.sync_api import sync_playwright
    font = lambda n: _b64(ROOT / 'assets' / 'fonts' / n, 'font/ttf')
    wm = _b64(ROOT / 'assets' / 'symbol.svg', 'image/svg+xml')
    txt = re.sub(r'\*(.+?)\*', r'<span class="mk">\1</span>', H.escape(beat['text']))
    css = f'''@font-face{{font-family:'Archivo';src:url({font('Archivo.ttf')}) format('truetype');font-weight:100 900;font-stretch:62% 125%}}
html,body{{margin:0;width:{W}px;height:{HGT}px;overflow:hidden;background:transparent}}'''
    bg_html = f'''<!doctype html><html><head><meta charset="utf-8"><style>{css}
body{{background:{BG[beat.get('bg', 'cold')]}}}
.wm{{position:absolute;left:50%;top:{(band_bottom + HGT) // 2}px;width:620px;height:620px;transform:translate(-50%,-50%);
background:url({wm}) center/contain no-repeat;opacity:0.05}}</style></head><body><div class="wm"></div></body></html>'''
    top, bot = 285, band_bottom - 40
    band_html = f'''<!doctype html><html><head><meta charset="utf-8"><style>{css}
.band{{position:absolute;left:0;top:0;width:{W}px;height:{band_bottom}px;background:#FFFFFF}}
.box{{position:absolute;left:56px;right:56px;top:{top}px;height:{bot - top}px;display:flex;align-items:center;justify-content:center}}
.t{{font-family:'Archivo';font-weight:800;font-stretch:96%;font-size:110px;line-height:1.08;letter-spacing:-1.5px;color:#000;text-align:center}}
.mk{{background:#FFD400;padding:0 12px;white-space:nowrap;border-radius:10px;box-decoration-break:clone;-webkit-box-decoration-break:clone}}
</style></head><body><div class="band"></div><div class="box"><div class="t">{txt}</div></div></body></html>'''
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = b.new_page(viewport={'width': W, 'height': HGT})
        pg.set_content(bg_html); pg.wait_for_timeout(200); pg.screenshot(path=str(bg_png))
        pg.set_content(band_html); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
        # fit: <= 3 lines, inside the box; biggest size wins
        fit = pg.evaluate(f"""() => {{ const t = document.querySelector('.t'), box = document.querySelector('.box');
            let px = 110; const lines = () => Math.round(t.getBoundingClientRect().height / (px * 1.08));
            while ((lines() > 3 || t.scrollWidth > box.clientWidth || t.getBoundingClientRect().height > box.clientHeight) && px > 60) {{
                px -= 2; t.style.fontSize = px + 'px'; }}
            const r = t.getBoundingClientRect(); return [px, lines(), r.top, r.bottom]; }}""")
        pg.screenshot(path=str(band_png), omit_background=True)
        b.close()
    print(f'  text "{beat["text"]}": {fit[0]} px, {fit[1]} lines, y {fit[2]:.0f}..{fit[3]:.0f}')
    if fit[0] < 84:
        print('  WARNING text under 84 px: shorten the line (owner Dec 16: big and readable at a glance)')
    return fit


def loudness(path):
    st = run(['ffmpeg', '-v', 'info', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-']).stderr
    v = re.findall(r'I:\s+(-?[\d.]+) LUFS', st)
    return float(v[-1]) if v else None


def build_beat(i, beat, base, out, band_bottom):
    clip = (base / beat['clip']).resolve()
    start, end, speed = float(beat.get('start', 0)), float(beat['end']), float(beat.get('speed', 1.0))
    dur = round((end - start) / speed * FPS) / FPS   # whole frames, so audio and video cut on the same frame
    pr = json.loads(run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height', '-of', 'json', str(clip)]).stdout)
    vs = next(s for s in pr['streams'] if s['codec_type'] == 'video')
    x, y, w, h = beat.get('crop', [0, 0, vs['width'], vs['height']])
    _, box, cuts = subject_edges(clip, start, end, (x, y, w, h))
    sc, px, py = float(beat['scale']), int(beat.get('x', 0)), int(beat.get('y', 0))
    z = float(beat.get('zoom', 0))
    # visible flat cut lines (owner Dec 1 "face cutted"): a cut inside the green must land off-screen or under the band
    on = {'bottom': py + cuts['bottom'] * sc if 'bottom' in cuts else None,
          'top': py + cuts['top'] * sc if 'top' in cuts else None,
          'left': px + cuts['left'] * sc if 'left' in cuts else None,
          'right': px + cuts['right'] * sc if 'right' in cuts else None}
    print(f'beat {i + 1}: {clip.name} {start}-{end}s x{speed} = {dur}s, subject box {[int(v) for v in box]}, cuts {cuts}')
    if on['bottom'] is not None and on['bottom'] < HGT: print(f'  WARNING bottom cut visible at y={on["bottom"]:.0f}')
    if on['top'] is not None and on['top'] > band_bottom: print(f'  WARNING top cut visible at y={on["top"]:.0f} (below the band)')
    if on['left'] is not None and on['left'] > 0: print(f'  WARNING left cut visible at x={on["left"]:.0f}')
    if on['right'] is not None and on['right'] < W: print(f'  WARNING right cut visible at x={on["right"]:.0f}')
    head = py + box[1] * sc
    print(f'  subject top on screen y={head:.0f} (band ends {band_bottom})' + ('  WARNING head under the band' if head < band_bottom + 10 else ''))
    bg_png, band_png = out / f'_bg{i}.png', out / f'beat{i + 1}_band.png'
    render_layers(beat, band_bottom, bg_png, band_png)
    key = beat.get('key', 'auto')
    if key == 'auto':
        import collections
        raw = sample_key(clip, start) or b''
        px3 = [tuple(v // 4 * 4 + 2 for v in raw[j:j + 3]) for j in range(0, len(raw), 3)]
        greens = [c for c in px3 if c[1] > 150 and c[0] < 140 and c[2] < 140]
        c = collections.Counter(greens).most_common(1)[0][0] if greens else (0, 255, 0)
        key = '0x%02X%02X%02X' % c
    sw, sh = int(round(w * sc / 2) * 2), int(round(h * sc / 2) * 2)
    grade = GRADE[beat.get('grade', '')]
    # push-in keeps the subject's top fixed and the centre column centred
    topf = box[1] / h; cx = px + sw / 2
    scl = (f"scale=w='trunc({sw}*(1+{z}*t/{dur})/2)*2':h='trunc({sh}*(1+{z}*t/{dur})/2)*2':eval=frame:flags=lanczos"
           if z else f'scale={sw}:{sh}:flags=lanczos')
    ox = f"'{cx:.1f}-w/2'" if z else str(px)
    oy = f"'{py + topf * sh:.1f}-{topf:.4f}*h'" if z else str(py)
    fc = (f'[1:v]trim=start={start}:end={end},setpts=PTS-STARTPTS,crop={w}:{h}:{x}:{y},'
          f'chromakey={key}:{beat.get("similarity", 0.25)}:{beat.get("blend", 0.06)},despill=type=green:mix=0.6:expand=0.1,'
          + (grade + ',' if grade else '') + f'format=rgba,setpts=PTS/{speed},fps={FPS},{scl}[k];'
          f'[0:v][k]overlay=x={ox}:y={oy}:eval=frame:shortest=0[a];[a][2:v]overlay=0:0,format=yuv420p,trim=duration={dur}[v]')
    m = beat['music']; mp = (base / m['path']).resolve()
    fc += (f';[3:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start={m.get("start", 0)}:duration={dur},asetpts=PTS-STARTPTS,'
           f'afade=t=in:d=0.012,afade=t=out:st={dur - float(m.get("fade_out", 0.03)):.3f}:d={m.get("fade_out", 0.03)}[a0]')
    seg = out / f'_beat{i}.mkv'
    run(['ffmpeg', '-y', '-v', 'error', '-loop', '1', '-framerate', str(FPS), '-t', str(dur), '-i', str(bg_png), '-i', str(clip),
         '-loop', '1', '-framerate', str(FPS), '-t', str(dur), '-i', str(band_png), '-i', str(mp),
         '-filter_complex', fc, '-map', '[v]', '-map', '[a0]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14',
         '-r', str(FPS), '-c:a', 'pcm_s16le', '-t', str(dur), str(seg)])
    # per-beat loudness (two different tracks): gain to the beat's target
    lu = loudness(seg); tgt = float(m.get('lufs', -14))
    gain = (tgt - lu) if lu is not None else 0
    print(f'  music {mp.name} from {m.get("start", 0)}s: {lu} LUFS -> {tgt} (gain {gain:+.1f} dB)')
    bg_png.unlink()
    return seg, dur, gain


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('spec'); ap.add_argument('--out', required=True)
    a = ap.parse_args()
    sp = pathlib.Path(a.spec).resolve(); spec = json.loads(sp.read_text())
    out = pathlib.Path(a.out).resolve(); out.mkdir(parents=True, exist_ok=True)
    import lint_public_text
    lint_public_text.guard({'beats': [{'text': b['text']} for b in spec['beats']]}, 'memebeats.py: ')
    band_bottom = int(spec.get('band_bottom', 720))
    segs = [build_beat(i, b, sp.parent, out, band_bottom) for i, b in enumerate(spec['beats'])]
    n = len(segs)
    ins = sum((['-i', str(s)] for s, _, _ in segs), [])
    fc = ''.join(f'[{j}:a]volume={g:.2f}dB[a{j}];' for j, (_, _, g) in enumerate(segs))
    fc += ''.join(f'[{j}:v][a{j}]' for j in range(n)) + f'concat=n={n}:v=1:a=1[v][am];[am]alimiter=limit=0.79:attack=2:release=40:level=false,aresample=48000[aout]'
    mp4 = out / 'memereact.mp4'
    run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', fc, '-map', '[v]', '-map', '[aout]', '-c:v', 'libx264',
         '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '192k',
         '-movflags', '+faststart', str(mp4)])
    run(['ffmpeg', '-y', '-v', 'error', '-i', str(mp4), '-c:v', 'copy', '-an', '-movflags', '+faststart', str(out / 'memereact_nomusic.mp4')])
    for s, _, _ in segs: s.unlink()
    run(['ffmpeg', '-y', '-v', 'error', '-i', str(mp4), '-frames:v', '1', '-q:v', '2', str(out / 'cover.jpg')])
    run(['ffmpeg', '-y', '-v', 'error', '-i', str(mp4), '-frames:v', '1', '-q:v', '2', str(out / 'thumb_tiktok.jpg')])
    total = sum(d for _, d, _ in segs)
    cols = int(total * 4 / 3 + 0.999)
    run(['ffmpeg', '-y', '-v', 'error', '-i', str(mp4), '-vf', f'fps=4,scale=180:320,tile={cols}x3', '-frames:v', '1', '-q:v', '4', str(out / 'contact.jpg')])
    import safezones as szn
    szn.draw(out / 'cover.jpg', out / 'safezones.jpg')
    cut = segs[0][1]
    print(f'OK {mp4}  {total:.2f}s  cut at {cut:.3f}s (frame {round(cut * FPS)})  loudness {loudness(mp4)} LUFS')


if __name__ == '__main__':
    main()
