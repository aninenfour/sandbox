"""News carousel v2 (owner, Oct 28): no black background, better fonts, graphic on top, short text under,
rotating layouts so days don't look the same. Used when post.json has "style": "v2" (default for new posts).

Fonts: Archivo (wide, heavy headlines) + Manrope (body), embedded from assets/fonts.
Markup in headline / text: [word] = green highlight block, {word} = red, <g> <r> <u> <b> as in render.py.

Slide kinds (pick a different graphic for slides 2 and 3, and don't repeat yesterday's pair):
  ncover  photo card on top + up to 2 floating stat chips over it, big headline under
  nbars   bar chart on top (2-5 bars, values, optional logos), 1-3 short lines under
  nbig    one giant number on a green card (+ optional sparkline / delta pill), short lines under
  nrows   3-5 glass rows (logo/emoji, label, value) like Hotcoin's X unlock/gainer posts, short lines under
  nphoto  second photo on top with a one-line overlay fact, short lines under
  ngrid   VISUAL-FIRST photo grid (owner, Nov 14: "visual first, text numbers later"): 2-4 full-bleed photo cells
          (2 = then/now rows, 3 = big top + 2, 4 = 2x2), each with a green label block + one big number, an optional
          multiple/result pill where the cells meet, an optional short headline and one bottom line. News AND Academy.
          A cell with a face: set "place": "top" or "bottom" so the label + number sit above/below the face, never on it
          (default = centered, fine for objects/coins/screens).
  nquote  PEOPLE-FIRST quote slide (weekly style review W48): full-bleed photo of the person, their real words in a big
          speech bubble pointing at them, a name pill, and a dark "what the data says" band with 1-2 numbers that check
          the claim. Replaces the white rows card when the story is someone's claim, promise or denial.
  nchart  FULL-BLEED PRICE CHART (weekly style review W49, owner: "too minimal"): dark slide, the real daily-close line
          fills the slide edge to edge with a glow + gradient area, optional extra lines (moving averages), pinned
          callouts on the line (dot + leader + glass pill with label and number), a gap bracket between two lines, a
          live price tag on the right axis, the real coin/company logo, title on top and one line under it.
          Replaces the white-card nbars/nbig (news) and the white-card line chart (Academy chapter). News AND Academy.
  nmath   THE MATH ON THE SCENE (weekly style review W50, owner: "too minimal"): full-bleed photo of the person/object,
          hang-tags pinned onto the photo (pin + string + tilted shop tag with label and number), and a sum strip at the
          bottom: glass chips joined by green operator circles, the last chip is the result (solid green/red, bigger),
          optionally with the old number crossed out above it ("was"). 1-2 sum rows. Replaces the two-number ngrid stack
          (label pill, big number, multiple pill, big number) that ran on 8 of 14 carousels Nov 30-Dec 6 (ngrid on 13 of 14).
  ntrack  THE TIMELINE ON THE SCENE (weekly style review W51, owner: "too minimal"): full-bleed photo, and a time track
          across the bottom where every event sits at its real date (proportional spacing, nudged apart only when two
          dates are too close to read): big date above the node, plain label (+ optional status word) under it, a real
          photo or logo inside the node when there is one. The part of the track before "now" is filled green, the rest
          is dashed; a NOW needle with the date pill marks where we are, and an optional hang-tag countdown ("39 DAYS /
          UNTIL JAN 19") is computed from the dates. Replaces the white nrows timeline card (emoji + label + date rows),
          which ran on 3 of 7 news posts Dec 7-13 (Nvidia, Coinbase, key math) and left a quarter of the slide empty.
"""
import base64, html as H, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
GREEN, GREEN_D, RED, INK, PAPER = '#7EC25A', '#3F8A27', '#E5322D', '#0E1A12', '#F2F4EE'


def _font(name):
    return base64.b64encode((ROOT / 'assets' / 'fonts' / name).read_bytes()).decode()


