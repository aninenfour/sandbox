#!/usr/bin/env python3
"""Screen Reel builder: turns one trader-data JSON into a spec + voiceover for the ScreenReel-9x16 composition.

Usage: python3 scripts/screenreel-build.py <social/trader-data/data/DATE-TYPE.json> [--no-vo]
Types: fear | trending | funding | stables (same data files as the 18:30 trader data GIF, social/trader-data/fetch.py).
Writes:
  src/screenreel/spec.json   dashboard content, camera beats (what the camera looks at per sentence)
  src/screenreel/vo.json     the spoken script + word timings (ElevenLabs alignment)
  public/screenreel/vo.mp3   the voiceover (ElevenLabs premade voice Eric, free tier; Alex OK'd Dec 16 2026)
  out/screenreel/DATE-TYPE.md  captions for FB/IG, TikTok and YouTube
Sources: Fear & Greed api.alternative.me; coins, logos, prices CoinGecko; funding Hyperliquid predictedFundings
(three large venues, averaged); stablecoins DefiLlama. Never named on screen or in captions (Alex Dec 17 rule).
The VO reads the on-screen text itself, so every word on screen is a word spoken (subtitles map 1:1).
"""
import json, os, sys, base64, urllib.request, datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CG = 'https://api.coingecko.com/api/v3'
RED, GREEN, INK, GREY = '#E5484D', '#17A86B', '#0B0E11', '#6B7280'
d = json.load(open(sys.argv[1]))
T = d['type']
fetched = dt.datetime.fromisoformat(d['fetched'])
DATE = dt.date.fromisoformat(d['date'])
UPDATED = f"{DATE:%b} {DATE.day}, {DATE.year} · {fetched:%H:%M} UTC+8"


def get(url):
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'screenreel/1.0'}), timeout=60))
        except Exception:
            if i == 3: raise
            import time; time.sleep(15 * (i + 1))


def money(v):
    """Spoken-friendly price: $45,197 / $157.85 / $0.0346."""
    if v >= 1000: return f'${v:,.0f}'
    if v >= 1: return f'${v:,.2f}'
    if v >= 0.01: return f'${v:.4f}'
    return f'${v:.6f}'.rstrip('0')


def pct(v, sign=True):
    s = f'{abs(v):.0f}' if abs(v) >= 10 else f'{abs(v):.1f}'
    return (('+' if v >= 0 else '-') if sign else '') + s + '%'


def bn(v):
    return f'${v / 1e9:,.1f} billion'


def md(s):
    x = dt.date.fromisoformat(s); return f'{x:%B} {x.day}'


def logos(ids):
    """Official coin logos from CoinGecko, saved under public/ (the headless renderer can't fetch through the proxy)."""
    rows = get(f"{CG}/coins/markets?vs_currency=usd&ids={','.join(ids)}")
    os.makedirs(f'{ROOT}/public/screenreel/logos', exist_ok=True)
    out = {}
    for r in rows:
        ext = r['image'].split('?')[0].rsplit('.', 1)[-1].lower()
        rel = f"screenreel/logos/{r['id']}.{ext if ext in ('png', 'jpg', 'jpeg', 'webp', 'svg') else 'png'}"
        req = urllib.request.Request(r['image'], headers={'User-Agent': 'screenreel/1.0'})
        open(f'{ROOT}/public/{rel}', 'wb').write(urllib.request.urlopen(req, timeout=60).read())
        out[r['id']] = rel
    return out


spec = dict(type=T, date=d['date'], updated=UPDATED)
cap = {}

