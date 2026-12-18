# Footage and music in the v2 "Launch" film

All footage is pulled by script, never hand-downloaded; the files themselves are git-ignored.

| Clip | Source | Licence |
|---|---|---|
| Saturn V ignition, liftoff, ascent + launch audio | NASA, "Ultimate Saturn V Launch w Enhanced Sound" (images.nasa.gov) | NASA media, public domain (no endorsement implied) |
| Apollo 11 on the pad, 16 Jul 1969 | NASA, KSC_69-71212 | NASA media, public domain |
| "Work of the Stock Exchange" (1941): calendar, ticker board | Internet Archive, Prelinger collection 0552 | Prelinger Archives, public domain; confirm before paid media |
| New York Stock Exchange trading floor, 1960s | Internet Archive, Prelinger collection 0803 "Vista Stock Shots" | Prelinger Archives; confirm licence before paid media |
| Coin spinning (30882814), molten gold fire (33938968), city night (10433645), crucible (30342459), wildfire (7533265), flames (5485149) | Pexels | Pexels licence, free for commercial use |
| Lightning (28067), cash counter (59138) | Pixabay | Pixabay content licence |
| Countdown voice, "ignition sequence start … liftoff, we have a liftoff" | NASA, Apollo 11 launch film with Jack King (Apollo launch control) narration, KSC 16 Jul 1969 | NASA media, public domain |
| Music: "Rising Forest" by Diego Nava | Mixkit | Mixkit free licence |
| Clicks/ticks | uisfx `mechanical` | CC0 |

Scripts: `scripts/fetch-v2.mjs` (Pexels and Pixabay, keys from the environment). The NASA and Internet Archive clips come from their public APIs (images-api.nasa.gov, archive.org/metadata).

## Memecoin history film (`src/meme/Meme.tsx`)
**Coin logos:** downloaded from CoinGecko (coin-images.coingecko.com) by `scripts/fetch-logos.mjs` into `public/meme/logos/` (gitignored). For each ticker the script takes the best-ranked CoinGecko coin with an exact symbol match. The logos are trademarks of their respective projects and are shown only to identify each coin.

**Music:** "Head Bang" by Arulo (Mixkit, free license), 148 BPM. The film starts at track bar 12, so the track's drop lands on film beat 16 (the 2021 peak).

**Everything else** is drawn in code: the white timeline, the green line, type, and the colour seasons. There's no stock footage and no real people.

## Uptober explainer (`src/uptober/Uptober.tsx`)
**Narration:** Kokoro TTS v1.0 (open-source, Apache 2.0), voice `af_heart`, made by `scripts/make-vo.py`.

**Music:** "Curiosity" (Mixkit, free licence, assets.mixkit.co/music/480).

**Data:** Coin Metrics community API, BTC daily reference rate (PriceUSD). Monthly return = month-end close vs the previous month-end close, Jan 2013 to Sep 2026.

**Photos:** Pexels, turned into halftones by `scripts/halftone-capitol.py`.
- y2013: 37732199 by SHOX ART
- y2017: 7156480 by Gustavo Fring
- y2019: 25020077 by JC Terry
- y2020: 4199524 by Jack Sparrow
- y2021: 28962712 by Vincent Rivaud
- y2023: 15914821 by carcdann
- y2025: 33587048 by thorl5

**Headlines:** paraphrased from contemporary reports and shown with their source and date:
- Silk Road seizure (2 Oct 2013)
- CME Group press release (31 Oct 2017)
- Xi's blockchain remarks (25 Oct 2019)
- PayPal (Reuters, 21 Oct 2020)
- ProShares BITO debut (19 Oct 2021)
- BlackRock's fund on the DTCC list (Oct 2023)
- The 10 Oct 2025 liquidations

## Gold Rush logo film (`src/goldrush/GoldRush.tsx`)
Music: "Head Bang" (Mixkit, free licence). Images are graded and strobed behind the Hotcoin symbol.

