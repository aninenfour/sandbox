#!/usr/bin/env python3
"""Live-style price ticker band for news clips (owner request, Dec 15 2026: "person talks, price ticker below or above").

The band replays the real Hotcoin price path of the last N minutes across the clip: the price counts through the real
1-minute closes, the line draws itself, the change pill updates, and it lands on the latest Hotcoin price at the end
of the clip. Nothing is invented: every value on screen is a real Hotcoin close (api.hotcoinfin.com, no key).

Used by make.py when clip.json has a "ticker" block:
  "ticker": {
    "pair": "btc",                 # Hotcoin pair (btc, eth, sol, mstrb = tokenised MSTR ...)
    "cashtag": "$BTC",
    "logo": "https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png",   # CoinGecko `image` only (CLAUDE.md)
    "window_min": 240,             # how much real history the clip replays (1-minute bars; Hotcoin keeps ~8 h)
    "calc": {"label": "SATOSHI'S ~1M $BTC", "mult": 1000000},   # optional second row: price x mult, ticking live
    "data": "clips/<slug>/ticker-data.json"   # optional frozen snapshot; written on first build so re-renders match
  }
Frames are opaque JPEGs (the band has its own ink background), rendered at 15 fps and overlaid by make.py.
"""
import datetime as dt
import json
import os
import subprocess
import time
import urllib.request

UA = {"User-Agent": "Mozilla/5.0 (hotcoin news-clip ticker)"}
UTC8 = dt.timezone(dt.timedelta(hours=8))
BAND_H = 176          # with the story row; 128 without (owner Dec 15: "a little more slim")
ROW_H = 128
FPS = 15


def _get(url, tries=4):
    for k in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except Exception:  # noqa
            if k == tries - 1:
                raise
            time.sleep(2 + 3 * k)


def snapshot(pair, window_min):
    """Real Hotcoin data: last `window_min` 1-minute closes + 24 h ticker. Pair like 'btc' -> btc_usdt."""
    p = pair if "_" in pair else f"{pair}_usdt"
    kl = _get(f"https://api.hotcoinfin.com/v1/ticker?symbol={p}&step=60")["data"]
    kl = kl[-window_min:]
    tk = _get(f"https://api.hotcoinfin.com/v1/market/ticker?symbol={p}")
    rows = [t for blk in tk.get("ticker", []) for t in (blk.get("ticker") or [blk])]
    t = next(r for r in rows if r.get("symbol") == p)
    return {"pair": p, "fetched_utc8": dt.datetime.now(UTC8).strftime("%Y-%m-%d %H:%M"),
            "t": [int(r[0]) for r in kl], "close": [float(r[4]) for r in kl],
            "open24": float(t["open"]), "last": float(t["last"]), "change24": float(t["change"])}


