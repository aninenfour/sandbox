# Threads news posts (one run = one post)

Account: Threads "Hotcoin Exchange" (@hotcoinex), Publer id `6b23a042a6c474a9a4a4b12b`.
Asked by Alex, Dec 17 2026: Threads gets 3+ posts a day: the 18:30 trader data post, memes, industry data posts,
plus 1 to 2 plain text news posts "an 8th grader can read" (example: "MicroStrategy bought X BTC",
"Nvidia stock fell 20% since ..."). This runbook is only the text news part.

Schedule: scheduled task fires 13:07 and 21:07 Beijing. Each run publishes at most ONE post, right away.
Never touch 18:30 (trader data post owns it). Read `/CLAUDE.md` and `social/x-voice/IDENTITY.md` first.

## 1. Gate
- Publer, this account: list published posts of the last 24 h and scheduled posts of the next 3 h.
- Skip if a text news post from this runbook went out less than 4 h ago, or if anything is scheduled on this
  account within 30 min of now (move on, don't stack).
- Do not repeat a story already posted on this account in the last 48 h.
- Publer down: retry twice over ~3 min, then stop and log. Never post blind.

## 2. Pick the story
`python3 -I social/x-voice/breaking/check.py --since-min 720 --top 20 --pretty`, plus one web search for the
biggest crypto and stock market news of the last 12 h (feeds lag).

The bar (lower than X BREAKING, because Threads wants daily news, not only shocks):
- **Happened**: a done fact with a number. No previews, predictions, analyst opinions, rumours.
- **Confirmed**: 2 reputable outlets or 1 primary source (company filing, SEC, Fed, on-chain, Hotcoin).
  Open the source and copy the number from it. Never round in a way that changes the meaning.
- **Known names**: Bitcoin, Ethereum, top-20 coins, stablecoins, big companies everyone knows (Nvidia, Tesla,
  Apple, Strategy/MicroStrategy, BlackRock), the Fed, ETFs, gold. Stocks are fine: Hotcoin lists stock perps.
- **Safe**: no competitor exchange named; politics as data only, no side, no politician quote as the hook;
  no deaths, victims or "allegedly".
- Prefer: big company buys/sells crypto, ETF flows streaks, a coin/stock at a yearly high or low, a big % move
  since a named event, a record. No story clears the bar: post nothing, log the near miss.

## 3. Write it (8th grade)
- Line 1: the fact in under 15 words, past tense, one number. "Strategy bought 10,624 more Bitcoin this week."
- Line 2 to 3: why a normal person should care, in short words. Max 2 short sentences. No jargon
  (say "money leaving" not "net outflows", "bets on price going up" not "longs"). If a term is needed, explain it.
- Optional last line: a simple question to get replies ("Would you buy the dip?").
- Exactly one hashtag, the topic, at the very end: `#Bitcoin`, `#Crypto` or `#Stocks` (Threads turns the first
  tag into the post's topic; extra tags do nothing). One 🟩 max. Cashtags allowed ($BTC). Under 300 characters.
- No em dashes, no hype words (see IDENTITY.md), no links (links cut reach; keep the source in the log),
  no "Not financial advice" unless it talks about buying/selling a price.
- Date anything that could look old ("today", "this week", "since Nov 3").

## 4. Post and log
- Publer `submit_publer_posts`, `when: "now"`, `platform: "threads"`, `account: 6b23a042a6c474a9a4a4b12b`,
  `post_type: "status"`, label `Threads news`.
- Append one line to `/mnt/project-files/threads-news/log.md`:
  `YYYY-MM-DD HH:MM | POSTED/SKIP | story | source URL(s) | post text or skip reason`.
- Reply in the thread only if a post fails or the rules above made you skip twice in a row.