- 000.jpg: Pexels photo 5805712 by Wilson Ren
- 001.jpg: Wikimedia Commons, Ocho reales de plata 1759 (reverso).jpg (CC BY-SA 4.0)
- 002.jpg: Pexels photo 25913209 by Orhan Pergel
- 003.jpg: Pexels photo 342946 by Michael Steinberg
- 004.jpg: Pexels photo 8442328 by Zlaťáky.cz
- 005.jpg: Pexels photo 7947742 by RDNE Stock project
- 006.jpg: Pexels photo 19882101 by wutthichai charoenburi
- 007.jpg: Pexels photo 8442325 by Zlaťáky.cz
- 008.jpg: Pexels photo 318820 by Michael Steinberg
- 009.jpg: Pexels photo 36351445 by Andaru Firmansyah
- 010.jpg: Pexels photo 14866072 by Connor Scott McManus
- 011.jpg: Pexels photo 30971750 by Daggash Farhan
- 012.jpg: Wikimedia Commons, Gold Mining dredge at Cripple Creek, Alaska mining cut circa 1942.jpg (Public domain)
- 013.jpg: Pexels photo 16594724 by Rômulo Queiroz
- 014.jpg: Pexels photo 6590651 by Sergei Starostin
- 015.jpg: Pexels photo 30754336 by Wellington Cruz
- 016.jpg: Pexels photo 39494584 by Rafael Minguet Delgado
- 017.jpg: Pexels photo 19613743 by William Warby
- 018.jpg: Pexels photo 10920552 by Currency Universe
- 019.jpg: Wikimedia Commons, MSR-2000-14-140-DM-D.jpg (Public domain)
- 020.jpg: Pexels photo 12685323 by Kübra Aydın
- 021.jpg: Pexels photo 11662018 by Emil Vierhaus
- 022.jpg: Pexels photo 31513716 by Gizemtoş 🕊️
- 023.jpg: Wikimedia Commons, Gold stater. Lydia. ca. 560–546 B.C. The Metropolitan Museum of Art.jpg (CC BY-SA 4.0)
- 024.jpg: Pexels photo 15166497 by Ikrash Muhammad
- 025.jpg: Wikimedia Commons, Mexico Carlos III Pillar Dollar of 8 Reales 1771 (rev).jpg (Public domain)
- 026.jpg: Pexels photo 342950 by Michael Steinberg
- 027.jpg: Pexels photo 33539242 by 3D Render
- 028.jpg: Wikimedia Commons, Lydia - king Kroisos - 560-547 BC - gold stater - foreparts of lion and bull - two quadrata incusa - London BM.jpg (CC BY-SA 4.0)
- 029.jpg: Pexels photo 4480232 by Nothing Ahead
- 030.jpg: Pexels photo 33539240 by 3D Render
- 031.jpg: Pexels photo 5301351 by Naresh Babu
- 032.jpg: Pexels photo 8706581 by Ron Lach
- 033.jpg: Pexels photo 32570273 by Calvin Seng
- 034.jpg: Pexels photo 19266676 by Jason Deines
- 035.jpg: Pexels photo 5980599 by https://kaboompics.com/
- 036.jpg: Pexels photo 4386475 by https://kaboompics.com/
- 037.jpg: Pexels photo 10531120 by Zucker Pop
- 038.jpg: Pexels photo 30795043 by dumitru bumbu
- 039.jpg: Pexels photo 19673920 by William Warby
- 040.jpg: Pexels photo 14976413 by Nikola Tomašić
- 041.jpg: Pexels photo 106152 by Pixabay
- 042.jpg: Pexels photo 29336321 by Sergei Starostin
- 043.jpg: Pexels photo 5980213 by https://kaboompics.com/
- 044.jpg: Pexels photo 9316983 by kevser
- 045.jpg: Pexels photo 29927968 by Magda Ehlers
- 046.jpg: Wikimedia Commons, Electrum trite, Alyattes II, Lydia, 610-560 BC.jpg (CC BY-SA 3.0)
- 047.jpg: Pexels photo 16886248 by Саша Алалыкин
- 048.jpg: Pexels photo 6764554 by Alesia  Kozik
- 049.jpg: Pexels photo 28171523 by Yaşar Başkurt
- 050.jpg: Wikimedia Commons, Photograph of rolling bullion into strips - NARA - 296605.jpg (Public domain)
- 051.jpg: Pexels photo 19590480 by William Warby
- 052.jpg: Pexels photo 7111543 by Tara Winstead
- 053.jpg: Pexels photo 33588626 by Fer ID
- 054.jpg: Pexels photo 19920920 by Berna
- 055.jpg: Pexels photo 16055831 by Robert Lens
- 056.jpg: Pexels photo 64824 by Jeff Weese
- 057.jpg: Pexels photo 16584082 by Shamim Hossain
- 058.jpg: Pexels photo 33145251 by Sóc Năng Động
- 059.jpg: Pexels photo 589038 by david martins
- 060.jpg: Pexels photo 8442352 by Zlaťáky.cz
- 061.jpg: Pexels photo 102152 by Markus Spiske
- 062.jpg: Pexels photo 346547 by Michael Steinberg
- 063.jpg: Pexels photo 8442351 by Zlaťáky.cz
- 064.jpg: Wikimedia Commons, Lydia - king Kroisos - 561-520 BC - gold stater - foreparts of lion and bull - two quadrata incusa - London BM.jpg (CC BY-SA 4.0)
- 065.jpg: Wikimedia Commons, Athens - 200-100 BC - silver tetradrachm - head of Athena - owl - Athens Agora Museum.jpg (CC BY-SA 4.0)
- 066.jpg: Wikimedia Commons, Athens - 300-200 BC - silver tetradrachm - head of Athena - owl - Athens Agora Museum.jpg (CC BY-SA 4.0)
- 067.jpg: Wikimedia Commons, Lydian electrum Lion coins - Flickr - brewbooks.jpg (CC BY-SA 2.0)
- 068.jpg: Pexels photo 11624826 by adrian vieriu
- 069.jpg: Pexels photo 6764687 by Alesia  Kozik
- 070.jpg: Pexels photo 33539235 by 3D Render
- 071.jpg: Wikimedia Commons, Aureus, Auguste, Lyon, btv1b104440369.jpg (CC0)
- 072.jpg: Pexels photo 5912581 by Tima Miroshnichenko
- 073.jpg: Wikimedia Commons, SPANISH PILLAR DOLLAR, PIECE OF EIGHT, CHARLES IV of SPAIN 1803 a - Flickr - woody1778a.jpg (CC BY-SA 2.0)
- 074.jpg: Pexels photo 10628030 by Vito Goričan
- 075.jpg: Pexels photo 20843727 by Ivan Vi
- 076.jpg: Pexels photo 8442429 by Zlaťáky.cz
- 077.jpg: Wikimedia Commons, Chinese Banknote Ming Dynasty CarterInventionPrintingChina 0126.jpg (CC BY-SA 4.0)
- 078.jpg: Pexels photo 8442329 by Zlaťáky.cz
- 079.jpg: Pexels photo 7367861 by Maria Pop
- 080.jpg: Pexels photo 8442324 by Zlaťáky.cz
- 081.jpg: Pexels photo 39353380 by Rafael Minguet Delgado
- 082.jpg: Pexels photo 8442421 by Zlaťáky.cz
- 083.jpg: Pexels photo 12920766 by crazy motions
- 084.jpg: Pexels photo 13695813 by Kris Møklebust
- 085.jpg: Pexels photo 6764682 by Alesia  Kozik
- 086.jpg: Pexels photo 534216 by Pixabay
- 087.jpg: Pexels photo 9539616 by Lukasz Radziejewski
- 088.jpg: Pexels photo 3790639 by Dmitry Demidov
- 089.jpg: Pexels photo 6468225 by Tony Began
- 090.jpg: Pexels photo 35431751 by Tolga deniz Aran