PAGE = r"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@700;800;900&family=JetBrains+Mono:wght@600;700;800&display=block" rel="stylesheet">
<style>
html,body{margin:0;width:1080px;height:BANDHpx;background:#07090A;overflow:hidden}
#b{position:absolute;inset:0;background:#07090A}
#top{position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,#B8F26A,rgba(184,242,106,.15))}
#logo{position:absolute;left:52px;top:30px;width:70px;height:70px;border-radius:50%;background:#fff center/100% no-repeat}
#k{position:absolute;left:142px;top:22px;font:700 24px 'JetBrains Mono';letter-spacing:.08em;color:#B8F26A;white-space:nowrap}
#k i{display:inline-block;width:11px;height:11px;border-radius:50%;background:#B8F26A;margin-right:10px;vertical-align:2px}
#px{position:absolute;left:139px;top:54px;font:800 60px/1 'Inter Tight';color:#fff;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
#pill{position:absolute;right:52px;top:20px;font:800 26px/1 'JetBrains Mono';padding:8px 12px;border-radius:10px;color:#fff;font-variant-numeric:tabular-nums}
#sp{position:absolute;right:52px;top:62px;width:380px;height:56px}
#calc{position:absolute;left:52px;right:52px;top:126px;height:42px;border-top:1px solid rgba(255,255,255,.14);display:flex;justify-content:space-between;align-items:center;padding-top:8px}
#calc .l{font:700 25px 'JetBrains Mono';letter-spacing:.06em;color:#fff}
#calc .v{font:800 32px 'JetBrains Mono';color:#B8F26A;font-variant-numeric:tabular-nums}
</style></head><body><div id="b"><div id="top"></div><div id="logo"></div>
<div id="k"><i></i>KICK</div><div id="px"></div><div id="pill"></div>
<svg id="sp" viewBox="0 0 380 56"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="COL" stop-opacity=".35"/><stop offset="1" stop-color="COL" stop-opacity="0"/></linearGradient></defs>
<path id="ghost" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.5" stroke-linejoin="round"/><path id="area" fill="url(#g)"/><path id="ln" fill="none" stroke="COL" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
<circle id="halo" r="9" fill="COL" opacity=".3"/><circle id="dot" r="5" fill="#fff"/></svg>
CALC</div>
<script>
const D = DATA;
const lo = Math.min(...D.close), hi = Math.max(...D.close), n = D.close.length;
const X = i => 6 + i * (368 / (n - 1)), Y = v => 6 + (hi - v) / ((hi - lo) || 1) * 44;
let gp = ''; for (let k = 0; k < n; k++) gp += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(D.close[k]).toFixed(1);
document.getElementById('ghost').setAttribute('d', gp);
const fmt = (v, d) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
window.setT = (p, pulse) => {
  const f = Math.min(n - 1, p * (n - 1)), i = Math.floor(f), r = f - i;
  const v = i + 1 < n ? D.close[i] + (D.close[i + 1] - D.close[i]) * r : D.close[n - 1];
  let path = '';
  for (let k = 0; k <= i; k++) path += (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(D.close[k]).toFixed(1);
  path += 'L' + X(f).toFixed(1) + ' ' + Y(v).toFixed(1);
  document.getElementById('ln').setAttribute('d', path);
  document.getElementById('area').setAttribute('d', path + `L${X(f).toFixed(1)} 56L6 56Z`);
  for (const id of ['dot', 'halo']) { const c = document.getElementById(id); c.setAttribute('cx', X(f)); c.setAttribute('cy', Y(v)); }
  document.getElementById('halo').setAttribute('r', 7 + 6 * pulse);
  document.getElementById('px').textContent = '$' + fmt(v, D.dec);
  const ch = (v / D.open24 - 1) * 100, pill = document.getElementById('pill');
  pill.textContent = (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%  24H';
  pill.style.background = ch >= 0 ? '#2DBD85' : '#F6465D';
  const c = document.getElementById('cv'); if (c) c.textContent = '$' + fmt(v * D.mult / 1e9, 2) + 'B';
};
</script></body></html>"""

JS = r"""
const { chromium } = require('playwright');
(async () => {
  const [,, html, out, nFrames, fps] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: BANDH }, deviceScaleFactor: 1 });
  await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  for (let k = 0; k < +nFrames; k++) {
    const prog = k / (+nFrames - 1), pulse = 0.5 + 0.5 * Math.sin(k / +fps * Math.PI * 2 / 1.2);
    await p.evaluate(([a, c]) => window.setT(a, c), [prog, pulse]);
    await p.screenshot({ path: `${out}/t${String(k).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await b.close();
})();
"""


def load(cfg, here):
    """Frozen snapshot next to clip.json, fetched on the first build (delete ticker-data.json to refresh)."""
    snap_path = os.path.join(here, os.path.basename(cfg.get("data", "ticker-data.json")))
    if os.path.exists(snap_path):
        return json.load(open(snap_path))
    snap = snapshot(cfg["pair"], cfg.get("window_min", 240))
    json.dump(snap, open(snap_path, "w"), indent=0)
    return snap


def short_usd(v):
    """$84.5K / $1.25M / $182.40 for the 'price when they said it' chip."""
    if v >= 1e6:
        return f"${v / 1e6:,.2f}M"
    if v >= 1e4:
        return f"${v / 1e3:,.1f}K"
    return f"${v:,.2f}"


def render(cfg, dur, tmp, here):
    """Render the band frames into tmp/ticker/; returns (frame pattern, fps, band height, snapshot)."""
    snap = load(cfg, here)
    hours = round(len(snap["close"]) / 60, 1)
    span = f"LAST {int(hours) if hours == int(hours) else hours}H" if hours >= 1 else f"LAST {len(snap['close'])} MIN"
    last = snap["close"][-1]
    dec = 2 if last >= 10 else 4
    col = "#2DBD85" if snap["close"][-1] >= snap["close"][0] else "#F6465D"
    data = dict(close=snap["close"], open24=snap["open24"], dec=dec, mult=(cfg.get("calc") or {}).get("mult", 0))
    calc = ""
    if cfg.get("calc"):
        calc = f'<div id="calc"><span class="l">{cfg["calc"]["label"]}</span><span class="v" id="cv"></span></div>'
    band_h = BAND_H if calc else ROW_H
    kick = f'{cfg.get("cashtag", "$" + snap["pair"].split("_")[0].upper())} · HOTCOIN · {span}'
    page = (PAGE.replace("BANDH", str(band_h)).replace("KICK", kick).replace("COL", col).replace("CALC", calc)
            .replace("DATA", json.dumps(data)))
    logo = cfg.get("logo")
    if logo:
        page = page.replace('<div id="logo"></div>', f'<div id="logo" style="background-image:url({logo})"></div>')
    d = os.path.join(tmp, "ticker"); os.makedirs(d, exist_ok=True)
    open(f"{d}/t.html", "w").write(page)
    open(f"{d}/t.js", "w").write(JS.replace("BANDH", str(band_h)))
    n = max(2, int(round(dur * FPS)))
    env = dict(os.environ, NODE_PATH=subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip())
    subprocess.run(["node", f"{d}/t.js", f"{d}/t.html", d, str(n), str(FPS)], check=True, env=env)
    return f"{d}/t%04d.jpg", FPS, band_h, snap
