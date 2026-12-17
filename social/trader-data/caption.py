#!/usr/bin/env python3
"""Daily 18:30 trader data post: X + Telegram copy from data/<date>-<type>.json.

Voice: social/x-voice IDENTITY.md (T4 ONE NUMBER shape, one 🟩 at the end, ▲▼ for direction, cashtags, no em dashes,
no competitor names). Main post has no link; the reply carries the data note, risk line and link.
Funding posts tag each project's official X account (CoinGecko links.twitter_screen_name); Top 5 only drew follows
when every project was tagged. Usage: python3 social/trader-data/caption.py data/2026-12-17-funding.json
"""
import json, sys, datetime as dt, os

d = json.load(open(sys.argv[1]))
day = dt.date.fromisoformat(d['date'])
when = f"{day.strftime('%b')} {day.day}, {dt.datetime.fromisoformat(d['fetched']).strftime('%H:%M')} UTC+8"
B = lambda v: f"${v / 1e9:.1f}B"
nice = lambda iso: (lambda q: f"{q.strftime('%b')} {q.day}, {q.year}")(dt.date.fromisoformat(iso))
pct = lambda v: f"{'−' if v < 0 else '+'}{abs(v):.0f}%"


def funding():
    rows = sorted(d['longs'] + d['shorts'], key=lambda r: -abs(r['apr']))[:4]
    rows.sort(key=lambda r: r['apr'])
    top = rows[0] if abs(rows[0]['apr']) >= abs(rows[-1]['apr']) else rows[-1]
    side = 'shorts' if top['apr'] < 0 else 'longs'
    lines = [f"${r['sym']} {pct(r['apr'])}" for r in rows]
    if 'BTC' in d['ref']:
        lines.append(f"$BTC {pct(d['ref']['BTC']['apr'])}")
    tags = ' '.join(f"@{r['x']}" for r in rows if r.get('x'))
    x = (f"${top['sym']} {side} are paying {abs(top['apr']):.0f}% a year to stay {side[:-1]}.\n\n"
         f"Funding right now, per year:\n" + '\n'.join(lines) + "\n\n"
         f"{d['n_negative']} of {d['markets_checked']} big perp markets pay shorts today. 🟩"
         + (f"\n\n{tags}" if tags else ''))
    note = (f"Funding = what one side of a perp pays the other to hold. Below zero, shorts pay longs.\n"
            f"Average current rate across three large perp venues, annualized, {when}. "
            f"Markets with $30M+ open interest (CoinGecko).")
    link = top.get('hotcoin_url') or 'https://www.hotcoin.com/en_US/contract/exchange/trade/'
    if top.get('hotcoin_url'):
        link = f"${top['sym']} perpetual on Hotcoin: {link}"
    return x, note, 'Futures trading is high risk.', link


def fear():
    s = d['streak'] if 'streak' in d else d['extreme_fear_streak_days']
    x = (f"{d['now']}\n\nThe crypto Fear & Greed Index today: {d['label'].lower()}.\n"
         + (f"Day {s} below 25 in a row. A month ago it read {d['month_ago']}. 🟩" if s > 1
            else f"A week ago it read {d['week_ago']}, a month ago {d['month_ago']}. 🟩"))
    note = (f"Fear & Greed Index (alternative.me), 0 to 100, {when}. Built from volatility, momentum, "
            f"social data and dominance. Lowest in 90 days: {d['low90'][1]} on {nice(d['low90'][0])}.")
    return x, note, 'Not financial advice.', 'https://www.hotcoin.com/'


def stables():
    arrow = '▼' if d['d30'] < 0 else '▲'
    x = (f"{B(d['now'])}\n\nAll USD stablecoins in circulation today.\n"
         f"{arrow} {B(abs(d['d30']))} in 30 days ({'−' if d['d30_pct'] < 0 else '+'}{abs(d['d30_pct']):.1f}%). "
         + ("Less dry powder on the sidelines. 🟩" if d['d30'] < 0 else "More dry powder on the sidelines. 🟩"))
    note = (f"Total supply of USD-pegged stablecoins (DefiLlama), {when}. "
            f"All-time high: {B(d['peak'][1])} on {nice(d['peak'][0])}.")
    return x, note, 'Not financial advice.', 'https://www.hotcoin.com/'


x, note, risk, link = {'funding': funding, 'fear': fear, 'stables': stables}[d['type']]()
x = x.replace('—', ',')
out = f"""# Trader data {d['date']} 18:30 · {d['type']}

## X main (post, image attached)
```
{x}
```

## X reply (thread under the post)
```
{note}
{risk}
{link}
```

## Telegram (image + caption)
```
{x.split(chr(10) + chr(10) + '@')[0]}

{note}
{risk}
{link}
```

Sources: {', '.join(d['sources'])}
"""
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', f"{d['date']}-{d['type']}.md")
open(p, 'w').write(out)
print(out)