## TOKEN2049 teaser (`src/t49/T49.tsx`, `src/t49/Booth.tsx`)
**Music:** "Deep Urban" (Mixkit, free licence), 124 BPM.

**Clips:** Pexels videos, fetched by `scripts/fetch-t49.mjs`:
- mbsv: 34186550 by Madhu
- mbs: 35061518 by Nirjhar Basak
- bay: 33279610 by Ken Cheung
- city: 32047106 by David Pickup
- stage: 36408715 by Nino Souza
- screens: 19197406 by Nino Souza
- lights: 35451425 by JD MONTORO
- face: 20320583 by Luis Quintero
- audience: 11060088 by Luis Quintero
- expo: 34804768 by Airam Dato-on
- party: 34059053 by WeStarMoney Rec
- concert: 13641378 by Roman Skrypnyk

**Booth:** built in three.js.

**Event facts:** from token2049.com and its Aug 2026 press release. TOKEN2049 appears as text only, with no event logo and no speaker likenesses.

## Hotcoin story film (`src/hist/History.tsx`)
**Music:** "Deep Urban" (Mixkit). **Fonts:** Unbounded, Instrument Serif, JetBrains Mono (OFL).

**Clips:** Pexels videos, fetched by `scripts/fetch-hist.mjs`:
- server: 1085656 by Dima Krivoy
- red: 38736274 by Rafael Minguet Delgado
- screens: 39212846 by Rafael Minguet Delgado
- dubai: 34529274 by Mohammed Resan
- globe: 3129785 by Pressmaster
- arc: 3125427 by Pressmaster
- sgv: 34364038 by Şeyhmus Kino
- mbs: 17715709 by Ray

**Facts and their sources:**
- hotcoin.com
- CoinMarketCap / BitDegree exchange profiles: founded 2017, user base +200% in 2021–22, Dubai EMEA office in Apr 2022, AUSTRAC registration
- TechFlow: TOKEN2049 Dubai 2025, booth M2
- Newsfile, 7 Sep 2026: TradFi launch

## Day 2 "It's time to shine" (src/shine)
- No photos or footage. All pixel art is drawn in code.
- Music: "Digital Clouds" (Mixkit, track 175), Mixkit free licence.

## TOKEN2049 wrap-up (src/wrap)
- Photos: Hotcoin's own booth photos and team selfies supplied by the Hotcoin marketing team (public/live), cropped by scripts/make-wrap.py.
- Music: "Digital Clouds" (Mixkit, track 175), Mixkit free licence.

## "Hotcoin in characters" (src/ascii)
- Style reference: Cornell Venture Capital launch film by Ashton Chew (x.com/iamashtonchew/status/2108713173461160133). No footage from it is used.
- Photos: Hotcoin's own TOKEN2049 booth photos (public/live).
- Numbers: hotcoin.com/en_US/about (Oct 2026): 8.1M+ registered users, 120+ countries and regions, 300+ spot pairs, 500+ futures pairs, $137M+ reserves.
- Music: "Red Lights Adhafera" (Mixkit, track 563), Mixkit free licence.
- Features cut (src/ascii/Features.tsx): feature claims from hotcoin.com homepage, /about and /tradFi (Oct 2026): futures up to 200x; spot, margin and futures; crypto, US stocks and precious metals settled in USDT from 10 USDT; copy trading; Hotcoin Earn; buy crypto with card; P2P; Web3 wallet.
- Snap cut (src/ascii/Snap.tsx): music "New Bass 02" (Mixkit, track 721), Mixkit free licence; cuts on its half-time beat, drop on the symbol slam.

## iPhone Upgrade Season carousel (src/iphone)
- Background: Pexels photos 9539616 and 6468225 (banknotes), graded green by scripts/make-iphone-bg.py.
- iPhone + USDT render: cropped from Hotcoin's own campaign page (hotcoin.com/en_US/campaign/noticeActivity/457).

## TOKEN2049 collab wrap (`src/wrap2/CollabWrap.tsx`)
- Music: "Deep Urban" (Mixkit), Mixkit free licence. The drop lands as the logo mosaic falls away.
- Photos: Hotcoin's own booth photos, with attendee badges blurred. The logo mosaic is built the same way as in the Snap cut.
- Brand logos are each brand's own site icon, from:
  - cointelegraph.com, blockchain-life.com, cointraffic.io, eightcap.com, hypermid.io, magnetto.com, melbicom.net, nium.com, sbivc.co.jp, scorechain.com, similarweb.com, taskon.xyz and token2049.com.
  - LALIGA: assets.laliga.com.
  - BeInCrypto: its site icon, fetched through Google's favicon service because the site blocks direct requests.
