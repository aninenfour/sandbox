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

## Money story video (social/money-story, Nov 2026)
- "Nation's Market Place" (1932, Dynamic Pictures), Prelinger Archives via archive.org
  (archive.org/details/0474_Nations_Market_Place_01_11_58_00): Wall Street, NYSE trading floor, brokers, exchange clock,
  newspaper presses. Prelinger Archives collection, distributed for free reuse.
- "Doubtful Dollars" (1945), Prelinger Archives via archive.org (archive.org/details/doubtful_dollars), Public Domain mark:
  currency printing, hands with banknotes, $1 bill used as the paper plane texture.
- Sound effects (paper flips, book placements, cloth swishes, coins, soft impacts, wood taps): Kenney "RPG Audio" and
  "Impact Sounds" by Kenney Vleugels (kenney.nl), CC0 1.0. Music in the video is original (score.py).
- "No." quote-post video v2 (paper + footage style): Maxim Hopman, Unsplash fiXLQXAhCfk (candlestick screen, mirrored); Nicholas Cappello, Unsplash Wb63zqJ5gnE (stock monitor); Jingming Pan, Unsplash iYsrkq5qq0Q (gold bars). Unsplash License. Music original (social/no-video/make-no-beat.py).
- GTA VI "went on sale" carousel: backgrounds generated with FLUX schnell (fal), garbled signage blurred, mostly black and white. GTA VI logo: official file from rockstargames.com/VI (Rockstar/Take-Two trademark, names the event only). Coin logos: CoinGecko.
  Stock logos: Nvidia (nvidia.com official SVG), Take-Two (take2games.com official PNG). Tesla: no logo (site blocks downloads), ticker badge instead.
- News-clip test "fed-shock-antonopoulos" (Nov 23, 2026): Andreas M. Antonopoulos testimony, Senate of Canada Standing Committee on Banking, Trade and Commerce, Oct 8, 2014 (Senate broadcast via archive.org/details/youtube-GP_eT6E4os8), 9:02 to 9:19. News clip, no endorsement implied.
- News-clip test "archive-btc-payroll-2013": Brewster Kahle talk, Bitcoin 2013 conference, San Jose, recorded by Red Pill Recording (archive.org/details/Bitcoin2013conferenceBrewsterKahleJordanModell), 5:36 to 6:30. News clip, no endorsement implied.
- News-clip "bowtie-3btc-2013" (Nov 26, 2026): Jeffrey Tucker interviewed by Dan Dicks (Press For Truth) at the Bitcoin Expo 2014, Toronto ("This Is Day One Of A New Age - Jeffrey Tucker on Bitcoin", YouTube y52E3vxPDfc, mirrored at archive.org/details/youtube-y52E3vxPDfc), 2:08.7 to 2:22.5 and 2:34.9 to 2:43.3. News clip, no endorsement implied.
- News-clip "gavin-3m-2011" (Nov 29, 2026): Gavin Andresen, "Making Money" talk at Ignite Amherst, Eric Carle Museum, Amherst MA, recorded Feb 8, 2011 by Amherst Media (public access TV, Creative Commons end card), archive.org/details/am-Making_Money-_Gavin_Andresen_at_Ignite_Amherst, 4:43.95 to 4:59.3 (Gavin) and 5:40.85 to 5:59.45 (event host). News clip, no endorsement implied.

## News desk, Hotcoin Academy news cards (social/news-desk, Dec 2026)
- Jensen Huang at Stanford, Apr 30, 2026: Anders Eidesvik, CC BY 4.0, Wikimedia Commons ("Jensen huang stanford 2026-04-30 009.jpg").
  Background removed (Apple Vision). Attribution goes in the post text. News use only, no endorsement implied, no CTA on the card.
- Background drawing: Thomas U. Walter, "Elevation of dome of U.S. Capitol" (1859), public domain, Library of Congress via
  Wikimedia Commons. Paper tone removed into ink line art by social/news-desk/tools/lineart.py.
- Michael Saylor, Reason TV, 2022: CC BY 3.0, Wikimedia Commons ("Michael Saylor 2022.png"). Background removed (Apple Vision).
  Credit in the post text. News use only, no endorsement implied.
- Background: Bureau of Engraving & Printing, twelve-ton steel vault door (1914), National Photo Company Collection,
  Library of Congress LCCN 2016852683, public domain. Turned into a pen sketch by social/news-desk/tools/lineart.py (photo mode).