if T == 'fear':
    series = d['series'][-90:]
    btc = {}
    for t, p in get(f'{CG}/coins/bitcoin/market_chart?vs_currency=usd&days=95&interval=daily')['prices']:
        btc[dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).date().isoformat()] = p
    streak = d['extreme_fear_streak_days']
    start = series[-streak][0] if streak else series[-1][0]
    b0, b1 = round(btc[start]), round(btc[max(btc)])
    chg = (b1 / b0 - 1) * 100
    pts = [[s[0], s[1], round(btc.get(s[0], 0))] for s in series]
    pts[-1] = [d['date'], d['now'], b1]
    iS = next(i for i, p in enumerate(pts) if p[0] == start)
    spec.update(tab='Sentiment', title='Market sentiment', pill=dict(text=d['label'], color=RED if d['now'] <= 25 else GREY),
        kpis=[dict(label='Fear & Greed Index', value=str(d['now']), sub='out of 100', color=RED if d['now'] <= 45 else GREEN, viz=dict(kind='gauge', v=d['now'])),
              dict(label='Extreme fear streak', value=str(streak), unit='days', viz=dict(kind='ticks', n=min(streak, 50))),
              dict(label='BTC since streak began', value=pct(chg, True).replace('+', '+'), color=RED if chg < 0 else GREEN, sub=f'{money(b0)} to {money(b1)}')],
        panel=dict(kind='chart', title='Fear & Greed vs BTC price, 90 days', x=[p[0] for p in pts],
            series=[dict(name='Fear & Greed', color=RED, axis='left', values=[p[1] for p in pts], fill=True),
                    dict(name='BTC (USD)', color=INK, axis='right', values=[p[2] for p in pts])],
            left=dict(min=0, max=100, ticks=[0, 25, 50, 75, 100], fmt='int'), right=dict(fmt='k'),
            zone=dict(lo=0, hi=25), shade_from=iS, shade_label=f'{streak} DAYS EXTREME FEAR'))
    beats = [
        (f'Crypto has been in extreme fear for {streak} days straight.', 'kpi1'),
        (f"The Fear and Greed Index is at {d['now']} out of 100.", 'kpi0'),
        ('That is near the lowest it can go.' if d['now'] <= 10 else 'Anything under 25 counts as extreme fear.', 'kpi0z'),
        (f'The streak started on {md(start)}, when bitcoin was near ${round(b0, -3):,.0f}.', f'point:{iS}'),
        (f'Today it is near ${round(b1, -3):,.0f}.', f'point:{len(pts) - 1}'),
        (f"That is {'down' if chg < 0 else 'up'} {pct(chg, False)}.", 'kpi2'),
        ('So, is this the bottom, or just the middle? Tell us in the comments.', 'wide'),
    ]
    hook = f"Crypto Fear and Greed Index today: {d['now']} out of 100, extreme fear for {streak} days straight 📉"
    facts = f'$BTC {money(b0)} on {start[5:]} to {money(b1)} on {d["date"]} ({fetched:%H:%M} UTC+8).'
    yt_title = f'Crypto has been in extreme fear for {streak} days #Shorts'
    tags = '#Bitcoin #BTC #Crypto #FearAndGreed #Hotcoin'

elif T == 'trending':
    rows = d['rows'][:5]
    img = logos([r['coin_id'] for r in rows])
    top = rows[0]
    spec.update(tab='Markets', title='Most watched today', pill=dict(text='Top 5 searches, 24h', color=INK),
        kpis=[dict(label='Most watched coin', value=top['name'], viz=dict(kind='logo', url=img.get(top['coin_id']))),
              dict(label=f"{top['sym']} 24h change", value=pct(top['chg24']), color=GREEN if top['chg24'] >= 0 else RED, sub=f"Price {money(top['price'])}"),
              dict(label=f"{top['sym']} market cap rank", value=f"#{top['mcap_rank']}", sub='among all coins')],
        panel=dict(kind='table', title='Most watched coins, last 24 hours', cols=['#', 'Coin', 'Price', '24h'],
            rows=[dict(rank=r['rank'], name=r['name'], sym=r['sym'], logo=img.get(r['coin_id']), price=money(r['price']),
                       chg=pct(r['chg24']), up=r['chg24'] >= 0) for r in rows]))
    word = lambda c: f"{'up' if c >= 0 else 'down'} {pct(c, False)}"
    beats = [
        (f"Everyone is watching {top['name']} today.", 'kpi0'),
        (f"It is the most searched coin right now, {word(top['chg24'])} in 24 hours.", 'kpi1'),
        (f"Number two is {rows[1]['name']}, {word(rows[1]['chg24'])}.", 'row:1'),
        (f"Then {rows[2]['name']}, {word(rows[2]['chg24'])}.", 'row:2'),
        (f"{rows[3]['name']} and {rows[4]['name']} close out the top five.", 'row:4'),
        ('Which one is on your watchlist? Tell us in the comments.', 'wide'),
    ]
    hook = f"Most watched crypto today: {top['name']} (${top['sym']}), {word(top['chg24'])} in 24 hours 👀"
    facts = ' · '.join(f"${r['sym']} {pct(r['chg24'])}" for r in rows) + f" (24h, {d['date']}, {fetched:%H:%M} UTC+8)."
    yt_title = f"Everyone is watching {top['name']} today #Shorts"
    tags = f"#{top['name'].replace(' ', '')} #Crypto #Altcoins #Trending #Hotcoin"

