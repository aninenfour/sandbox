# Hotcoin Português (X): Runbook

Channel: **Hotcoin Português** on X, Publer account id `6af6e3c91740237b1cdd90c0` (workspace "hotcoin").
**Post ONLY to this account.** Never to the main Hotcoin, Research, IG, FB, LinkedIn or TikTok accounts. Single exception: the daily English **Learn do dia** copy also goes to Hotcoin Facebook and Hotcoin Research X (owner, 17/11/2026, section 2).
Audience: **Brazil**. Copy in **pt-BR**. Times in **Brasília (America/Sao_Paulo, UTC-3)**. Hotcoin pages publish UTC+8: subtract 11 h.
Approval: full green light from the owner (14 Nov 2026) to publish on this channel without asking each time. Still ask before spending money (image API, Canva credits).

## 0. Start of every run
```bash
cd /home/user/sandbox && git pull -q origin claude/modest-davinci-f0eab9
pip install -q --break-system-packages rembg onnxruntime qrcode 2>/dev/null || pip install -q rembg onnxruntime qrcode
node social/pt/tracker/plan.mjs          # event status now, Brasília time
node social/pt/tracker/schedule.mjs $(TZ=America/Sao_Paulo date +%F) 1   # today's humanised slot times
```
Then check what is already queued AND published today: Publer `list_publer_posts` (states published + scheduled, days 2), filtered to Hotcoin Português. The team also posts here (GM, Nvidia/TradFi news, What to Watch PT, listings): never double-post a topic, and keep our own GM even when the team posts one (owner, 19/11). Lesson 18/11: our Nvidia results text duplicated a team post from 05:41.
Read `LOG.md` (what ran, what is queued) before planning.

## 1. The three daily checks (scheduled tasks fire these)
| Check | Brasília | Do |
|---|---|---|
| 1 | ~07:40 | Fetch both announcement lists (events: `hotcoin.com/en_US/support/nav/2/?code=11675154291494913&id=11675178963439616`, official notices: `hotcoin.com/en_US/support/nav/2/?id=11675178853076992&code=11675154155966465`). New items → read the page, add to `tracker/events.json` (UTC+8 times as published). Run plan.mjs. Build and schedule today's posts. |
| 2 | ~12:05 | Re-check lists. Post **Placar do dia** with fresh data (section 3). Launch posts for anything new. Mark ended events. |
| 3 | ~16:10 | Re-check closing times for tonight's posts, caps, sold-out pools. Schedule evening posts. Update LOG.md, commit, push. |

## 2. What to post (owner 30/11: more content, more engagement. Our share is 6 to 8 posts a day, of which 2 to 3 are short text posts; the team adds its own)
- **GM** (morning, owner 08/12): default is the **colour postcard** (`gm_styles.mjs` variant B): vibrant full-colour Brazilian photo on warm off-white, small Hotcoin stamp, "Bom dia," in Instrument Serif italic + place name, date in Martian Mono, logo black. Sometimes: text directly over a bright full-bleed colour photo. NO very black/dark GM posts (dot-matrix board and dark sunrise rejected), and retire the mono + lime-line GM as the default (old line: **GM** (morning): real photo, mono + grain, ONE lime line that follows a real path in the photo and points at something (rail, path, street). Brazilian places from now on (São Paulo, Rio, Floripa, BH, Salvador). Morning light only. No recolouring photos. Short text, logo small.). Backgrounds/scenes may be generated with Canva AI for GM (owner OK 08/12, standing for GM backgrounds only); never generate people's faces or logos, keep real places recognisable and don't label an AI scene as a real place photo. Never repeat a place within 2 weeks.
- **Event key visual** (`day_br.mjs` `keyVisual()`): hero = 3D object cut from the event's official banner (`art/official/cut.py`, banners from `img.hotbtech.cn` on the event page), hook line, pool or reward as big number, 3 facts naming the reward type (Futures Trial Funds / Earn Trial Funds / futures fee voucher / USDT), deadline in Brasília, QR to event page.
- **Milestones from plan.mjs**: LAUNCH, MIDTERM, 48H, LAST DAY, ENDED, results (+7 business days). Last-day and last-call posts go out the evening before if the event closes early morning Brasília.
- **Anúncio oficial** card for delistings, splits, rebrands, maintenance (`anuncio` in `day_br.mjs`).
- **Agenda da semana** (Sun or Mon): week calendar with Brasília times, market dates verified.
- **Recibo** (Earn worked example, green cup, `talao`).
- **Placar do dia** (top coin vs BTC, `placar.mjs <config.json>`: background rotates daily between field / lights / led / podium, BTC uses the official CoinGecko logo; owner 27/11: never the same background two days running), **Raio-X da rede** (one chain a week, DefiLlama), **Raio-X TradFi** (stock news; real person photo allowed ONLY here, licensed CC/press, credit in caption, facts only, no allegations).
- **Meme of the day**, at least every other day (never more than 1 day without a meme; owner 19/11), alternate two kinds (never the same kind two days running):
  - *Real meme templates* (owner rule, 15 Nov 2026): use the actual well-known templates (imgflip / knowyourmeme classics, including the people and products in them) and re-caption them in pt-BR with crypto/market jokes. Example: `meme_regret.mjs` ("não vou comprar esse mico" carousel built on the "why didn't I buy / ain't buying that brick" template). Keep a library in `art/meme/` (`template-*.jpg`).
  - *Serious photo + unhinged caption*: mono photo, lowercase X-style caption, Brazilian life (churrasco, miojo, gerente do banco, 0800, Pix, fim do mês).
  - Hard lines that stay: no fake endorsement (never make a celebrity or brand look like they use, recommend or partner with Hotcoin), no fake Hotcoin logo use on other brands, no politics, no club bashing, no hate. Prices in memes are real and dated (script comments + caption).