- News-clip "buffett-crypto-2018" (Dec 2, 2026): Warren Buffett at the Berkshire Hathaway annual meeting, Omaha, May 5, 2018 ("Warren Buffett & Charlie Munger on Crypto 'trading turds'", YouTube tGmhFx_7w4I, mirrored at archive.org/details/youtube-tGmhFx_7w4I), 0:00 to 0:34, cropped to Buffett. News clip, no endorsement implied.
- Meme "reds & greens open doors" (Dec 2, 2026): Unsplash photo 8frruN2Ugtg, man in a hood and sunglasses, by Black Scorpion Music (unsplash.com/photos/man-wearing-sunglasses-and-a-hooded-sweatshirt-8frruN2Ugtg), Unsplash License. Face mostly covered; no endorsement implied.
- Text cut unveil (Dec 3, 2026), photo burst, all Unsplash License, no identifiable faces: Aditya Vyas mHdATQY9fIU (stock exchange facade); Lo Lo CeVj8lPBJSc (Wall St signs); Maxim Hopman fiXLQXAhCfk (candlestick screen); Austin Hervias VLpWpv3oDB4 (candlestick screen); Jingming Pan iYsrkq5qq0Q (gold bars); Scottsdale Mint -SqpzkQFOgc (gold bars); Giorgio Trovato WyxqQpyFNk8 (banknotes); Eduardo Rincon WYtZz8uSyE4 (trading monitor, person from behind); Nicholas Cappello Wb63zqJ5gnE (stock monitor); Kanchanara rhm7H8X5J98 (bitcoin on gold); André François McKenzie iGYiBhdNTpE (gold bitcoin). Text match cut and its ticks: Hotcoin team. Other sound original (scripts/make-textcut-audio.py).
- Text cut unveil v2 (Dec 3, 2026), photo burst plates: Franklin $100 close-ups, all Unsplash License, turned into halftone duotones: Adam Nir wTO6MWpMrJk; Logan Voss xpGqlYtT6c8; Lucas (steinman_photography) Uu5xeBenw_U; Giorgio Trovato 07_IgVi3eJo; Nathan Dumlao 3wqgSSf-op4; César Roldán wW1rt2xpVD0. Plus market photos from v1 (Aditya Vyas mHdATQY9fIU, Maxim Hopman fiXLQXAhCfk, Scottsdale Mint -SqpzkQFOgc, Kanchanara rhm7H8X5J98). Greek engraving plates (discobolus, Athena, amphora, ionic column, kylix, profile head, Apollo, helmet): supplied by the Hotcoin team. US banknote portrait used as currency art, no endorsement implied.
- News-clip "first-btc-atm-2013" (Dec 5, 2026): "World's First Bitcoin ATM - The Age Of A Digital Currency", Press For Truth (Dan Dicks), Waves Coffee House, Vancouver, YouTube OaVve6H1tdo uploaded Nov 27, 2013, mirrored at archive.org/details/youtube-OaVve6H1tdo, 0:46.25 to 0:50.8 (Dan Dicks) and 3:41.6 to 4:11.85 (Paul Szczesny, Bitcoiniacs), cropped to the speaker (channel watermark cropped out). News clip, no endorsement implied.
- "Will Bitcoin survive quantum?" carousel (Dec 5, 2026): NSA seal from Wikimedia Commons (Seal_of_the_U.S._National_Security_Agency.svg, US government work, public domain), used in a news context only. BTC and Arkham logos from CoinGecko. No developer photos used (none freely licensed): named silhouette avatars instead.
- News-clip "quantum-nsa-2018" (Dec 8, 2026): "The year in post-quantum crypto", Daniel J. Bernstein and Tanja Lange, 35C3, Leipzig, Dec 28, 2018, recorded by the CCC video team (media.ccc.de/v/35c3-9926-the_year_in_post-quantum_crypto, CC BY 4.0), via the archive.org mirror of YouTube ZCmnQR3_qWg (archive.org/details/youtube-ZCmnQR3_qWg). Used 2:56.80 to 3:16.62 (Lange on camera, then her slide) and 1:04:41.50 to 1:04:56.25 (Bernstein, Q&A), cropped to the speakers (event lower third and stage logo cropped out). News clip, no endorsement implied.
- News-clip "ethereum-pitch-2014" (Dec 11, 2026): "Vitalik Buterin explains Ethereum", Ethereum project channel, YouTube TDGq4aeevgY uploaded July 29, 2014, via the archive.org mirror (archive.org/details/youtube-TDGq4aeevgY). Used 1:38.66 to 1:45.75, 2:02.70 to 2:08.85, 2:09.30 to 2:19.65 and 2:30.60 to 2:35.45 (Vitalik Buterin on camera), cropped to him (on-screen kinetic text cropped out). News clip, no endorsement implied.