elif T == 'funding':
    mk = sorted(d['shorts'] + d['longs'], key=lambda r: -abs(r['apr']))[:5]
    img = logos([r['coin_id'] for r in mk])
    top = mk[0]
    payer = lambda r: ('Bears pay bulls', RED) if r['apr'] < 0 else ('Bulls pay bears', GREEN)
    btc = d['ref']['BTC']['apr']
    spec.update(tab='Futures', title='Funding rates', pill=dict(text='Perpetual futures, per year', color=INK),
        kpis=[dict(label=f"{top['sym']} funding, per year", value=pct(top['apr']), color=payer(top)[1], sub=payer(top)[0], viz=dict(kind='logo', url=img.get(top['coin_id']))),
              dict(label='BTC funding, per year', value=pct(btc), color=GREEN if btc >= 0 else RED, sub=f"Normal is about +{d['base_apr']:.0f}%"),
              dict(label='Markets where bears pay', value=str(d['n_negative']), sub=f"of {d['markets_checked']} checked")],
        panel=dict(kind='table', title='Most extreme funding today', cols=['#', 'Market', 'Per year', 'Who pays'],
            rows=[dict(rank=i + 1, name=r['name'], sym=r['sym'], logo=img.get(r['coin_id']), price=pct(r['apr']),
                       chg=payer(r)[0], up=r['apr'] >= 0) for i, r in enumerate(mk)]))
    who = 'bears are paying bulls' if top['apr'] < 0 else 'bulls are paying bears'
    beats = [
        (f"{top['name']} {who} {pct(top['apr'], False)} a year.", 'kpi0'),
        ('That is the funding rate on its perpetual futures, shown per year.', 'row:0'),
        (f"Next are {mk[1]['name']} at {pct(mk[1]['apr'], False)} and {mk[2]['name']} at {pct(mk[2]['apr'], False)}, "
         f"{'also paid by bears' if mk[1]['apr'] < 0 and mk[2]['apr'] < 0 else 'a much calmer pace'}.", 'row:2'),
        (f"Bitcoin is at {pct(btc, False)}, close to normal.", 'kpi1'),
        ('Crowded trades can unwind fast. Long or short? Tell us in the comments.', 'wide'),
    ]
    hook = f"{top['name']} (${top['sym']}) funding rate today: {who} {pct(top['apr'], False)} a year 🐻"
    facts = ' · '.join(f"${r['sym']} {pct(r['apr'])}/yr" for r in mk) + f" · $BTC {pct(btc)}/yr ({d['date']}, {fetched:%H:%M} UTC+8)."
    yt_title = f"{top['name']} {who} {pct(top['apr'], False)} a year #Shorts"
    tags = f"#{top['name'].replace(' ', '')} #Funding #CryptoFutures #Crypto #Hotcoin"

