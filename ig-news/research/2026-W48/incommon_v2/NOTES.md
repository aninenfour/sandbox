# IN COMMON v2: richer motion, free tools only (owner feedback, Nov 29)

Owner on v1: "That Churchill head cut is not nice", "ours is pretty static compared to the original ... much richer face
animations, smoother transitions, final shot designs much more pleasing ... ours is too basic." Constraint: "dont use fal,
keep it free". Same episode (Jobs + Churchill), same script, facts and VO as v1 (`../incommon/NOTES.md`). Nothing scheduled.

## What changed
| v1 | v2 |
|---|---|
| Cut-outs with rembg isnet from 1400 px photos (rough Churchill edges) | Full-res Wikimedia originals (3840 px) cut with rembg **birefnet-portrait**, soft bottom fade |
| Still photos | **Moving faces**: LivePortrait animates each portrait (head turn + smile + back, 3.1 s, loops with a 0.9 s hold); every frame cut out with BiRefNet |
| Torn-paper cards on a flat dark panel | **Spotlit stage** hook: top spotlight, floor light, green / warm glow behind each person swelling on their name, name tags pop above the heads |
| Paper slide-in between all scenes | **Transitions** rotate: directional motion-blur whip (SVG blur), torn-paper edge wipe, zoom-through with blur |
| Static elements once landed | **Camera shake** on every stamp / sticker / giant number / twist word, slow camera drift, **blur-in** reveals, **Ken Burns** inside each print, light leaks + vignette |
| Chart on a paper card | Green spotlight, glowing rise line, **animated Jobs beside the chart**, the 3,104x chip **counts up** with a glow |
| Green end card | Stage end card (loops back to the hook look): both people moving in the background, glowing symbol badge, "Hotcoin" in green, shimmering Download pill |

## Tools (all free, local CPU)
- LivePortrait (github.com/KwaiVGI/LivePortrait, MIT; weights HF KwaiVGI/LivePortrait; face detector from InsightFace buffalo_l,
  non-commercial research licence on those weights: fine for a test, check before using it on every episode).
  About 7.5 min per 3 s clip on this 4-CPU box.
- rembg `birefnet-portrait` (MIT): about 13 s per frame, so about 17 min per 78-frame clip. The onnxruntime memory arena OOMs this
  box, so `tools/animface.py` disables it and runs batches of 8 frames in fresh processes.
- Render (Playwright, 1041 + nocta frames): about 10 to 12 min.
- Total for a new episode with 2 animated people: about 50 min of CPU, $0.

## Files
- `reel.mp4` (34.7 s, spoken CTA + end card, 27 MB: the grain and constant motion need the 6 Mbps cap). tiktok.mp4 / story_x45.mp4 are not committed (rebuild with the same command when it is scheduled)
- `cover.jpg` (frame 0), `contact.jpg`, `safezones.jpg`, `compare.mp4` (v1 left, v2 right, synced)
- `episode/incommon.json` (`"look": "v2"`, `"anim"`), `episode/anim/{jobs,churchill}/f000..077.webp`, `episode/photos/*_hi_cut.png`.
  Other photos, the hand and the VO are reused from `../incommon/episode/` (relative paths).

## Photo credits (new)
| File | Source | Licence |
|---|---|---|
| jobs_hi_cut.png, anim/jobs | [Steve Jobs Headshot 2010.JPG](https://commons.wikimedia.org/wiki/File:Steve_Jobs_Headshot_2010.JPG), Matthew Yohe (3840 px) | CC BY-SA 3.0 (cut-out + animation = adaptation, same licence) |
| ch_hi_cut.png, anim/churchill | [Winston Churchill As Prime Minister 1940-1945 MH26392](https://commons.wikimedia.org/wiki/File:Winston_Churchill_As_Prime_Minister_1940-1945_MH26392.jpg), Cecil Beaton (IWM), 3840 px | Public domain |

## Still weak / next
- The reference's walking, handshake and crowd shots are AI video (marked "*Illustration"): not possible free on CPU. We use
  real photos with face motion instead.
- LivePortrait only has the bundled driving clips; d0 (turn + smile) suits most people. A serious face would need another clip (d9 / d14).
- Archive group photos (Gallipoli, Infinite Loop) get Ken Burns + blur-in, not depth parallax (left out to keep render time down).
