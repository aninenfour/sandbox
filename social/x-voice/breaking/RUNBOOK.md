# BREAKING runbook (one hourly run = one check)

Main X account "Hotcoin 🟩" (@HotcoinGlobal), via Publer. Read `../IDENTITY.md` (voice, emoji, banned words) and
`/CLAUDE.md` (content rules) first. Owner rules here win where they differ.

The promise to followers: when Hotcoin says BREAKING, it happened, it matters for something you can trade, and it
is short. Being right beats being first. Most hours post nothing.

## 0. Gate
1. Read `config.json`. `mode` = `off`: do steps 1 to 3 and log only near-misses, post nothing.
2. Publer, X main (`x_account_id`): list published posts of the last 24 h and scheduled posts of the next 2 h.
   - Count today's posts (Beijing day). At `main_account_daily_cap`: stop.
   - Count today's posts labelled `BREAKING` (or starting "🟩 BREAKING" / "🟩 JUST IN"). At the cap: stop.
   - Last BREAKING less than `min_minutes_between_breaking` ago: only a far bigger story may go (Fed decision,
     a top-10 coin moving 8%+, an ETF approval). Otherwise stop.
   - Publer down: retry twice over ~3 minutes. Still down: stop and log `publer down`. Never post blind.

## 1. Find candidates
`python3 -I social/x-voice/breaking/check.py --pretty` (takes about 20 s). It prints ranked candidates with outlets,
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

## 4. Post
- `mode` = `publish`: `submit_publer_posts` with `when: "now"`, `account: x_account_id`, `platform: "twitter"`,
  `labels: ["BREAKING"]`. One call. A timeout: check `get_publer_job_status` and the published list before trying
  again, never submit twice.
- `mode` = `draft`: same with `when: "draft"`. The human publishes it.
- Check it went out (published list, or the job status), then log it.

## 5. Log
Append one row to `log.md` for every post, draft or near-miss (a candidate scoring 7+ that you skipped), then
commit and push to the working branch with a one-line message. Plain skips are not logged.
