# Hotcoin house kit (v2, reworked Dec 15 2026): DRAFT, awaiting Alex's sign-off

**Dec 15 rework.** Alex rejected the Dec 14 "Signal" look (Mona Sans, paper data posts, lime Square) as sloppy next to
the team's own posts, and rejected my claim that it beat them. It is withdrawn. The kit now codifies the styles Alex
approved instead of replacing them. Kept from Dec 14: the render engine with QA, the Dot vector mascot, the data snapshots.
Before proposing any style, read the kept/cut register: `/mnt/project-files/taste/design-taste-register.md`.

## House templates (`house/`)
| Template | Built from (approved by Alex) | Use |
| --- | --- | --- |
| `art-data.mjs` | `social/viral-tests/stable-waffle-art.mjs`, owner Dec 2: "from now on this is the template" | Daily industry-data post. Gallery background top, kicker + huge number + bold line + dim line, frosted data panel, mono date, white logo. Mirrors automatically for left-subject backgrounds. |
| `news-photo.mjs` | `social/btc-quantum-carousel/render-v2.mjs` | News or explainer cover: one real image as hero, Inter Tight 800 title with lime key words, plain body. |
| `promo.mjs` | `social/bth-welcome/render-candy.mjs` (15.9% ER giveaway) | Rewards and listings on lime: Russo One display, huge reward number, one real object, frosted reward rows. Needs a real product shot or 3D render to reach the team's bar; a coin logo alone is thin. |
| not rebuilt | `social/app-update-nov-b/render-rich.mjs`, What to Watch (`social/daily/`), memes, GM, noir announcements | These already work. Reuse the originals; do not fork them into this kit. |

`house/house.mjs`: `housePage()` (Inter Tight, JetBrains Mono, Unbounded, Russo One, Instrument Serif, Noto Sans SC for zh),
colours, `galleryBg()` and the 17-image gallery table (mirrors `social/daily/bgset.py`). Gallery images are not committed:
run `brand-kit/v2/scripts/fetch-gallery.sh` once (copies `social/daily/bg/set/green/` from the What to Watch branch).
Rotation rule from the owner: a different background every day, no repeat until all 17 ran, never the one What to Watch used that day.

Side by side, same real data: `samples/compare-v2-vs-house.jpg`. Samples: `samples/batch-02-house.mjs`
(topics overlap posts the team already ran; samples only).

## Run
```
brand-kit/v2/scripts/fetch-gallery.sh
PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/batch-02-house.mjs [name-filter]
PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/dot-stickers.mjs
```

---

## Archive: Dec 14 "Signal" proposal (withdrawn Dec 15, kept only so the render engine and mascot keep working)
### Layout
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

### Run
```
PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/batch-01.mjs [name-filter]
PW_PATH=$(npm root -g)/playwright node brand-kit/v2/samples/dot-stickers.mjs
```

### Rules (summary; the full playbook is the Claude Doc "Hotcoin content system v2")
- Type: Mona Sans for everything (display = 900 at width 75%; numbers = 800 at 87.5%; body 500). JetBrains Mono for labels, min 24px on 1080. Instrument Serif italic: editorial series only, one word. Chinese: Noto Sans SC.
- Palettes never mix: Paper for data posts, Ink for news/carousels/covers/memes, Lime flood for announcements (max 2 a week, ink text only).
- One hero per frame. The Square once per post. Date of the data on the graphic, source in the caption.
- Dot: one eye, no mouth, no eyebrows. Expression only from lids, pupil and pose. Not on serious data, partner, PoR posts.
- A frame that fails QA does not ship.
