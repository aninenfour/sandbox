# Series proposal: "Hotcoin 9 Years" daily reminder on X (DRAFT for owner review)

Goal: one post a day on the main Hotcoin X account that sends people to the 9th Anniversary landing page
https://www.hotcoin.com/en_US/campaign/anniversary9/ , with Ronaldinho as the face.
Status: proposal only. Nothing is scheduled or published in Publer.

## 1. Daily slot

**Proposed: 08:30 (UTC+8) every day. Backup: 07:30 (UTC+8).**

Why: the main X account (Publer id 6a72f2aa4bc9fe4b339c4e09) has no daily gap between 10:00 and 23:00 that keeps 60 min clear on both sides every day
(gm post 10:00 to 11:26, 11:49 team anniversary post, 12:01 What to Watch, 13:00 to 15:50 events / P2P / announcements, 16:00 DOT MATRIX,
17:00 to 21:00 listings and data, 21:30 desk video, 22:05 Top Gainers, plus US earnings posts at 00:10 to 02:01). Checking every 5 minutes of the day
against the last 7 days, the only window with 60+ min clear on both sides on every day is **03:05 to 09:00**. 08:30 is the latest comfortable time in it:
Asia morning commute, 21:30 the evening before in Brazil (Ronaldinho's home audience), 00:30 UTC.

Evidence (published posts Nov 26 to Dec 3, 91 posts, plus the 3 posts scheduled for Dec 3; nothing else is scheduled for Dec 3 to Dec 10):

| Day | Last post before 08:30 | First post after 08:30 |
|---|---|---|
| Thu Nov 26 | (no earlier data) | 10:34, gap 124 min |
| Fri Nov 27 | 22:34 the day before, gap 596 min | 10:18, gap 108 min |
| Sat Nov 28 | 01:52, gap 398 min | 10:44, gap 134 min |
| Sun Nov 29 | 23:00 the day before, gap 570 min | 10:00, gap **90 min** (tightest) |
| Mon Nov 30 | 22:46 the day before, gap 584 min | 11:26, gap 176 min |
| Tue Dec 1 | 02:01, gap 389 min | 11:02, gap 152 min |
| Wed Dec 2 | 01:01, gap 449 min | 11:25, gap 175 min |
| Thu Dec 3 | 01:30, gap 420 min | 10:19, gap 109 min |

Backup 07:30: same days, worst gap 150 min (Sun 10:00 gm post), 329+ min before. Use it if a gm post ever moves before 09:30.
Re-check the slot each Monday with `list_publer_posts` (published, last 7 days, plus scheduled, next 7 days).

## 2. Rotation

Angles (in this order, one per day): **Event / prizes**, **Ambassador**, **9-year achievements**, **How to join**; from Dec 24 every post is a **Countdown**.
Formats rotate so the same format never runs two days in a row and each angle gets every format: **16:9 poster (1600x900)**, **1:1 poster (1080x1080)**,
**Carousel (3 to 4 slides, 1080x1350)**, **Animation (6 to 10 s, 1080x1080 MP4)**.

| Date (08:30 UTC+8) | Angle | Format | Note |
|---|---|---|---|
| Fri Dec 4 | Event / prizes | 16:9 poster | draft A is ready |
| Sat Dec 5 | Ambassador | 1:1 poster | draft B is ready |
| Sun Dec 6 | 9-year achievements | Carousel | draft C is ready; may add "Early Bird ends Dec 7, 16:00 (UTC+8)" in the caption (verified) |
| Mon Dec 7 | How to join | Animation | draft D is ready (counter); Early Bird ends today 16:00 (UTC+8) |
| Tue Dec 8 | Event / prizes | 1:1 poster | grand prizes: 1 BTC, Rolex Datejust 41, Porsche 911 Carrera GTS |
| Wed Dec 9 | Ambassador | Carousel | |
| Thu Dec 10 | 9-year achievements | Animation | |
| Fri Dec 11 | How to join | 16:9 poster | may mention P2P Rewards with Ronaldinho end Dec 12 (verified sub-event) |
| Sat Dec 12 | Event / prizes | Carousel | |
| Sun Dec 13 | Ambassador | Animation | |
| Mon Dec 14 | 9-year achievements | 16:9 poster | |
| Tue Dec 15 | How to join | 1:1 poster | |
| Wed Dec 16 | Event / prizes | Animation | |
| Thu Dec 17 | Ambassador | 16:9 poster | |
| Fri Dec 18 | 9-year achievements | 1:1 poster | |
| Sat Dec 19 | How to join | Carousel | |
| Sun Dec 20 | Event / prizes | 16:9 poster | |
| Mon Dec 21 | Ambassador | 1:1 poster | |
| Tue Dec 22 | 9-year achievements | Carousel | |
| Wed Dec 23 | How to join | Animation | |
| Thu Dec 24 | Countdown: 6 days left | 1:1 poster | |
| Fri Dec 25 | Countdown: 5 days left | Animation | |
| Sat Dec 26 | Countdown: 4 days left | 16:9 poster | |
| Sun Dec 27 | Countdown: 3 days left | Carousel | teams lock 3 days before the end: confirm the exact cut-off with the owner before saying it |
| Mon Dec 28 | Countdown: 2 days left | 1:1 poster | |
| Tue Dec 29 | Countdown: 1 day left | Animation | |
| Wed Dec 30 | Countdown: last day | 16:9 poster | last post of the series |

**Stop date: Dec 30, 2026 (campaign end, owner-confirmed).** No series post after Dec 30. If the landing page shows a different end date, follow the page and tell the owner.

## 3. Post rules

- **Tags (mandatory):** every caption ends exactly with `#Hotcoin9Years #Hotcoin9thAnniversary`. On X, trim other words, never these two.
- **Caption:** under 250 characters with the tags, one plain hook sentence with the concrete thing (a number, Ronaldinho, a date), one line of detail, one one-tap question (e.g. "Solo or team? 🙋/👥"). No em dashes, no slogan triplets, no CTA spam ("don't miss", "hurry", "100x").
- **Link:** the landing page goes in the **first reply**, with UTM `utm_source=twitter&utm_medium=social&utm_campaign=hotcoin-9th-anniversary&utm_content=daily-<angle>`. Futures posts add "Futures trading carries high risk. Not financial advice." in the reply.
- **Facts:** every number and date is re-checked against the landing page (and the Dec 2 announcement) on the day, and must be listed as verified in `facts.md`. Use the verified "up to 4,000,000 USDT Championship prize pool" until the owner confirms the 6,000,000 USDT total. Sub-events keep their own dates (P2P Rewards Dec 1 to 12; Spot All-Round Challenge #25 Dec 14 only once it is verified on hotcoin.com) and are never presented as the campaign end.
- **Art:** only official campaign art with Ronaldinho's real face (landing page assets, the team's anniversary posts, Publer campaign media), listed in `src/SOURCES.md`. No AI-generated faces, no random web photos, no drawn or fake logos (use `ig-news/assets/logo-official-white.png`), no competitor screens. Rotate the poses in `cut/` (1998 ball under arm, 2003 ball in hands, 2005 ball on shoulder, 2006 double fist, 2013 OK sign), the full cut-out, the glass-symbol portrait and the "Play your way" close-up: never the same pose two days in a row.
- **Design:** one big readable headline, max ~12 words of on-image text per frame, the face as hero, brand colours from the official art (green #97E763, near-black #0B0C0C / #1A1B1C, white), 64 to 72 px safe margins, legible at phone size. Render with `node ig-news/anniv9/build.js` (HTML/CSS + Playwright at deviceScaleFactor 1, ffmpeg for MP4: H.264, yuv420p, faststart). Look at every output before it goes to review.
- **No clash with the team:** the team's own anniversary post runs ~11:49. If the team posts the same angle that day, swap our angle with the next one in the rotation.
- **Review:** drafts go to the owner first. Nothing is scheduled until the owner approves the series.
