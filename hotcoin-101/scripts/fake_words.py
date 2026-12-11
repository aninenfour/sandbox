"""Placeholder word timings for building an episode before its voice take exists.

    python3 scripts/fake_words.py ep23-body "text..."

Writes public/vo/<name>-master.words.json at about 2.5 words a second with
pauses on punctuation. The real take (voice.mjs + vo_master.py) overwrites it.
"""
import json
import sys

name, text = sys.argv[1], sys.argv[2]
t, words = 0.0, []
for raw in text.split():
    dur = 0.12 + 0.045 * len(raw.strip('.,!?;:'))
    words.append({"word": raw, "start": round(t, 3), "end": round(t + dur, 3)})
    t += dur + 0.06
    if raw.endswith(('...', '…')):
        t += 0.55
    elif raw.endswith(('.', '?', '!')):
        t += 0.45
    elif raw.endswith((',', ':', ';')):
        t += 0.22
for w in words:
    w["at"] = round(w["start"] * 30, 1)
    w["until"] = round(w["end"] * 30, 1)
json.dump({"placeholder": True, "duration": words[-1]["end"], "words": words}, open(f"public/vo/{name}-master.words.json", "w"), indent=1)
print(name, round(words[-1]["end"], 2), "s")
