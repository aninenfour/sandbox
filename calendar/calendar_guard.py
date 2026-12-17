#!/usr/bin/env python3
"""Hotcoin shared calendar guard (DRAFT, not wired into any routine yet).

Every routine runs this right before submit_publer_posts / publish.py:

  python3 calendar_guard.py --slots slots.json --publer listing.json \
      --pipeline ig-news --account instagram --at 2026-12-16T21:30 [--priority P3] [--story "btc etf"]

listing.json = the raw result of Publer list_publer_posts (states published+scheduled+failed,
from yesterday to the day after tomorrow, limit 200). MCP routines save the tool result to a file;
API routines (daily-reel publish.py) dump their GET /posts response. Duplicate entries are ignored.

Exit 0 + "OK", exit 2 + "BLOCK: reason" (+ "MOVE: <time>" when a later owned lane is free).
Times are UTC+8. Nothing here writes to Publer.
"""
import argparse, json, re, sys
from datetime import datetime, timedelta

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def parse_when(w):
    # Publer text form: "Tue, Dec 15 at 8:30 AM UTC+8" (year missing) or ISO.
    try:
        return datetime.fromisoformat(w.replace("Z", "")[:16])
    except ValueError:
        pass
    m = re.match(r"\w+, (\w+ \d+) at (\d+)(?::(\d+))? (AM|PM)", w)
    if not m:
        return None
    now = datetime.now()
    t = datetime.strptime(f"{now.year} {m[1]} {m[2]}:{m[3] or '00'} {m[4]}", "%Y %b %d %I:%M %p")
    year = now.year + (1 if t.month < now.month - 6 else 0) - (1 if t.month > now.month + 6 else 0)
    return t.replace(year=year)


def load_posts(path, accounts):
    raw = json.load(open(path))
    posts = raw.get("posts", raw) if isinstance(raw, dict) else raw
    by_id = {a["publer_id"]: k for k, a in accounts.items()}
    by_name = {(a["publer_name"], a["channel"]): k for k, a in accounts.items()}
    seen, out = set(), []
    for p in posts:
        key = by_id.get(p.get("account_id")) or by_name.get((p.get("account"), p.get("channel")))
        when = parse_when(p.get("when") or p.get("scheduled_at") or "")
        cap = (p.get("caption") or p.get("text") or "")
        sig = (key, when, cap[:60])
        if not key or not when or sig in seen:
            continue
        seen.add(sig)
        is_story = (p.get("format") or p.get("type") or "").lower() == "story" or cap.startswith(("New post:", "New Reel:"))
        kind = " ".join(str(p.get(k) or "") for k in ("format", "type", "post_type")).lower()
        is_video = any(w in kind for w in ("video", "reel")) or str(p.get("media_type") or "").lower() == "video"
        out.append({"account": key, "at": when, "caption": cap, "story": is_story, "video": is_video})
    return out


def lane_owner(lane, day, at):
    if "rota" in lane:
        return lane["rota"].get(day)
    if "dates" in lane:
        return lane["owner"] if at.strftime("%Y-%m-%d") in lane["dates"] else None
    if lane.get("from") and at.date() < datetime.fromisoformat(lane["from"]).date():
        return None
    days = lane["days"]
    if days == "daily" or (isinstance(days, list) and day in days):
        return lane["owner"]
    if isinstance(days, str) and days.startswith("every 3 days from"):
        start = datetime.fromisoformat(days.split()[-1]).date()
        return lane["owner"] if (at.date() - start).days % 3 == 0 else None
    return None


def owned_lanes(slots, pipeline, account, at):
    day = DAYS[at.weekday()]
    rotas = {l["id"]: l["rota"].get(day) for l in slots["lanes"] if "rota" in l}
    hits = []
    for l in slots["lanes"]:
        if account not in l["accounts"] or l["time"] == "own":
            continue
        owner = lane_owner(l, day, at)
        if l["id"] in ("reel-tt", "video-x"):
            owner = rotas.get("reel")
        if l["id"] == "morning-tt":
            owner = rotas.get("morning")
        if owner and owner.split(":")[0] == pipeline:
            hits.append(l)
    return hits


