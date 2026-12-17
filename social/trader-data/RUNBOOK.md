# Daily 18:30 trader data post (X main + Telegram)

Replaces the stopped Top 5 Gainers. One clean white data post a day, a real number traders can use.
Calendar lane: 18:30 UTC+8, X main + Telegram (calendar/ in PR #3). Mode lives in `rota.json` (`demo` until Alex OKs).

## Formats (rota.json picks one per weekday)
| type | hero | source (free, no key) |
|---|---|---|
| funding | most extreme annualized funding, 4 markets + $BTC board, tags projects | Hyperliquid info API `predictedFundings` (rate + interval for 3 large venues), CoinGecko derivatives OI |
| stables | total USD stablecoin supply, 90-day line, 30-day change | DefiLlama stablecoins |
| fear | Fear & Greed today, 90-day step chart, streak | alternative.me |
| oi (to build) | biggest 24h open interest jumps and drops | CoinGecko derivatives OI, daily snapshots in /mnt/project-files/trader-data/snapshots |

Not possible free from the cloud (checked Dec 17 2026): ETF flows (Farside 403, SoSoValue needs key),
liquidations (CoinGlass needs key). A CoinGlass API key would unlock both.

## Steps (run at 18:05 UTC+8, post by 18:30)
1. `type=$(python3 -c "import json,datetime as d;r=json.load(open('social/trader-data/rota.json'));t=r[d.datetime.utcnow().__add__(d.timedelta(hours=8)).strftime('%a').lower()];print(r['fallback'].get(t,t) if t=='oi' else t)")`
2. `python3 social/trader-data/fetch.py $type` (CoinGecko throttles: it retries on 429 by itself).
3. `node social/trader-data/render-art.mjs` (v2 editorial art, default since Alex's Dec 17 feedback; `render.mjs` is the old white chart look) ` social/trader-data/data/<date>-$type.json` then LOOK at the PNG: no overlap,
   nothing cut, logos present. A missing logo means drop that row (re-run is fine), never draw one.
4. `python3 social/trader-data/caption.py social/trader-data/data/<date>-$type.json` gives X post, X reply, TG caption.
5. Sanity checks before posting: funding hero within ±500%/yr, stablecoin total $150B to $500B, F&G 0 to 100,
   data fetched under 60 min ago. If a check fails, skip the day and say why.
6. Run the calendar guard (calendar/README.md) for lane 18:30 on X main and TG.
7. mode `demo`: copy PNG + .md to /mnt/project-files/trader-data/<date>/ and stop. mode `live`: Publer, X main
   (id 6a72f2aa4bc9fe4b339c4e09) image post at 18:30 with the reply as a thread comment; Telegram with the TG caption.

## Look (v2, Dec 17)
ForkLog-style editorial art in Hotcoin green: grainy B&W cutout object (art/, made by cutout.py from Unsplash) on a flat lime circle, deep green field, torn paper foot, one plain fact as the headline. Objects per type: fear = terrified mask, funding = bear (shorts) / bull later (longs), stables = coin stacks + USDT/USDC logos. Copy: one plain fact, no riddles, no extra comparisons.

## Rules
No competitor names (venues are "three large perp venues"). No political tokens (TRUMP, MELANIA, WLFI, USD1 are
filtered). Tags only from CoinGecko's official X handle field. Sources and times go in the reply, not on the image.
No italics, no em dashes, one 🟩 per post.
