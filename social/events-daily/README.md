# Daily ongoing-events carousel

Posted on X (main) and Facebook every day around 14:00 UTC+8 (time varies, roughly 13:40 to 14:25).

1. `PW_PATH=$(npm root -g)/playwright node social/events-daily/render.mjs` reads the hotcoin.com Activities list, keeps campaigns
   running now and picks the 2 ending soonest. `--skip=slug,...` / `--pick=slug,...` override; `--layout=stack|flip` (alternates daily).
2. Slide copy comes from `events.json` (curated from each campaign page; always name the reward type and say when tiers don't stack).
   A campaign with no entry renders with a red NEEDS REVIEW line. If a page does not state the reward type, call it USDT (team decision).
3. Art: `python3 social/events-daily/prepare-art.py <slug>` crops the 3D key art from the official banner; upscale with fal
   `fal-ai/recraft/upscale/crisp` (~$0.004) and save as `art/hero-<slug>.png` (art/ is gitignored).
4. Avoid posting the same pair two days in a row (see `posted.json`); swap one campaign when another is running.
5. Captions: `out/<date>/caption-x.txt` (links go in the first reply) and `caption-fb.txt`. Futures campaigns carry
   "Futures trading is high risk", others "Not financial advice".

## Calendar guard, shadow week (Alex, Dec 17)
Right before the first `submit_publer_posts` call, run the hook in `calendar/ROUTINES.md` on the default branch (steps A to D; read it with `git fetch -q origin claude/pexels-pixabay-api-access-7iwjqa && git show FETCH_HEAD:calendar/ROUTINES.md`, or from branch claude/project-thread-plevpw until that PR merges) with `--pipeline events --accounts x_main,facebook,telegram --at <the chosen time T, UTC+8> --story "<2-3 key words>"` (add `--priority P1` for a campaign launch or last day). Append the `[guard-shadow]` lines to `social/events-daily/guard-shadow.log` and commit it with the run. This only logs: whatever it prints, post exactly as today. If the hook fails, log the error and post anyway.

## Poster design: grainy collage (approved Nov 24, live from Nov 25)
Slides now use `proto/grain.mjs` (title + headline only, brand-green shapes, stippled symbol, chrome candles, film grain):
1. `render.mjs --pick=a,b` as before (picks campaigns, writes captions).
2. `python3 proto/cutout-solid.py <slug> <slug>` -> art/solid-<slug>.png (rembg + bg-diff mask, holes filled).
3. `node proto/grain.mjs a,b` -> out/proto/grain-{dark,lime}-<slug>.png; alternate dark/lime by day, post as poster-N-<slug>.
Vary the elements from time to time (owner: "we can play with those elements").

## Telegram (from Nov 25)
Also schedule to Telegram "Hotcoin Announcements" 2 minutes after the Facebook time: Facebook caption (full details + links),
hashtags OK at the end, no @handles, same poster images (first poster only if Telegram rejects several).

## Cut-edge rule (owner, Dec 6)
A cutout that was cropped (for example Ronaldinho cut at the shirt hem) must never show a hard edge floating on the poster.
`proto/cutout-solid.py` now runs `proto/cutcheck.py`, which marks perfectly straight crop lines in `art/solid-<slug>.json`.
`proto/grain.mjs` then bleeds a bottom cut off the bottom edge of the poster (figure stands on the frame, no floor shadow)
and prints `NEEDS REVIEW` for a cut on any other side or a missing check. Never post a poster with a NEEDS REVIEW line,
and look at every poster at full size before posting: edges, cuts, overlaps.
- Person posters: use the official studio photos in art/r10/ (owner, Dec 6), not crops of the campaign banner. White-background photos skip the hole fill in cutout-solid.py so gaps under the arms stay transparent.

## Ambassador key visual (owner, Dec 6: "from now on only like that")
Any campaign with a `kv` block in events.json (Ronaldinho campaigns) is posted ONLY with the key-visual template
`proto/kv.mjs`, never with grain.mjs, paper cutouts or collage layouts:
`python3 proto/person-cut.py <NN>` (cuts the studio photo from `social/brand-assets/r10/`), then
`PW_PATH=... node proto/kv.mjs <slug> <win|amount|lime> <NN>`.
Rotate the pose day by day through `kv.photos` (never the same two days running), alternate dark (`win` or `amount`)
and `lime` like the other posters. Hero cropped at the waist, dissolving into the base; never full body, never floating.
Before a lime render run `python3 proto/defringe.py <NN>` (writes `art/r10/cut-NN-df.png`, which kv.mjs uses when present):
it removes the white studio halo that shows on lime. If a pose shows a white gap inside the figure (e.g. under an arm),
add a seed for it to `HOLES` in defringe.py and re-run.
- defringe.py fades the figure out over ~14 px where it touches the photo's left/right/top border (fists, hat), so no straight crop line shows.
- Pose 10: skip it. On lime the elbow is clipped by the photo edge; on dark (Dec 13) the defringe leaves a hole in the sleeve badge and the elbow shows a straight edge. Rotate 09, 08, 02, 07.
- Pose 08 at kv.mjs framing (Dec 15): the photo border cuts the torso with a straight edge and the shirt reads "Hotcoi"; prefer 09, 02, 07 until its framing is fixed.