- **Learn do dia** (max 1 per day, owner request 17/11): at check 1, re-read hotcoin.com/en_US/learn/ for new articles, add them to `tracker/learn.json` (newest first, skip dated news, outdated data, EU-only and political topics), post the next `queued` one, mark it `posted`. Nothing left → skip the day. Cover image = the article's official cover (img.hotbtech.cn). If that image is a third-party screenshot (e.g. a DefiLlama page), post text only and re-check its numbers yourself (30/11). PT X: pt-BR hook + `/pt_PT/learn/<slug>/` link in first reply (note: pt_PT pages are UI-translated only, body is English). **Exception to PT-only:** the same article in English also goes to **Hotcoin Facebook** (`6a72f281aed075b6f35a33c0`, link in post) and **Hotcoin Research X** (`6ae9c2c6fae3382e748574da`, link in first reply), `/en_US/learn/<slug>/`. Nothing else ever goes to those accounts from this runbook.
- **Banger text posts** (new 30/11, owner request): 2 to 3 a day, text only or with one big brand logo. Broad culture/tech/finance hooks a Brazilian crypto audience reacts to, written to get replies: anniversaries and dates ("O ChatGPT faz 4 anos: já chegou na liberdade financeira?"), big-brand news in one line ("🚨 AGORA:" style, news-wire tone), hot takes, polls with funny options (max 25 chars each). Verify every fact and date. Rotate: 1 news hook, 1 question/poll, 1 joke or date hook.
- **Other brands and faces** (owner decision 30/11): non-competitor brands (OpenAI/ChatGPT, Apple, Nvidia, Tesla, football clubs, etc.) can be named and shown with their big official logo, and well-known people's faces may appear in news-style posts, the way news accounts do. Logos only from the brand's official press/brand page; faces only from freely licensed photos (Wikimedia Commons with license noted in FOOTAGE_CREDITS.md) or official press kits. Never imply the brand or person endorses or partners with Hotcoin. Still never name or show competitor exchanges.
### Voz humana nos textos (01/12, from the owner's reference: poseljacob Inkling-2-Mini tweet LoRA, METHODOLOGY.md stylometry on 619 human tweets)
Real human tweets vs AI-written ones, measured: humans average ~177 characters (AI ~227), use line breaks in only ~59% of tweets (AI ~98%), vary sentence length a lot, and ~18% start in lowercase. Write captions for the banger lane, memes and Learn like that:
- Short: aim for 80 to 200 characters. One idea per post.
- Not every post gets line breaks, arrows or bullet lists. Use the "→" list only for event posts with several numbers (prizes, dates). Never for jokes, polls or bangers.
- Mix a long sentence with a very short one. Lowercase start is fine sometimes (not always: forcing it on every post is its own tell).
- Banned AI tells: "não é X, é Y" / "não foi X, foi Y" antithesis; "O motivo nº 1...", "E se você...", "Aqui está o porquê"; three-item lists for rhythm; a moral or slogan as the last line ("Você não precisa de mais, precisa de melhor"); "Resultado:" setups; empty hype words (revolucionário, incrível, jogo).
- Talk like a person on the team, in pt-BR everyday speech (tá, pra, a gente, uns). Specific beats general: a real number, a real date, a real Brazilian situation.
- Facts still verified; the risk line can go in parentheses at the end, short ("não é recomendação").
- Before scheduling, reread the caption and ask: would a Brazilian crypto person write this on their own account? If it reads like an ad or a press release, rewrite it.

