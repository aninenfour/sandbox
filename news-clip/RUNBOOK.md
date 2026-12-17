# News-clip reels: Runbook

One run = one finished news-clip reel posted to Instagram (Reel), TikTok and Facebook (Reel). Cadence: 5 a week, Sun/Mon/Wed/Fri/Sat at about 12:00 Beijing
(owner, Dec 15, 2026, "double down"; was every 3 days). Format approved by the owner on Nov 23 ("Looks good ... lets push"). See README.md for the format.

## Owner rules (Nov 23)
- Plain words only. We post for a broad audience: everyone must get the point at once. No idioms or insider phrases in the
  headline or caption (bad: "the CFO turned kind of white"; good: "his finance chief said no at first").
  The subtitles still show exactly what the person says.
- Keep the "watch" hook: the headline ends with a line that makes people keep watching ("Watch what this man told
  Canada's Senate in 2014", "Watch what happened next"). The owner liked this on the first test.
- Human-centric: a real person's face on screen for most of the clip. We lack faces on the channel; that is the point.
- Real footage only (no AI images). Clip like news accounts do; credit the source in the caption comment and in
  hotcoin-tradfi/FOOTAGE_CREDITS.md.

## Live ticker (owner, Dec 15, 2026: "clips with updated news, person talks, price ticker below or above")
- Every news clip now carries a `"ticker"` block in clip.json (see make.py / ticker.py): a band under the face that replays the
  real Hotcoin 1-minute price path of the last 4 h for the coin or tokenised stock the story is about, landing on the price at
  build time. Optional `calc` row ties the price to the story ("SATOSHI'S ~1M $BTC  $44.4B").
- Pick the asset the story moves: coin news -> that coin; company news -> its tokenised stock on Hotcoin (`mstrb`, `nvdab`,
  `coinb`, `tslab`, `aaplb`); macro/Fed -> $BTC. Logo only from CoinGecko `image` (coins); no logo for stocks unless official.
- Layout (owner Dec 15 v3): no kicker/date line, no extra story row on the band; the headline sits on the bottom safe line
  (280 px reserve), the band and divider stack above it and the footage fills the rest. Put each speaker's name + role in
  clip.json "names" (one entry per segment): a name tag shows above the ticker for that segment.
- The graph IS the price during the speech (owner Dec 17: "btc during speech is the one and only animated graph"). No
  "when said" chip, no last-4h graph. Add `"speech"` to the ticker block:
  `{"start_utc": "2026-10-21T18:00:00Z", "minutes": 46, "seg_at": [26.9, 49.9, 1987.5, 2386.5]}` where start_utc = when the
  talk/video started, minutes = its length, seg_at = second into the talk where each segment starts. The band replays the
  real 1-minute price of the minute each person was speaking, fast-forwards at cuts, and the pill shows "33:07 INTO TALK".
  Order segments chronologically so the line only moves forward. Kicker reads "$BTC · WHILE THEY SPOKE".
  Data: Hotcoin 1m bars if the talk is within ~8 h, else public exchange 1m klines (internal only, never named on screen
  or in copy). If the exact start time is unknown, use the best published schedule and say "approx" in caption.md.
  Caption: "While they spoke, $BTC traded around $X to $Y. Today it's about $Z (Hotcoin price, <date, time> UTC+8)."
- The first build freezes the data in `clips/<slug>/ticker-data.json` (speech mode: `ticker-speech.json`); re-renders reuse it so numbers match the caption.
  Build and post the same day; the caption says the time of the price ("Hotcoin $BTC, Dec 15, 14:00 UTC+8").
- Footage priority: (1) same-week video of the person in the news under a free licence (government = public domain,
  CC BY / CC BY-SA conference uploads), (2) archive of a person this week's news makes relevant. Check the licence is the
  uploader's to give: a re-upload of TV or event footage (Bloomberg, CNBC backdrop, lower thirds) is not free, whatever
  the label says.

## 1. Pick
- Check this week's finance/crypto news (web search) and Publer (what the account posted, what worked).
- Find real footage of people that a viewer will care about: the person in the news, or an archive moment that this week's
  news makes interesting again (the Nov 23 pattern: this week's Fed "shock" hike talk + Antonopoulos at Canada's Senate in
  2014 on central bankers). Early crypto talks, hearings, interviews and conference talks work well.
- Footage access from the cloud: archive.org works (search with advancedsearch.php; `youtube-<id>` mirrors, conference
  uploads). YouTube itself is blocked (bot wall). Do NOT use TV News Archive items (access-restricted) and do not try to
  get around a blocked or denied source.
- US Senate hearings work (found Dec 16) and are public domain, often same-week: open the hearing page on banking.senate.gov, take the
  `filename` from its senate.gov/isvp player link; the player's own HLS stream is
  `https://www-senate-gov-media-srs.akamaized.net/hls/live/<committee id>/<comm>/<filename>/master.m3u8` (banking = 2036799). It has a
  caption track (`master/text_1.m3u8`): search that first, then fetch only the 12 s video pieces you need.
- make.py drops a word that starts just before a segment's in-point: check the subtitles, and put hand-fixed lines in clip.json "subs".
- Never name competitors (Binance, OKX...) on screen or in the caption.
- Rotate: alternate a this-week-news tie-in and a pure archive story where possible.

## 2. Cut
- Download only the part you need: `/usr/bin/ffmpeg -t <sec> -i <archive mp4 url> -c copy src/x.mp4`.
- Transcribe: `/usr/bin/ffmpeg -i src/x.mp4 -ac 1 -ar 16000 src/x.wav && python3 transcribe.py src/x.wav src/x.txt base.en` (pip install faster-whisper soundfile first) -> `src/x.txt` + `.json`, read it, pick 15 to 45 s
  with one clear point. Several segments are fine (hard cuts).
- Write `clips/<slug>/clip.json` (see make.py docstring): segments, crop (keep the face in frame, crop out TV
  lower-thirds/logos), kicker "DATE · PLACE", headline (plain words, ends with the watch hook, 12 to 20 words), 1 or 2
  lime highlights.
- Fact-check every claim in the headline and caption with two sources; check quotes against an official transcript when
  one exists. Put sources in an HTML comment at the top of caption.md.

## 3. Build and check
```bash
cd news-clip && python3 make.py clips/<slug>/clip.json        # -> out/<slug>.mp4
/usr/bin/ffmpeg -i out/<slug>.mp4 -frames:v 1 -q:v 2 out/<slug>-thumb.jpg   # cover = frame 1 (full design)
```
Look at frame 1 and a contact sheet: face visible, no TV logos or tickers, subtitles readable, headline not cut off and
above the Reels caption zone, no em dashes.

## 4. Publish
- Captions: `clips/<slug>/caption.txt` = headline-style first line ending with 👇, 2 short lines of context with the date,
  a two-option question (emoji pair or Yes/No), "Follow Hotcoin for more", "Not financial advice." when prices/markets
  are involved, 4 to 5 hashtags. Never name the account handle. X version in caption.md (not posted by this run).
- Check Publer for anything posted or scheduled on the Hotcoin IG/TikTok/FB within ±2 h (and the story reel within ±6 h);
  move your post time if needed.
- Post now: `PUBLER_API_KEY=<from the task prompt> python3 ../daily-reel/scripts/publish.py out/<slug>.mp4 clips/<slug>/caption.txt out/<slug>-thumb.jpg`
  (publish.py runs longer than the 2-minute shell limit: start it with nohup in the background and read its log, or it is killed after the first network, as on Dec 8. `--at <ISO time>` schedules instead; it uses Publer's /posts/schedule; check the queue afterwards.)

## 5. Log
Add a row to LOG.md (date, slug, source, hook, links). Commit clips/<slug>/ (no media) and push.

## If something breaks
Footage you can't get, a quote you can't verify, or a render that looks wrong: don't post. Pick another story or stop and
report. Never post the same clip twice.
