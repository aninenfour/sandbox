# News desk: Hotcoin Academy news cards for X (test, Dec 4, 2026)

Owner brief (Dec 4): a news check every 3 hours in China work hours and every 4 hours off work, posting simple, clean,
real news to Hotcoin X under "Hotcoin Academy". Real faces of the people in the story, over a line drawing of the place
it happened (Capitol, a conference hall...) so the card is branded and recognisable. Optional reply with a Hotcoin
feature link tied to the story (e.g. Huang news -> how NVDA reacted -> NVDAB/USDT 24/7 on Hotcoin).

## Templates (render.mjs, 1080x1350 @2x)
- `white`: white data post (our best performer): headline, grey second line, faint drawing, colour cutout, intraday chart + 3 stats.
- `ink`: black card, black-and-white cutout over a white line drawing, uppercase headline with lime key words, one data line.
- `portrait` / `portrait-light`: person first. Big face, TV-style name tag (lime name + role), headline, grey line,
  3 stats. Owner rules (Dec 4): no dates anywhere on the card or in the copy, no italics. Use this for new stories.
- `paper`: warm paper collage, ink drawing + colour cutout, serif italic accent, price strip (Nasdaq close + Hotcoin 24/7).

```bash
node render.mjs stories/<slug>            # all three -> stories/<slug>/out/{white,ink,paper}.png
node render.mjs stories/<slug> white      # one template
sh tools/fetch-assets.sh                  # re-create photo, drawing, fonts, cutout, line art (gitignored)
```
A story = `stories/<slug>/story.json` (text, numbers, `_sources`) + a price series. Swap `photo` and `lines` per story.

## Faces and drawings (rules)
- Photos: any recent news photo of the person (owner, Dec 4); prefer official or press-kit images. No credit in the post
  text (owner rule); log the source URL in `hotcoin-tradfi/FOOTAGE_CREDITS.md`. No watermarked images.
- The person is news, never a Hotcoin endorser: no CTA, no Hotcoin product next to the face. The trade link goes in the reply.
- Cutout: `swift tools/cutout.swift in.jpg out.png` (Apple Vision, on this Mac, no downloads).
- Drawing: a public-domain architectural drawing or engraving of the place (Library of Congress, HABS, archive scans),
  turned into ink lines by `tools/lineart.py`.
- Neutral on politics: state what happened and how the market moved, nothing else.

## Schedule (proposed, Beijing time)
- Work hours, every 3 h: 09:00, 12:00, 15:00, 18:00.
- Off work, every 4 h: 22:00, 02:00, 06:00.
- Cron (Asia/Shanghai): `0 2,6,9,12,15,18,22 * * *` = 7 checks a day.
Each run follows `RUNBOOK.md`: post only headline news (2 sources, a hard market move, a big name at the centre, fresh).
Otherwise skip the slot; 1 to 2 posts a day is the target, max 2. Output = portrait card + X post + reply that
pushes the 9th anniversary link, posted straight to @HotcoinAcademy ("Hotcoin Research" in Publer; `config.json` `mode`: `publish`, or `draft` to hold). Every run is logged in
`log.md`. Live as a desktop scheduled task "News desk" for the Dec 4 to 8 test.
Image upload needs `PUBLER_API_KEY` (Publer Business, scope `media`) in the environment: `sh tools/publer-upload.sh`.
