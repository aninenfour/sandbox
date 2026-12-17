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
    rows = sorted(d['longs'] + d['shorts'], key=lambda r: -abs(r['apr']))
    top = rows[0]
    side = 'shorts' if top['apr'] < 0 else 'longs'
    bet = 'against' if top['apr'] < 0 else 'on'
    payer, payee = ('bears', 'bulls') if top['apr'] < 0 else ('bulls', 'bears')
    x = (f"${top['sym']} {payer} are paying {payee} {abs(top['apr']):.0f}% a year.\n\n"
         f"So many traders bet ${top['sym']} will {'fall' if top['apr'] < 0 else 'rise'} that they now pay the other side just to keep the bet open. 🟩"
         + (f"\n\n@{top['x']}" if top.get('x') else ''))
    others = ', '.join(f"${r['sym']} {pct(r['apr'])}" for r in rows[1:4])
    note = (f"Funding is what one side of a perp pays the other. Below zero, shorts (bears) pay longs (bulls).\n"
            f"Next most extreme: {others}. Average of three large perp venues, per year, {when}. "
            f"Only markets with $30M+ open interest.")
    link = top.get('hotcoin_url') or 'https://www.hotcoin.com/en_US/contract/exchange/trade/'
    if top.get('hotcoin_url'):
        link = f"${top['sym']} perpetual on Hotcoin: {link}"
    return x, note, 'Futures trading is high risk.', link


def fear():
    s = d['extreme_fear_streak_days']
    head = f"{s} days of extreme fear." if s > 1 else "Extreme fear."
    x = f"{head}\n\nThe crypto Fear & Greed Index reads {d['now']} out of 100 today. 🟩"
    note = (f"Crypto Fear & Greed Index, {when}. Below 25 counts as extreme fear; "
            f"it has stayed there since {nice(d['series'][-s][0])}.")
    return x, note, 'Not financial advice.', 'https://www.hotcoin.com/'


def stables():
    verb = 'shrank' if d['d30'] < 0 else 'grew'
    verb = 'fell' if d['d30'] < 0 else 'grew'
    x = (f"Stablecoin supply {verb} {B(abs(d['d30']))} in a month.\n\n"
         f"Total USD stablecoin supply is now {B(d['now'])}. 🟩")
    note = (f"Total supply of USD-pegged stablecoins, {when}. "
            f"Peak: {B(d['peak'][1])} on {nice(d['peak'][0])}.")
    return x, note, 'Not financial advice.', 'https://www.hotcoin.com/'


def trending():
    rows = d['rows'][:5]
    top = rows[0]
    arrow = lambda v: f"{'▲' if v >= 0 else '▼'}{abs(v):.0f}%" if abs(v) >= 10 else f"{'▲' if v >= 0 else '▼'}{abs(v):.1f}%"
    lst = '\n'.join(f"{r['rank']}. ${r['sym']} {arrow(r['chg24'])}" for r in rows)
    x = (f"Everyone is watching ${top['sym']} today. 🟩\n\nMost watched coins right now:\n{lst}"
         + (f"\n\n@{top['x']}" if top.get('x') else ''))
    note = f"Ranked by how many people looked each coin up in the last 24 hours. Price change is 24h, {when}."
    return x, note, 'Not financial advice.', 'https://www.hotcoin.com/'


x, note, risk, link = {'funding': funding, 'fear': fear, 'stables': stables, 'trending': trending}[d['type']]()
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
