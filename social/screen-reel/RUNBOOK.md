# Daily Screen Reel (FB + IG + YouTube Shorts + TikTok)

9:16 data Reel in the "phone films a laptop dashboard" format (Alex sent the reference IG Reel Dec 18 2026 and
asked for it on FB, IG, YouTube and TikTok daily). Same story as the 18:30 X trader data GIF (rota in
social/trader-data/rota.json: fear, trending, funding, stables), told as a 20 to 28 s voiceover over a Hotcoin
dashboard: camera moves card to card, cursor hovers rows and chart points, lime word-by-word subtitles.

Code: hotcoin-tradfi/src/screenreel/ScreenReel.tsx (comp ScreenReel-9x16), hotcoin-tradfi/scripts/screenreel-build.py
(data JSON -> spec.json, VO via ElevenLabs voice Eric with word timings, captions), social/screen-reel/daily.sh.

## Steps (scheduled task, 18:05 UTC+8)
1. `bash social/screen-reel/daily.sh` -> prints DATE, TYPE, VIDEO_URL, COVER_URL, CAPTIONS, SHEET (and WARN lines).
2. LOOK at SHEET (one frame per sentence): nothing cut, subtitles readable, logos present, numbers match CAPTIONS.
3. Publer, scheduled for today 19:00 +08:00 (skip a network if it already has a video within its gap):
   - FB 6a72f281aed075b6f35a33c0 + IG 6a72f29a4bc9fe4b339c4dec: one reel post, "FB + IG Reel" caption, cover COVER_URL.
   - YouTube 6b238caa721fe580f6b65a32: post_type short, "YouTube title" + "YouTube description".
   - TikTok 6adffa89cedef2e3f1877ef6: post_type video, "TikTok" caption, at 22:30 (lane; Thu chart lesson 15:00 and
     the 12:40 clip need the 5 h gap). Sunday: skip TikTok (WHAT IF 21:30).
4. Report only failures or WARN lines.

## Rules
Never name data sources on screen or in captions. No em dashes, no italics. Funding captions carry "Futures trading
is high risk." Voice credit "elevenlabs.io" stays in captions. ElevenLabs free tier = 10,000 characters a month
(resets the 5th); one Reel is about 300. When the VO fails, daily.sh renders a silent subtitled version and says WARN.