CSS = """
@font-face{font-family:'Archivo';src:url(data:font/ttf;base64,%(arch)s) format('truetype');font-weight:100 900;font-stretch:62%% 125%%}
@font-face{font-family:'Manrope';src:url(data:font/ttf;base64,%(man)s) format('truetype');font-weight:200 800}
.v2{background:%(paper)s;color:%(ink)s;font-family:'Manrope',sans-serif}
.v2:before{content:'';position:absolute;inset:0;background:radial-gradient(900px 600px at 100%% 0%%,rgba(126,194,90,.22),transparent 60%%),radial-gradient(700px 500px at 0%% 100%%,rgba(126,194,90,.14),transparent 60%%)}
.v2 .n2-hd{position:absolute;left:56px;right:56px;top:40px;height:64px;display:flex;align-items:center;justify-content:space-between;z-index:5}
.v2 .n2-brand{display:flex;align-items:center;gap:14px;font-family:'Archivo';font-weight:800;font-stretch:110%%;font-size:34px;letter-spacing:-.01em}
.v2 .n2-brand img{width:46px;height:46px}
.v2 .n2-chip{font-family:'Archivo';font-weight:700;font-stretch:110%%;font-size:22px;letter-spacing:.08em;background:%(ink)s;color:#fff;border-radius:40px;padding:12px 24px}
.v2 .n2-chip b{color:%(green)s;font-weight:800}
.v2 .n2-ft{position:absolute;left:56px;right:56px;bottom:34px;height:50px;display:flex;align-items:center;justify-content:space-between;font-size:22px;font-weight:600;color:#5b665e;z-index:5}
.v2 .n2-ft .n2-sw{display:flex;align-items:center;gap:16px;color:%(ink)s}
.v2 .n2-ft .n2-ar{width:74px;height:30px;border-radius:16px;background:%(green)s;position:relative}
.v2 .n2-ft .n2-ar:after{content:'';position:absolute;right:16px;top:50%%;width:12px;height:12px;border-top:3px solid %(ink)s;border-right:3px solid %(ink)s;transform:translateY(-50%%) rotate(45deg)}
.v2 .n2-ttl{font-family:'Archivo';font-weight:800;font-stretch:112%%;letter-spacing:-.025em;line-height:1.02;color:%(ink)s;text-wrap:balance}
.v2 .n2-hl{background:%(green)s;color:%(ink)s;padding:0 .14em;border-radius:.12em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.v2 .n2-hr{color:%(red)s}
.v2 .n2-g{color:%(green_d)s;font-weight:800}.v2 .n2-r{color:%(red)s;font-weight:800}
.v2 .n2-u{text-decoration:underline;text-decoration-color:%(green)s;text-decoration-thickness:5px;text-underline-offset:8px;font-weight:700}
.v2 .n2-lines{position:absolute;left:64px;right:64px;font-size:38px;line-height:1.36;font-weight:500;color:#26332a;z-index:3}
.v2 .n2-lines p{margin-bottom:22px}
.v2 .n2-src{position:absolute;left:64px;right:64px;bottom:96px;font-size:19px;color:#7a857d;z-index:3}
.v2 .n2-tagc{display:inline-block;font-family:'Archivo';font-weight:800;font-stretch:115%%;font-size:24px;letter-spacing:.1em;padding:10px 20px;border-radius:12px;background:%(green)s;color:%(ink)s}
.v2 .n2-card{position:absolute;left:44px;right:44px;border-radius:44px;background:#fff;box-shadow:0 30px 70px rgba(14,26,18,.12),0 2px 0 rgba(14,26,18,.04);overflow:hidden;z-index:2}
/* cover */
.v2 .n2-cph{position:absolute;left:28px;right:28px;top:124px;height:740px;border-radius:48px;background-size:cover;background-position:center;box-shadow:0 30px 70px rgba(14,26,18,.22);z-index:2}
.v2 .n2-cph:after{content:'';position:absolute;inset:0;border-radius:48px;background:linear-gradient(180deg,transparent 55%%,rgba(0,0,0,.35))}
.v2 .n2-ins{position:absolute;width:150px;height:150px;border-radius:50%%;border:7px solid #fff;background:#fff center/72%% no-repeat;box-shadow:0 14px 40px rgba(0,0,0,.25);z-index:4}
.v2 .n2-sc{position:absolute;z-index:4;background:rgba(255,255,255,.92);backdrop-filter:blur(14px);border-radius:30px;padding:20px 30px 18px;box-shadow:0 18px 40px rgba(0,0,0,.25)}
.v2 .n2-sc .n2-v{font-family:'Archivo';font-weight:800;font-stretch:112%%;font-size:72px;letter-spacing:-.03em;line-height:1}
.v2 .n2-sc .n2-l{font-size:24px;font-weight:700;color:#4a564d;margin-top:6px}
.v2 .n2-ctl{position:absolute;left:58px;right:58px;top:900px;height:330px;display:flex;align-items:center;z-index:3}
/* bars */
.v2 .n2-bars{display:flex;align-items:flex-end;justify-content:space-around;gap:26px;height:100%%;padding:0 40px}
.v2 .n2-bar{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%%}
.v2 .n2-bar .n2-bv{font-family:'Archivo';font-weight:800;font-stretch:110%%;font-size:52px;letter-spacing:-.03em;margin-bottom:12px;white-space:nowrap}
.v2 .n2-bar .n2-bb{width:100%%;max-width:190px;border-radius:22px 22px 8px 8px}
.v2 .n2-bar .n2-bl{font-size:25px;font-weight:700;color:#4a564d;margin-top:14px;text-align:center;line-height:1.2;min-height:60px}
.v2 .n2-bar .n2-lg{width:64px;height:64px;border-radius:50%%;background:#fff center/70%% no-repeat;box-shadow:0 6px 16px rgba(0,0,0,.12);margin-bottom:10px}
/* big number */
.v2 .n2-bigc{position:absolute;left:44px;right:44px;border-radius:48px;overflow:hidden;z-index:2;background:linear-gradient(135deg,#8ED06A 0%%,#5FA83C 55%%,#3F8A27 100%%);box-shadow:0 30px 70px rgba(63,138,39,.35);color:%(ink)s}
.v2 .n2-bigc.n2-neg{background:linear-gradient(135deg,#FF7A6E 0%%,#E5322D 60%%,#B71F1A 100%%);box-shadow:0 30px 70px rgba(229,50,45,.3);color:#fff}
.v2 .n2-bigc .n2-k{position:absolute;left:56px;right:300px;top:50px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:'Archivo';font-weight:800;font-stretch:115%%;font-size:26px;letter-spacing:.12em;opacity:.8}
.v2 .n2-bigc .n2-n{position:absolute;left:50px;right:50px;top:120px;font-family:'Archivo';font-weight:900;font-stretch:118%%;letter-spacing:-.045em;line-height:.95;white-space:nowrap}
.v2 .n2-bigc .n2-lb{position:absolute;left:56px;right:56px;font-size:34px;font-weight:700;line-height:1.25}
.v2 .n2-bigc .n2-dp{position:absolute;right:50px;top:40px;font-family:'Archivo';font-weight:800;font-size:30px;padding:10px 22px;border-radius:30px;background:rgba(255,255,255,.85);color:%(ink)s}
.v2 .n2-bigc svg{position:absolute;left:0;right:0;bottom:0}
/* rows */
.v2 .n2-rows{display:flex;flex-direction:column;gap:18px;padding:34px}
.v2 .n2-row{display:flex;align-items:center;gap:24px;background:%(paper)s;border-radius:28px;padding:20px 30px;border:1px solid rgba(14,26,18,.06)}
.v2 .n2-row .n2-ic{width:76px;height:76px;border-radius:50%%;background:#fff center/68%% no-repeat;box-shadow:0 6px 16px rgba(0,0,0,.1);display:flex;align-items:center;justify-content:center;font-size:42px;flex:none}
.v2 .n2-row .n2-rl{flex:1;font-size:30px;font-weight:700;line-height:1.2}
.v2 .n2-row .n2-rl small{display:block;font-size:22px;font-weight:600;color:#6b766e;margin-top:4px}
.v2 .n2-row .n2-rv{font-family:'Archivo';font-weight:800;font-stretch:110%%;font-size:50px;letter-spacing:-.03em;white-space:nowrap}
/* hero cover (owner, Oct 29: Kalshi-style first slide: one photo, one badge, one tag, one big statement) */
.v2 .n2-hero{position:absolute;inset:0;background-size:cover;background-position:center;z-index:1}
.v2 .n2-hero:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,10,18,.35) 0%%,rgba(6,10,18,0) 22%%,rgba(6,10,18,0) 42%%,rgba(6,10,18,.88) 66%%,#060A12 82%%)}
.v2 .n2-hlogo{position:absolute;left:52px;top:46px;z-index:4;display:flex;align-items:center;gap:14px;font-family:'Archivo';font-weight:800;font-stretch:110%%;font-size:40px;color:#fff;text-shadow:0 2px 16px rgba(0,0,0,.45)}
.v2 .n2-hlogo img{width:54px;height:54px;filter:brightness(0) invert(1)}
.v2 .n2-badge{position:absolute;width:440px;height:440px;border-radius:50%%;border:8px solid %(green)s;background:#fff center/66%% no-repeat;box-shadow:0 24px 70px rgba(0,0,0,.45);z-index:3}
.v2 .n2-hbox{position:absolute;left:44px;right:44px;bottom:120px;height:420px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;z-index:4}
.v2 .n2-htag{font-family:'Archivo';font-weight:800;font-stretch:100%%;font-size:30px;letter-spacing:.04em;color:%(green)s;border:3px solid %(green)s;border-radius:12px;padding:4px 16px;margin-bottom:22px;background:rgba(6,10,18,.5)}
.v2 .n2-hhl{font-family:'Archivo';font-weight:900;font-stretch:72%%;text-transform:uppercase;color:#fff;text-align:center;line-height:.94;letter-spacing:-.01em;text-wrap:balance}
.v2 .n2-hhl .n2-hl{background:none;color:%(green)s;padding:0}
.v2 .n2-hhl .n2-hr{color:#FF5A52}
/* W51 hook (Dec 14): the question everyone types in 2 huge lines on top of the face; the answer stays in the bottom box */
.v2 .n2-hero.hq:after{background:linear-gradient(180deg,rgba(6,10,18,.92) 0%%,rgba(6,10,18,.62) 24%%,rgba(6,10,18,0) 40%%,rgba(6,10,18,0) 54%%,rgba(6,10,18,.88) 72%%,#060A12 86%%)}
.v2 .n2-hq{position:absolute;left:36px;right:36px;top:124px;z-index:4;font-family:'Archivo';font-weight:900;font-stretch:72%%;text-transform:uppercase;color:#fff;text-align:center;line-height:.9;letter-spacing:-.01em;text-wrap:balance;text-shadow:0 4px 30px rgba(0,0,0,.55)}
.v2 .n2-hq .n2-hl{background:none;color:%(green)s;padding:0}
.v2 .n2-hbox.hq{height:300px}
.v2 .n2-hft{position:absolute;left:52px;right:52px;bottom:40px;display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:700;color:rgba(255,255,255,.8);z-index:5}
.v2 .n2-hft .n2-ar{width:74px;height:30px;border-radius:16px;background:%(green)s;position:relative;display:inline-block;vertical-align:middle;margin-left:14px}
.v2 .n2-hft .n2-ar:after{content:'';position:absolute;right:16px;top:50%%;width:12px;height:12px;border-top:3px solid %(ink)s;border-right:3px solid %(ink)s;transform:translateY(-50%%) rotate(45deg)}
/* photo fact */
.v2 .n2-pf{position:absolute;left:44px;right:44px;border-radius:44px;background-size:cover;background-position:center;z-index:2;box-shadow:0 30px 70px rgba(14,26,18,.22);overflow:hidden}
.v2 .n2-pf:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 40%%,rgba(0,0,0,.78))}
.v2 .n2-pf .n2-ov{position:absolute;left:44px;right:44px;bottom:40px;color:#fff;font-family:'Archivo';font-weight:800;font-stretch:110%%;font-size:54px;line-height:1.05;letter-spacing:-.02em;z-index:2}

/* visual-first photo grid (weekly style review W46; format of the GTA V/VI grid, Nov 15) */
.v2.n2-gs{background:#0B0E11}
.v2.n2-gs:before{display:none}
.v2 .n2-grid{position:absolute;inset:0;display:grid;gap:5px;z-index:1}
.v2 .n2-grid.c2{grid-template-columns:1fr;grid-template-rows:1fr 1fr}
.v2 .n2-grid.c3{grid-template-columns:1fr 1fr;grid-template-rows:1.15fr 1fr}
.v2 .n2-grid.c3 .n2-gc:first-child{grid-column:1 / span 2}
.v2 .n2-grid.c4{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
.v2 .n2-gc{position:relative;background-size:cover;background-position:center;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:96px 26px 70px}
.v2 .n2-gc:before{content:'';position:absolute;inset:0;background:radial-gradient(closest-side at 50%% 55%%,rgba(5,8,10,.62),rgba(5,8,10,.28) 85%%),linear-gradient(180deg,rgba(5,8,10,.25),rgba(5,8,10,.45))}
.v2 .n2-gc.hd{padding-top:190px}
.v2 .n2-grid.c2 .n2-gc{padding-top:70px}
.v2 .n2-grid.c2 .n2-gc.hd{padding-top:170px}
.v2 .n2-gc.bot{padding-bottom:150px}
.v2 .n2-gc.txt.bot{padding-bottom:230px}
.v2 .n2-gc>*{position:relative;z-index:2}
.v2 .n2-gc.pt{justify-content:flex-start}
.v2 .n2-gc.pb{justify-content:flex-end}
.v2 .n2-gc.pt:before{background:linear-gradient(180deg,rgba(5,8,10,.72),rgba(5,8,10,.30) 55%%,rgba(5,8,10,.15))}
.v2 .n2-gc.pb:before{background:linear-gradient(0deg,rgba(5,8,10,.80),rgba(5,8,10,.30) 55%%,rgba(5,8,10,.15))}
.v2 .n2-glg{width:96px;height:96px;border-radius:50%%;border:5px solid #fff;background:#fff center/66%% no-repeat;box-shadow:0 10px 30px rgba(0,0,0,.4);margin-bottom:18px;flex:none}
.v2 .n2-gl{font-family:'Archivo';font-weight:900;font-stretch:108%%;font-size:46px;letter-spacing:-.02em;line-height:1.05;background:%(green)s;color:#0B0E11;padding:4px 16px;border-radius:8px;text-align:center;max-width:100%%}
.v2 .n2-gl.neg{background:#FF5A52;color:#fff}
.v2 .n2-gv{width:100%%;text-align:center;white-space:nowrap;font-family:'Archivo';font-weight:900;font-stretch:115%%;letter-spacing:-.035em;line-height:1;color:#fff;margin-top:18px;text-shadow:0 6px 30px rgba(0,0,0,.6)}
.v2 .n2-gv.neg{color:#FF6A62}
.v2 .n2-gsub{font-family:'Archivo';font-weight:800;font-stretch:110%%;font-size:26px;letter-spacing:.1em;color:rgba(255,255,255,.88);margin-top:12px;text-transform:uppercase;text-shadow:0 2px 10px rgba(0,0,0,.6);text-wrap:balance}
.v2 .n2-gp{position:absolute;left:50%%;transform:translate(-50%%,-50%%);z-index:6;background:%(green)s;color:#0B0E11;font-family:'Archivo';font-weight:900;font-stretch:112%%;font-size:54px;letter-spacing:-.02em;padding:12px 34px;border-radius:999px;border:6px solid #0B0E11;box-shadow:0 12px 40px rgba(0,0,0,.5);white-space:nowrap}
.v2 .n2-gp.neg{background:#FF5A52;color:#fff}
.v2 .n2-gh{position:absolute;left:40px;right:40px;top:104px;z-index:6;text-align:center;font-family:'Archivo';font-weight:900;font-stretch:100%%;font-size:54px;line-height:1.04;letter-spacing:-.02em;color:#fff;text-shadow:0 4px 20px rgba(0,0,0,.7);text-wrap:balance}
.v2 .n2-gh .n2-hl{background:none;color:%(green)s;padding:0}
.v2 .n2-gshade{position:absolute;left:0;right:0;bottom:0;height:300px;z-index:4;background:linear-gradient(180deg,rgba(5,8,10,0),rgba(5,8,10,.92) 45%%)}
.v2 .n2-gt{position:absolute;left:64px;right:64px;bottom:100px;z-index:5;color:#fff;font-size:36px;font-weight:700;line-height:1.3;text-align:center}
.v2 .n2-gt .n2-hl{color:#0B0E11}

/* people-first quote slide (weekly style review W48): face + their words + the numbers that check them */
.v2.n2-qs{background:#0B0E11}
.v2.n2-qs:before{display:none}
.v2 .n2-qph{position:absolute;inset:0;background-size:cover;background-position:center;z-index:1}
.v2 .n2-qph:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,10,18,.30) 0%%,rgba(6,10,18,0) 16%%,rgba(6,10,18,0) 40%%,rgba(6,10,18,.55) 58%%,rgba(6,10,18,.94) 80%%,#060A12 100%%)}
.v2 .n2-qb{position:absolute;left:48px;right:48px;z-index:4;background:#fff;border-radius:46px;padding:40px 50px 42px 50px;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.v2 .n2-qb:before{content:'';position:absolute;top:-46px;left:var(--tx);border-left:34px solid transparent;border-right:34px solid transparent;border-bottom:50px solid #fff;transform:skewX(var(--sk))}
.v2 .n2-qm{position:absolute;left:34px;top:-58px;width:104px;height:104px;border-radius:50%%;background:%(green)s;color:#0B0E11;font-family:'Archivo';font-weight:900;font-size:120px;line-height:150px;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.v2 .n2-qt{font-family:'Archivo';font-weight:800;font-stretch:104%%;letter-spacing:-.025em;line-height:1.06;color:#0B0E11;text-wrap:balance}
.v2 .n2-qt .n2-hl{padding:0 .1em}
.v2 .n2-qn{position:absolute;left:48px;z-index:4;display:flex;align-items:center;gap:16px;font-family:'Archivo';font-weight:800;font-stretch:108%%;font-size:30px;color:#fff}
.v2 .n2-qn .n2-qr{font-family:'Manrope';font-weight:700;font-size:26px;color:rgba(255,255,255,.72)}
.v2 .n2-qn .n2-qd{width:14px;height:14px;border-radius:50%%;background:%(green)s;flex:none}
.v2 .n2-qk{position:absolute;left:48px;right:48px;bottom:112px;z-index:4}
.v2 .n2-qk .n2-qkt{font-family:'Archivo';font-weight:800;font-stretch:115%%;font-size:24px;letter-spacing:.12em;color:%(green)s;margin-bottom:16px}
.v2 .n2-qk .n2-qkr{display:flex;gap:18px}
.v2 .n2-qc{flex:1;min-width:0;background:rgba(255,255,255,.09);border:2px solid rgba(255,255,255,.16);border-radius:30px;padding:22px 28px 20px}
.v2 .n2-qc .n2-qv{font-family:'Archivo';font-weight:900;font-stretch:112%%;font-size:76px;letter-spacing:-.035em;line-height:1;color:#fff;white-space:nowrap}
.v2 .n2-qc .n2-qv.neg{color:#FF6A62}.v2 .n2-qc .n2-qv.pos{color:%(green)s}
.v2 .n2-qc .n2-ql{font-size:25px;font-weight:700;line-height:1.22;color:rgba(255,255,255,.82);margin-top:10px}
"""