def check(slots, posts, pipeline, account, at, priority="P3", story=None):
    acc = slots["accounts"][account]
    day_posts = [p for p in posts if p["account"] == account and p["at"].date() == at.date() and not p["story"]]
    cap = acc["cap_per_day"]
    if at.strftime("%Y-%m-%d") in slots["global_rules"]["holiday_mode_days"]:
        cap = -(-cap // 2)
    if len(day_posts) >= cap:
        return False, f"{account} already has {len(day_posts)} posts on {at.date()} (cap {cap})"
    if priority in ("P0", "P1"):
        return True, f"{priority}: lane and gap rules skipped, counts toward the cap"
    lanes = owned_lanes(slots, pipeline, account, at)
    hhmm = at.strftime("%H:%M")
    here = [l for l in lanes if l["time"] == hhmm]
    if not here:
        free = ", ".join(sorted(l["time"] for l in lanes)) or "none"
        return False, f"{pipeline} owns no {account} lane at {hhmm} on {DAYS[at.weekday()]} (owned today: {free})"
    gap = timedelta(minutes=acc["min_gap_min"])
    for p in posts:
        if p["account"] == account and not p["story"] and abs(p["at"] - at) < gap:
            return False, f"{account} has a post at {p['at']:%m-%d %H:%M} ({p['caption'][:40]!r}), min gap {acc['min_gap_min']} min"
    if acc.get("min_gap_video_min") and any(l.get("format") == "video" for l in here):
        vgap = timedelta(minutes=acc["min_gap_video_min"])
        for p in posts:
            if p["account"] == account and p.get("video") and not p["story"] and abs(p["at"] - at) < vgap:
                return False, f"{account} has a video at {p['at']:%m-%d %H:%M} ({p['caption'][:40]!r}), min gap between videos {acc['min_gap_video_min']} min"
    if story:
        words = [w for w in re.findall(r"\$?\w{3,}", story.lower())]
        horizon = timedelta(hours=slots["global_rules"]["same_story_hours"])
        for p in posts:
            if abs(p["at"] - at) < horizon and words and all(w in p["caption"].lower() for w in words):
                return False, f"same story posted {p['at']:%m-%d %H:%M} on {p['account']}: {p['caption'][:50]!r}"
    return True, "lane owned, cap and gap clear"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slots", required=True)
    ap.add_argument("--publer", required=True)
    ap.add_argument("--pipeline", required=True)
    ap.add_argument("--account", required=True)
    ap.add_argument("--at", required=True, help="UTC+8, e.g. 2026-12-16T21:30")
    ap.add_argument("--priority", default="P3")
    ap.add_argument("--story", help="2-3 key words of the story for the 48 h check")
    ap.add_argument("--shadow", action="store_true", help="log-only week: print the verdict, always exit 0")
    a = ap.parse_args()
    slots = json.load(open(a.slots))
    posts = load_posts(a.publer, slots["accounts"])
    at = datetime.fromisoformat(a.at)
    ok, why = check(slots, posts, a.pipeline, a.account, at, a.priority, a.story)
    if ok:
        print("OK:", why)
        return 0
    print("SHADOW BLOCK:" if a.shadow else "BLOCK:", why)
    for l in sorted(owned_lanes(slots, a.pipeline, a.account, at), key=lambda l: l["time"]):
        t = datetime.combine(at.date(), datetime.strptime(l["time"], "%H:%M").time())
        if t > at and check(slots, posts, a.pipeline, a.account, t, a.priority, a.story)[0]:
            print("MOVE:", t.strftime("%Y-%m-%dT%H:%M"))
            break
    return 0 if a.shadow else 2


if __name__ == "__main__":
    sys.exit(main())
