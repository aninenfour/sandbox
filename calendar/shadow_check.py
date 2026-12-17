#!/usr/bin/env python3
"""Shadow-week wrapper around calendar_guard.py (Alex approved plan A, shadow week first, Dec 17 2026).

One call per post, all its accounts at once. It NEVER blocks a post and always exits 0:
the routine posts exactly as it does today, and only copies the printed [guard-shadow]
lines into its own log, so the shadow log can be collected with
`git grep "guard-shadow"` across the routine branches.

  python3 /tmp/shadow_check.py --guard /tmp/calendar_guard.py --slots /tmp/slots.json \
      --publer /tmp/publer.json --pipeline events --accounts x_main,facebook,telegram \
      --at 2026-12-17T14:05 --story "xmas futures" [--priority P1]

--at is the planned time in UTC+8 (Beijing), not the container clock (UTC).
If a file is missing or the guard crashes, it prints a [guard-shadow] ERROR line and exits 0.
"""
import argparse, os, subprocess, sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--guard", default="/tmp/calendar_guard.py")
    ap.add_argument("--slots", default="/tmp/slots.json")
    ap.add_argument("--publer", default="/tmp/publer.json")
    ap.add_argument("--pipeline", required=True)
    ap.add_argument("--accounts", required=True, help="comma-separated account keys from slots.json")
    ap.add_argument("--at", required=True, help="planned time, UTC+8, e.g. 2026-12-17T14:05")
    ap.add_argument("--story", default="")
    ap.add_argument("--priority", default="P3")
    a = ap.parse_args()

    tag = f"[guard-shadow] {a.at} {a.pipeline}"
    missing = [p for p in (a.guard, a.slots, a.publer) if not os.path.exists(p)]
    if missing:
        print(f"{tag} ERROR missing {', '.join(missing)} (posted anyway)")
        return 0
    for acc in [x.strip() for x in a.accounts.split(",") if x.strip()]:
        cmd = [sys.executable, a.guard, "--slots", a.slots, "--publer", a.publer, "--pipeline", a.pipeline,
               "--account", acc, "--at", a.at, "--priority", a.priority, "--shadow"]
        if a.story:
            cmd += ["--story", a.story]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
            out = " | ".join(l.strip() for l in (r.stdout + r.stderr).splitlines() if l.strip()) or "no output"
            if r.returncode != 0:
                out = f"ERROR exit {r.returncode}: {out}"
        except Exception as e:  # never let the shadow check stop a post
            out = f"ERROR {type(e).__name__}: {e}"
        print(f"{tag} {acc} {a.priority}: {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
