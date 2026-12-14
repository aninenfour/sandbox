# Mascot v2: Pip

The Hotcoin logo's dot as one canonical character. Plan (artifact): https://claude.ai/artifact/X1663cWMNn1Po2FDNyWioH

- `pip.mjs`: the character. `pip({mood, tier: 'flat'|'gloss', size, look, tilt, squash, tuft, onDark, pupilGlyph})` returns an SVG string.
  Moods: neutral, stare (signature), happy, excited, surprised, skeptical, worried, focused, sleepy, rekt, closed.
- `render.mjs`: identity sheet, mood sheet, Pip's Eye data post, sticker sheet, audit sheet, 9 Telegram stickers (512px PNG).
- `landing.mjs`: signature ending, Pip lands in the logo's dot and goes plain (1080x1080, 5 s, 30 fps, silent).
- `fng.json`: Fear & Greed data used for the sample (pulled 2026-12-14).

Fixed parts: perfect circle `#7EC25A` (logo dot), one eye, lime `#B8F26A` flame tuft, no mouth, no teeth, no limbs.
Status: proposal, waiting on Alex's four decisions (name, one body colour, retire off-model assets, Q1 stunt).

Run: `PW_PATH=$(npm root -g)/playwright node social/mascot-v2/render.mjs` and `.../landing.mjs`