- 937 Studio: profile picture from its official X account (@call937).
- CardsPro: site icon (favicon.svg) from cardspro.com.
- BROIDR: site icon from broidr.com.
- MediaMetriqa: its site logo is a text wordmark, captured from the header of mediametriqa.com.
- Global Blockchain Show: site icon from globalblockchainshow.com.

## gm clip (`src/gm/GM.tsx`)
All archival footage is public domain. It was found via movingimagearchive.com, and the archive marks each film's rights as public domain:
- **Hands typing and the G/H/B/M key close-up:** "Basic Typing, Part I: Methods (Part II)" (1944), Prelinger Archives, archive.org/details/basic_typing_2 (Public Domain Mark). Cropped so the typewriter's maker label stays out of frame.
- **Glowing-line clips** (Glowing Lines collection, curated by Cova):
  - "A Traveler Meets Air Traffic Control" (1963, FAA): radar shot and green network shot.
  - "Electronics at Work" (Prelinger): sine waves.
  - "Mobile Lab: Any Questions?": lissajous pattern.
  - "Space Shuttle: A Remarkable Flying Machine" (NASA / U.S. Government Films): world-map flash.
- **Keycaps, terminal, matrix rain and dot globe:** drawn in code. The G and M keycap shots are drawn, not archival.
- **Globe land shapes:** Natural Earth via world-atlas@2.0.2 (public domain).
- **Sound effects:** Mixkit typewriter effects 1372, 1365, 1119, 1380 and 1385 (Mixkit free licence).
- **Music:** "New Bass 02" (Mixkit, track 721), starting on its drop.

## Chain Pulse carousel (`src/chains26/ChainPulse.tsx`)
- **Data:** DefiLlama, pulled 13 Oct 2026. Covers chain TVL and its history, DEX volume by chain over 30 days, stablecoins by chain, and chain fees over 12 months.
- **Logos:**
  - Token logos come from CoinGecko.
  - Base, Robinhood and Arc icons come from their own sites (base.org favicon, robinhood.com, arc.network).
- **Engraved coin art:** ETH, SOL, TRX and MON, made from the CoinGecko logos.

## Policy Pulse carousel (`src/policy26/PolicyPulse.tsx`)
- **Political money by cycle:**
  - 2020 to 2024 industry giving: OpenSecrets and Breadcrumbs, reported by CNBC on 17 Sep 2024.
  - 2026: Fairshake cash on hand of $193M, reported by The Block and Cointelegraph in Jan 2026.
- **BTC daily closes:** Coinbase Exchange public candles.
  - Causes behind each year's top 5 moves come from contemporaneous news coverage.
- **Odds:** Polymarket, "Clarity Act (H.R.3633) signed into law in 2026?", daily history from clob.polymarket.com.
- **Votes:**
  - Senate cloture on H.R.3633, 49-50, 15 Sep 2026.
  - Senate Banking markup, 15-9, 14 May 2026.
  - House passage, 294-134, 17 Jul 2025.
  - Ethics as the main sticking point: DLA Piper, CoinDesk, Paul Hastings.
- **Engraved BTC coin art:** made from the CoinGecko logo.

## Style 2 test posts (`src/style2/Style2.tsx`, `art2/`)
- **Art:** all original. Three.js renders (`art2/tile.html`, `art2/bars3d.html`, `art2/hourglass.html`) are rendered headless by `art2/shoot.js`, and the backdrops are composited by `art2/compose_*.py`.
- **Hotcoin symbol geometry:** traced from the official symbol PNG (`art2/symbol-shapes.json`).
- **Engraving font:** three.js bundled Helvetiker Bold typeface (MIT).
- **Facts:**
  - Founded 2017; TradFi (crypto, US stocks and precious metals with stablecoins): hotcoin.com.
  - FOMC 28 Oct and 9 Dec 2026: Chicago Fed calendar.
  - US midterms 3 Nov 2026; new Congress 3 Jan 2027.

## Guess the meme card (`src/guess2/GuessMeme.tsx`)
- **Silhouette:** traced from the PENGU (Pudgy Penguins) logo on CoinGecko. Only the outline and flipper lines are shown.
- **Pick:** PENGU was trending on CoinGecko on 15 Oct 2026.

## Product promo shots (`src/promo4/`, `promo4/coin.html`)
- **Coin logos:** CoinGecko (BTC, ETH, SOL, BNB, XRP, USDT, DOGE, TRX). The Hotcoin coin face uses the official symbol.
- **3D coin:** original three.js scene, rendered frame by frame with accumulation motion blur (`promo4/frames.js`).
- **App market rows:** Hotcoin public spot tickers (api.hotcoinfin.com), 15 Oct 2026. The balance and order on the phone are demo values.
- **BTC chart:** Coinbase daily closes, 17 Jun to 14 Oct 2026.
- **Copy-trading leaderboard:** the traders, avatars and figures are illustrative, and the shot says so on screen.

## Meme math puzzle (`src/riddle/MemeRiddle.tsx`)
- **Coin logos:** CoinGecko (DOGE, PEPE, BONK).
- **Solution:** DOGE = 10, PEPE = 5, BONK = 4, so DOGE + PEPE × BONK = 10 + 20 = 30.

