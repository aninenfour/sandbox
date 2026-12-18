# Style notes (living rules from the daily review)

Every news/tutorial run reads this file and follows it. The daily review (REVIEW.md) adds or updates rules here.
Newest rules win over older ones and over PLAYBOOK.md wording where they conflict on style (not on facts or safety).

## OWNER FEEDBACK, Oct 28 (full revision due Thu Oct 29 morning, then checked every week)
- **News carousels look ugly**: the black background must go, the fonts can be better, slides must be **graphic-led, not text-led**, and must stop looking the same every day.
- **Stats must look modern, like Hotcoin's own X posts: the graphic on top** (big chart/visual first, short text under it). Look at the X account's recent posts in Publer before redesigning.
- **Hooks must be instantly clear.** Bad: "$1,000 since 2020. Who won?" (owner: weird, doesn't understand it, not interesting). A hook names the concrete thing and the payoff in plain words, e.g. "Bitcoin turned $1,000 into $8,648. Gold: $2,572." Read it as a stranger: if it needs the next slide to make sense, rewrite it.
- **Style review every week** (owner: "you seem to forget it"): the Monday learning run must look at our last 7 days of slides next to top accounts and Hotcoin's X posts and ship at least one visual upgrade, with before/after renders.
- Don't touch posts that are already scheduled or published.
- Done Oct 29: news v2 (news2.py) + Academy v2. See PLAYBOOK §4/§6. Before/after: research/2026-W44/style-revision-before-after.jpg.

## OWNER DECISION, Dec 18: Grow IG and TikTok plan
The owner approved the "Grow IG and TikTok" plan on Dec 18; the full rules are in PLAYBOOK.md "GROW IG AND TIKTOK PLAN (owner approved Dec 18)", which wins over older sections. In short: tier list v2, DOT MATRIX, IN COMMON and photo + text slideshow Reels are STOPPED; news and Academy carousels no longer go to the IG feed (news: IG Story + FB + TikTok photo + Research X; Academy: IG Story + FB + Research X, no TikTok) and the IG Story text never says "New post"; WHAT IF B2 runs Sunday 21:30 only on TikTok + FB Reels + X; CHART LESSON runs Thursday ~15:00 on TikTok + Research X + TG, its cover opening with the day's market move (next: Thu Dec 24); keep 6 h between videos and 2 h between a photo post and a video on IG and TikTok.

## OWNER FEEDBACK, Dec 16: MEME REACT (mandatory)
- Owner Dec 16: meme videos carry a joke, not the news line; stats go in the caption. Two-beat setup/punchline with a clip and music switch works. Text must be big and readable at a glance.
- Owner's words: "I'm part of the 60% is not readable", "the most bitcoin in loss is line from caption of the post not video, video must have a joke". Rebuilt the same day as a two-beat meme with ig-news/memebeats.py: setup clip + top line + sad music, hard cut, punchline clip (an "aura" moment) + top line + a banger whose drop lands on the cut frame. No stat boxes on screen. Lines ~110 px black on a white meme band, max 3 lines. Example: media/2026-12-16-memereact-btc-underwater/ (Neymar sad then Haaland aura).

## OWNER FEEDBACK, Dec 8: "write normal sentences" (mandatory, every format and channel)
- Copy reads like a person talking: full, natural sentences. No list/stat fragments ("Wallets: 14. Networks: 9."),
  no "Me: / Him:" dialogue, no clipped telegram style.
- Don't make every item the same joke shape. Mix jokes with sincere lines (respect, admiration) when a set has many items.
- No repeated stamps/badges across slides ("MAD RESPECT" on 3 slides read as repetitive): show it through copy and expression.
- Slide headers in character/holder carousels: full name only ("Bitcoin"), no logo, no ticker (cashtags go in the caption).

## OWNER FEEDBACK, Dec 7: "hero bigger, text low, no empty footer" (mandatory, every 9:16 Reel/Story video)
Owner, on the Dec 7 16:00 DOT MATRIX in the feed: "why all our videos are that high? Like the unused footer space is crazy. Fix all of your setups to ensure our content of people or those arts are having nice more spot and text is closer to bottom." In the feed the IG UI sits UNDER the video, so our old 440 px bottom reserve read as a dead band.
- **New 9:16 layout (1080x1920), numbers in `ig-news/tools/safezones.py`:** top reserve **180 px**; the hero (person cut-out, photo, art, chart, dot scene, tier board, VS circles) fills roughly **y 180..1350** and is visibly bigger than before; the headline is anchored **LOW: last text baseline y 1600-1640** (target 1620), never mid-frame; bottom reserve **280 px (y 1640..1920)** only for the Reels-tab caption overlay (a person may run into it, text never does); right **140 px clear below y 1000** (like/comment buttons); headline inside the IG grid **4:5 centre crop y 285..1635**.
- **4:5 cuts from a 9:16 master** (X / Telegram): crop at y 285 (`crop=1080:1350:0:285`, same as the grid) so the low headline stays in; white-background templates (chart lesson) take y 186..1626 scaled to 1350 high with invisible white side pads so the logo stays too.
- Done Dec 7 in every live template: dotmotion.py (9:16), whatif_b2.py + stories/whatif_b2.js, chartlesson (ChartLesson.tsx + build.py), memereact.py, tierlist_v2.py (reel + tiktok). MEME REACT keeps its meme-on-the-bottom concept: title from y 300, meme x1.15 (`hero_zoom`) but auto-capped so hands/head never reach the stats (a reaching clip like the Dec 4 one stays at its old size; pick clips with the face low in the frame to get the bigger hero). Each writes `safezones.jpg` from tools/safezones.py (red = UI reserves, cyan = 4:5 grid crop, yellow = the 1620 baseline). Before/after: `research/2026-W50/video_layout_before_after.jpg`; test renders: `research/2026-W50/layout_test/`.
- Check before scheduling every vertical video: Read cover + contact sheet + safezones.jpg: hero big, headline low (on or just above the yellow line), nothing in red but the hero, nothing key cut by the cyan lines, TikTok/no-CTA cut still clean.

## OWNER FEEDBACK, Dec 5 (mandatory, every channel, every format)
Guard: `python3 ig-news/tools/lint_public_text.py <post.json|spec.json> [--captions c.json]` must say PASS before
anything is scheduled. render.py, reel.py, story.py, whatif_b2.py, memereact.py, dotmotion.py, chartlesson/build.py and
holders/holders.py stop on its ERRORs. Save every caption you schedule in the spec's `"captions"` block
(`ig, fb, tiktok, story, x, x_research, tg, linkedin, first_comment`) so the lint sees them.
1. **Never use a competitor exchange as a price/data source where a reader can see it**: captions, first comments,
   replies, slides, chart labels, video text, Story, X, TikTok, TG. (Owner, Dec 5 follow-up: naming a competitor
   **as the news** is OK, e.g. "Binance crash", "Coinbase Code Red"; "data from Coinbase" is not: keep it off the post.)
   Competitors: Binance, Coinbase, Bitstamp, OKX, Bybit, Kraken,
   Bitget, KuCoin, Gate, HTX, MEXC, Bitfinex, Gemini, Crypto.com, Upbit, Bithumb and every other exchange.
   - Check prices against any source **internally** (post.json `sources`/`facts`/`notes`, state/log.json). Never on a
     slide `source` field either: those lines get copied into the first comment.
   - Prices come from **Hotcoin first**: `python3 ig-news/tools/hotcoin_price.py ticker btc eth` / `klines btc 1d`
     (chartlesson/fetch_data.py uses it automatically). Only then may public text say "Hotcoin price" / "on Hotcoin".
     Any number that did not come from Hotcoin gets **no price source** in public text. Never label another
     exchange's number as Hotcoin.
   - A competitor as the news itself (e.g. Coinbase's "Code Red", a Binance outage) is fine: name it as the subject,
     but every price in that post is "Hotcoin price" or unsourced, and no competitor logo/screen/badge is drawn
     (real photo or none). Its stock is fine as a cashtag ($COIN). "BTC hit $X on <exchange>" is a data source: say
     "<exchange> flash crash" and give the Hotcoin price, or no number.
   - Non-exchange sources are fine: company filings, CNBC, Reuters, Bloomberg, Yahoo Finance (stocks), CoinGecko,
     Fear & Greed (alternative.me), The Block.
2. **Cashtags for every asset** in captions and X/TG posts, at least on the first mention: $BTC, $ETH, $SOL, $XRP,
   $MSTR, $COIN, $NVDA, $TSLA ... on X, IG, FB, TikTok and TG. Hashtags (#Bitcoin) do not count.
3. **Viral, not a data log.** First line < ~70 characters with a surprising number, a conflict or a question; short
   punchy lines; 2-3 numbers max (round them: $41.7K, -15%); one one-tap question; a curiosity gap; a timely angle;
   the strongest visual on the cover. Research X posts follow the same rule.
   - Bad (Research X, Dec 5 11:00): "BTC low $41.7K (Bitstamp, Coinbase, Dec 4 23:00 UTC). Strategy: 852,500 BTC at
     $75,424 avg, cost $64.3B. Value at the low $35.5B, paper loss $28.8B (Dec 1: $13.4B)..." (competitors, no
     cashtags, 10+ numbers, timestamp on the hook line, no question)
   - Good: "Saylor paid $75K per $BTC. It just traded at $42K.\n\n$MSTR's paper loss: $28.8B.\nDoubled in 4 days.\n\n
     Would you hold? 👇"
   - Bad: "Bitcoin fell 15% in two days. A 5% stop-loss got you out at -5%" → Good: "$BTC fell 15% in 2 days. A
     stop-loss cut it to 5% 👇"
   - Bad first comment: "Sources: Bitstamp / Binance BTCUSDT daily closes" → Good: "Sources: $BTC daily closes,
     cross-checked with Yahoo Finance. Photos: ... Not financial advice."

## OWNER FEEDBACK, Dec 4 (mandatory)
- Never draw a logo. No real logo file = no logo (use the plain name as text). No competitor exchange branding (e.g. a Coinbase badge) on our slides.

## OWNER FEEDBACK, Dec 3 (mandatory)
- Any post on any channel that mentions Ronaldinho or the Hotcoin 9th anniversary ends with both #Hotcoin9Years #Hotcoin9thAnniversary (keep other hashtags; on X trim other words, never these two).

## OWNER FEEDBACK, Dec 2 (mandatory)
- Posts about a person who died: every channel's caption carries a line that pays respect, e.g. "Whether you agree with him or not, few people shaped how the world thinks about investing more than he did." Do not write "RIP".

## OWNER FEEDBACK, Dec 1 (mandatory)
- **IN COMMON is stopped.** No more parallel-story "What do X and Y have in common?" Reels.
- **TIERLIST_V2 (the old tier list "sucks", full redo; tier lists STOPPED Dec 18, Grow plan):**
  - Title must be complete and self-explanatory, e.g. "10 assets ranked by return since ChatGPT launched (Nov 2022 to Nov 2026)", not a cryptic pill like "4 years since ChatGPT".
  - Minimal, clean look: white / very light background, the real Hotcoin logo as a faint watermark (low opacity), dark text, tier colours kept but flat and clean.
  - Faster, smoother motion: each asset appears big in the CENTRE (real logo + name + its number), holds briefly, then glides smoothly into its tier row; then the next one. Eased motion, no hard cuts, no slideshow cross-fades.
  - Reference for rhythm: the owner's screenshot of the Nov 28 X post (old look) is the "don't".

## OWNER FEEDBACK, Nov 12 (mandatory)
- **No empty space on Academy slides.** We are a visual account: every chapter slide that has room left gets a related photo
  (`"photo"`, `"photo_cap"` on a tslide). The renderer only shows it when there is >= 200 px free.
- **Two Academy layouts, alternate between posts** (`"variant": "a"` or `"b"` in post.json): A = chart, text, photo fills the
  bottom; B = photo header band with the title on it, chart card overlapping. Never two posts in a row with the same variant.
  Pick 3 different related photos per post (Unsplash / Wikimedia), never reuse last week's.
- **Talk like a person, not a press release.** Academy covers can open a question the slides answer ("Alibaba stock: $68, then
  $310, now $103. What happened?"), slide 2 starts the walk-through ("So, let's break it down"). Banned: slogan triplets,
  "Here's the thing", "the X was the product", "paid the owners", words nobody says out loud.
- **Reels: length follows the story.** WHAT IF chart time = ~2.2 s per year (14-60 s), so a 12-year story is ~50 s and a
  20-year one can run 70-90 s. Override with `"chart_secs"` when needed.
- **Reel closing lines: plain spoken sentences**, max ~4 words each, e.g. "SO, GOOD BUY?" / "SELL IN 2020: 3.3x." /
  "HOLD TILL NOW: 1.1x." They now appear word by word and stay (no typewriter, no cursor).
- **Hooks that work in finance short video (Nov 12 scan):** a concrete number, a mistake ("Never buy X without..."), a contrarian
  claim, or a direct question to the viewer. Prefer these over a date + fact line.
- Comment replies: parked by the owner (later).

## WEEKLY LEARNING W46 (Nov 16): visual first, single-thing hooks
- **New slide kind `ngrid` (visual-first photo grid), from the GTA V/VI grid the owner asked for on Nov 14.** 2-4 full-bleed
  real photos fill the slide. Each cell has one green label block ("S&P 500", "1 Bitcoin, Dec 31") and ONE big number. Optional:
  a result pill where the cells meet (`"pill": "506x"`, `"pill_neg": true` for a loss), a short `title` (max ~6 words) and one
  bottom line `text` (max ~12 words). The photo is the slide; the number is the second thing you read. No tables, no paragraphs.
  - 2 cells = then / now (same thing, two dates). 3 cells = the winner big on top + 2 below. 4 cells = 2x2 comparison.
  - Photos: a different real photo per cell (Unsplash / Commons / press), recognisable at thumbnail size (coin, gold bars,
    the exchange floor, the product). Logos only as the small round `logo` in the cell.
  - Before/after: research/2026-W46/before_after.jpg (Nov 12 Academy table vs the same numbers as ngrid).
- **Hook rules from the W46 viral check** (YouTube Shorts scan + our own TikTok numbers):
  1. **Then vs now price of one thing everyone knows** ("1990 vs 2026 McDonald's prices", Mark Tilbury, 14M views; our GTA grid,
     915 TikTok reach, best post of the week). WHAT IF hook = the thing + year + price, then the stock:
     Before: "$10 A MONTH SINCE 2018 / MUSIC OR STOCK?" After: "PS5 IN 2020: $499. / SAME $499 IN SONY?"
  2. **One object, one story, never a subscription.** Single purchases did 113-131 IG reach (PS5, Minecraft, landfill BTC);
     DCA / subscription WHAT IFs did 8-48 (Netflix, Spotify) and the "bought the top" downside one did 29. DCA WHAT IFs are
     retired from the 21:30 slot until a test says otherwise. Show the object close up in the first frame (Diet Coke silver bar
     reveal, humphrey, 1.7M).
  3. **"Ranking X" of things people use** (Graham Stephan: credit cards 2.2M, money books 453K, money habits 284K). For the
     Saturday tier list and Academy: rank familiar products or habits, not only tickers. Cover: "Ranking 6 ways to hold Bitcoin".
- Academy / news covers keep the face + one number + short question pattern ("Binance hacked for $6B?", "$800K bottom?"),
  answered with past data only.

## WEEKLY LEARNING W48 (Nov 23): people first, the joke gets shared
- **Our numbers, Nov 15-22.** Shares came only from jokes: rice vs Bitcoin MEME REACT 6 IG + 12 TikTok shares, the team's
  "Anthropic IPO and GTA 6 on the same day" Reel 5. The Nvidia MEME REACT (a stat, no joke) got 0. WHAT IF Reels got 0-1 shares
  and faded: TikTok 858 (GTX 1080) > 671 > 153 > 130 > 38; IG 322 > 66-129. Faces won the carousels: CZ news IG 81 / TikTok 789,
  Trump Media IG 50, Nvidia IG 41 / TikTok 705 vs 21-27 for Zelle, Fed, Kalshi.
- **New slide kind `nquote` (people-first quote slide).** When the news is what someone said, show the person and their words,
  then the numbers that check them. Before: a white card with 4 emoji rows ("What CZ blames instead"). After: CZ full-bleed,
  bubble "No, Binance did not sell crypto.", band "WHAT THE DATA SAYS: 7 days of ETF outflows / $62K Sunday low".
  Before/after: research/2026-W48/before_after.jpg. PLAYBOOK §4 has the spec and rotation rule.
- **Hooks for next week (W48 viral check: what the most viewed finance shorts opened with):**
  1. **A feeling, then the number** (shock statement: "This is actually starting to scare me. $1.3 trillion erased from the
     Chinese stock market", 636K views, 25 s; shock hooks had the best breakout rate in Virlo's money news sample, 37.5%).
     MEME REACT title = the joke or feeling in 3-5 spoken words + the numbers.
     Before: "NVIDIA SALES +103% / NVIDIA STOCK -35%". After: "MADE A RECORD. / STOCK STILL -35%." (bubble: "Why is my NVDA still red?")
  2. **Put a person in the purchase** (famous face or "you"): "1990 vs 2026 McDonald's prices" (15M, he eats the meal with the
     receipt), our Musk/Twitter cover. WHAT IF hook = who + what they paid, then the stock.
     Before: "BACK IN 2016 / AIR JORDAN 11S $220". After: "YOU PAID $220 / FOR JORDANS IN 2016." / "SAME $220 IN NIKE?"
  3. **"How to" promise in big text on frame 0, no face needed** ("HOW TO: SAVE FOR A $5,000 GOAL", 2.2M, 5 s; "Ranking the
     best credit cards", 2.3M). Academy cover can promise the skill in plain words.
     Before: "Crypto fear hit 10 out of 100. Time to buy?". After: "How to read the fear index in 3 numbers".
  All three: spoken words, no slogans, no em dashes, numbers verified, answered with past data only.

## WEEKLY LEARNING W49 (Nov 30): people + a date travel, same-every-day templates sink
- **Our numbers, Nov 23-29.** The team's people-with-a-date story Reels led every channel: Internet Archive pays staff in
  Bitcoin (2013) IG 3,245 (4 shares) / TikTok 507; Poyais IG 675; Andresen FB 198. Our WHAT IFs sat flat at IG 124-144, TikTok
  109. News held on TikTok photo mode (avg 367, faces on top: Nvidia 497, Trump 482). Academy fell to IG 16-25 (avg ~19.5, was
  25) after 5 of 6 covers used the same "How to X in 3 numbers" line and every post had the same 4 slides.
- **New slide kind `nchart` (full-bleed price chart, style review W49).** Before: a white card with a small line or two grey
  bars, empty paper under it (death cross "12% vs <4%", AI coins FET line). After: the real price line fills a dark slide edge
  to edge with a glow, pinned callouts ("TOP, OCT 6 2025 $124.8K"), the 50/200-day lines with a "<4% APART" bracket, a live
  price tag on the right axis and the real logo. Before/after: research/2026-W49/before_after.jpg. PLAYBOOK §4 has the spec
  and rotation (max one per post, next to ngrid / nquote).
- **Hooks for next week (W49 viral check, Nov 22-29 outliers: Tryvolume money board, ContentScout finance top posts, YouTube scan):**
  1. **The date is the hook** ("There are 12 weeks left in 2026" 631x its account's usual; Fidelity "The truth about Black
     Friday and retail stocks" 156x; dated-event hooks median 23x; ours: Thanksgiving turkey MEME REACT IG 166 vs Netflix 19).
     WHAT IF: when the purchase has an anniversary this week, the date leads in spoken words.
     Before: "BILL GATES PAID $30.8M / FOR AN OLD NOTEBOOK" After: "THIS WEEK IN 1994, / GATES PAID $30.8M FOR A NOTEBOOK."
  2. **Promise the payoff, keep the answer for the end** (countdown "watch till the end" format, median 10x on 11 accounts;
     "would you take the money?" 3M; Tilbury holds the receipt to the end). IN COMMON: the question stays, the second line
     says what you get, never the twist itself.
     Before: "What do Steve Jobs and Winston Churchill have in common?" After: line 2 "Same twist. Wait for the chart."
  3. **The result number in a plain sentence beats "How to X in 3 numbers"** ("If I was going to invest my first $100 again"
     1.6M; "POV: someone invested $100 every month in GoPro" 1.5M; our TikTok result lines beat the IG cover 5 posts in a row).
     Academy cover = what happened to real money, said out loud; the "how to" goes on slide 2.
     Before: "HOW TO BUY BITCOIN $100 A MONTH IN 3 NUMBERS" After: "$100 A MONTH IN BITCOIN SINCE 2021: NOW $8,402"
  All three: spoken, no slogans, no em dashes, past data only, numbers verified with two sources.
- **The big number is the news (daily review Nov 30).** On `nbig` / `nchart` / ngrid the largest number on the slide is the
  new value, the old one goes in the label. The Nov 30 ETF slide 2 put "THE OLD RECORD $4.51B" in giant type while the news
  (and the cover) is $5.4B. Before: big "$4.51B", kicker "THE OLD RECORD". After: big "$5.39B", label "November, to Nov 25. Old record:
  $4.51B (June)".

## WEEKLY LEARNING W50 (Dec 7): a person talking wins, the live move wins, the number sits on the scene
- **Our numbers, Nov 30-Dec 6 (Publer reach).** Video with a person beat every designed card on every channel: the Buffett 2018
  clip Reel TikTok 1,041 (39 likes) vs the Buffett carousel 667; the team's story Reels led FB (salad oil 228, Andresen 217,
  OneCoin 207) and IG (salad oil 184, Andresen 175). Desk carousels: IG 26-80, 0-2 engagements each (daily review Dec 6).
  TikTok photo mode is the one place desk news wins, and it wins on crash days: Code Red 722, Saylor 708, Buffett 667 vs
  115-302 on calm days. nchart posts doubled TikTok reach vs other layouts (news 699 vs 322, Academy 240 vs 124). Losers:
  tier list v2 TikTok 41, Cyber Monday MEME REACT TikTok 26, timeless WHAT IF Cuban IG 118 / TikTok 150.
- **New slide kind `nmath` (style review W50).** Before: the 2-cell ngrid stack (green label pill, giant number, multiple
  pill, giant number) on 8 of 14 carousels in one week, so every post looked the same from slide 2 on. After: the photo stays
  full-bleed, the key count hangs on it as a shop tag ("STRATEGY HOLDS / 852,500 $BTC"), and the math runs as a sum strip at
  the bottom: "$35.5B WORTH AT THE LOW − $64.3B PAID = −$28.8B PAPER LOSS", with "Dec 1: −$13.4B" crossed out above the
  result. Before/after: research/2026-W50/before_after.jpg. PLAYBOOK §4 has the spec and rotation.
- **Hooks for next week (W50 viral check, Nov 29-Dec 6: YouTube scan of 14 creators, latest 12 Shorts each; ShortsIntel
  #financetok, checked Dec 2):**
  1. **Put the price tag on the thing (WHAT IF).** Tilbury "WHAT REAL MILLIONAIRES BUY" (12M, $30 / $40 / $1,000 tags floating
     on the people), "1990 VS 2026 McDonald's Prices" (18M, the receipt), Graham "Spending $500k/MO On Pokemon Cards".
     Line 1 = the object and what it cost then, line 2 = the same money now. Short words, both numbers on the cover.
     Before: "Laszlo paid 10,000 BTC for two pizzas" After: "TWO PIZZAS IN 2010: $41. / THAT $BTC TODAY: $438M."
  2. **Say what the market is doing right now, then the number (Academy on a big-move day).** CoinBureau "Bitcoin Keeps
     CRASHING!" 49x its usual and "Bitcoin is CRASHING!" 44x, AltcoinDaily "Crypto is done?" 8.5x; ours: crash-day news
     topped TikTok (722 / 708). When $BTC moved 10%+ that week, the Academy cover opens with the move, the lesson comes second.
     Before: "HOW TO READ RSI: OVERBOUGHT AND OVERSOLD" After: "$BTC IS OVERSOLD. WEEKLY RSI: 26"
  3. **Ask the question people really ask, answer it with a sum (Academy).** humphrey "When Is The Costco Executive
     Membership Worth It? Here's The Math" (277K, 5x, the "$65 ÷ 2% = $3,250" card), "What Is an ESPP?" 3.6x; CoinBureau
     "who actually dumped bitcoin" answered with "$1.91B". Cover = the plain question + the answer number (owner Oct 28: no
     hidden answer); the sum itself goes on an `nmath` slide.
     Before: "POSITION SIZING: THE 1% RULE" After: "HOW MUCH SHOULD ONE TRADE RISK? ON $10,000: $100"
  All three: spoken, no slogans, no em dashes, cashtags, prices = Hotcoin price or unsourced, numbers checked twice.
- **WHAT IF cover text is too small (style review W50).** On the Cuban and Laszlo covers the hook is ~5% of the frame height in
  white at the bottom; the face carries it, the words don't. Top Shorts put 2-4 huge words on the cover (CoinBureau red block,
  Tilbury tags). Next WHAT IF build: hook in 2 big lines (hook 1 above), not one small caption line.

## WEEKLY LEARNING W51 (Dec 14): a face + an absurd number travels, a repeated theme fades, data drawn on the scene wins
- **Our numbers, Dec 6-13 (Publer reach).** Top post on IG was the team's Thodex story Reel (IG 859, 22 likes, 2 saves:
  "a prison sentence of over 11,000 years"); top on TikTok was WHAT IF Buffett house (TikTok 884, X 1,748; IG 128). Faces led
  the TikTok photo posts: Nvidia/Jensen 765, EF/Vitalik 627. The key-security theme faded each time we repeated it: EF 627 ->
  Coinbase 499 -> Ledger 478 -> key math 130 (<24 h) on TikTok, IG 68 -> 41 -> 41 -> 23. nmath posts beat the same week's
  news without it on TikTok (607 vs 432); the Holders carousel did TikTok 594 / X 1,411 vs IG 21; the stat-free joke meme did
  TikTok 218 / IG 11. DOT MATRIX: IG 17-35, TikTok 18-158.
- **New slide kind `ntrack` (style review W51).** Before: the white `nrows` card with emoji icons and a date per row on 3 of 7
  news (Nvidia "Four rough weeks", Coinbase "quantum timetable", key math "Two AI labs, one warning"), a spreadsheet look with a
  quarter of the slide empty under it. After: the photo stays full-bleed and the dates run as a time track across the lower
  third: each event at its real date, big date above the node, a real face or logo inside it, green track up to a NOW needle,
  dashed after it, and a countdown hang-tag ("UNTIL JAN 19 / 39 DAYS") computed from the dates. render.py now warns when an
  nrows slide has 3+ dated rows. Before/after: research/2026-W51/before_after.jpg. PLAYBOOK §4 has the spec and rotation.
- **Hooks for next week (W51 viral check, Dec 6-13: YouTube Shorts search "this week" across 18 money/crypto queries + the
  14-creator scan; lengths not available from this server):**
  1. **The famous face + the question everyone is typing, in 2 huge lines on top (Academy cover).** "WILL AI BREAK BITCOIN?"
     over Elon Musk (62K in 3 days), "Is Nvidia stock going to $30?" over Jensen Huang (89K), CoinBureau "who actually dumped
     bitcoin" (146K, 18.6x). The answer still goes on the cover in plain words (owner Oct 28: no riddles), from past data only.
     Before: "HOW DEEP BITCOIN FALLS FROM ITS TOP" After: "IS $BTC DONE AT -63%? IN 2018 IT FELL 84%"
  2. **A person + an absurd number in line 1 (WHAT IF, story Reels).** Team Thodex Reel "a prison sentence of over 11,000
     years" (IG 859, our best of the week), TJR "$101 Million can buy anything?" (80K), Graham "Spending $500k/MO On Pokemon
     Cards" (114K), our Buffett house (TikTok 884). Line 1 = who + the one number that sounds wrong, line 2 = the same money in
     the stock. Short words, both numbers on the cover.
     Before: "SINA ESTAVI BOUGHT JACK DORSEY'S FIRST TWEET" After: "HE PAID $2.9M / FOR ONE TWEET." / "SAME $2.9M IN $BTC?"
  3. **Two things, same money, the race drawn on screen (WHAT IF / Academy chart chapter).** "Bitcoin vs Gold, $100/month
     for 10 years" (counters $10,208 vs $5,489 over a drawing line), "You Need Only 0.21 Bitcoin" (3D bars + a face inset),
     Andrei Jikh "The Worst Time to Buy Bitcoin" (91K, cycle chart). Keep it lump-sum (DCA WHAT IFs stay retired, W46): one
     date, one amount, two lines racing, both end values on the last frame.
     Before: "Musk paid $1M for a McLaren in 1999. In Apple, it'd be $1B." (one line) After: line 1 "MUSK'S $1M McLAREN (1999)",
     line 2 "VS THE SAME $1M IN $AAPL", the two values counting side by side to the end.
  All three: spoken, no slogans, no em dashes, cashtags, prices = Hotcoin price or unsourced, numbers checked twice.

## Hooks (cover headline + caption first line)
- **CLEAR FIRST (owner, Oct 28).** A stranger must understand the cover with no other slide: name the thing + the result/number in plain words. Riddles and teasers that hide the answer are banned.
  - Bad: "$1,000 since 2020. Who won?" · "Is this the end?" · "Robinhood just did something wild"
  - Good: "Bitcoin turned $1,000 into $8,648" · "Robinhood now makes more from prediction markets than from crypto" · "Nvidia: $50 in 2004 is $90,244 today"
  - Test: read it aloud to someone who doesn't trade. If they ask "what?", rewrite.
- Simple words a trader would say out loud. One idea per cover. If it needs a comma, it's too long.
- Lead with the **thing people know** (Bitcoin, Ledger, Russia, BlackRock, a famous name) in line 1 or 2.
- Put a **number** on the cover when there is one ($86M, July 2027, 1 of 45). Numbers stop the scroll.
- The red line is the twist or the stakes, max ~4 words when possible ("and it's not a fix yet", "then it's illegal").
- Each cover line ≤ 22 characters; 4–5 lines total. The big line is 1–3 words.
- Catchy, never false: no "hacked" unless it was a hack, no "banned" unless it is banned, "suspected" stays if the number is unconfirmed.
- Caption line 1 = the cover hook rewritten as one sentence, ending with 👇.
- The closing question must be **easy and personal, answerable in one word or one emoji**: "Bullish or bearish? 🟢/🔴", "Would you hold it? Yes/No", "Which one got you? 1–5". Not abstract ("Can P2P really be shut down?"). Hotcoin's "what's your reason to trade?" got 49 comments on 161 reach; the desk's abstract questions got 0–1.
  - **Review Nov 10: the desk drifted back to abstract questions** ("Should exchanges be held to bank-level rules?", "Who should guard seized crypto?", "Is ETH a store of value like Bitcoin?"): all 0 comments. Before scheduling, rewrite to a one-tap answer: "Would you still use MEXC? Yes/No", "Trust the FBI with your coins? 👍/👎", "ETH: store of value? 🟢/🔴".

- Reels may also hook with a **bold claim plus a number** instead of a list promise ("Bitcoin lost 24% in a year. Apple made 36%."), as long as the number is verified (weekly scan W42: "$140K is the new poor", "Bitcoin won't 100x anymore").

- **Name + number** hooks work across channels (W43 scan: "Arthur Hayes predicts $10K ETH" 6.9x, "Bitcoin's $800K bottom? A Bitcoin exec explains" 31x, "Will Bitcoin hit $150K this year?" 5.9x). Use them only as **reported, attributed** claims from real news ("Arthur Hayes: $10K ETH by year-end?"), never as our own forecast, and say in the slides who said it and why it's uncertain.
- Tier lists: mix **household names across markets** (Apple, NVIDIA, gold, S&P 500 next to Bitcoin/ETH) so viewers argue the ranking. The stocks-vs-crypto 1-year tier list got 43 comments; the crypto-only ATH tier list got 0 (Oct 21 review).
- Reels: mark 1–2 keywords per slide as [yellow] (`[word]` in reel.json); never more than one per line.
- **Academy slide 2 opener (daily review Dec 4).** The owner's "So, let's break it down" (Nov 12) answers a cover that asks a
  question. Use it only then, and never the same opener two Academy posts in a row. When the cover already states the result,
  slide 2 starts with the first fact. Dec 3 and Dec 4 both opened "So, let's break it down." and Dec 1 "So, how does it work?",
  under covers with no question (W49: the same line every day sank Academy).
  Before: "So, let's break it down. Since 1950 the S&P 500 ended December higher in 55 of 76 years."
  After: "Since 1950 the S&P 500 ended December higher in 55 of 76 years."
- **A live price that goes out a day later gets its date, not "today" (daily review Dec 7).** The 15:40 run builds the next
  day's 19:00 Academy ~27 h ahead; on a crash week $BTC moves 5-10% in that time. The Dec 7 stablecoin post says "$1,000 on
  May 17. Today: $561" (Hotcoin price Dec 6 15:48, $43.8K); at the Dec 7 06:54 Hotcoin price ($45.7K) it is $586. When the
  post publishes 12 h+ after the price was fetched, write the date on the slide and in every caption, e.g. "Dec 6: $561"
  / "was $561 on Dec 6", never "today" / "now". Same-day posts (news 10:00, Reels 21:30 from the 15:40 run) keep "today".

Examples (before → better):
- "Ledger's answer to / tampered wallets / is an Android / $849 phone / that ships in 2027" → "Ledger's fix for / $86M wallet drain? / A $849 / PHONE / shipping in 2027"
- "Russia just set / an expiry date on / peer-to-peer crypto / July 1, 2027 / then only licensed rails" → "Russia sets a / deadline for / P2P crypto / JULY 2027 / after that: banks only"

## Visuals
- Cover photo: a face or a recognisable object, cropped tight; no empty sky taking half the photo.
- Max 2 round insets on a cover; never over a face or the main object.
- Text slides: 3–4 short paragraphs, one underline, one green highlight, one red line max.
- No faded background graphics behind body text (they hurt readability).
- Stats tiles only with real numbers worth remembering; never filler like "1 reseller".

- Number + question hooks (W44 trend: "$800K bottom?", "Will Bitcoin hit $150K this year?", "The next Bitcoin crash?" across Cointelegraph, Altcoin Daily, Crypto Casey) are allowed only when the slides answer them with past data, never a forecast of our own.
  Before: "Microsoft: +50% since June". After: "+50% since June. Can Microsoft keep it?", with the slides answering from history (past earnings-week moves, distance to the record).

## Changelog
- 2026-12-14 (Dec 14 15:40 desk run): nhero `q` option (news2.py) for the W51 Academy hook: the question in 2 huge lines on top of the face, the answer in the bottom box, plus badge `pos: "rm"`; render.py's nmath sum lint now reads "×" as multiply (it fell through to divide). First use: Dec 15 Apple buyback Academy. Covers without `q` render as before.
- 2026-12-14 (weekly learning W51): `ntrack` 'timeline on the scene' slide (news2.py; render.py counts it as an Academy chapter and warns `WARNING slide N nrows: K dated rows` when a white rows card is used as a timeline): full-bleed photo + dated time track + NOW needle + countdown hang-tag, replaces the nrows timeline (3 of 7 news Dec 7-13). W51 hooks (face + the question on top; person + absurd number in line 1; same money, two things racing). tools/trend_scan.py reads views from the Shorts tab HTML when yt-dlp returns none. Before/after: research/2026-W51/before_after.jpg; existing layouts re-render pixel-identical.
- 2026-12-14 (daily review): `ngrid` cell sub lines (`.n2-gsub`, news2.py) now use `text-wrap:balance`, so an uppercase sub no longer leaves one word alone on line 2 (Dec 14 ETF slide 2 'TRADES ON NASDAQ LIKE A / STOCK' now 'TRADES ON NASDAQ / LIKE A STOCK'). Re-render in scratch: only slide 2 changes, slides 1/3/4 and the Story pixel-identical. Before/after: research/2026-W51/ngrid_sub_wrap_before_after.jpg. Captions: when a number is dated on IG/FB ('Numbers as of Dec 11'), date it on the TikTok and X copies too.
- 2026-12-13 (daily review): weekly `wday` event lines (`.wev .e`, extra_templates.py) now use `text-wrap:balance`, so a two-line event no longer leaves one word alone on line 2 (Dec 13 slide 3 'Ethereum's next upgrade goes live on a test / network' now 'Ethereum's next upgrade / goes live on a test network'). Re-render of the Dec 13 weekly in scratch: only slide 3 changes, slides 1/2/4 and the Story are pixel-identical. Before/after: research/2026-W51/weekly_wrap_before_after.jpg. The queued post was not touched (cosmetic, not an error).
- 2026-12-10 (daily review): Academy v2 tslide titles (`.ttl`, news2.py) now use `text-wrap:balance` like the news titles, so a two-line title no longer leaves one word alone on line 2 (Dec 10 CPI slide 2 'CPI is the price of everyday / life' now 'CPI is the price / of everyday life'). Re-render of the CPI post: only slide 2 changes, slides 1/3/4 and the Story are pixel-identical. The queued post was not touched (cosmetic, not an error).
- 2026-12-09 (daily review): holders/holders.py now runs the public-text lint before rendering (it was the only renderer without it) and episodes keep every scheduled caption in `"captions"` (ig, fb, tiktok, x). ep1 had only the X line, so its IG/FB/TikTok captions were never linted at build (they pass; added to ep1.json). Re-render of ep1 is pixel-identical.
- 2026-12-07 (daily review): render.py `WARNING slide N nmath: sum row R does not check` (each sum strip must be true as written, sign included; PLAYBOOK §4 nmath). The W50 example showed "$1,000 × −5% = $950" and "$64.3B − $35.5B = −$28.8B"; fixed in posts/_test-nmath (now "$1,000 − 5% = $950", "$35.5B − $64.3B = −$28.8B") and re-rendered, no warnings. Rule: a live price on a post published 12 h+ after it was fetched carries its date, not "today" (Hooks section). Rule only; the queued Dec 7 Academy was not touched (correct as of its stated fetch time).
- 2026-12-07 (weekly learning W50): `nmath` slide (news2.py, render.py counts it as an Academy chapter): full-bleed photo + pinned hang-tags + sum strip, replaces the 2-cell ngrid number stack (8 of 14 carousels Nov 30-Dec 6). W50 hooks (price tag on the thing for WHAT IF; the live move first on big-move days; the real question + the answer sum for Academy). WHAT IF cover hook too small (noted). Before/after: research/2026-W50/before_after.jpg.
- 2026-12-05 (owner, mandatory): no competitor exchange names/prices in any public text, cashtags on every asset, viral hook-first copy (Research X too). Hotcoin market data API found (api.hotcoinfin.com) → tools/hotcoin_price.py is the first price source; tools/lint_public_text.py guards every renderer and the captions.
- 2026-12-05 (owner follow-up): competitors may be named as the news itself ("Binance crash"); never as the price/data source ("data from Coinbase"). Published posts stay up (no deletes). Lint: news mention = WARNING, source use = ERROR.
- 2026-12-05 (daily review): nchart one price basis (PLAYBOOK §4 nchart) + render.py `WARNING slide N nchart:` when a "lowest/highest since" chart has no earlier point at or beyond the last value. Dec 4 Coinbase slide 2 plotted the Dec 3 intraday low ($50.7K) after daily closes and marked Aug 5 2024 with its close ($54.0K), so the new low sat under the "since" point. Tested on a scratch copy of the Dec 4 post (warning fires; no other post affected). Published post not touched.
- 2026-12-04 (daily review): Academy slide 2 opener rule (Hooks section): "So, let's break it down" only under a question cover, never two posts in a row; otherwise start with the first fact. Dec 3 and Dec 4 Academy both opened with it under result covers. Rule only; the queued Dec 4 post was not touched (not an error).
- 2026-12-03 (daily review): CHART LESSON IG caption (PLAYBOOK §7g): line 1 is the "now" result ("Bitcoin closed November under its 50-month average 👇"), not the "How to read X, in 4 steps" promise the cover already makes, and it ends with a one-tap question like TikTok does ("Back above it by spring? Yes/No"). The Dec 2 IG caption had no question. Rule only; the published post was not touched.
- 2026-12-02 (owner): CHART LESSON series (PLAYBOOK §7g): one chart lesson Reel every 3 days, IG + TikTok, 17:30. One plain, big topic on top for the whole video, the chart is the hero (white, real data, hand-drawn rings/arrows, zoom on "now"), 3-4 short steps + "so what", real Mixkit music kept quiet (-22 LUFS), never generated music.
- 2026-11-30 (daily review): rule "the big number is the news" (nbig/nchart/ngrid show the new value big, the old one in the label); the Nov 30 ETF slide 2 showed the old record $4.51B in giant type. Rule only; the scheduled post was not touched.
- 2026-11-30 (weekly learning W49): `nchart` full-bleed price chart slide (news2.py, render.py counts it as an Academy chapter) replaces white-card nbars/nbig and Academy line cards; W49 hooks (date leads, promise the payoff, result number beats "How to X in 3 numbers"). Before/after: research/2026-W49/before_after.jpg.
- 2026-11-29 (daily review): reel.py `--square` (X cut of tier-list Reels) now re-places the frame-style photo card and text for 1080x1080. The card/text were positioned for 1920 px, so frame 0 of the X video showed only a cropped photo with no TIER LIST pill or hook (Nov 7, Nov 14, Nov 28 X posts). Before/after: research/2026-W48/square_hook_before_after.jpg; tested by re-rendering the ChatGPT tier list into scratch (published post not touched).
- 2026-11-28 (daily review): render.py prints `WARNING slide N nquote:` when a "WHAT THE DATA SAYS" number repeats a value on another slide (check, ngrid cell, nbars, nbig). Nvidia (Nov 26) showed $290M on 3 slides, Musk/SpaceX (Nov 27) $1.7T and $118T on slides 2 and 3. Warning only; PLAYBOOK §4 nquote. Before/after: research/2026-W48/nquote_repeat_before_after.jpg.
- 2026-11-27 (daily review): line chart marks (`tslide` visual `line`, `marks`): the label now sits above the line wherever it crosses the label's width, with a white halo, and the right-hand scale no longer repeats a min/max that a mark already names (BTC discount Academy: line through "$15.8K low" plus a stray "$15,787"). extra_templates.py; before/after: research/2026-W48/line_mark_label_before_after.jpg.
- 2026-11-26 (daily review): render.py prints `WARNING slide 1 hook:` when the nhero cover headline has a comma or more than 10 words (existing rules: "a comma = too long", PLAYBOOK §4 <= 10 words). Dividends (Nov 24) and market-holiday (Nov 26) Academy covers both shipped "How to X, in 3 numbers". Fix the copy before scheduling, e.g. "TRADE A MARKET HOLIDAY: 3 NUMBERS". Before/after: research/2026-W48/hook_comma_lint_before_after.jpg.
- 2026-11-25 (daily review): Reels over 59 s get `story_ig.mp4` from story.py (first ~44 s + 0.4 s fade + the last 15 s: reveal, lesson, end card; 58.8 s for Gates) for the 21:35 IG Story; IG rejected the 66.8 s Kindle and 84.4 s Gates Stories. PLAYBOOK §7b. Test: Gates cut checked frame by frame in scratch.
- 2026-11-24 (daily review): line chart (`tslide` visual `line`): the start value is labelled at the first point, not on the right-hand scale under the end value (dividends: grey "$0.56" under "$2.04" read as the 2025 value); a falling line no longer prints the scale min over its end label. extra_templates.py; before/after: research/2026-W48/line_first_label_before_after.jpg.
- 2026-11-23 (weekly learning W48): `nquote` people-first quote slide (news2.py) replaces the white rows card for "what X said" slides; W48 hook rules (feeling then number, a person in the purchase, how-to promise). Before/after: research/2026-W48/before_after.jpg.
- 2026-11-22 (daily review): WHAT IF reveal (lump mode): the price paid is shown as is (no count-up; Costco showed $1.32 -> $1.50, Jordans $219 -> $220 as if the price moved) and the stock counts from what you paid to what it is worth (Jordans: $220 down to $146 in red, Costco $1.50 up to $290). DCA keeps the old count-up. whatif2.js; after: research/2026-W47/whatif_reveal_count_after.jpg.
- 2026-11-19 (daily review): MEME REACT stat row: equal columns with a 64 px gap (`"row_gap"`), and memereact.py shrinks the big values to fit their column, all at one size, so two numbers never read as one ("$115.8B -35%" on the Nvidia cover, "-49% +63%" on rice). Before/after: research/2026-W47/memereact_numbers_before_after.jpg.
- 2026-11-18 (daily review): ngrid cells get `"place": "top"|"bottom"` so the label + number clear a face (the centered block covered SBF's eyes on the Nov 18 Academy grid). PLAYBOOK §4 ngrid. Before/after: research/2026-W47/ngrid_place_before_after.jpg.
- 2026-11-16 (owner: "the new visual for WHAT IF" + "TikTok has no thumbnail"): WHAT IF Reels go photo-first (`"look": "photo"`, default for new ones): 2-photo split cover with big label pills and the number, dimmed photo backdrops on every scene, photo end card with the result pill. Dark photo frames also fix the blank TikTok thumbnails (the light Reels were almost all white). PLAYBOOK §7b/§7c.
- 2026-11-16 (weekly learning W46): `ngrid` visual-first photo grid slide added (news + Academy); WHAT IF slot = single purchases only (DCA retired); then-vs-now and "Ranking X" hook rules.
- 2026-10-31 (daily review): "on this exact day" anniversary hooks win. The team's 1929 Black Tuesday Reel (posted on Oct 29) reached 162 IG / 263 FB, the best of the week. When a story, launch or crash has an anniversary in the next 7 days, post it ON that day and open with "On this exact day in YEAR..." (e.g. Xbox 360 launch Nov 22, PS5 Nov 12, ChatGPT Nov 30, Bitcoin whitepaper Oct 31).
- 2026-10-30 (owner): WHAT IF dots/cards must be instantly readable: brand logos or clean product cut-outs, never dark photo crops.
- 2026-10-29 (owner): covers use real faces of the people behind the story (CEOs, officials, founders) with the company logo badge; place/product photos only when no person fits.
- 2026-10-29 (owner, Kalshi reference): first slide is now `nhero`: full-bleed photo, round logo badge, small BREAKING/TRENDING tag, one big plain statement in condensed caps. Clear objective in one glance.
- 2026-10-29 (owner: "new design is much better"): no source line on slides (sources go in the caption/first comment); automatic collision check in render.py, every WARNING must be fixed before scheduling.
- 2026-10-29 (owner feedback Oct 28): full style revision. News v2: light background, Archivo + Manrope, graphic-first slides with 5 rotating layouts (ncover, nbars, nbig, nrows, nphoto), modern stat cards like Hotcoin's X posts. Academy v2: new fonts, chart on top and enlarged. Hooks must be instantly clear (no riddles). Weekly learning run now has a mandatory visual style review.
- 2026-10-26 (weekly learning W44): tier lists capped at 1 per week (fatigue); number + question hooks answered with past data.
- 2026-10-22 (daily review): tier lists should mix stocks/gold with crypto (comment data).
- 2026-10-19 (daily review): Story tag now matches the post type (Hotcoin News / Hotcoin Academy / This week).
- 2026-10-19 (weekly learning W43): yellow keyword highlight in Reels ([word]); attributed name + number hooks.
- 2026-10-18 (weekly learning W42): tier-list Reel format and persistent title pill added to reel.py; bold-claim-with-number hook allowed for Reels.
- 2026-10-18: closing question must be one-word/emoji answerable (comments data). Tutorial cover subtitle now auto-placed under the title and kept clear of the hero circle (sub_top optional).
- 2026-10-16: initial rules from the first two days (hook simplification, no background graphics behind text, 2x render, CTA end card with live app UI, follow line, Story + Facebook).

- Oct 20 (owner): Reels were too fast to read. Shots now 4–4.5 s with 0.8 s soft fades and the promo card slides up at the end, same length as other shots. Keep text short enough to read twice in one shot. One news post per day only.

- Dec 13 (main session): 4 key-security news stories in 7 days (EF BN254 Dec 7, Coinbase quantum Dec 11, Ledger Dec 12, Ruffing key math Dec 13). Until Dec 20, pick a different theme for the 10:00 news unless a security story is clearly the biggest crypto news of the day (hack/loss over $50M or a confirmed break).
