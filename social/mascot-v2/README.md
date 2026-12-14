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