def css(green=GREEN):
    return CSS % {'arch': _font('Archivo.ttf'), 'man': _font('Manrope.ttf'), 'paper': PAPER, 'ink': INK,
                  'green': GREEN, 'green_d': GREEN_D, 'red': RED} + NCHART_CSS + NMATH_CSS + NTRACK_CSS


# nmath (weekly style review W50): photo + pinned hang-tags + a sum strip. Pattern from the week's top Shorts: the number
# sits ON the scene (price tags floating on the person, a breakeven sum card over the store), not in a separate card.
NMATH_CSS = '''
.v2.n2-ms{background:#0B0E11}
.v2.n2-ms:before{display:none}
.v2 .n2-mph{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.v2 .n2-msh{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(8,10,12,.86) 0%,rgba(8,10,12,.45) 24%,rgba(8,10,12,0) 40%,rgba(8,10,12,0) 52%,rgba(8,10,12,.78) 72%,rgba(8,10,12,.95) 100%)}
.v2 .n2-mh{position:absolute;left:56px;right:56px;top:118px;z-index:4}
.v2 .n2-mh .n2-ttl{color:#fff;margin-top:16px;text-shadow:0 2px 18px rgba(0,0,0,.5)}
.v2 .n2-mh .n2-ttl .n2-hl{color:#0B0E11;text-shadow:none}
.v2 .n2-mh .n2-ttl .n2-hr{color:#FF6A62}
.v2 .n2-pin{position:absolute;z-index:3;width:0;height:0}
.v2 .n2-pin:before{content:'';position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 0 0 6px rgba(126,194,90,.55),0 6px 16px rgba(0,0,0,.5)}
.v2 .n2-pin .n2-str{position:absolute;left:-1.5px;top:0;width:3px;background:rgba(255,255,255,.9);transform-origin:top center}
.v2 .n2-tag{position:absolute;left:0;transform-origin:top center;background:#fff;color:#0E1A12;padding:46px 30px 22px;min-width:230px;text-align:center;
  clip-path:polygon(22% 0,78% 0,100% 18%,100% 100%,0 100%,0 18%);filter:drop-shadow(0 18px 30px rgba(0,0,0,.5))}
.v2 .n2-tag:before{content:'';position:absolute;left:50%;top:14px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#0B0E11;box-shadow:inset 0 0 0 4px #c9d2c6}
.v2 .n2-tag .n2-tl{font-family:'Archivo';font-weight:800;font-stretch:112%;font-size:22px;letter-spacing:.09em;text-transform:uppercase;color:#4a564d;white-space:nowrap}
.v2 .n2-tag .n2-tv{font-family:'Archivo';font-weight:900;font-stretch:110%;font-size:62px;letter-spacing:-.035em;line-height:1.02;white-space:nowrap}
.v2 .n2-tag.neg .n2-tv{color:#E5322D}.v2 .n2-tag.pos .n2-tv{color:#3F8A27}
.v2 .n2-tag.dark{background:#0E1A12;color:#fff}.v2 .n2-tag.dark .n2-tl{color:rgba(255,255,255,.7)}.v2 .n2-tag.dark:before{background:#7EC25A;box-shadow:none}
.v2 .n2-mb{position:absolute;left:44px;right:44px;bottom:96px;z-index:4;display:flex;flex-direction:column;gap:22px}
.v2 .n2-eq{display:flex;align-items:stretch;gap:0}
.v2 .n2-eq .n2-et{flex:1 1 0;min-width:0;background:rgba(14,20,24,.74);border:2px solid rgba(255,255,255,.2);border-radius:26px;padding:16px 18px 14px;display:flex;flex-direction:column;justify-content:center;backdrop-filter:blur(6px)}
.v2 .n2-eq .n2-ev{font-family:'Archivo';font-weight:900;font-stretch:108%;font-size:56px;letter-spacing:-.035em;line-height:1;color:#fff;white-space:nowrap}
.v2 .n2-eq .n2-el{font-family:'Archivo';font-weight:800;font-stretch:110%;font-size:19px;letter-spacing:.07em;text-transform:uppercase;color:rgba(255,255,255,.72);margin-top:8px;line-height:1.15}
.v2 .n2-eq .n2-op{flex:0 0 auto;align-self:center;width:54px;height:54px;margin:0 8px;z-index:2;border-radius:50%;background:#7EC25A;color:#0B0E11;display:flex;align-items:center;justify-content:center;
  font-family:'Archivo';font-weight:900;font-size:40px;line-height:1;box-shadow:0 0 0 5px #0B0E11}
.v2 .n2-eq .n2-et.res{flex-grow:1.35;background:#7EC25A;border-color:#7EC25A;position:relative}
.v2 .n2-eq .n2-et.res .n2-ev{color:#0B0E11;font-size:66px}.v2 .n2-eq .n2-et.res .n2-el{color:rgba(11,14,17,.75)}
.v2 .n2-eq .n2-et.res.neg{background:#E5322D;border-color:#E5322D}.v2 .n2-eq .n2-et.res.neg .n2-ev{color:#fff}.v2 .n2-eq .n2-et.res.neg .n2-el{color:rgba(255,255,255,.85)}
.v2 .n2-eq .n2-was{position:absolute;right:14px;top:-30px;background:#fff;color:#0E1A12;border-radius:12px;padding:6px 14px;font-family:'Archivo';font-weight:800;font-stretch:108%;font-size:24px;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.4);transform:rotate(-3deg)}
.v2 .n2-eq .n2-was s{text-decoration-thickness:3px;text-decoration-color:#E5322D}
.v2 .n2-mt{color:#fff;font-size:34px;font-weight:700;line-height:1.3;text-align:center;padding:0 14px}
.v2 .n2-mt .n2-hl{color:#0B0E11}.v2 .n2-mt .n2-g{color:#9BE07A}.v2 .n2-mt .n2-r{color:#FF6A62}
'''


