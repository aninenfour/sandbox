# Daily 18:30 trader data post (X main + Telegram)

Replaces the stopped Top 5 Gainers. One animated data GIF a day, a real number traders can use.
Calendar lane: 18:30 UTC+8, X main + Telegram (calendar/ in PR #3). Live since Dec 17 2026 (Alex: "ensure we have a daily post in this style").

## Formats (rota.json picks one per weekday)
| type | hero | source (free, no key) |
|---|---|---|
| funding | most extreme annualized funding, 4 markets + $BTC board, tags projects | Hyperliquid info API `predictedFundings` (rate + interval for 3 large venues), CoinGecko derivatives OI |
| stables | total USD stablecoin supply, 90-day line, 30-day change | DefiLlama stablecoins |
| fear | Fear & Greed today, 90-day step chart, streak | alternative.me |
| trending | 5 most watched coins today, 24h change, tags #1 | CoinGecko trending + markets (never named publicly) |
| oi (to build) | biggest 24h open interest jumps and drops | CoinGecko derivatives OI, daily snapshots in /mnt/project-files/trader-data/snapshots |

Not possible free from the cloud (checked Dec 17 2026): ETF flows (Farside 403, SoSoValue needs key),
liquidations (CoinGlass needs key). A CoinGlass API key would unlock both.

## Steps (daily scheduled task, 17:41 UTC+8, post at 18:30)
1. Check Publer: if X main already has a post scheduled 18:15 to 18:45 today, stop (no duplicates).
2. `bash social/trader-data/daily.sh` picks today's type from rota.json, fetches, runs sanity.py (falls back to
   `trending` if the day's data fails), renders the animated GIF + MP4 (render-anim.mjs), writes captions (caption.py),
   commits the GIF to `posts/` (public raw URL) and copies everything to /mnt/project-files/trader-data/<date>/.
   It prints DATE, TYPE, GIF_URL, CAPTIONS, FRAME.
3. LOOK at FRAME: no overlap, nothing cut, logos present.
4. Publer, scheduled 18:30 +08:00: X main (6a72f2aa4bc9fe4b339c4e09) GIF with the X post, the X reply as a follow-up
   comment; Telegram Hotcoin Announcements (6b06a3329879bc40ec04e64e) GIF with the TG caption; Threads Hotcoin
   Exchange (6b23a042a6c474a9a4a4b12b) as a VIDEO post with MP4_URL (Publer sends no GIF type to Threads), X caption
   without the @handle line, #Crypto as the only hashtag.

## Look (Dec 17, approved: "better much better")
Animated cut-out collage (render-anim.mjs): grainy B&W Unsplash cutouts on a lime circle, 12 fps stop motion with a
small per-frame boil, headline + logo still, 3 s loop. Backgrounds rotate by day (classic, gradient, sunburst,
halftone, ink). Per type: trending = ranked torn clippings + binoculars ("Everyone is watching $X today.");
funding = bear pays bull, coins fly ("$X bears are paying bulls N% a year."); fear = trembling mask, day page torn off;
stables = drain swirls, USDT/USDC spiral in. Never name where stats come from (graphic or caption).

## Rules
No competitor names (venues are "three large perp venues"). No political tokens (TRUMP, MELANIA, WLFI, USD1 are
filtered). Tags only from CoinGecko's official X handle field. Sources and times go in the reply, not on the image.
No italics, no em dashes, one 🟩 per post.
