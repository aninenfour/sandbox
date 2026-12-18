# BREAKING runbook (one hourly run = one check)

Main X account "Hotcoin 🟩" (@HotcoinGlobal), via Publer. Read `../IDENTITY.md` (voice, emoji, banned words) and
`/CLAUDE.md` (content rules) first. Owner rules here win where they differ.

The promise to followers: when Hotcoin says BREAKING, it happened, it matters for something you can trade, and it
is short. Being right beats being first. Most hours post nothing.

## 0. Gate
1. Read `config.json`. `mode` = `demo` (current): do every step, but step 4 writes a row to the Google Doc instead of
   Publer, and nothing in Publer is created or changed. `mode` = `off`: steps 1 to 3, log near-misses only.
2. Publer, X main (`x_account_id`): list published posts of the last 24 h and scheduled posts of the next 2 h.
   - Count today's posts (Beijing day). At `main_account_daily_cap`: stop.
   - Count today's posts labelled `BREAKING` (or starting "🟩 BREAKING" / "🟩 JUST IN"). At the cap: stop.
   - Last BREAKING less than `min_minutes_between_breaking` ago: only a far bigger story may go (Fed decision,
     a top-10 coin moving 8%+, an ETF approval). Otherwise stop.
   - Publer down: retry twice over ~3 minutes. Still down: stop and log `publer down`. Never post blind.

In demo mode every "stop" above and every skip below still ends with the one SKIP row in the Google Doc (step 4).

## 1. Find candidates
`python3 -I social/x-voice/breaking/check.py --top 20 --pretty` (takes about 20 s; use --top 20 so recaps of an already covered story do not hide new ones). It prints ranked candidates with outlets,
age in minutes, flags and Hotcoin prices. Also run one web search for "breaking crypto news" restricted to the last
hour, in case the feeds lag.

## 2. The bar (all must hold, otherwise skip and stop)
- **Happened.** Past tense, a done fact: a decision, a launch, an approval, a hack, a filing, a purchase, a record,
  a price level actually crossed. Never "could", "may", "set to", previews, predictions, analyst views, rumours.
- **Confirmed.** 2 independent reputable outlets (Reuters, Bloomberg, AP, CNBC, WSJ, FT, CoinDesk, The Block,
  Decrypt, Cointelegraph) or 1 primary source (Fed, SEC, Treasury, the company itself, an on-chain explorer, Hotcoin).
- **Fresh.** BREAKING only if it broke within `breaking_max_age_min`. Up to `just_in_max_age_min` it can go as
  "JUST IN" (max `max_just_in_per_day`). Older: skip.
- **Tradable.** It moves, or will move, something our users trade: top-20 crypto, stablecoins, Fed/rates/CPI/jobs,
  or a stock, ETF, index or metal we list (check the Hotcoin ticker for `<x>b_usdt` / perps).
- **Big enough.** A trader would stop scrolling. Tests: price trigger hit (BTC 2.5% / ETH 3.5% / top coin 5% in
  60 min), a new yearly high or low, a decision by the Fed/SEC/a government, a top company's big move, a hack over
  $50M, a big name everyone knows at the centre.
- **Safe.** No competitor exchange named, even when it is the news (then skip, or report only the market effect if
  it stands alone). Politics as data only, never a side, never a politician's quote as the headline. No deaths,
  victims, crime blamed on a named person, or anything that needs "allegedly".

Price-only trigger with no confirmed cause: post the move itself ("$BTC fell 3.1% in an hour") and nothing about why.

Hotcoin's own announcements are not BREAKING. A new spot listing or a big campaign goes out as `ON HOTCOIN`
(template in `../IDENTITY.md`) if no human has posted it within 2 h of the notice. Routine perps launches, delistings
and maintenance: skip (the team covers them).

## 3. Write it (template T1 / T2 in `../IDENTITY.md`)
```
🟩 BREAKING: <what happened, past tense, one line, max ~90 characters>

<one line with the key number or what it means, cashtags for every asset>
```
- 2 lines, max 220 characters. One 🟩, no other emoji. No hashtags. No link in the main post. No em dashes.
- Numbers exactly as the source states them, rounded the same way. Prices from the Hotcoin ticker.
- Spell names fully the first time (Federal Reserve, not "Fed", is fine either way; "SEC" is fine).
- Reply (`follow_up_comments`, `delay_hours` 0) only when a coin or asset we list is in it:
  `$<TICKER> on Hotcoin now: <price> <▲/▼><24h %> (24h)` / `Not financial advice.` / `<trade_link>`.
  Check `<slug>` resolves (HTTP 200) before using it; otherwise use https://www.hotcoin.com/en_US/markets/.

## 4. Post (or, in demo mode, write the demo row)
- `mode` = `demo`: write exactly ONE row per run to the Google Doc `demo_doc_id`, POST or SKIP alike. Columns, in
  order: checked (e.g. "Dec 17, 14:37"), verdict (POST / JUST IN / SKIP), top story + when the first outlet
  published it (Beijing time), the exact post we would send (for SKIP: "Nothing." plus, if useful, what it would
  have looked like), source links (max 3, short and readable: the outlet's own article URL; a `news.google.com/rss/articles/...` link is not readable, so find the article's own URL with one web search, or write the outlet name and headline instead), reaction time ("would have been
  about N min after it broke" = run time + 3 min minus first publish time), why (one or two sentences).
  How (Google Docs connector, one call, newest row on top): write the 7 strings as a JSON list to row.json, run
  `python3 -I social/x-voice/breaking/gdoc_top.py row.json`, send its output to `update_doc`. It needs no read: the
  header row ends at a fixed index (726). If the intro or header text is ever edited, re-measure with `read_doc`
  and update HEADER_END. `gdoc_row.py` (append at the bottom, 2 guarded writes) is the fallback.
  On a revision mismatch, read again and redo that step. Never create a second doc. No em dashes in the row.
- `mode` = `publish`: `submit_publer_posts` with `when: "now"`, `account: x_account_id`, `platform: "twitter"`,
  `labels: ["BREAKING"]`. One call. A timeout: check `get_publer_job_status` and the published list before trying
  again, never submit twice.
- `mode` = `draft`: same with `when: "draft"`. The human publishes it.
- Check it went out (published list, or the job status), then log it.

## 5. Log
Demo mode: the Google Doc row is the log; do not commit. Other modes: append one row to `log.md` for every post, draft or near-miss (a candidate scoring 7+ that you skipped), then
commit and push to the working branch with a one-line message. Plain skips are not logged.