- **#Hotcoin9 do dia** (owner 03/12): one 9th-anniversary post every day until 30/12, plan and angles in `tracker/anniv9_daily.json`, visuals with `anniv9_daily.mjs` (person layout), landing page pt_PT link in the first reply, #Hotcoin9thAnniversary #Hotcoin9years. Do not duplicate the team's same-day anniversary topic on PT.
- **Atualização rápida** (text only, new 23/11): when Hotcoin changes a time or status (delays, relists, pool sold out), post a 3-line text update with the link in the reply. Best performer of week 2 among our posts.
- **Text posts / polls**: city rivalry, quick questions, Sunday-night humour.

- Submit Publer posts one call at a time (01/12: a worker restart cancelled a batch of parallel calls; only the first went through). If a check runs late and the Placar data is more than ~4h old by posting time, skip it rather than post stale numbers.

### #Hotcoin9Years daily = mirror of the main series (owner 08/12, replaces our own angle rotation)
- The main account runs a daily #Hotcoin9Years post (X, Telegram, FB, IG, LinkedIn, TikTok; plan on branch `claude/ig-news-automation`, `ig-news/anniv9/SERIES.md`). PT posts the same topic once a day, ~11:47 Brasília, until 30/12.
- Art: the team's official image from that day's main X post, original size (`cdn.syndication.twimg.com/tweet-result?id=<id>&token=4` -> `pbs.twimg.com/media/...?name=orig`), saved in `art/official/`. Replace only the English text with pt-BR using `anniv9_pt_overlay.mjs` (config per day in `publish/<date>/`); keep Ronaldinho, trophy, logo, layout. Check the render for leftover English letters.
- Caption: pt-BR, voz humana, <=280 chars, ends `#Hotcoin9Years #Hotcoin9thAnniversary`. First reply: `pt_PT/campaign/anniversary9/` + UTM `utm_content=pt-daily-<angle>` + "futuros envolvem alto risco. não é recomendação de investimento." when futures/Championship are mentioned.
- Numbers only if on the landing page rules; amounts only in a team caption go to "Open questions" in the tracker, not on the post.
- Tracker (English Google Doc, owner request): https://docs.google.com/document/d/1MUFPSYT2KcpYFCo-3oz7jGA_LXZnc9u6lOgjs70ywKM/edit . After each post publishes, update its row (status Published + link) and add the next day's row. Use the Google Docs connector (read_doc + guarded update_doc).

### Owner 16/12: no approval questions, rotate formats
- Never stop to ask the owner before scheduling: execute, then list every post of the day (time, format, caption, replies, image link) in the tracker Google Doc under "Hotcoin Português, posts for review, <date>" for review. If a submit needs a tool approval and nobody answers, the posts are lost: check at the next run and reschedule.
- "We are too repetitive": vary formats every day, no format twice in a row on consecutive days except GM and the anniversary slot. New formats added 16/12: Termômetro (termometro.mjs, white data chart, top 4 gainers vs top 4 losers, replaces the one-coin Placar on alternate days), delisting timeline card (agenda_deslist.mjs), event explainer as an X thread (main post + follow_up_comments). Keep inventing: carousel, quiz/verdadeiro ou falso, before/after chart, short video.

### Template fixes (owner feedback 02/12)
- **Ambassador key visual (owner 06/12, replaces keyVisualPerson): "from now on only like that"**, same design on the EN events channel. Every post with Ronaldinho (or another ambassador) uses ONLY `kv_ambassador.mjs`: `python3 social/pt/r10_cut.py <NN>` then `PW_PATH=$(npm root -g)/playwright node social/pt/kv_ambassador.mjs <config.json>` (example `kv_ambassador_example.json`, preview `kv-ambassador-preview.jpg`). Studio-lit hero from the official studio photos in `social/brand-assets/r10/` (poses 10, 09, 08, 02, 07; rotate, never the same pose two days running), cropped at the waist and dissolving into the dark base; giant word or amount BEHIND him; lime light + diagonal slash strokes; signature + "Ronaldinho" + "EMBAIXADOR HOTCOIN"; ONE offer block at the bottom (kicker, headline, one line). Alternate dark/lime. Never full body, never floating, no glass panels, podium, paper cutouts or collage. Do not crop him out of the campaign banner any more: the owner rejected cut arms and hard cut edges (06/12). `keyVisualPerson()` and `keyVisual()` stay only for object heroes (coins, trophies).
- **Meme captions on images**: Anton, uppercase, white with a black outside stroke (`-webkit-text-stroke:10px #000; paint-order:stroke fill`), the classic meme look. Never stroke Inter Tight with text-shadow: it renders as stacked vector outlines and is unreadable.
- **Vídeo legendado (new 02/12)**: adapt approved Hotcoin videos (IG/X reels, e.g. the Buffett 2018 clip) for PT with `video/video_pt.py`: square 1080x1080, no voice, pt-BR subtitles burned in on an ink band at the bottom (`--cover` hides any English captions), music = a real licensed track (Mixkit free license, owner 02/12: no generated tones; keep the mp3 out of git). Subtitles come from the source script/transcript translated by hand (`subs.json`). Caption follows the "voz humana" rules. Needs the source mp4: ask the owner for the file if it is not in the repo or Publer.