# ntrack (weekly style review W51): photo + a dated time track with a NOW needle. Pattern from the week's top Shorts:
# the scene stays the hero and the data is drawn on it (Tilbury tags, CoinBureau numbers over the head); the white
# emoji rows card read as a spreadsheet and left ~25% of the slide empty on Nvidia, Coinbase and key math (Dec 8-13).
NTRACK_CSS = '''
.v2.n2-ts{background:#0B0E11}
.v2.n2-ts:before{display:none}
.v2 .n2-tph{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.v2 .n2-tsh{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(8,10,12,.86) 0%,rgba(8,10,12,.42) 22%,rgba(8,10,12,0) 36%,rgba(8,10,12,0) 46%,rgba(8,10,12,.80) 62%,rgba(8,10,12,.96) 78%,#080A0C 100%)}
.v2 .n2-th{position:absolute;left:56px;right:56px;top:118px;z-index:4}
.v2 .n2-th .n2-ttl{color:#fff;margin-top:16px;text-shadow:0 2px 18px rgba(0,0,0,.5)}
.v2 .n2-th .n2-ttl .n2-hl{color:#0B0E11;text-shadow:none}
.v2 .n2-th .n2-ttl .n2-hr{color:#FF6A62}
.v2 .n2-tkr{position:absolute;height:12px;border-radius:6px;z-index:2}
.v2 .n2-tkr.done{background:linear-gradient(90deg,#3F8A27,#7EC25A);box-shadow:0 0 24px rgba(126,194,90,.55)}
.v2 .n2-tkr.todo{background:repeating-linear-gradient(90deg,rgba(255,255,255,.55) 0 22px,transparent 22px 38px)}
.v2 .n2-tkx{position:absolute;z-index:3;transform:translate(-50%,-50%);border-radius:50%;background:#0B0E11 center/cover no-repeat}
.v2 .n2-tkx.dot{width:34px;height:34px;border:8px solid #7EC25A}
.v2 .n2-tkx.dot.fut{border-color:#fff;background:#0B0E11}
.v2 .n2-tkx.img{width:112px;height:112px;border:6px solid #7EC25A;box-shadow:0 12px 30px rgba(0,0,0,.55)}
.v2 .n2-tkx.img.fut{border-color:#fff}
.v2 .n2-tkx.img.logo{background-color:#fff;background-size:64%}
.v2 .n2-tkx.hi{box-shadow:0 0 0 10px rgba(126,194,90,.28),0 0 0 22px rgba(126,194,90,.12),0 12px 30px rgba(0,0,0,.55)}
.v2 .n2-tkx.hi.neg{border-color:#FF5A52;box-shadow:0 0 0 10px rgba(255,90,82,.28),0 0 0 22px rgba(255,90,82,.12),0 12px 30px rgba(0,0,0,.55)}
.v2 .n2-tkx.dot.hi{width:46px;height:46px}
.v2 .n2-tkd{position:absolute;z-index:4;font-family:'Archivo';font-weight:900;font-stretch:110%;font-size:52px;letter-spacing:-.03em;line-height:1;color:#fff;white-space:nowrap;text-align:center;text-shadow:0 4px 20px rgba(0,0,0,.6)}
.v2 .n2-tkd.fut{color:rgba(255,255,255,.78)}
.v2 .n2-tkd.hi{color:#9BE07A}.v2 .n2-tkd.hi.neg{color:#FF6A62}
.v2 .n2-tkl{position:absolute;z-index:4;text-align:center;font-size:27px;font-weight:700;line-height:1.18;color:rgba(255,255,255,.9);text-wrap:balance}
.v2 .n2-tkl b{display:inline-block;margin-top:10px;font-family:'Archivo';font-weight:900;font-stretch:110%;font-size:25px;letter-spacing:.08em;text-transform:uppercase;padding:5px 14px;border-radius:10px;background:rgba(255,255,255,.14);color:#fff}
.v2 .n2-tkl b.neg{background:#E5322D}.v2 .n2-tkl b.pos{background:#7EC25A;color:#0B0E11}
.v2 .n2-tkn{position:absolute;z-index:5;transform:translateX(-50%);display:flex;align-items:center;gap:12px;background:#fff;color:#0B0E11;border-radius:999px;padding:10px 22px 10px 16px;font-family:'Archivo';font-weight:900;font-stretch:110%;font-size:26px;letter-spacing:.06em;white-space:nowrap;box-shadow:0 12px 30px rgba(0,0,0,.5)}
.v2 .n2-tkn i{width:16px;height:16px;border-radius:50%;background:#7EC25A;box-shadow:0 0 0 5px rgba(126,194,90,.35)}
.v2 .n2-tkv{position:absolute;z-index:3;width:4px;margin-left:-2px;background:linear-gradient(180deg,#fff,rgba(155,224,122,.9));box-shadow:0 0 14px rgba(155,224,122,.8)}
.v2 .n2-tkb{position:absolute;left:44px;right:44px;bottom:100px;z-index:4}
'''


# nchart (weekly style review W49): full-bleed glowing price chart with pinned callouts. Plain CSS (no % formatting).
NCHART_CSS = '''
.v2.n2-cs{background:#0B0E11}
.v2.n2-cs:before{display:none}
.v2 .n2-cbg{position:absolute;inset:-60px;background-size:cover;background-position:center;filter:blur(14px) saturate(1.15) brightness(.5);z-index:0}
.v2 .n2-cglow{position:absolute;inset:0;z-index:0;background:radial-gradient(900px 700px at 85% 40%,rgba(126,194,90,.18),transparent 65%),linear-gradient(180deg,rgba(11,14,17,.55),rgba(11,14,17,.15) 30%,rgba(11,14,17,.2) 70%,rgba(11,14,17,.92))}
.v2 .n2-cs.neg .n2-cglow{background:radial-gradient(900px 700px at 85% 55%,rgba(229,50,45,.16),transparent 65%),linear-gradient(180deg,rgba(11,14,17,.55),rgba(11,14,17,.15) 30%,rgba(11,14,17,.2) 70%,rgba(11,14,17,.92))}
.v2 .n2-ch{position:absolute;left:56px;right:56px;top:118px;z-index:4}
.v2 .n2-ch .n2-ttl{color:#fff;margin-top:16px}
.v2 .n2-ch .n2-ttl .g,.v2 .n2-ch .n2-ttl .n2-g{color:#9BE07A}
.v2 .n2-ch .n2-ttl .n2-hl{color:#0B0E11}
.v2 .n2-ch.lg{right:200px}
.v2 .n2-clg{position:absolute;right:52px;top:112px;width:124px;height:124px;border-radius:50%;background:#fff center/64% no-repeat;border:5px solid #7EC25A;box-shadow:0 14px 40px rgba(0,0,0,.45);z-index:4}
.v2 .n2-csvg{position:absolute;left:0;top:0;z-index:2}
.v2 .n2-cm{position:absolute;z-index:4;background:rgba(14,20,24,.78);border:2px solid rgba(255,255,255,.18);border-radius:26px;padding:14px 24px 14px;box-shadow:0 18px 40px rgba(0,0,0,.45);white-space:nowrap}
.v2 .n2-cm .n2-cml{font-family:'Archivo';font-weight:800;font-stretch:112%;font-size:21px;letter-spacing:.1em;color:rgba(255,255,255,.72);text-transform:uppercase}
.v2 .n2-cm .n2-cmv{font-family:'Archivo';font-weight:900;font-stretch:110%;font-size:54px;letter-spacing:-.03em;line-height:1.04;color:#fff}
.v2 .n2-cm .n2-cmv.neg{color:#FF6A62}.v2 .n2-cm .n2-cmv.pos{color:#8FDA66}
.v2 .n2-cpt{position:absolute;right:0;z-index:4;font-family:'Archivo';font-weight:900;font-stretch:108%;font-size:34px;letter-spacing:-.02em;color:#0B0E11;background:#7EC25A;padding:10px 26px 10px 30px;border-radius:14px 0 0 14px;box-shadow:0 10px 30px rgba(0,0,0,.4);white-space:nowrap}
.v2 .n2-cpt small{display:block;font-family:'Manrope';font-weight:800;font-size:19px;letter-spacing:.06em;opacity:.75;margin-bottom:-2px}
.v2 .n2-cpt.neg{background:#E5322D;color:#fff}
.v2 .n2-cx{position:absolute;z-index:3;font-size:22px;font-weight:700;color:rgba(255,255,255,.55);transform:translateX(-50%);white-space:nowrap}
.v2 .n2-cy{position:absolute;left:56px;z-index:3;font-size:21px;font-weight:700;color:rgba(255,255,255,.42)}
.v2 .n2-cleg{position:absolute;right:56px;z-index:4;display:flex;gap:30px;justify-content:flex-end}
.v2 .n2-cll{display:flex;align-items:center;gap:12px;font-family:'Archivo';font-weight:800;font-stretch:108%;font-size:23px;letter-spacing:.04em;color:rgba(255,255,255,.85);white-space:nowrap}
.v2 .n2-cll i{display:inline-block;width:44px;height:0}
.v2 .n2-cbk{position:absolute;z-index:4;font-family:'Archivo';font-weight:900;font-stretch:108%;font-size:40px;letter-spacing:-.02em;color:#0B0E11;background:#fff;border-radius:18px;padding:8px 20px;box-shadow:0 12px 30px rgba(0,0,0,.45);white-space:nowrap}
.v2 .n2-cbk small{display:block;font-family:'Manrope';font-weight:800;font-size:18px;letter-spacing:.06em;color:#4a564d;margin-top:-2px}
.v2 .n2-ct{position:absolute;left:64px;right:64px;z-index:4;color:#fff;font-size:36px;font-weight:700;line-height:1.3}
.v2 .n2-ct .n2-hl{color:#0B0E11}
.v2 .n2-ct .n2-g{color:#9BE07A}.v2 .n2-ct .n2-r{color:#FF6A62}
'''