## Crypto Scary Stories, Halloween (`src/halloween/ScaryStories.tsx`)
- **Art:** all original (ghosts, campfire, forest, pumpkins drawn in SVG). Hotcoin logo on the laptop: official.
- **Music:** "Silent Movie 46" by Sascha Ende (ende.app), CC BY 4.0. Credit in the end card and the post.
- **Projector sound:** synthesized. Other sfx: repo foley set.
- **Facts:** bitcointalk.org pizza post (18 May 2010, paid 22 May 2010); LUNA/USD daily closes from Bitfinex (5 May 2022 $82.38, 15 May 2022 $0.00021);
  Feb 21, 2025 exchange cold-wallet hack (~401,000 ETH, ~$1.5B, attributed to DPRK by the FBI); BTC spot via Coinbase (Oct 22, 2026, $82,876.60).
- **ETH logo:** CoinGecko.

## Crypto Scary Stories, Ep. 2 "The Lost Keys" (`src/halloween/ScaryStories2.tsx`)
- **Art:** all original (graveyard, tombstones, bats, witch hat, scarf, candy bucket in SVG). Hotcoin logo: official.
- **Music:** "Silent Movie 60" by Sascha Ende (ende.app), CC BY 4.0. Credit in the end card and the post.
- **Facts:**
  - James Howells: hard drive with 8,000 BTC thrown out in 2013, Newport landfill, Wales; claim struck out by the High Court and appeal refused (2025).
  - Stefan Thomas: 7,002 BTC on an IronKey (10 wrong passwords allowed, 8 used), NYT, Jan 2021.
  - Quadriga: CEO died Dec 2018 as sole key holder; ~C$215M owed to 76,000+ clients; wallets empty since April 2018 (Ontario Securities Commission, 2020).
  - BTC spot via Coinbase (Oct 23, 2026, $81,766.36).

## Crypto Scary Stories, Ep. 3 "The Vanishing Act" (`src/halloween/ScaryStories3.tsx`)
- **Art:** all original (parlour, fireplace, rug, armchair, top hat, popcorn in SVG/CSS). Hotcoin symbol in the portrait: official.
- **Music:** "Silent Movie 133" by Sascha Ende (ende.app), CC BY 4.0. Credit in the end card and the post.
- **Facts:** SQUID, Nov 1 2021, ~$2,861 to ~$0.003 within minutes, holders unable to sell (Benzinga, Cointelegraph); price path in the bubble is simplified.
  AnubisDAO, Oct 29 2021, ~$60M ETH raised, liquidity removed ~20 h into a 24 h sale (The Block, Decrypt); funds later moved via Tornado Cash (Cointelegraph, 2023).
  OneCoin founder: last seen flying Sofia to Athens, Oct 25 2017; alleged $4B+ fraud; FBI Ten Most Wanted (June 2022). No likeness used (silhouette).

## Crypto Scary Stories, Ep. 4 "The Fallen Kings" (`src/halloween/ScaryStories4.tsx`)
- **Art:** all original (detective office, corkboard, fedora, magnifier, desk lamp, coffee and donut in SVG/CSS). Hotcoin logo in the neon: official.
- **Music:** "Silent Movie 140" by Sascha Ende (ende.app), CC BY 4.0. Credit in the end card and the post.
- **Photos (Wikimedia Commons, cropped and tinted; stored in `public/halloween/ep4/`, gitignored):**
  - Sam Bankman-Fried: "File:Sam Bankman-Fried (cropped).png", Cointelegraph, CC BY 3.0.
  - Do Kwon: "File:Do Kwon.png", FAQX, CC BY 3.0.
  - Alex Mashinsky: "File:2021 - Centre Stage PO1 0057 (51654289843).jpg", Web Summit, CC BY 2.0.
  - Used only to identify the people in documented court cases; no endorsement implied.
- **Facts:** SBF convicted on 7 counts Nov 2023, sentenced to 25 years 28 Mar 2024 (US DOJ SDNY); ~$8B customer funds.
  Terra/LUNA collapse May 2022 (~$40B); Do Kwon arrested in Montenegro with a fake passport Mar 2023, sentenced to 15 years 11 Dec 2025 (The Block, Decrypt).
  Celsius froze withdrawals 12 Jun 2022, Chapter 11 Jul 2022; Mashinsky pleaded guilty Dec 2024, sentenced to 12 years 8 May 2025 (NBC News).

## Crypto Scary Stories, Ep. 5 "Bugs in the Code" (`src/halloween/ScaryStories5.tsx`)
- **Art:** all original (mad-science lab, Tesla coil, flasks, lever, chalkboard, cobwebs, spiders, goggles, pith helmet, bug net, caramel apple in SVG/CSS). No real people's likeness.
- **Music:** "Silent Movie 125" by Sascha Ende (ende.app), CC BY 4.0. Credit in the end card and the post.
- **Projector loop:** synthesized by `scripts/make-projector.py`. Other sfx: `npm run sfx`.
- **Facts:**
  - Value overflow incident, 15 Aug 2010, block 74638: two outputs of 92,233,720,368.54 BTC (~184.47B BTC); patched in v0.3.10 within hours (Bitcoin Wiki, CVE-2010-5139).
  - The DAO, 17 Jun 2016: ~3.6M ETH (3,641,694) drained via repeated splitDAO calls (re-entrancy); hard fork 20 Jul 2016, the unforked chain became Ethereum Classic.
  - Parity multisig library, 6 Nov 2017: devops199 became owner and called kill(); 513,774 ETH frozen in 587 wallets; "I accidentally killed it." (Parity postmortem; still frozen).

