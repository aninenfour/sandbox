# Mascot v2: Pip

The Hotcoin logo's dot as one canonical character. Plan (artifact): https://claude.ai/artifact/X1663cWMNn1Po2FDNyWioH

- `pip.mjs`: the character, reconciled with Dot (brand-kit/v2/kit/mascot.mjs, PR #1): Pip's silhouette (flame tuft, no loop or limbs),
  Dot's eye and lids (no eyebrows). `pip({mood, size, look, tilt, squash, tuft, sticker, glow, onDark, plain, pupilGlyph})` returns an SVG string.
  Moods (14): neutral, stare (signature), happy, excited, shocked, skeptical, smug, worried, angry, focused, sleepy, rekt, up, closed.
  Meant to replace `brand-kit/v2/kit/mascot.mjs` when both branches merge.
- `render.mjs`: identity, moods, Pip's Eye data post, sticker sheet, audit and Dot/Pip reconcile sheets, 12 Telegram stickers (512px PNG).
  Uses the Signal type system (Mona Sans, JetBrains Mono, lime Square); fonts come from brand-kit/v2/fonts or are pulled from the visual identity branch.
- `landing.mjs`: signature ending, Pip lands in the logo's dot and goes plain (1080x1080, 5 s, 30 fps, silent).
- `fng.json`: Fear & Greed data used for the sample (pulled 2026-12-14).

Fixed parts: perfect circle `#7EC25A` (logo dot), one eye, lime `#B8F26A` flame tuft, no mouth, teeth, eyebrows, loop or limbs.
Status: proposal, waiting on Alex's four decisions (name, one body colour, retire off-model assets, Q1 stunt).

Run: `PW_PATH=$(npm root -g)/playwright node social/mascot-v2/render.mjs` and `.../landing.mjs`

## GIF set and in-context examples (Dec 15, 2026)
- `gif.mjs`: 13 looping Pip GIFs (gm, wen, bullish, bearish, rekt, ser, wait, toldyou, dyor, uponly, scam, itis, hodl), 480px, 25fps, 2.4 to 3.2 s.
  - `gifs/stickers/`: transparent GIPHY stickers with white outline, cropped tight (`bbox.py`).
  - `gifs/reactions/`: GIFs on ink with a lime label, for replies and Telegram.
  - `gifs/GIPHY-UPLOAD.md`: titles, tags and the manual upload steps (needs a Hotcoin GIPHY brand channel).
- `examples.mjs`: renders Pip through the Signal v2 kit templates (meme, carousel, wide) into `examples/`.
  Run: `PW_PATH=$(npm root -g)/playwright node social/mascot-v2/gif.mjs` and `... examples.mjs`.