elif T == 'stables':
    s = d['series'][-90:]
    pk_d, pk_v = d['peak'][0], d['peak'][1]
    fell = d['d30'] < 0
    spec.update(tab='Markets', title='Stablecoin supply', pill=dict(text=f"{'Falling' if fell else 'Rising'} this month", color=RED if fell else GREEN),
        kpis=[dict(label='All USD stablecoins', value=f"${d['now'] / 1e9:,.1f}B", sub='total supply today'),
              dict(label='Change in 30 days', value=f"{'-' if fell else '+'}${abs(d['d30']) / 1e9:,.1f}B", color=RED if fell else GREEN, sub=pct(d['d30_pct'])),
              dict(label='Record high', value=f"${pk_v / 1e9:,.1f}B", sub=f"on {md(pk_d)}")],
        panel=dict(kind='chart', title='USD stablecoin supply, 90 days', x=[p[0] for p in s],
            series=[dict(name='Supply (USD)', color=GREEN if not fell else RED, axis='left', values=[round(p[1] / 1e9, 2) for p in s], fill=True)],
            left=dict(fmt='b')))
    beats = [
        (f"Stablecoin supply {'fell' if fell else 'rose'} {bn(abs(d['d30']))} in a month.", 'kpi1'),
        (f"All dollar stablecoins together are now worth {bn(d['now'])}.", 'kpi0'),
        (f"The record was {bn(pk_v)}, on {md(pk_d)}.", 'kpi2'),
        ('Stablecoins are the cash traders keep ready to buy.', f'point:{len(s) - 31}'),
        (f"{'Less' if fell else 'More'} of it can mean {'less' if fell else 'more'} buying power.", f'point:{len(s) - 1}'),
        (f"Is the cash {'leaving' if fell else 'coming back'}, or just waiting? Tell us in the comments.", 'wide'),
    ]
    hook = f"Stablecoin supply {'fell' if fell else 'rose'} {bn(abs(d['d30']))} in 30 days 💵"
    facts = f"Total USD stablecoins {bn(d['now'])} on {d['date']}, 30-day change {pct(d['d30_pct'])}, record {bn(pk_v)} on {pk_d}."
    yt_title = f"Stablecoin supply {'fell' if fell else 'rose'} {bn(abs(d['d30']))} in a month #Shorts"
    tags = '#Stablecoins #USDT #USDC #Crypto #Hotcoin'
else:
    sys.exit(f'unknown type {T}')

spec['beats'] = [dict(text=t, target=g) for t, g in beats]
script = ' '.join(t for t, _ in beats)
os.makedirs(f'{ROOT}/src/screenreel', exist_ok=True)
json.dump(spec, open(f'{ROOT}/src/screenreel/spec.json', 'w'), indent=1, ensure_ascii=False)

risk = 'Futures trading is high risk. Not financial advice.' if T == 'funding' else 'Not financial advice.'
os.makedirs(f'{ROOT}/out/screenreel', exist_ok=True)
date_tag = f"{d['date']}"
caps = f"""## FB + IG Reel
{hook}

{script}

{facts}

Follow Hotcoin for more

{risk} Voice: elevenlabs.io
{tags}

## TikTok
{hook} {facts} {risk} {tags.lower()} #fintok

## YouTube title
{yt_title}

## YouTube description
{hook}

{script}

{facts}

New Shorts every day. Subscribe so you don't miss one.

Try Hotcoin: https://www.hotcoin.com/?utm_source=youtube&utm_medium=short&utm_campaign=screen-reel&utm_content={T}-{date_tag}
{risk} Voice: elevenlabs.io

{tags}
"""
open(f'{ROOT}/out/screenreel/{d["date"]}-{T}.md', 'w').write(caps)
print(script)

if '--no-vo' in sys.argv:   # layout checks without spending voice credits: fake timings, ~2.8 words/s
    words, t = [], 0.0
    for w in script.split():
        words.append([w, round(t, 3), round(t + 0.3, 3)]); t += 0.36 + (0.45 if w[-1] in '.?!' else 0)
    json.dump({'script': script, 'words': words, 'fake': True}, open(f'{ROOT}/src/screenreel/vo.json', 'w'))
    sys.exit()
req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/cjVigY5qzO86Huf0OWal/with-timestamps?output_format=mp3_44100_128',
    data=json.dumps({'text': script, 'model_id': 'eleven_multilingual_v2',
                     'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.25}}).encode(),
    headers={'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy'), 'content-type': 'application/json'})
r = json.load(urllib.request.urlopen(req, timeout=180))
os.makedirs(f'{ROOT}/public/screenreel', exist_ok=True)
open(f'{ROOT}/public/screenreel/vo.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
a = r['alignment']; words = []; cur = ''
for c, s0, e in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
    if c.isspace():
        if cur: words.append([cur, st, last]); cur = ''
        continue
    if not cur: st = s0
    cur += c; last = e
if cur: words.append([cur, st, last])
assert len(words) == len(script.split()), (len(words), len(script.split()))
json.dump({'script': script, 'words': words}, open(f'{ROOT}/src/screenreel/vo.json', 'w'))
print('VO seconds', round(words[-1][2], 1))
