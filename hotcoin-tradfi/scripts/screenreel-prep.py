#!/usr/bin/env python3
"""Screen Reel (FB/IG 9:16 data Reel, "filmed laptop screen" format) prep.

Usage: python3 scripts/screenreel-prep.py <fear-json> [--no-vo]
  <fear-json>: social/trader-data/data/<date>-fear.json (from social/trader-data/fetch.py fear)
Writes src/screenreel/data.json (series + numbers) and, unless --no-vo, public/screenreel/vo.mp3 plus word timings.
Sources: Fear & Greed from api.alternative.me/fng (via fetch.py), BTC daily close from CoinGecko
/coins/bitcoin/market_chart (USD). VO: ElevenLabs premade voice Eric (free tier, Alex OK'd Dec 16).
"""
import json, sys, os, base64, urllib.request, datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fear = json.load(open(sys.argv[1]))
series = fear['series'][-90:]

req = urllib.request.Request('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=95&interval=daily',
                             headers={'User-Agent': 'screenreel/1.0'})
btc = {}
for t, p in json.load(urllib.request.urlopen(req, timeout=60))['prices']:
    btc[dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).date().isoformat()] = p  # last value per day wins (latest)
pts = [{'d': d, 'fg': v, 'btc': round(btc.get(d, 0))} for d, v, _ in series]

streak = fear['extreme_fear_streak_days']
start = series[-streak][0]
btc_start = round(btc[start]); btc_now = round(btc[max(btc)])
out = dict(date=fear['date'], fg_now=fear['now'], label=fear['label'], streak=streak, streak_start=start,
           btc_start=btc_start, btc_now=btc_now, btc_now_date=max(btc), btc_chg=round((btc_now / btc_start - 1) * 100),
           points=pts)
json.dump(out, open(f'{ROOT}/src/screenreel/data.json', 'w'), indent=1)
print({k: v for k, v in out.items() if k != 'points'})

if '--no-vo' in sys.argv:
    sys.exit()
k = lambda n: f'{round(n / 1000)} thousand'
script = (f"Crypto has been in extreme fear for {streak} days straight. The fear and greed index is at {fear['now']} out of one hundred. "
          f"That is near the lowest it can go. The streak started on {dt.date.fromisoformat(start):%B} {int(start[-2:])}, "
          f"when bitcoin was near {k(btc_start)} dollars. Today it is near {k(btc_now)}. "
          f"That is down {abs(out['btc_chg'])} percent. So, is this the bottom, or just the middle? Tell us in the comments.")
print(script)
req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-speech/cjVigY5qzO86Huf0OWal/with-timestamps?output_format=mp3_44100_128',
                             data=json.dumps({'text': script, 'model_id': 'eleven_multilingual_v2',
                                              'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.25}}).encode(),
                             headers={'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy'), 'content-type': 'application/json'})
r = json.load(urllib.request.urlopen(req, timeout=120))
os.makedirs(f'{ROOT}/public/screenreel', exist_ok=True)
open(f'{ROOT}/public/screenreel/vo.mp3', 'wb').write(base64.b64decode(r['audio_base64']))
a = r['alignment']; words = []; cur = ''
for c, s, e in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
    if c.isspace():
        if cur: words.append([cur, st, last]); cur = ''
        continue
    if not cur: st = s
    cur += c; last = e
if cur: words.append([cur, st, last])
json.dump({'script': script, 'words': words}, open(f'{ROOT}/src/screenreel/vo.json', 'w'))
print('VO seconds', words[-1][2])
