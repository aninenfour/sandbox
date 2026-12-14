# Hotcoin visual identity v2 ("Signal"): DRAFT, awaiting Alex's sign-off

One type family, three palettes, one signature device (the lime Square), backgrounds made from real data,
seven templates, a free vector mascot (Dot) and a render engine that refuses broken posts.
Style guide with all samples: https://claude.ai/artifact/KLDcpXUi1t9DLTy5btxzQx

## Layout
| Path | What |
| --- | --- |
| `fonts/` | Vendored fonts (SIL OFL): Mona Sans (variable width 75 to 125, weight 200 to 900), JetBrains Mono, Instrument Serif. `scripts/fetch-fonts.mjs` re-downloads them. |
| `kit/tokens.css`, `kit/kit.css` | Colours, type scale, type roles (`.display .h1 .h2 .body .label .num .hero`), the Square (`.sq .mark .kicker`), stats, CTA, pager. |
| `kit/kit.mjs` | `page()`, `header()`, logo/symbol (recolourable SVG), backgrounds (`bgDayGrid bgContour bgHalftoneSymbol bgTicker bgGrain bgGlow`), `lineChart()`, `fmt`. |
| `kit/mascot.mjs` | Dot, vector master: `mascot({ expr, pose, size, sticker, look, lid, low, tilt })`. 10 expressions, 7 poses. |
| `kit/render.mjs` | `renderAll(jobs, outDir)`: 2x PNGs plus QA (font fallback incl. Chinese, safe area, overlap, clipping, text under 24px on 1080, em dashes). |
| `templates/` | `data-post` (paper), `news-card` (ink), `carousel` (cover/number/grid/split/end), `announcement` (lime flood), `meme` (white caption bar), `reel-cover` (9:16), `wide` (16:9). |
| `samples/batch-01.mjs` | Test batch with real, sourced data (sources in its header). `samples/dot-stickers.mjs`: 12 transparent reply stickers. |
| `assets/` | Data snapshots used by the samples (Binance BTCUSDT daily, DefiLlama stablecoin total). |

## Run
```
PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/batch-01.mjs [name-filter]
PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/dot-stickers.mjs
```

## Rules (summary; the full playbook is the Claude Doc "Hotcoin content system v2")
- Type: Mona Sans for everything (display = 900 at width 75%; numbers = 800 at 87.5%; body 500). JetBrains Mono for labels, min 24px on 1080. Instrument Serif italic: editorial series only, one word. Chinese: Noto Sans SC.
- Palettes never mix: Paper for data posts, Ink for news/carousels/covers/memes, Lime flood for announcements (max 2 a week, ink text only).
- One hero per frame. The Square once per post. Date of the data on the graphic, source in the caption.
- Dot: one eye, no mouth, no eyebrows. Expression only from lids, pupil and pose. Not on serious data, partner, PoR posts.
- A frame that fails QA does not ship.
