#!/usr/bin/env python3
"""Adapt an approved Hotcoin video (EN, voiced) for Hotcoin Português: square 1080x1080, no voice, pt-BR subtitles burned in.

Usage:
  python3 video_pt.py IN.mp4 SUBS.json OUT.mp4 [--cover PCT] [--music beat.wav | --keep-audio | (default) silent]
                                          [--fit crop|pad] [--title "texto fixo no topo"]

SUBS.json: [{"start": 0.0, "end": 2.4, "text": "linha em pt-BR"}, ...]  (seconds; max ~42 chars per line, 2 lines)
  Build it from the EN script timing (words.json of daily-reel episodes, or the source SRT), translated by hand to pt-BR.
--cover PCT  paints an ink band over the bottom PCT% of the frame first, to hide burned-in English captions,
             and the pt-BR subtitles sit inside that band.
--fit        crop (default) centre-crops to square; pad keeps the full frame on an ink background.
Style: Inter SemiBold white on the ink band, lime highlight not used (keep it plain and readable). No em dashes in subs.
Owner request 02/12/2026: "no voice, just caption and subtitles". Music must be original (hotcoin-tradfi/scripts/make-*-beat.py).
"""
import json, subprocess, sys, argparse, tempfile, os

INK = "&H00110E0B"  # ASS colour is &HAABBGGRR -> #0B0E11

def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("inp"); ap.add_argument("subs"); ap.add_argument("out")
    ap.add_argument("--cover", type=float, default=0)
    ap.add_argument("--music"); ap.add_argument("--keep-audio", action="store_true")
    ap.add_argument("--fit", choices=["crop", "pad"], default="crop")
    ap.add_argument("--title", default="")
    a = ap.parse_args()
    subs = json.load(open(a.subs))
    band = a.cover if a.cover else 22
    marginv = int(1080 * band / 100 / 2) - 40
    ass = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1080
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Inter SemiBold,50,&H00FFFFFF,&H00FFFFFF,{INK},{INK},0,0,0,0,100,100,0,0,{1 if a.cover else 3},{0 if a.cover else 14},0,2,70,70,{max(marginv, 60)},1
Style: Title,Inter SemiBold,44,&H00FFFFFF,&H00FFFFFF,{INK},{INK},0,0,0,0,100,100,0,0,3,14,0,8,70,70,60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    for s in subs:
        assert "—" not in s["text"], "no em dashes"
        ass += f"Dialogue: 0,{ts(s['start'])},{ts(s['end'])},Sub,,0,0,0,,{s['text'].replace(chr(10), chr(92) + 'N')}\n"
    if a.title:
        dur = max(s["end"] for s in subs)
        ass += f"Dialogue: 0,{ts(0)},{ts(dur + 5)},Title,,0,0,0,,{a.title}\n"
    tmp = tempfile.mkdtemp()
    assf = os.path.join(tmp, "subs.ass"); open(assf, "w").write(ass)
    if a.fit == "crop":
        vf = "scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080"
    else:
        vf = "scale=1080:1080:force_original_aspect_ratio=decrease,pad=1080:1080:(ow-iw)/2:(oh-ih)/2:color=0x0B0E11"
    if a.cover:
        h = int(1080 * a.cover / 100)
        vf += f",drawbox=x=0:y={1080 - h}:w=1080:h={h}:color=0x0B0E11@1:t=fill"
    vf += f",ass={assf},format=yuv420p"
    cmd = ["/usr/bin/ffmpeg", "-y", "-loglevel", "error", "-i", a.inp]
    if a.music:
        cmd += ["-i", a.music, "-map", "0:v", "-map", "1:a", "-shortest", "-c:a", "aac", "-b:a", "192k"]
    elif a.keep_audio:
        cmd += ["-map", "0:v", "-map", "0:a?", "-c:a", "aac"]
    else:
        cmd += ["-an"]
    cmd += ["-vf", vf, "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-movflags", "+faststart", a.out]
    subprocess.run(cmd, check=True)
    print("ok", a.out)

if __name__ == "__main__":
    main()