## "Never SAFU" aura edit (`src/aura/AuraEdit.tsx`, 9:16, 30 s)
- **Footage (NASA, public domain; fetched from images-api.nasa.gov, cut by hand into `public/aura/clips/`, gitignored):**
  - "Engineers Break SLS Rocket Propellant Tank On Purpose" (MSFC, 2020): LOX tank test-to-failure (breach shots).
  - "NASA Conducts Space Launch System Rocket Full-Scale Booster Test" (2020): booster ignition and fireball (fire shots).
  - "Perseverance Rover Lands on Mars, as the World Watches" (JPL, 2021): control room and red-lit landmarks (panic section only). Shots of children not used.
- **Archive friends (Prelinger Archives via archive.org, public domain):** "Our Summer 1946" home movie (picnic toast, friends on the grass), "Social Acceptability" (McGraw-Hill, 1957, soda fountain), "What Makes a Good Party?" (Coronet, 1950, friends singing).
  - "NASA's SDO Captures Stunning 4K View of April 17 Solar Flare" (GSFC, 2016): flare and white light.
  - "NASA ScienceCasts: Observing Lightning from the ISS" (2021): storm from orbit.
- **Music and sfx:** original, synthesized by `scripts/make-aura-beat.py` (150 BPM; phonk first half, music-box/pad second half).
- **Data:** Binance daily candles, Oct 10, 2025 (open to intraday low), via `scripts/fetch-aura.mjs` (`src/aura/crash.json`); coin logos from CoinGecko.
- **Headlines:** $1.5B exchange hack (Feb 21, 2025); Nvidia −17%, ~$589B (Jan 27, 2025; Reuters/Bloomberg); S&P 500 −5.97% Apr 4, 2025, ~$5T in two days (Reuters/Bloomberg); ~$19B liquidated Oct 10, 2025 (CoinGlass); LUNA ~$40B (May 2022); FTX $8B (Nov 2022).
- No real people's likeness implying endorsement: NASA staff appear only as unnamed crowd reactions, no captions or claims attached to them.

## Crypto Scary Stories, Ep. 6 (finale) "The Great Heists" (`src/halloween/ScaryStories6.tsx`)
- **Art:** all original (bank vault, vault door, deposit boxes, lasers, bunting, bandit mask, flat cap, money sack, guard cap, flashlight, lollipop, party hats, confetti in SVG/CSS). Hotcoin symbol and logo: official.
- **Coin logos:** BTC and NEM (XEM) from CoinGecko.
- **Music:** "Silent Movie 135" by Sascha Ende (ende.app), CC BY 4.0. Credit in the end card and the post.
- **Facts:** Mt. Gox, Feb 2014, ~850,000 BTC lost, ~200,000 later found, repayments began July 2024 (trustee notices, Cointelegraph). Coincheck, Jan 26 2018, ~523M NEM (~$530M) from a hot wallet without multisig, ~260,000 users refunded (Reuters, Coincheck). Poly Network, Aug 10 2021, ~$611M taken and returned by "Mr. White Hat" (The Block). Hotcoin security lines from hotcoin.com and the June 2026 Proof of Reserves release.
- The Oct 30, 2026 Binance incident is deliberately not referenced (developing story, competitor).

## PolitiFi drawdown graphic (src/politifi/Wiped.tsx)
- US Capitol dome photo: J. Amill Santiago on Unsplash, https://unsplash.com/photos/SVtBYkvai1M (Unsplash License). Halftoned and masked with scripts/halftone-capitol.py.
- Coin logos: CoinGecko. Market caps: CoinMarketCap daily history.

## Altseason watch carousel (social/altseason)
Photos from Unsplash (Unsplash License), backgrounds removed with rembg (isnet-general-use):
- Binoculars: Ran Berkovich, https://unsplash.com/photos/kSLNVacFehs (earlier cover, replaced)
- Cover, hand holding binoculars (B/W): Nathan Thomassin, https://unsplash.com/photos/Lk8bAFjPYqM
- Bitcoin coin: Kanchanara, https://unsplash.com/photos/7E3QGntO66M
- Balance scale: Elena Mozhvilo, https://unsplash.com/photos/j06gLuKK0GM
- Thermometer: Bianca Ackermann, https://unsplash.com/photos/gR8QukPoAvQ
- Dollar bills: Giorgio Trovato, https://unsplash.com/photos/WyxqQpyFNk8
- Wooden block rocket: Random Thinking, https://unsplash.com/photos/3lyDYaYj3pQ
- Megaphone: Oleg Laptev, https://unsplash.com/photos/QRKJwE6yfJo
- Red traffic light: Erwan Hesry, https://unsplash.com/photos/IqB5MPcQp6k
Data: CoinMarketCap (Altcoin Season Index, altcoin market cap, BTC dominance), Binance ETHBTC, DefiLlama stablecoins.

## On sale carousel (social/dips)
- Bitcoin coin photo: Kanchanara, https://unsplash.com/photos/7E3QGntO66M. Coin logos: CoinGecko.

- CoinGlass logo (cow mark + wordmark): official files from cdn.coinglasscdn.com (icon_200.png, icon_600_315.png), used for the Hotcoin x CoinGlass collab post, Nov 2026. Fetched by social/coinglass-collab/fetch-logos.py.

