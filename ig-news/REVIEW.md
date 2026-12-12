# Daily review: social media lead for @hotcoinex

Runs once a day (06:50 UTC+8), before the 07:40 news run. Goal: make the desk a bit better each day, or
change nothing when nothing needs changing. Skipping is a valid outcome.

## 0. Setup
```bash
cd /home/user/sandbox && git checkout claude/ig-news-automation && git pull --ff-only origin claude/ig-news-automation
python3 -c "import playwright" 2>/dev/null || pip install -q playwright==1.49.1
```
Read `ig-news/PLAYBOOK.md`, `ig-news/STYLE_NOTES.md`, `ig-news/state/log.json`, `ig-news/state/review_log.json` (if present).

## 1. Look at the numbers (Publer)
- `analyze_recent_performance` / `get_post_insights` for **Hotcoin Exchange (Instagram)** and **Hotcoin (Facebook)**, last 7 days.
- For each desk post (ids in log.json) note reach, likes, comments, saves, shares; compare news vs tutorial vs weekly, and against Hotcoin's other IG posts.
- Posts younger than 24 h: too early to judge, look but don't conclude.
- Mondays only: `get_best_times_to_post` (IG, 30 days). Move a slot only if the data clearly says so.

## 2. Look at yesterday's work
- Open every slide and Story the desk rendered in the last 24 h (`ig-news/media/<id>/`). Check: clipped or overlapping text, a face covered by an inset, low-res or off-topic photos, awkward line breaks, repeated words, stale numbers on the CTA card.
- Re-read every hook (cover + caption line 1) against STYLE_NOTES. Write a better version for each one that could be simpler or catchier.
- **Owner rules, Dec 5 (check every desk post of the last 24 h AND everything still scheduled for the next 36 h, all
  channels: IG, FB, Story, TikTok, X main, Hotcoin Research X, TG, LinkedIn):**
  1. Competitors (as the news subject = OK; as a price/data source = error): `python3
     ig-news/tools/lint_public_text.py <spec>` on each post (spec must hold its `"captions"` block incl.
     `first_comment`) must have no ERROR; also read the Publer captions (`list_publer_posts`, state scheduled
     and published) for Binance, Coinbase, Bitstamp, OKX, Bybit, Kraken, Bitget, KuCoin, Gate, HTX, MEXC, Bitfinex,
     Gemini, Crypto.com, Upbit, Bithumb and look at every slide / contact sheet for "Source:
     <exchange>", a competitor price/chart label or a competitor logo/app screen. Price numbers in public text: from `tools/hotcoin_price.py` ("Hotcoin price") or with no source.
  2. Cashtags: every asset in every caption / X / TG post has its $CASHTAG at least once.
  3. Virality: line 1 < ~70 chars with a number, conflict or question; 2-3 numbers max; one one-tap question; no
     data-log X posts (timestamps, "(source, time)" brackets, 8+ numbers).
  A scheduled desk post that fails 1 or 2 is a real error: fix it now (`update_publer_post` for captions; first comments
  and media can't be edited: draft + replacement at the same time, PLAYBOOK §8). A published one: don't delete, list it
  with its link in the review log for the owner. Record the counts in `review_log.json` (`"public_text": {"checked",
  "competitor_hits", "missing_cashtags", "fixed"}`).

## 3. Decide
Ask: is there **one or two** changes that would clearly make tomorrow's posts better? Examples:
- a recurring visual bug → fix it in `render.py` / `extra_templates.py` / `cta.py`, re-render one recent post to prove it, look at it
- weak hooks → add a rule + before/after example to STYLE_NOTES
- a format clearly beating others → shift the mix or slide structure in PLAYBOOK
If nothing clears that bar, change nothing.
Limits: at most 2 changes a day (so their effect can be seen); never touch facts already verified; don't edit or delete posts that are already published; a not-yet-published post may only be fixed for a real error (wrong fact, broken render), using the draft-and-reschedule procedure in PLAYBOOK §8.

## 4. Record
- Append to `ig-news/state/review_log.json`: `{"date", "metrics_summary", "findings":[...], "changes":[...], "skipped": bool}`.
- If rules changed: add a dated line to STYLE_NOTES "Changelog".
- Commit and push to `claude/ig-news-automation`.
- End with at most 3 lines: what you looked at, what you changed (or "no change needed"), and any idea that needs the owner's decision (e.g. new format, budget, new channel). Don't make those decisions yourself.

**Team posts (owner, Dec 12):** posts made by the Hotcoin team (not by this desk) are out of scope. Don't count, log or report their missing cashtags or hashtags; review only the desk's own posts against the rules.
