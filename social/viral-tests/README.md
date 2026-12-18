# Daily industry-data post (from Nov 29, 2026)

Owner brief (Nov 28): a separate daily section. One heavy, detailed visual with simple text, about industry data.
Formats inspired by viral posts (dense data table, 2x2 quadrant, hand-drawn flowchart, etc.). Always vary the style AND the topic.
The flowchart was used once as a GM (Nov 29); from now on these formats are for industry data only.

- Cadence: once per day, about 17:00 UTC+8 (vary a few minutes).
- Channels: X main "Hotcoin 🟩", Facebook "Hotcoin", LinkedIn "Hotcoin", Telegram "Hotcoin Announcements" (+2 min).
- Copy: simple text, short. X under 280. NO source line in the posts (owner, Dec 5: "stop putting the source in each post");
  sources live only in the comment at the top of the render script. A date on the graphic is fine.
  Price/market posts end with "Not financial advice." No competitor names. No em dashes.
- Data only from sources that work (CoinGecko, CMC data-api, DefiLlama, Binance public data, DexScreener). Verify every number.
- Logos: coins only from CoinGecko image URLs. No fake logos.
- Style rotation (do not repeat yesterday's): dense table, quadrant/scatter, hand-drawn flowchart or diagram on real data,
  ranked bars, heatmap grid, timeline, "then vs now" comparison, map, etc.
- Scripts: data-posts.mjs (table + quadrant), flowchart.mjs. Outputs in out/ (gitignored). Log each post in posted.md.

## Template (owner, Dec 2: "much much better, from now on this is the template")
Reference: `stable-waffle-art.mjs` and `posted-img/preview-waffle-art.jpg`. Every industry-data post uses this frame,
whatever the chart type (bars, table, waffle, quadrant, heatmap...):
- 1080x1350, dark (#07090A). Top half: one of the designer's 17 classical backgrounds, green set
  (`social/daily/bg/set/green/NN.jpg`), height ~760px, with a dark fade toward the text side and into the panel.
- Top-left: green mono kicker, huge white headline number, bold line, dim grey second line (the finding in plain words).
- Data on a dark frosted panel (rgba(11,14,17,.72), blur, 22px radius, hairline border) from ~y 520 to ~110px above the bottom.
  On dark: main series off-white #F2F0E8, second series dot green #7EC25A, then darker greens/greys; up #5FD38D, down #FF6B6B.
- Footer: mono date bottom-left, white Hotcoin logo bottom-right.
- Background rotation: a DIFFERENT background every day, no repeat until all 17 have run (log it in the Posted table,
  `bg` column) and not the one What to Watch used the same day. Subject side per image is in `social/daily/bgset.py` (SET):
  'r' images keep the text on the left; for 'l' images (01 caryatids, 04 athena, 05 colonnade, 08 column, 10 frieze,
  13 medusa, 14 sounion) mirror the layout: text on the right, fade from the right.
- Media host while fal has no credits: commit the final JPG to `posted-img/` and import the raw.githubusercontent.com URL.

## Posted
| Date | Format | Topic | Channels | bg |
|---|---|---|---|---|
| 2026-11-28 | 2x2 quadrant | Top 22 coins: 1Y change vs distance from ATH (CoinGecko) | X, FB, LinkedIn, TG | none (white) |
| 2026-12-01 | Paired diverging bars (white data post) | BTC November vs December returns 2014 to 2026, "5 of 5" red Nov then red Dec (CMC monthly) | X, FB, LinkedIn, TG (posted ~18:41, late: worker restarts) | none (white) |
| 2026-12-02 | 20x5 waffle + table (white data post) | USD stablecoin supply share: USDT+USDC 86 of 100, total -4.6% in 30d (DefiLlama) | X, FB, LinkedIn, TG | none (white) |
| 2026-12-03 | Return heatmap, 20 coins x 24H/7D/30D/1Y (art template) | Top 20 coins: 20 of 20 down over 30 days, only TRX, HYPE, ZEC, NEAR up on the year (CoinGecko) | X, FB, LinkedIn, TG | 15 parthenon |
| 2026-12-04 | Line chart with area fill (art template) | ETH/BTC monthly close Jan 2019 to Nov 2026: -66% from Nov 2021 peak 0.0812 to 0.0279 (CMC data-api) | X, FB, LinkedIn, TG | 09 draped statue |
| 2026-12-05 | 5-slide carousel: cover chart + 4 timeline slides (art template, stone-BTC halftone bg) | How BTC got to -45% in 30 days: Nov ETF outflows, Dec 2 PQC call, Dec 3 -12%, Dec 4 flush to $42K, F&G 2 (CoinGecko, CMC, news) | X (4 imgs + slide 5 in reply), FB, TG, IG (posted 12:11, owner request) | btc1 (new) |
| 2026-12-06 | Ranked bars, distance from ATH (art template) | Top 12 coins below their ATH: BTC -65%, 9 of 12 down more, ADA -96% | X, FB, LinkedIn, TG | 07 colosseum |
| 2026-12-07 | Daily column bars, 60 days, crash days highlighted + avg line (art template) | DEX spot volume: $40B in 3 days (Dec 3 to 5), biggest 3-day run since Feb, ~2x the $6.8B/day average ("Dexs" category only, DefiLlama) | X, FB, LinkedIn, TG (16:58, TG 17:00) | 11 bronze horse |
| 2026-12-08 | 100% stacked bars, 4 snapshots of the market mix (art template) | Stablecoins 16% of total crypto market cap, highest since Jan 2023; supply flat ~$279B while total fell $2.03T to $1.72T since Dec 3 (DefiLlama stablecoins / CMC global metrics) | X, FB, LinkedIn, TG (16:56, TG 16:58) | 17 winged victory |
| 2026-12-09 | Floating range bars, 15 Fed decisions (art template) | BTC 24h high-to-low swing after Fed decisions: median 4.6% vs 3.0% on a normal day, 8 up / 7 down after 24h, biggest drop -6.8% (Jan 28, 2026) (Binance 1h klines, Fed calendar) | X, FB, LinkedIn, TG (16:56, TG 16:58) | 16 hill temple |
| 2026-12-10 | Treemap of DeFi TVL by chain (art template) | Ethereum holds 54.6% ($32.7B) of all DeFi TVL ($59.9B), more than every other chain combined; Solana 7.1%, Tron 6.4%, Base 6.3%, BNB Chain 6.0% (DefiLlama chains) | X, FB, LinkedIn, TG (16:57, TG 16:59) | 02 aqueduct |
| 2026-12-11 | 24-hour radial clock of volume by hour (art template) | BTC/USDT spot volume by hour of day, 90 days: 20% trades 21:00 to midnight UTC+8 around the US open; busiest 22:00 (7.3%) is 2.3x the quietest 05:00/06:00 (3.2%) (exchange public 1h klines) | X, FB, LinkedIn, TG (16:58, TG 17:00) | 03 ruined arch |
| 2026-12-12 | Two stacked towers, top 2 vs next 10 (art template) | 30-day fees: Tether + Circle $721M, more than the next 10 protocols combined ($670M: Polymarket, Hyperliquid, Pump.fun, Aave, Uniswap, Morpho, Lido, Fragment, Titan Builder, Sky), grouped by parent protocol (DefiLlama fees) | X, FB, LinkedIn, TG (16:57, TG 16:59) | 12 pantheon dome |
| 2026-12-13 | Calendar heatmap, one square per day (art template) | BTC 2026: green on 167 of 346 days (48%), red 179; avg green day +1.62% vs red -1.79%; still down ~45% YTD (exchange public 1d klines, UTC) | X, FB, LinkedIn, TG (16:58, TG 17:00) | 08 lone column |
| 2026-12-14 | Slope chart, top 20 rank Jan 1 vs today (art template) | Biggest climb of the Jan 1 top 20: HYPE #15 to #9, +156% while BTC -47%; BCH 11 to 19, ADA 10 to 16, DOGE 9 to 12 (CMC data-api listings + historical) | X, FB, LinkedIn, TG (X 20:07, FB 20:08, LI 20:09, TG 20:12; late: worker restart) | 14 sea temple |
| 2026-12-15 | Dot plot, one dot per coin, 5% bins (art template) | Top 100 coins (excl. stablecoins, gold): 88 of 100 down over 30 days, median -24.1%, BTC -31.3%, ETH -23.7%, 12 up (2 more than doubled) (CMC data-api listing, cross-checked CoinGecko) | NOT POSTED: Publer was down 16:15 to evening, submit calls timed out and created nothing (checked Dec 16) | 06 colossus foot (unused, can rerun) |
| 2026-12-16 | Volatility stripes, one stripe per day + line (art template) | BTC 30-day volatility 84% on Dec 15, up from 44% on Nov 15; Dec 12 peak 86% highest since Jul 2022; 2026 median 40% (exchange public 1d klines) | X, FB, LinkedIn, TG (16:56, TG 16:58) | 13 medusa |
| 2026-12-17 | Isotype ingot grid, one bar = one ounce + ratio line (art template) | 1 BTC buys 12.1 oz of gold (Dec 16) vs 40.0 oz on Dec 17, 2024 (series high, exactly two years earlier), -70%; Dec 5 low 11.5 oz lowest since Mar 2023 (exchange public 1d klines, BTCUSDT / PAXGUSDT) | X, FB, LinkedIn 16:56 (first title); TG 17:42 with simpler "40 → 12" title (owner: "write it simpler, 8th grade") | 06 colossus foot |
| 2026-12-18 | Bear-vs-bear drawdown paths, 3 cycles on one 'days since the top' axis (art template) | BTC -64% from the Oct 6, 2025 top ($126,200) after 437 days; past bears bottomed at -84% (day 363, Dec 2018) and -77% (day 376, Nov 2022); this cycle's lowest close -66% on Dec 5 (exchange public 1d klines) | X, Threads, FB, LinkedIn 18:36; TG 18:39 (late: worker restarts, the 17:04 post-now call ran at 18:36, so X went out after the 17:20 cutoff) | 05 colonnade |