## 3. Data rules
- Every number verified at posting time; put the data time in the caption ("24h até 12:07, Brasília").
- Top coin: `curl -s https://api.hotcoinfin.com/v1/market/ticker` → USDT pairs with amount > 200k, sort by `change`. Logo from CoinGecko only (`/api/v3/search?query=`). Skip leveraged ETF tokens (SOXSB, SQQQB...), tokenized stocks (symbols ending in B, e.g. NVDAB) and anything unclear: Placar is crypto only (23/11: on Mondays the stock tokens show odd 24h moves after the weekend).
- Chains: DefiLlama (`/v2/historicalChainTvl/<chain>`, `/overview/dexs/<chain>`, `/overview/fees/<chain>`). Do not feature chains run by competitor exchanges.
- Never name competitors. Never fake a logo. Sources go in script comments, not on graphics.

## 4. Posting mechanics
- Render at 2x, convert to JPEG 1080 wide (`ffmpeg -vf scale=1080:-1 -q:v 3`), put in `social/pt/publish/<date>/`, commit and push. The repo is **public**, so Publer can fetch `https://raw.githubusercontent.com/aninenfour/sandbox/claude/modest-davinci-f0eab9/social/pt/publish/<date>/<file>.jpg`. Never commit keys or private data.
- Publer `submit_publer_posts`, `when: "schedule"`, account `6af6e3c91740237b1cdd90c0`, platform `twitter`, one post per call. Polls: `poll_options` (2 to 4) + `poll_duration_days`.
- **X long posts (owner 08/12, after the 05/12 video-contest post was cut at "#Hotco")**: @Hotcoin_PT has X Premium, but Publer cuts text at 280 unless the post is a long post. EVERY `submit_publer_posts` to X (PT, Research X) passes `network_options: {"details": {"type": "long_post"}}`. Before submitting, run `python3 social/pt/xlen.py "<caption>"` (X counts emoji as 2, a URL as 23); keep the main copy ≤280 where possible so it reads fully without "Show more", but never let text get cut. `update_publer_post` cannot add long_post to an existing post: delete and resubmit instead. Check the live text after publishing via cdn.syndication.twimg.com tweet-result (a long post has `note_tweet`).
- Times: from `schedule.mjs`; never :00/:15/:30/:45; at least 60 min between posts; skip or add a post some days.
- Risk lines in caption: futures → "Futuros envolvem alto risco."; earn/price → "Não é recomendação de investimento." No em dashes anywhere.
- Links: event page `https://www.hotcoin.com/en_US/announcement/<slug>/`, posted as the first reply (`follow_up_comments`, delay 0), not in the main post (review 16/11: link posts got 0 engagement).

## 5. After each run
- Update the Google Sheet **Hotcoin Português · Post log** (id `1s304pmU3-ZIR_JUkyjMXC3ec2gCClxQeApF2IqHXct0`): one row per post (Data, Hora, Formato, Tema, Primeira imagem URL, Legenda 1ª linha, Status, Link no X, Notas), flip Agendado to Publicado with the X link once live, and rewrite row 1 (TOTAL: posts, publicados/agendados, dias ativo desde 14/11/2026, última revisão completa, data de atualização). Editing needs the Google Sheets connector; if it is not available, keep `LOG.md` current and tell the owner the sheet is behind.
- Append to `LOG.md`: date, time, format, topic, caption first line, status (scheduled / published / failed).
- Log new photos in `hotcoin-tradfi/FOOTAGE_CREDITS.md`.
- Commit and push.
- Message the owner only if something failed or needs a decision.

## If something breaks
- Publer error: retry once after checking `list_publer_posts` (avoid duplicates). Still failing → skip that post, note it in LOG.md, tell the owner.
- Website unreachable: post nothing event-related that day; GM/meme/text can still go.
- Unsure about a fact: do not post it.

## Full review (every Monday at check 1, and after any rule change)
- Pull last 7 days from Publer (`analyze_recent_performance` / `get_recent_posts`, Hotcoin Português only): best and worst posts, formats, times.
- Check tracker accuracy, runbook rules, meme library, photo log; drop what underperformed, add one new format idea.
- Write the date into row 1 of the Post log ("Última revisão completa") and a short note in LOG.md.