## Lucky Draw "Shoot to Win" video (Dec 8, 2026), sound, all CC0 from Freesound
- Stadium ambience: freesound.org/s/829454 (itmightgetloud, Millerntor Stadium General Ambience 01)
- Goal roar: freesound.org/s/829455 (itmightgetloud, Millerntor Stadium Crowd Reaction Goal 01)
- Referee whistle: freesound.org/s/218318 (SpliceSound)
- Ball kick: freesound.org/s/261267 (musita182)
- Net hit: freesound.org/s/816989 (Luisa_Sanchez)
- Whoosh: freesound.org/s/830856 (MeanRaccoon)
- Card flip: freesound.org/s/84322 (Splashdust)
- Coin chime: freesound.org/s/646673 (SoundDesignForYou)
- Task pop: freesound.org/s/878606 (Qvantor)
- Button press: freesound.org/s/546078 (StavSounds)
- Music: freesound.org/s/625518 Taiko Body Vocal Beat 120BPM (szegvari)
- Spare music candidates downloaded: 659748 Groovy Beat (Seth_Makes_Sounds), 608667 House loops 103 (josefpres), 268766 Hip-Hop Loop Moving On (PaynesBeats)
- Santa side-eye meme (Dec 13, 2026): Unsplash photo duJvseqfcPQ by Jamie Street (dog in Santa hat), Unsplash License, cropped 4:5 with caption.
- News clip early-mining-2011 (Dec 14, 2026): Security Now episode 287 "BitCoin CryptoCurrency" (Steve Gibson, Tom Merritt), TWiT, Feb 9, 2011, archive.org/details/Security_Now_287 (CC BY-NC-SA 3.0, credited in caption.md). Used 48:35 to 48:53, 1:10:18 to 1:10:31, 50:37 to 50:46, cropped to Steve Gibson.
- App update carousel art (Dec 15, 2026): Unsplash photos KPMPvdg5Pv0 by Arda E. Genç (ancient column) and BEKde68fePU by Gaétan Marceau Caron (Lady Justice statue), Unsplash License, background removed and dithered in brand green (social/app-update-nov-b/art).
- Martingale bot launch meme (Dec 15, 2026): user-supplied viral "SWARM" edit (streamer clip + audio as posted by a US defence account). Kept the streamer shots and original audio, captions recoloured lime, Pentagon badge covered with our mascot; all drone/military/politician/flag/seal footage replaced with Hotcoin UI renders (social/bot-meme). Usage rights confirmed by the user, not a free licence. Coin logos: CoinGecko.
- Bot meme v2 (Dec 15, 2026): Prelinger Archives (public domain) "The Lady and the Stock Exchange" (1962, NYSE facade, trading floor, broker huddle) archive.org/details/rpladyandthestockexchangethe, and "Up and Down New York" (1930s, legs walking, skyscraper canyons, straw-hat crowd) archive.org/details/6115_Up_and_Down_New_York_01_33_43_00, graded green with code rain for the Matrix-style beat. Memes supplied by the user: T-1000 polaroid still (Terminator 2) with our ROI card in the photo, and the hiding-girl/endoskeleton meme relabelled. Rights for the user-supplied memes confirmed by the user.
- "Bot vs me" nuke meme (Dec 15, 2026): template video supplied by the user (x.com/litteralyme0/status/2132776576467227034, livestream clip); people cut out with rembg and placed on our own trading-room scene, original template audio. Rights confirmed by the user.
  - v3 (Dec 16): template voice separated with demucs (htdemucs vocals stem) instead of the loud original mix; SFX from uisfx 0.4.0 (CC0: mechanical press, cinematic warning/error, soft hover, glass success); music original.
- "What is Hotcoin" YouTube intro (Dec 16, 2026), footage supplied by Alex from the team's own downloads (Mac ~/Movies, loose files only):
  - Hotcoin @hotcoinex reels: "Hotcoin turns 9" film at TOKEN2049 Singapore (Oct 7 to 8, 2026), played 0:04 to 0:25.6 with its own music; TOKEN2049 booth recap (0:11.25 to 0:13.05, slowed, in the hook).
  - Hotcoin Brazil welcome reel, Ronaldinho speaking (0:04.6 to 0:11.4, own sound). Official brand ambassador content.
  - Why Scripted interview with Joe (Hotcoin, SE Asia) at Hong Kong Web3 Festival 2026 (0:06.8 to 0:27.85, own sound). Only the shots of Joe are used; the creator's film cutaways (third-party movie clips) are replaced with Hotcoin product shots. Credited on screen ("Interview: Why Scripted") and in the description.
  - Stills: Hotcoin Deck 2026 EN, hotcoin.com screen captures, Ronaldinho campaign art from the ig-news anniv9 branch. Music: Mixkit Free License (134, 132, 480). Voice: ElevenLabs premade voice "Eric".
  - v2 (Dec 16): Alex's screen recording of hotcoin.com (homepage, 9th anniversary event page, prize game, futures trading), recorded by the team; app UI cards cropped from the team's app update carousel (social/app-update-nov-b/rich-en, slides 02, 03, 06, 07, 08).
  - v3 (Dec 17): Hotcoin 101 lesson animations (team's own, hotcoin-101/deliver/social ep18, ep19, ep22, ep23, branch claude/sharp-mendel-q4wxik); Hotcoin @hotcoinex history reel (2017 to TOKEN2049) and "Stocks, gold and crypto. One account." ad from Alex's ~/Movies. App update cards removed.