def kinds(G):
    uri, inline, SYM = G['uri'], G['inline'], G['SYM']

    def mark(s):
        s = inline(s).replace('class="g"', 'class="n2-g"').replace('class="r"', 'class="n2-r"').replace('class="u"', 'class="n2-u"')
        s = re.sub(r'\[(.+?)\]', r'<span class="n2-hl">\1</span>', s)
        return re.sub(r'\{(.+?)\}', r'<span class="n2-hr">\1</span>', s)

    def frame(s, inner, last=False, swipe='Swipe'):
        date = s.get('_date', '')
        chip = f'<div class="n2-chip">{H.escape(s.get("chip", "NEWS"))}<b> · </b>{H.escape(date)}</div>' if date else f'<div class="n2-chip">{H.escape(s.get("chip", "NEWS"))}</div>'
        sw = '' if last else f'<div class="n2-sw">{swipe}<div class="n2-ar"></div></div>'
        return (f'<div class="slide v2"><div class="n2-hd"><div class="n2-brand"><img src="{G["SYM"]}">Hotcoin</div>{chip}</div>'
                f'{inner}<div class="n2-ft"><div>@hotcoinex</div>{sw}</div></div>')

    def lines(s, top):
        if not s.get('text'):
            return ''
        return (f'<div class="n2-lines fitv2" data-bottom="1240" style="top:{top}px">'
                + ''.join(f'<p>{mark(p)}</p>' for p in s['text']) + '</div>')

    def src(s):  # owner, Oct 29: no source line on the slides; "source" stays in post.json and goes in the caption
        return ''

    def title(s, top, size=58):
        if not s.get('title'):
            return '', top
        tag = f'<div class="n2-tagc">{H.escape(s["tag"])}</div>' if s.get('tag') else ''
        return (f'<div style="position:absolute;left:64px;right:64px;top:{top}px;z-index:3">{tag}'
                f'<div class="n2-ttl" style="font-size:{size}px;margin-top:{18 if tag else 0}px">{mark(s["title"])}</div></div>'), top + (78 if tag else 0) + int(size * 2.04) + 34

    def ncover(s, base):
        ins = ''
        for i, it in enumerate(s.get('insets', [])):
            pos = it.get('pos', ['tr', 'tl'][i % 2])
            xy = {'tr': 'right:56px;top:150px', 'tl': 'left:56px;top:150px', 'br': 'right:56px;top:690px', 'bl': 'left:56px;top:690px'}[pos]
            ins += f'<div class="n2-ins" style="{xy};background-image:url({uri(it["src"], base)});background-color:{it.get("bg", "#fff")}"></div>'
        chips = ''
        for i, c in enumerate(s.get('chips', [])[:2]):
            xy = ['left:60px;top:690px', 'right:60px;top:690px'][i] if len(s.get('chips', [])) > 1 else 'left:60px;top:690px'
            col = RED if c.get('neg') else GREEN_D
            chips += f'<div class="n2-sc" style="{xy}"><div class="n2-v" style="color:{col}">{H.escape(c["v"])}</div><div class="n2-l">{H.escape(c["l"])}</div></div>'
        inner = (f'<div class="n2-cph" style="background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "center")}"></div>'
                 f'{ins}{chips}<div class="n2-ctl"><div class="n2-ttl fitttl" data-max="{s.get("max", 92)}" style="font-size:{s.get("max", 92)}px">{mark(s["headline"])}</div></div>')
        return frame(s, inner, swipe='Swipe to read')

    def nbars(s, base):
        t, y = title(s, 140)
        items = s['bars']; mx = max(abs(i['v']) for i in items)
        h = s.get('h', 560)
        bars = ''
        for it in items:
            col = it.get('color') or (RED if it.get('neg') else (GREEN if it.get('hi') or it.get('pos') else '#C9D2C6'))  # pos = gain (green), Nov 9 style review
            lg = f'<div class="n2-lg" style="background-image:url({uri(it["logo"], base)})"></div>' if it.get('logo') else ''
            bh = max(14, int((h - 230) * abs(it['v']) / mx))
            bars += (f'<div class="n2-bar"><div class="n2-bv" style="color:{RED if it.get("neg") else ('#2F7D1E' if it.get('pos') else INK)}">{H.escape(it["txt"])}</div>'
                     f'<div class="n2-bb" style="height:{bh}px;background:{col}"></div>{lg}<div class="n2-bl">{H.escape(it["l"])}</div></div>')
        inner = f'{t}<div class="n2-card" style="top:{y}px;height:{h}px;padding:40px 0 30px"><div class="n2-bars">{bars}</div></div>{lines(s, y + h + 44)}{src(s)}'
        return frame(s, inner)

    def nbig(s, base):
        t, y = title(s, 140)
        h = s.get('h', 560); neg = ' n2-neg' if s.get('neg') else ''
        spark = ''
        if s.get('spark'):
            v = s['spark']; lo, hi = min(v), max(v); n = len(v)
            pts = ' '.join(f'{i * 992 / (n - 1):.1f},{190 - (x - lo) / ((hi - lo) or 1) * 150:.1f}' for i, x in enumerate(v))
            sc = 'rgba(255,255,255,.9)'
            spark = f'<svg width="992" height="200" viewBox="0 0 992 200"><polyline points="{pts}" fill="none" stroke="{sc}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg>'
        dp = f'<div class="n2-dp">{H.escape(s["delta"])}</div>' if s.get('delta') else ''
        size = s.get('size', 230)
        inner = (f'{t}<div class="n2-bigc{neg}" style="top:{y}px;height:{h}px"><div class="n2-k">{H.escape(s.get("kicker", ""))}</div>{dp}'
                 f'<div class="n2-n fitn" style="font-size:{size}px">{H.escape(s["big"])}</div>'
                 f'<div class="n2-lb" style="top:{120 + int(size * .98) + 10}px">{mark(s.get("label", ""))}</div>{spark}</div>'
                 f'{lines(s, y + h + 44)}{src(s)}')
        return frame(s, inner)

    def nrows(s, base):
        t, y = title(s, 140)
        rows = ''
        for r in s['rows']:
            ic = (f'<div class="n2-ic" style="background-image:url({uri(r["logo"], base)})"></div>' if r.get('logo')
                  else f'<div class="n2-ic">{r.get("emoji", "")}</div>')
            sub = f'<small>{H.escape(r["sub"])}</small>' if r.get('sub') else ''
            col = RED if r.get('neg') else (GREEN_D if r.get('pos') else INK)
            rows += f'<div class="n2-row">{ic}<div class="n2-rl">{H.escape(r["l"])}{sub}</div><div class="n2-rv" style="color:{col}">{H.escape(r["v"])}</div></div>'
        inner = f'{t}<div class="n2-card rowsc" style="top:{y}px"><div class="n2-rows">{rows}</div></div><div class="after-rows">{lines(s, 0)}</div>{src(s)}'
        return frame(s, inner)

    def nphoto(s, base):
        t, y = title(s, 140)
        h = s.get('h', 600)
        inner = (f'{t}<div class="n2-pf" style="top:{y}px;height:{h}px;background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "center")}">'
                 f'<div class="n2-ov">{mark(s.get("overlay", ""))}</div></div>{lines(s, y + h + 44)}{src(s)}')
        return frame(s, inner)

    def nhero(s, base):  # default first slide (owner, Oct 29)
        badge = ''
        if s.get('badge'):
            b = s['badge']; pos = {'tr': 'right:-30px;top:170px', 'tl': 'left:-30px;top:170px', 'r': 'right:-60px;top:330px',
                                   'rm': 'right:-40px;top:500px'}[b.get('pos', 'tr')]  # rm: under a top question (q)
            size = b.get('size', 440)
            badge = (f'<div class="n2-badge" style="{pos};width:{size}px;height:{size}px;background-image:url({uri(b["src"], base)});'
                     f'background-color:{b.get("bg", "#fff")};background-size:{b.get("fit", "66%")}"></div>')
        tag = f'<div class="n2-htag">{H.escape(s.get("tag", "BREAKING"))}</div>' if s.get('tag', 'BREAKING') else ''
        # W51 hook: optional `q` = the question people type, 2 huge lines on top; `headline` = the answer, bottom box
        hq = ' hq' if s.get('q') else ''
        qd = (f'<div class="n2-hq fitq2" data-max="{s.get("q_max", 150)}" data-h="{s.get("q_h", 290)}" style="font-size:{s.get("q_max", 150)}px">{mark(s["q"])}</div>'
              if s.get('q') else '')
        mx = s.get('max', 96 if hq else 118)
        return (f'<div class="slide v2"><div class="n2-hero{hq}" style="background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "center")}"></div>'
                f'<div class="n2-hlogo"><img src="{G["SYM"]}">Hotcoin</div>{badge}{qd}'
                f'<div class="n2-hbox{hq}">{tag}<div class="n2-hhl fithero" data-max="{mx}" style="font-size:{mx}px">{mark(s["headline"])}</div></div>'
                f'<div class="n2-hft"><div>@hotcoinex</div><div>Swipe<span class="n2-ar"></span></div></div></div>')

    def ngrid(s, base):  # visual-first photo grid (weekly style review W46): photo first, number second
        cells = s['cells'][:4]; n = len(cells)
        assert n >= 2, 'ngrid needs 2-4 cells'
        bottom = {2: [1], 3: [1, 2], 4: [2, 3]}[n]
        top = {2: [0], 3: [0], 4: [0, 1]}[n]
        has_t = bool(s.get('text'))
        out = ''
        for i, c in enumerate(cells):
            cls = 'n2-gc' + (' bot' if i in bottom else '') + (' hd' if i in top and s.get('title') else '') + (' txt' if has_t else '')
            cls += {'top': ' pt', 'bottom': ' pb'}.get(c.get('place'), '')  # daily review Nov 18: keep label+number off a face
            lg = (f'<div class="n2-glg" style="background-image:url({uri(c["logo"], base)});background-color:{c.get("logo_bg", "#fff")}"></div>'
                  if c.get('logo') else '')
            neg = ' neg' if c.get('neg') else ''
            size = c.get('size', {2: 140, 3: 120, 4: 104}[n] if i or n != 3 else 150)
            sub = f'<div class="n2-gsub">{H.escape(c["sub"])}</div>' if c.get('sub') else ''
            lab = f'<div class="n2-gl{neg}">{H.escape(c["label"])}</div>' if c.get('label') else ''
            val = f'<div class="n2-gv fitn{neg}" style="font-size:{size}px">{H.escape(c["value"])}</div>' if c.get('value') else ''
            out += (f'<div class="{cls}" style="background-image:url({uri(c["photo"], base)});background-position:{c.get("photo_pos", "center")}">'
                    f'{lg}{lab}{val}{sub}</div>')
        pill = ''
        if s.get('pill'):
            y = {2: 675, 3: 718, 4: 675}[n]
            pill = f'<div class="n2-gp{" neg" if s.get("pill_neg") else ""}" style="top:{y}px">{H.escape(s["pill"])}</div>'
        head = f'<div class="n2-gh">{mark(s["title"])}</div>' if s.get('title') else ''
        txt = f'<div class="n2-gshade"></div><div class="n2-gt">{mark(s["text"] if isinstance(s["text"], str) else " ".join(s["text"]))}</div>' if has_t else ''
        last = s.get('_last')
        sw = '' if last else '<div>Swipe<span class="n2-ar"></span></div>'
        return (f'<div class="slide v2 n2-gs"><div class="n2-grid c{n}">{out}</div>{pill}'
                f'<div class="n2-hlogo" style="font-size:32px;top:34px;left:40px"><img src="{G["SYM"]}" style="width:44px;height:44px">Hotcoin</div>{head}{txt}'
                f'<div class="n2-hft"><div>@hotcoinex</div>{sw}</div></div>')

    def nquote(s, base):  # people-first quote slide (weekly style review W48)
        # their real words (verified, quoted exactly) in a speech bubble pointing at the face; numbers that check the claim below
        by = s.get('bubble_top', 640)
        tx = s.get('tail_x', 430); sk = s.get('tail_skew', -14)
        size = s.get('size', 78)
        quote = (f'<div class="n2-qb" style="top:{by}px;--tx:{tx}px;--sk:{sk}deg"><div class="n2-qm">&ldquo;</div>'
                 f'<div class="n2-qt fitq" data-max="{size}" style="font-size:{size}px">{mark(s["quote"])}</div></div>')
        who = (f'<div class="n2-qn qname"><div class="n2-qd"></div>{H.escape(s.get("name", ""))}'
               f'<span class="n2-qr">{H.escape(s.get("role", ""))}</span></div>') if s.get('name') else ''
        chips = ''
        for c in s.get('check', [])[:2]:
            cl = ' neg' if c.get('neg') else (' pos' if c.get('pos') else '')
            chips += f'<div class="n2-qc"><div class="n2-qv fitn{cl}">{H.escape(c["v"])}</div><div class="n2-ql">{mark(c["l"])}</div></div>'
        band = (f'<div class="n2-qk"><div class="n2-qkt">{H.escape(s.get("check_title", "WHAT THE DATA SAYS"))}</div>'
                f'<div class="n2-qkr">{chips}</div></div>') if chips else ''
        last = s.get('_last')
        sw = '' if last else '<div>Swipe<span class="n2-ar"></span></div>'
        return (f'<div class="slide v2 n2-qs"><div class="n2-qph" style="background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "50% 20%")}"></div>'
                f'<div class="n2-hlogo" style="font-size:32px;top:34px;left:40px"><img src="{G["SYM"]}" style="width:44px;height:44px">Hotcoin</div>'
                f'{quote}{who}{band}<div class="n2-hft"><div>@hotcoinex</div>{sw}</div></div>')

    def nchart(s, base):  # full-bleed price chart (weekly style review W49)
        # spec: series [values] (daily/weekly closes, oldest first), dates [labels spread evenly on the x axis],
        # lines [{v:[...same length, None ok], label, color?, dash?}], marks [{i, label, v, neg?|pos?, at?: above|below,
        # align?: l|c|r}], bracket {i, a, b, label, sub?} (a/b = line index, 0 = main series), head {label?, v}, neg (red
        # line), logo (real logo file), photo (blurred backdrop), log (log scale), tag, title, text (one line), chart_top/h.
        v = [float(x) for x in s['series']]; n = len(v)
        extra = s.get('lines', [])
        allv = v + [float(x) for L in extra for x in L['v'] if x is not None]
        import math
        f = (lambda x: math.log(x)) if s.get('log') else (lambda x: x)
        lo, hi = min(map(f, allv)), max(map(f, allv)); pad = (hi - lo) * .08 or 1; lo -= pad * .4; hi += pad
        CT = s.get('chart_top', 360); CH = s.get('chart_h', 760 if s.get('text') else 860)
        X0, X1, Y0, Y1 = 40, 880, CT + 40, CT + CH - 70
        X = lambda i: X0 + (X1 - X0) * i / (n - 1)
        Y = lambda x: Y1 - (Y1 - Y0) * (f(x) - lo) / (hi - lo)
        neg = s.get('neg', v[-1] < v[0] * .7)
        col = RED if neg else GREEN; glowc = '#FF6A62' if neg else '#9BE07A'
        pts = [(X(i), Y(x)) for i, x in enumerate(v)]
        d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
        area = d + f' L{pts[-1][0]:.1f},{CT + CH} L{pts[0][0]:.1f},{CT + CH} Z'
        grid = ''
        for k in range(4):  # faint horizontal guides + value labels (left, inside the chart)
            gy = Y0 + (Y1 - Y0) * k / 3
            grid += f'<line x1="0" x2="1080" y1="{gy:.0f}" y2="{gy:.0f}" stroke="rgba(255,255,255,.09)" stroke-width="2" stroke-dasharray="4 10"/>'
        svg_lines = ''; html = ''; legend = ''
        for L in extra:  # moving averages etc.: thinner, white/grey, dashed, labelled at their right end
            c = L.get('color', 'rgba(255,255,255,.85)')
            seg = [(X(i), Y(float(x))) for i, x in enumerate(L['v']) if x is not None]
            if len(seg) < 2: continue
            dd = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in seg)
            dash = ' stroke-dasharray="14 10"' if L.get('dash') else ''
            svg_lines += f'<path d="{dd}" fill="none" stroke="{c}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"{dash}/>'
            if L.get('label'):  # legend chip under the title (end labels collided with the price tag)
                legend += (f'<span class="n2-cll"><i style="border-top:5px {"dashed" if L.get("dash") else "solid"} {c}"></i>'
                           f'{H.escape(L["label"])}</span>')
        if legend:
            html += f'<div class="n2-cleg" style="top:{CT - 10}px">{legend}</div>'
        bk = ''
        if s.get('bracket'):  # vertical gap bracket between two lines at index i
            b = s['bracket']; i = b['i']; series = [v] + [L['v'] for L in extra]
            ya, yb = Y(float(series[b['a']][i])), Y(float(series[b['b']][i])); bx = X(i)
            t, u = min(ya, yb), max(ya, yb)
            bk = (f'<path d="M{bx - 16:.0f},{t:.0f} L{bx:.0f},{t:.0f} L{bx:.0f},{u:.0f} L{bx - 16:.0f},{u:.0f}" fill="none" stroke="#fff" stroke-width="4"/>')
            html += (f'<div class="n2-cbk" style="right:{1080 - bx + 34:.0f}px;top:{(t + u) / 2 - 34:.0f}px">{H.escape(b["label"])}'
                     + (f'<small>{H.escape(b["sub"])}</small>' if b.get('sub') else '') + '</div>')
        mk = ''
        for m in s.get('marks', []):  # pinned callouts: dot on the line, leader, glass pill
            i = m['i']; px, py = pts[i]
            above = m.get('at', 'above') == 'above'
            ly = py - m.get('lead', 70) if above else py + m.get('lead', 70)
            mk += (f'<line x1="{px:.1f}" y1="{py:.1f}" x2="{px:.1f}" y2="{ly:.1f}" stroke="rgba(255,255,255,.6)" stroke-width="3"/>'
                   f'<circle cx="{px:.1f}" cy="{py:.1f}" r="13" fill="#0B0E11" stroke="#fff" stroke-width="5"/>')
            al = m.get('align') or ('l' if px < 260 else ('r' if px > 820 else 'c'))
            hx = {'l': f'left:{max(24, px - 40):.0f}px', 'r': f'right:{max(24, 1080 - px - 40):.0f}px',
                  'c': f'left:{px:.0f}px;transform:translateX(-50%)'}[al]
            vy = f'bottom:{1350 - ly:.0f}px' if above else f'top:{ly:.0f}px'
            cl = ' neg' if m.get('neg') else (' pos' if m.get('pos') else '')
            html += (f'<div class="n2-cm" style="{hx};{vy}"><div class="n2-cml">{H.escape(m.get("label", ""))}</div>'
                     f'<div class="n2-cmv{cl}">{H.escape(m["v"])}</div></div>')
        hx, hy = pts[-1]
        head = (f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="34" fill="{glowc}" opacity=".18"/><circle cx="{hx:.1f}" cy="{hy:.1f}" r="22" fill="{glowc}" opacity=".3"/>'
                f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="12" fill="#fff"/><line x1="{hx:.1f}" x2="1080" y1="{hy:.1f}" y2="{hy:.1f}" stroke="{glowc}" stroke-width="3" stroke-dasharray="3 7"/>')
        if s.get('head'):
            h = s['head']
            html += (f'<div class="n2-cpt{" neg" if neg else ""}" style="top:{hy - 36 - (14 if h.get("label") else 0):.0f}px">'
                     + (f'<small>{H.escape(h["label"])}</small>' if h.get('label') else '') + f'{H.escape(h["v"])}</div>')
        for k, lab in enumerate(s.get('dates', [])):  # x axis labels, spread evenly
            nd = len(s['dates']); xx = X0 + (X1 - X0) * k / max(1, nd - 1)
            xx = min(max(xx, 90), X1 - 20)
            html += f'<div class="n2-cx" style="left:{xx:.0f}px;top:{CT + CH - 44}px">{H.escape(lab)}</div>'
        svg = (f'<svg class="n2-csvg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs>'
               f'<linearGradient id="ca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{col}" stop-opacity=".42"/>'
               f'<stop offset=".75" stop-color="{col}" stop-opacity=".04"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></linearGradient>'
               f'<filter id="cg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter></defs>'
               f'{grid}<path d="{area}" fill="url(#ca)"/>{svg_lines}'
               f'<path d="{d}" fill="none" stroke="{glowc}" stroke-width="16" opacity=".55" filter="url(#cg)" stroke-linejoin="round"/>'
               f'<path d="{d}" fill="none" stroke="{glowc}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'
               f'{bk}{mk}{head}</svg>')
        bg = (f'<div class="n2-cbg" style="background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "center")}"></div>'
              if s.get('photo') else '')
        lg = f'<div class="n2-clg" style="background-image:url({uri(s["logo"], base)});background-color:{s.get("logo_bg", "#fff")}"></div>' if s.get('logo') else ''
        tag = f'<div class="n2-tagc">{H.escape(s["tag"])}</div>' if s.get('tag') else ''
        num = f'<span style="color:#7EC25A">{H.escape(s["num"])}</span> ' if s.get('num') and s.get('show_num') else ''
        ttl = (f'<div class="n2-ch{" lg" if lg else ""}">{tag}<div class="n2-ttl" style="font-size:{s.get("size", 60)}px">{num}{mark(s.get("title", ""))}</div></div>')
        txt = ''
        if s.get('text'):
            t = s['text'] if isinstance(s['text'], str) else ' '.join(s['text'])
            txt = f'<div class="n2-ct fitv2" data-bottom="1262" style="top:{CT + CH + 6}px">{mark(t)}</div>'
        last = s.get('_last')
        sw = '' if last else '<div>Swipe<span class="n2-ar"></span></div>'
        return (f'<div class="slide v2 n2-cs{" neg" if neg else ""}">{bg}<div class="n2-cglow"></div>'
                f'<div class="n2-hlogo" style="font-size:32px;top:34px;left:40px"><img src="{G["SYM"]}" style="width:44px;height:44px">Hotcoin</div>'
                f'{lg}{ttl}{svg}{html}{txt}<div class="n2-hft"><div>@hotcoinex</div>{sw}</div></div>')

    def nmath(s, base):  # the math on the scene (weekly style review W50)
        # spec: photo, photo_pos, tag?, title, tags [{x, y, l, v, neg?|pos?, dark?, drop? (string px, 60), rot? (deg, -6)}]
        # (x/y = pin point on the 1080x1350 slide), eq [[term, "op", term, "=", result], ...] (1-2 rows; term =
        # {v, l?}; the last term of a row is the result: {v, l, neg?, was?, was_l?}), text (one line under the sums).
        assert s.get('tags') or s.get('eq'), 'nmath needs tags and/or eq'
        assert len(s.get('eq', [])) <= 2 and len(s.get('tags', [])) <= 3, 'nmath: max 2 sum rows, 3 tags'
        tags = ''
        for t in s.get('tags', []):
            drop, rot = t.get('drop', 60), t.get('rot', -6)
            cl = ' neg' if t.get('neg') else (' pos' if t.get('pos') else '')
            cl += ' dark' if t.get('dark') else ''
            tags += (f'<div class="n2-pin" style="left:{t["x"]}px;top:{t["y"]}px"><div class="n2-str" style="height:{drop}px;transform:rotate({rot}deg)"></div>'
                     f'<div class="n2-tag{cl}" style="top:{drop - 4}px;transform:translateX(-50%) rotate({rot}deg)">'
                     f'<div class="n2-tl">{H.escape(t.get("l", ""))}</div><div class="n2-tv">{H.escape(t["v"])}</div></div></div>')
        sym = {'x': '&times;', '*': '&times;', '-': '&minus;', '+': '+', '/': '&divide;', '=': '='}
        rows = ''
        for row in s.get('eq', []):
            cells = ''
            last = max(i for i, t in enumerate(row) if isinstance(t, dict))
            for i, t in enumerate(row):
                if isinstance(t, str):
                    cells += f'<div class="n2-op">{sym.get(t, H.escape(t))}</div>'
                    continue
                res = i == last
                cl = ' res' + (' neg' if t.get('neg') else '') if res else ''
                was = (f'<div class="n2-was">{H.escape(t.get("was_l", ""))}{" " if t.get("was_l") else ""}<s>{H.escape(t["was"])}</s></div>'
                       if res and t.get('was') else '')  # was_l = plain label before the crossed-out number
                lab = f'<div class="n2-el">{H.escape(t["l"])}</div>' if t.get('l') else ''
                cells += f'<div class="n2-et{cl}">{was}<div class="n2-ev fitn" style="font-size:{66 if res else 56}px">{H.escape(t["v"])}</div>{lab}</div>'
            rows += f'<div class="n2-eq">{cells}</div>'
        txt = f'<div class="n2-mt">{mark(s["text"])}</div>' if s.get('text') else ''
        tg = f'<div class="n2-tagc">{H.escape(s["tag"])}</div>' if s.get('tag') else ''
        ttl = (f'<div class="n2-mh">{tg}<div class="n2-ttl" style="font-size:{s.get("size", 62)}px">{mark(s["title"])}</div></div>'
               if s.get('title') else '')
        last = s.get('_last')
        sw = '' if last else '<div>Swipe<span class="n2-ar"></span></div>'
        return (f'<div class="slide v2 n2-ms"><div class="n2-mph" style="background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "center")}"></div>'
                f'<div class="n2-msh"></div><div class="n2-hlogo" style="font-size:32px;top:34px;left:40px"><img src="{G["SYM"]}" style="width:44px;height:44px">Hotcoin</div>'
                f'{ttl}{tags}<div class="n2-mb">{rows}{txt}</div><div class="n2-hft"><div>@hotcoinex</div>{sw}</div></div>')

    def ntrack(s, base):  # the timeline on the scene (weekly style review W51)
        # spec: photo, photo_pos, tag?, title, now ("YYYY-MM-DD", required: the date the post goes out, not the render
        # date), now_l? (default "NOW"), events [{d: "YYYY-MM-DD", date? (display, default "DEC 4"), l, v? (status word),
        # neg?|pos?, hi? (the key date), photo?|logo? (real file, shown inside the node)}] (3-5, in date order),
        # count? {x, y, rot?, drop?} = hang-tag countdown to the hi event (or {"to": i}), y? (track line, default 1000),
        # text (one line under the track).
        import datetime as DT
        ev = s['events']
        assert 2 <= len(ev) <= 5, 'ntrack needs 2-5 events'
        dd = [DT.date.fromisoformat(e['d']) for e in ev]
        assert dd == sorted(dd), 'ntrack: events must be in date order'
        now = DT.date.fromisoformat(s['now'])
        fmt = lambda d: d.strftime('%b ') + str(d.day)
        n = len(ev)
        out = now < dd[0] or now > dd[-1]  # NOW outside the events needs its own 120 px on the track
        lw = 240  # label width: widest that fits; labels stay 40 px inside the slide edges
        while lw > 150 and (n - 1) * (lw + 10) + (120 if out else 0) > 1000 - 40 - lw:
            lw -= 4
        gap, L, R = lw + 10, 40 + lw / 2, 1040 - lw / 2
        # proportional positions over [min(first, now), max(last, now)], then nudged apart so labels never touch
        pts = sorted([(d, 'e', i) for i, d in enumerate(dd)] + [(now, 'n', -1)], key=lambda p: (p[0], p[1] == 'e'))
        t0, t1 = pts[0][0], pts[-1][0]
        span = max((t1 - t0).days, 1)
        xs = [L + (R - L) * (p[0] - t0).days / span for p in pts]
        def need(a, b):  # min distance between neighbours: event-event = label width, now-event = 120 (0 if same day; keeps the needle clear of the date)
            if 'n' in (a[1], b[1]):
                return 0 if a[0] == b[0] else 120
            return gap
        for _ in range(3):
            for k in range(1, len(pts)):
                xs[k] = max(xs[k], xs[k - 1] + need(pts[k - 1], pts[k]))
            xs[-1] = min(xs[-1], R)
            for k in range(len(pts) - 2, -1, -1):
                xs[k] = min(xs[k], xs[k + 1] - need(pts[k], pts[k + 1]))
            xs[0] = max(xs[0], L)
        ex = {p[2]: x for p, x in zip(pts, xs) if p[1] == 'e'}
        nx = next(x for p, x in zip(pts, xs) if p[1] == 'n')
        Y = s.get('y', 960)
        rmax = max(56 if (e.get('photo') or e.get('logo')) else (23 if e.get('hi') else 17) for e in ev)  # one date row, one label row
        html = (f'<div class="n2-tkr done" style="left:{min(xs) - 40:.0f}px;width:{nx - min(xs) + 40:.0f}px;top:{Y - 6}px"></div>'
                f'<div class="n2-tkr todo" style="left:{nx:.0f}px;width:{max(max(xs) + 40 - nx, 0):.0f}px;top:{Y - 6}px"></div>')
        for i, e in enumerate(ev):
            x = ex[i]; fut = dd[i] > now
            cl = (' fut' if fut else '') + (' hi' if e.get('hi') else '') + (' neg' if e.get('neg') and e.get('hi') else '')
            img = e.get('photo') or e.get('logo')
            r = rmax
            if img:
                html += (f'<div class="n2-tkx img{" logo" if e.get("logo") else ""}{cl}" style="left:{x:.0f}px;top:{Y}px;'
                         f'background-image:url({uri(img, base)});background-position:{e.get("photo_pos", "center")}"></div>')
            else:
                html += f'<div class="n2-tkx dot{cl}" style="left:{x:.0f}px;top:{Y}px"></div>'
            lft = max(40, min(1040 - lw, x - lw / 2))
            html += (f'<div class="n2-tkd{cl}" style="left:{lft:.0f}px;width:{lw}px;bottom:{1350 - Y + r + 16}px;font-size:{min(52, int(lw * .22))}px">'
                     f'{H.escape(e.get("date") or fmt(dd[i]).upper())}</div>')
            st = ''
            if e.get('v'):
                st = f'<br><b class="{"neg" if e.get("neg") else ("pos" if e.get("pos") else "")}">{H.escape(e["v"])}</b>'
            html += f'<div class="n2-tkl" style="left:{lft:.0f}px;width:{lw}px;top:{Y + r + 18}px">{mark(e["l"])}{st}</div>'
        # NOW needle + date pill (sits above the date row; the needle runs down to the track behind the labels)
        top = Y - 196
        html += (f'<div class="n2-tkv" style="left:{nx:.0f}px;top:{top + 40}px;height:{Y - top - 40}px"></div>'
                 f'<div class="n2-tkn" style="left:{max(175, min(905, nx)):.0f}px;top:{top - 10}px"><i></i>{H.escape(s.get("now_l", "NOW"))} · {fmt(now).upper()}</div>')
        tags = ''
        if s.get('count'):
            c = s['count']
            k = c.get('to', next((i for i, e in enumerate(ev) if e.get('hi')), n - 1))
            days = (dd[k] - now).days
            v = f'{abs(days)} DAY{"S" if abs(days) != 1 else ""}'
            lab = f'UNTIL {fmt(dd[k]).upper()}' if days >= 0 else f'SINCE {fmt(dd[k]).upper()}'
            drop, rot = c.get('drop', 60), c.get('rot', -6)
            tags = (f'<div class="n2-pin" style="left:{c["x"]}px;top:{c["y"]}px"><div class="n2-str" style="height:{drop}px;transform:rotate({rot}deg)"></div>'
                    f'<div class="n2-tag{" dark" if c.get("dark") else ""}" style="top:{drop - 4}px;transform:translateX(-50%) rotate({rot}deg)">'
                    f'<div class="n2-tl">{lab}</div><div class="n2-tv">{v}</div></div></div>')
        txt = f'<div class="n2-tkb"><div class="n2-mt">{mark(s["text"])}</div></div>' if s.get('text') else ''
        tg = f'<div class="n2-tagc">{H.escape(s["tag"])}</div>' if s.get('tag') else ''
        ttl = (f'<div class="n2-th">{tg}<div class="n2-ttl" style="font-size:{s.get("size", 62)}px">{mark(s["title"])}</div></div>'
               if s.get('title') else '')
        sw = '' if s.get('_last') else '<div>Swipe<span class="n2-ar"></span></div>'
        return (f'<div class="slide v2 n2-ts"><div class="n2-tph" style="background-image:url({uri(s["photo"], base)});background-position:{s.get("photo_pos", "center")}"></div>'
                f'<div class="n2-tsh"></div><div class="n2-hlogo" style="font-size:32px;top:34px;left:40px"><img src="{G["SYM"]}" style="width:44px;height:44px">Hotcoin</div>'
                f'{ttl}{tags}{html}{txt}<div class="n2-hft"><div>@hotcoinex</div>{sw}</div></div>')

    return {'nhero': nhero, 'ncover': ncover, 'nbars': nbars, 'nbig': nbig, 'nrows': nrows, 'nphoto': nphoto, 'ngrid': ngrid, 'nquote': nquote, 'nchart': nchart, 'nmath': nmath, 'ntrack': ntrack}


# Academy / weekly slides keep their layouts but get the v2 fonts when post.json has "style": "v2".
ACADEMY_CSS = """
.slide{font-family:'Manrope',sans-serif}
.thl,.tnum,.ttl,.tch,.wtitle,.wday{font-family:'Archivo' !important;font-stretch:112%;letter-spacing:-.03em !important}
.thl{line-height:1.0 !important}
.tnum{font-size:76px !important;top:132px !important;line-height:1 !important}
.ttl{top:138px !important;left:190px !important;font-size:56px !important;text-wrap:balance}
.vis{bottom:auto !important}
.tsrc{display:none !important}
/* Owner, Nov 12: no empty space on Academy slides; visual-first. Layout A = photo fills the free space under the text. */
.tphoto{position:absolute;left:62px;right:62px;border-radius:30px;background-size:cover;background-position:center;box-shadow:0 12px 40px rgba(0,0,0,.10);overflow:hidden}
.tphoto .cap{position:absolute;left:0;right:0;bottom:0;padding:60px 30px 22px;font-size:24px;font-weight:600;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6))}
/* Layout B = photo header band with the title on it, chart card overlapping its bottom edge. */
.paper.vb .thead{position:absolute;left:0;right:0;top:0;height:560px;background-size:cover;background-position:center}
/* Review Nov 17: title must stay readable on bright/busy photos (Nvidia slide 4: green words over a green RTX box). Darker scrim behind the title zone + soft text shadow. */
.paper.vb .thead:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,14,.82) 0%,rgba(10,12,14,.66) 30%,rgba(10,12,14,.30) 52%,rgba(243,242,236,0) 78%,#F3F2EC 100%)}
.paper.vb .acad,.paper.vb .tch,.paper.vb .ttl{color:#fff !important;z-index:2}
.paper.vb .ttl,.paper.vb .tnum{text-shadow:0 2px 18px rgba(0,0,0,.55)}
.paper.vb .tnum{color:#7EC25A !important;z-index:2}
.paper.vb .ttl .g{color:#9BE07A !important}
.paper.vb .vis{z-index:3}
"""

# Graphic on top for Academy chapter slides: title row, then the chart/visual, then the text under it.
ACADEMY_JS = """
() => {
  const v = document.querySelector('.vis'), t = document.querySelector('.ttl'), b = document.querySelector('.tbody');
  if (!v || !t || !b) return;
  const sl = t.closest('.slide').getBoundingClientRect();
  const top = Math.max(t.getBoundingClientRect().bottom, document.querySelector('.tnum').getBoundingClientRect().bottom) - sl.top + 34;
  const vb = t.closest('.slide').classList.contains('vb'), ph = document.querySelector('.tphoto');
  v.style.top = (vb ? Math.max(top + 40, 330) : top) + 'px';
  b.style.top = (v.getBoundingClientRect().bottom - sl.top + 40) + 'px';
  if (ph) {  // layout A: photo takes the free space; chart keeps its size
    const y = b.getBoundingClientRect().bottom - sl.top + 34, hh = 1205 - y;
    if (hh < 200) { ph.style.display = 'none'; } else { ph.style.top = y + 'px'; ph.style.height = hh + 'px'; return; }
  }
  // grow the graphic into the free space (owner: graphics first, not small charts)
  const free = 1190 - (b.getBoundingClientRect().bottom - sl.top);
  const vh = v.getBoundingClientRect().height, z = Math.min(v.querySelector('.sg') ? 1.3 : 1.7, Math.max(1, (vh + free - 20) / vh));
  if (z > 1.02 && !v.querySelector('svg')) {  // HTML visuals (stats, tables) scale up; SVG charts are sized in render.py
    v.style.right = 'auto'; v.style.width = (956 / z) + 'px'; v.style.transformOrigin = 'top left'; v.style.transform = `scale(${z})`;
    b.style.top = (v.getBoundingClientRect().bottom - sl.top + 40) + 'px';
  }
  if (vb) {  // layout B: push the chart + text down to the footer, the photo band grows to fill the top
    const vt = v.getBoundingClientRect().top - sl.top, hc = b.getBoundingClientRect().bottom - sl.top - vt;
    const nt = Math.max(vt, 1190 - hc), d = nt - vt;
    v.style.top = (parseFloat(v.style.top) + d) + 'px'; b.style.top = (parseFloat(b.style.top) + d) + 'px';
    document.querySelector('.thead').style.height = (nt + 150) + 'px';
  }
}
"""

KINDS_V2 = {"nhero", "ncover", "nbars", "nbig", "nrows", "nphoto", "ngrid", "nquote", "nchart", "nmath", "ntrack"}

FIT_JS = """
() => {
  for (const T of document.querySelectorAll('.fithero')) { let fs = +T.dataset.max;
    while ((T.offsetHeight > 330 || T.scrollWidth > T.clientWidth) && fs > 56) { fs -= 2; T.style.fontSize = fs + 'px'; } }
  for (const T of document.querySelectorAll('.fitq2')) { let fs = +T.dataset.max;
    while ((T.offsetHeight > +T.dataset.h || T.scrollWidth > T.clientWidth) && fs > 60) { fs -= 2; T.style.fontSize = fs + 'px'; } }
  const T = document.querySelector('.fitttl');
  if (T) { let fs = +T.dataset.max; const box = T.parentElement;
    while ((T.scrollHeight > box.clientHeight || T.scrollWidth > box.clientWidth) && fs > 40) { fs -= 2; T.style.fontSize = fs + 'px'; } }
  for (const n of document.querySelectorAll('.fitn')) { let fs = parseFloat(n.style.fontSize);
    const sm = n.classList.contains('n2-ev'), mn = sm ? 30 : 80;  // nmath sum chips start small (56/66px)
    while (n.scrollWidth > n.clientWidth && fs > mn) { fs -= sm ? 2 : 4; n.style.fontSize = fs + 'px'; } }
  const q = document.querySelector('.fitq');
  if (q) { const qb = q.parentElement, band = document.querySelector('.n2-qk'), nm = document.querySelector('.qname');
    const lim = (band ? band.getBoundingClientRect().top : 1230) - (nm ? 70 : 24);
    let fs = +q.dataset.max;
    while (qb.getBoundingClientRect().bottom > lim && fs > 44) { fs -= 2; q.style.fontSize = fs + 'px'; }
    if (nm) nm.style.top = (qb.getBoundingClientRect().bottom + 22) + 'px'; }
  const rc = document.querySelector('.rowsc'), ar = document.querySelector('.after-rows .n2-lines');
  if (rc && ar) ar.style.top = (rc.getBoundingClientRect().bottom + 44) + 'px';
  let over = false;
  for (const b of document.querySelectorAll('.fitv2')) { const lim = +b.dataset.bottom; let fs = parseFloat(getComputedStyle(b).fontSize);
    while (b.getBoundingClientRect().bottom > lim && fs > 26) { fs -= 1; b.style.fontSize = fs + 'px'; }
    if (b.getBoundingClientRect().bottom > lim) over = true; }
  return over;
}
"""


# Collision check (owner, Oct 29: "check for collisions"): every v2 slide is scanned after layout; overlapping
# text/graphic boxes, cut-off text and elements off the edge are printed as WARNING lines. Fix them all before publishing.
CHECK_JS = """
() => {
  const sel = ['.n2-hlogo','.n2-badge','.n2-htag','.n2-hhl','.n2-hq','.n2-hft','.n2-brand','.n2-chip','.n2-tagc','.n2-ttl','.n2-lines','.n2-sc','.n2-ins','.n2-k','.n2-dp','.n2-n','.n2-lb',
    '.n2-card','.n2-bigc','.n2-pf','.n2-ov','.n2-ft','.n2-bv','.n2-bl','.n2-rl','.n2-rv',
    '.n2-gl','.n2-gv','.n2-gp','.n2-gh','.n2-gt','.n2-glg','.n2-qb','.n2-qn','.n2-qk',
    '.n2-ch','.n2-clg','.n2-cm','.n2-cpt','.n2-cbk','.n2-cleg','.n2-ct','.n2-cx',
    '.n2-mh','.n2-tag','.n2-mb',
    '.n2-th','.n2-tkd','.n2-tkl','.n2-tkn','.n2-tkb',
    '.tch','.thl','.tsub','.thero','.tnum','.ttl','.tbody','.vis','.foot'].join(',');
  const ok = [['n2-sc','n2-cph'],['n2-ins','n2-cph'],['n2-sc','n2-ins']];  // meant to sit on top of each other
  const els = [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none'; });
  const name = e => (e.className.baseVal ?? e.className).split(' ')[0];
  const out = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.contains(b) || b.contains(a)) continue;
    if (ok.some(([x, y]) => [name(a), name(b)].includes(x) && [name(a), name(b)].includes(y))) continue;
    const r = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
    if (w > 4 && h > 4) out.push(`${name(a)} overlaps ${name(b)} (${Math.round(w)}x${Math.round(h)}px)`);
  }
  for (const e of document.querySelectorAll('.n2-tkd,.n2-ev,.n2-tv,.n2-cmv,.n2-qv,.n2-gv,.n2-k,.n2-n,.n2-bv,.n2-rv,.n2-v,.n2-dp,.n2-chip,.n2-tagc'))
    if (e.scrollWidth > e.clientWidth + 2) out.push(`${name(e)} text is cut off ("${e.textContent.trim().slice(0, 30)}")`);
  for (const e of els.filter(e => !['thero', 'n2-ins', 'n2-badge'].includes(name(e)))) {
    const r = e.getBoundingClientRect(); if (r.right > 1082 || r.left < -2) out.push(`${name(e)} runs off the slide edge`); }
  return out;
}
"""
