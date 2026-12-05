# News desk runbook (one scheduled run = one slot)

Hotcoin Academy news cards, posted straight to @HotcoinAcademy (Publer: "Hotcoin Research"). Test window: Dec 4 to Dec 8, 2026 (see `config.json`).
Slots, Beijing time: 09, 12, 15, 18 (work hours, every 3 h) and 22, 02, 06 (off hours, every 4 h).
Read `/Users/al/hotcoin-studio/CLAUDE.md` and `README.md` here first. Owner rules below override CLAUDE.md where they differ.

## 0. Gate
- Read `config.json`. If now is past `test_window_end`: post nothing, append `window ended` to `log.md`, stop.
- Read `log.md`: the stories already covered. Never repeat a story or a person from the last 24 h.
- Count today's news-desk posts (Beijing day) in `log.md`. At `max_posts_per_day` (2): post nothing, log `cap`, stop.
- Check @HotcoinAcademy and Hotcoin 🟩 in Publer (published + scheduled, last 24 h, next 6 h) so we don't double a topic
  the team already covers.

## 1. Pick one story (or skip). The bar is HIGH.
Owner: "if the news is not interesting, skip the slot entirely, no vague posts". 1 to 2 posts a day is the target, so most
slots should be skipped. Post only if ALL hold, otherwise log `skip: <reason>` and stop.
- Headline news: the kind of story every crypto/markets feed is leading with right now, not a filler item. Tests:
  - it moved a market hard (BTC/ETH or a major coin roughly 5%+, a big stock or index sharply, a record, a liquidation wave),
    or it is a decision that will (Fed/rates, a major regulator or government action, a top company's big move);
  - a big name everyone recognises is at the centre (head of state, Fed chair, Saylor, Musk, Huang, a top CEO);
  - a trader reading it would stop scrolling and react. If you need to explain why it matters, it is not big enough.
- Fresh: broke in the last ~6 h, or is still the top story. Never a recap of yesterday's news.
- Concrete: one clear fact plus one clear number. No "could", "may", "analysts say", previews, or opinion pieces.
- At least 2 independent reputable sources (Reuters, Bloomberg, CNBC, AP, FT, WSJ, CoinDesk, The Block, official sites).
- One clear person at the centre of it (step 2).
- Neutral: politics as data only, no side. No competitor exchanges named, even when they are the news.
- No deaths, crime victims, hacks blaming a named person, or rumours.

## 2. Face + place
- Photo: owner rule (Dec 4): any recent news photo of the person is fine, don't get stuck on licences. Pick the best
  recent, frontal, well lit head-and-shoulders shot: official/press-kit photos, government photos, Wikimedia Commons,
  or news photos found by web search. Prefer official and press-kit images when equally good. Never watermarked images.
- Download to `assets/src/`, cut out: `swift tools/cutout.swift assets/src/<x>.jpg assets/<x>.png`.
- Place: a public-domain drawing or photo of where it happened (Library of Congress, HABS, NARA, Commons PD), turned into
  lines: `python3 tools/lineart.py in.jpg assets/<place>-lines.png drawing|photo [l t r b]`. No match: reuse an existing
  line asset that fits (Capitol dome, vault door).
- Log photo source URL + drawing in `/Users/al/hotcoin-studio/hotcoin-tradfi/FOOTAGE_CREDITS.md`.

## 3. Numbers
- Prices from Binance public data (`data-api.binance.vision`), Hotcoin (`api.hotcoinfin.com/v1/market/ticker`),
  Yahoo chart API for stocks. Every number checked against its source, written into `story.json` `_sources`.
- If a Hotcoin pair exists for the asset (e.g. `nvdab_usdt`), check its price; if it is off by more than 1% from the
  reference market, leave it out of the card.

## 4. Card
- Copy `stories/2026-12-04-saylor-quantum/story.json` as the model: `templates: ["portrait"]`, name, role, headline,
  accent, sub, photo, lines, portrait layout, 3 stats.
- Rules: NO dates anywhere, NO italics, no em dashes, one headline (max ~70 characters), one grey line, 3 stats.
- Render: `PW_PATH=/Users/al/hotcoin-studio/social/dot-3d/node_modules/playwright node render.mjs stories/<slug>`.
- Look at `out/portrait.png` (Read it). Fix: face cut off, text over the face, name tag overlapping hair, anything
  clipped. Tune `portrait {x,y,w,fadeFrom,fadeTo,tagY,h2Y}` and re-render until clean.

## 5. Copy (`stories/<slug>/x-post.md`)
- Main post: 2 to 4 short lines, the news plus the market move, with $TICKERS. Plain and factual.
  NO dates, NO photo credit, NO "prices at time of posting", NO disclaimers, NO hashtags beyond one or two at most.
- Reply: push the 9th anniversary. Link only in the reply, never next to the face. Pattern:
  `Trade $<TICKER> on Hotcoin and join our 9th anniversary ⚽` / `6,000,000 USDT prize pool, registration open 👇` /
  `<anniversary_link from config.json>`. Vary the first line each time so replies don't look copy-pasted.
- Image alt text: who the person is (plus a photo credit when the source asks for one).

## 6. Publer
- `sh tools/publer-upload.sh stories/<slug>/out/portrait.png` → JSON with `id` and `path` (public URL).
  If it prints `NO_PUBLER_API_KEY` or fails: keep the files, log `ready, not uploaded: <reason>`, stop.
- `submit_publer_posts` (Publer connector), workspace `hotcoin`, one post: platform `twitter`, account `x_account_id`,
  caption = main post, `media_urls: [{url: <path>, alt_text}]`, `follow_up_comments: [{text: <reply>, delay_hours: 0}]`,
  `labels: ["News desk"]`.
  - `mode: "draft"` → `when: "draft"`, `scheduled_for` = 30 min from now (Beijing, +08:00).
  - `mode: "publish"` → `when: "now"`.
- Check the result with `list_publer_drafts` / `list_publer_posts`.

## 7. Log and finish
- Append one line to `log.md`: `| slot | slug | person | headline | publer ref or skip reason |`.
- `git add` the story folder, `log.md`, credits; commit `News desk <slot>: <person> <topic>`. Don't push (no credentials).
- End with a two-line summary: what was posted (or why skipped), and anything the owner should check.