## PT channel (social/pt, Nov 2026), Unsplash License, treated mono + grain in social/pt/art/treat.py
- Hallway (Partidas board bg): Manuel Palmeira, https://unsplash.com/photos/sURd6ViiuhU
- Cup on marble (Earn receipt bg, cup recoloured to brand green): Ryan Kwok, https://unsplash.com/photos/_GU2LOQrE7k
- Elevador da Bica tram (A subida): Who's Denilo ?, https://unsplash.com/photos/PbrvABXEEh8
- GM touching grass (park path, walker seen from behind): Joakim Kingstrom, https://unsplash.com/photos/nT4yhOd5SF4
- GM market down (sunlit Lisbon alley): Bart ter Haar, https://unsplash.com/photos/C5HHKkfquJo
- 25 de Abril bridge (futures countdown, day demo): imren tutuncu, https://unsplash.com/photos/aSw7b8HA3_8
- Man walking uphill, back view (meme of the day): Annie Spratt, https://unsplash.com/photos/Y77uRYcV9bw
- Jensen Huang, Stanford, 30 Apr 2026 (PT TradFi review, news format only): Anderseidesvik, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Jensen_Huang_Stanford_2026-04-30_010_(cropped).jpg (converted to mono; credit in caption)
- Coin logos UP (Unitas) and SOL: CoinGecko.
- PT meme carousel "não vou comprar esse mico": 550Park (https://unsplash.com/photos/Rdeulgz_4OA, facepalm, face covered), Askas Jeremy (https://unsplash.com/photos/7TI-3jUObYg, grin cropped below the eyes), Thomas Foster (https://unsplash.com/photos/vWgoeEYdtIY, GPU). BTC/ETH logos: CoinGecko.
- GM 15/11 (Pão de Açúcar from Botafogo/Urca beach): Jonathan Borba, https://unsplash.com/photos/j_ibL7ytVBY
- GM 16/11 (São Paulo avenue from above): André Ravazzi, https://unsplash.com/photos/5qTZBQFYXew
- PT GM 17/11 (Pelourinho, Salvador): Celso Hashimoto, Unsplash ITt1J1byT6Y, Unsplash License. Mono + grain, lime line added.
- PT GM 18/11 (Jardim Botânico, Curitiba): Marcelo Harassen do Ó, Unsplash wXu8B2Q6hoo, Unsplash License. Mono + grain, lime line added.
- PT GM 19/11 (Belo Horizonte, Serra do Curral): Alvaro Guerrero, Unsplash mGUHn-CBB6c, Unsplash License. Mono + grain, lime line traces the ridge.
- PT meme 19/11 (IPVA): Stefan Szankowski, Unsplash XCUEhjswddI, Unsplash License, anonymous back view, mono.
- PT GM 20/11 (Ponte Hercílio Luz, Florianópolis): Jucélio Silva, Unsplash ozqrMP0y-zE, Unsplash License. Mono + grain, lime line along the suspension chain.
- PT meme 21/11: 'This is fine' template (KC Green, via imgflip), real meme template per owner rule 15/11, re-captioned.
- PT GM 22/11 (Olinda, Igreja do Carmo): Edson Junior, Unsplash Mt1JYSpY35g, Unsplash License. Mono + grain, lime line over the roofs to the tower.
- PT GM 23/11 (Porto Alegre skyline): will dornelles, Unsplash nLuken1lHRE, Unsplash License. Mono + grain, lime line on the detected rooftop line.
- PT meme 23/11: Drake Hotline Bling template (imgflip), real meme template per owner rule 15/11.
- PT GM 24/11 (Ouro Preto ladeira): Andre Antonelli, Unsplash H95h9znF6zc, Unsplash License. Mono + grain, lime line up the lane.
- PT GM 25/11 (Catedral de Brasília): Gustavo Leighton, Unsplash RlK5w3agjSA, Unsplash License. Mono + grain, lime line up the central rib.
- PT meme 25/11 (celular nas costas): atelierbyvineeth, Unsplash d2f6fMwGvvA, Unsplash License, hands only.
- PT GM 26/11 (Fortaleza, kite): Rafael Oliveira, Unsplash 5VQh0sQGG8M, Unsplash License. Mono + grain, kite brand text blurred, lime line as kite string.
- PT GM 27/11 (Forte do Castelo, Belém): Kawê Rodrigues, Unsplash fG_vP8KcVds, Unsplash License. Mono + grain, lime line along the railing to the gate.
- PT meme 27/11: Distracted Boyfriend template (imgflip, stock photo by Antonio Guillem), real meme template per owner rule 15/11.
- PT GM 28/11 (Arcos da Lapa, Rio): Simone Dinoia, Unsplash yn3cGswqcaA, Unsplash License. Mono + grain, lime line along the aqueduct to the tram.
- PT GM 29/11 (Foz do Iguaçu, Brazilian-side walkway): Victor Rutka, Unsplash 8G4KKv3LFgc, Unsplash License. Mono + grain, lime line along the walkway deck to its tip.
- PT GM 30/11 (Teatro Amazonas, Manaus, interior): Mila Zanforlin, Unsplash Dm0X2XtyUcU, Unsplash License. Tight crop of upper tiers (no audience), mono + grain, lime line along the balcony rail.
- PT GM 01/12 (church clock tower, Recife): thiago japyassu, Unsplash KgWG894uabU, Unsplash License. Mono + grain, lime line up the tower edge into the clock.
- PT meme 01/12: Two Buttons template (Jake Clark, via imgflip 1g8my4), real meme template per owner rule 15/11, re-captioned.
- PT GM 02/12 (street with Brazil flags and bunting): Lucas Moraes, Unsplash KU3CYNuaorQ, Unsplash License. Mono + grain, lime line along the flag string.
- PT video 02/12 (Buffett tribute, social/pt/video/buffett): Wikimedia Commons stills: "Warren Buffett's Senior Yearbook photo" (public domain, Woodrow Wilson High School);
  "Warren Buffett at the 2015 SelectUSA Investment Summit" (public domain, US International Trade Administration); "Warren Buffett KU Visit" (Mark Hirschey, CC BY-SA 2.0).
  Chart data: Berkshire Hathaway 2025 annual letter. Music: v1 original (make_music.py); v2 "Skyline" by Eugenio Mininni, Mixkit Stock Music Free License.
- PT GM 03/12 (Jericoacoara, sand street to the sea): André Luís Rocha, Unsplash WmjTN4t5bDY, Unsplash License. Mono + grain, lime line along the horizon.
- PT meme 03/12: Drake Hotline Bling template (imgflip), real meme template per owner rule 15/11.
- PT GM 04/12 (Lençóis Maranhenses, lagoon between dunes): Léo Castro, Unsplash s0EKwK7xzT8, Unsplash License. Mono + grain, lime line along the shoreline.
- PT GM 05/12 (road to Morro do Pai Inácio, Chapada Diamantina): Mr. Söbau, Unsplash 9WbTAeGxFv0, Unsplash License. Mono + grain, lime line up the road.
- PT meme 05/12: 'Is This a Pigeon?' template (anime screenshot via imgflip 1o00in), real meme template per owner rule 15/11.
- PT GM 06/12 (Rio waterfront wave-pattern sidewalk): Ben Tripp, Unsplash dqB0kX4O8_w, Unsplash License. Mono + grain, lime line along the curb.
- PT GM 07/12 (Paraty historic centre, cobblestone street): Mauro Lima, Unsplash s7CDAKdbgIw, Unsplash License. Mono + grain, lime line up the street to the bend.
- PT GM 08/12 (Arraial do Cabo, bay from the cactus headland): Jean Carlos, Unsplash 8kSrrTWP3_0, Unsplash License. Mono + grain, lime line from the rocks across the bay to the white-sand beach.
- PT GM 09/12 (Salvador, Pelourinho from above with Igreja do Rosário dos Pretos): Joel Oliveira, Unsplash bXGQ_za_tu4, Unsplash License. Full colour postcard layout (gm_postcard.mjs), distant passers-by only, unidentifiable.
- PT meme 07/12 (coffee pour-over at night): Beau Carpenter, Unsplash KGR2u2rG6c4, Unsplash License. Mono + grain, no people.
- PT meme 09/12 (single chair in front of a window): Aleksandr Zaitsev, Unsplash ecq46sG0o80, Unsplash License. Mono, no people.
- PT GM 10/12 (Alagoas coast, palm-lined beach): Maicon Teixeira, Unsplash xXyuji8-te4 ("Litoral Alagoano"), Unsplash License. Colour postcard (gm_postcard.mjs), labelled "litoral de Alagoas" (exact beach not given by the photographer).
- PT GM 11/12/2026 (Bonito, MS): "Flutuação Rio Sucuri - Bonito MS" by Paulo Freitas on Unsplash (https://unsplash.com/photos/uTf1O4sDQ2Y), Unsplash License. File: social/pt/art/bonito.jpg
- PT meme 11/12/2026: empty outdoor restaurant table, black and white, by Anna Mould on Unsplash (https://unsplash.com/photos/GnVZVH97H3c), Unsplash License. Files: social/pt/art/meme/table.jpg, table-m.jpg
- PT GM 12/12/2026 (Fernando de Noronha, PE): "Morro Dois Irmãos por um ângulo privilegiado" by Allan Rodrigues on Unsplash (https://unsplash.com/photos/20HcuRSRK14), Unsplash License. File: social/pt/art/noronha.jpg
- PT GM 13/12/2026 (Pantanal, MT/MS): "Pantanal, Brazil" by Nathalia Segato on Unsplash (https://unsplash.com/photos/Z7qNoZ-nsJc), Unsplash License. File: social/pt/art/pantanal.jpg
- PT meme 13/12/2026 (serious photo): "Looks comfortable and positive to me" (empty sofa) by Christian Lambert on Unsplash (https://unsplash.com/photos/hlOpCML8twI), Unsplash License, converted to mono. Files: social/pt/art/meme/sofa.jpg, sofa-m.jpg
- PT GM 14/12/2026 (Praia de Lopes Mendes, Ilha Grande, RJ): "Praia de Lopes Mendes, Ilha Grande, Brazil" by Ferran Feixas on Unsplash (https://unsplash.com/photos/frdRngSJo-w), Unsplash License. File: social/pt/art/ilhagrande.jpg
- 2026-12-15 PT GM: "Cataratas do Iguaçu - Foz do Iguaçu - Brazil", photo by Douglas Lopez on Unsplash (IcQiQN_nYXw), Unsplash License. File: social/pt/art/foz.jpg
- PT GM 16/12 (Olinda, colour postcard): same photo as 22/11, Edson Junior, Unsplash Mt1JYSpY35g, Unsplash License.
- PT meme 16/12 (roller coaster lift hill): Anderson Schmig, Unsplash R4zbB0p8-v0, Unsplash License. No people, converted to mono.
- PT GM 17/12 (Ponte Hercílio Luz, Florianópolis, colour postcard): same photo as 20/11, Jucélio Silva, Unsplash ozqrMP0y-zE, Unsplash License.
- PT GM 18/12 (Jardim Botânico, Curitiba): Marcelo Harassen do Ó, Unsplash wXu8B2Q6hoo, Unsplash License. Colour postcard (gm_postcard.mjs).
- PT meme 18/12 ("Open 24 hours" green neon sign): Cyle De Guzman, Unsplash EPeWf0rWslk, Unsplash License. Kept in colour, caption above.
