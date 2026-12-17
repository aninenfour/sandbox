#!/usr/bin/env python3
"""Sanity checks before a trader data post goes out. Exit 1 (with the reason) if a number looks wrong or stale."""
import json, sys, datetime as dt
d = json.load(open(sys.argv[1]))
age = (dt.datetime.now(dt.timezone.utc) - dt.datetime.fromisoformat(d['fetched'])).total_seconds() / 60
bad = []
if age > 60: bad.append(f'data is {age:.0f} min old')
t = d['type']
if t == 'funding':
    top = max(d['longs'] + d['shorts'], key=lambda r: abs(r['apr']))
    if not 15 <= abs(top['apr']) <= 500: bad.append(f"funding hero {top['apr']:.0f}%/yr out of range")
elif t == 'stables':
    if not 150e9 <= d['now'] <= 500e9: bad.append(f"stablecoin total {d['now']/1e9:.0f}B out of range")
elif t == 'fear':
    if not 0 <= d['now'] <= 100: bad.append('F&G out of range')
    if d['extreme_fear_streak_days'] < 2 and d['now'] > 25: bad.append('no fear story today (F&G not extreme)')
elif t == 'trending':
    if len(d['rows']) < 5: bad.append('fewer than 5 coins')
    if any(r.get('chg24') is None for r in d['rows']): bad.append('missing 24h change')
if bad:
    print('SANITY FAIL: ' + '; '.join(bad), file=sys.stderr); sys.exit(1)
