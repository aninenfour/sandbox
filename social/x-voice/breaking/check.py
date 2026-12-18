#!/usr/bin/env python3
"""Hourly BREAKING pre-filter for Hotcoin X (main account, "Hotcoin 🟩").

Cheap first stage. It gathers fresh headlines and hard price moves, groups the same story across
outlets, drops what we must never post, and prints a ranked candidate list as JSON. A Claude run
(see RUNBOOK.md) then judges the top candidate, verifies it, writes the post and checks the caps.

No API keys. Sources (all public, tested Dec 16 2026 from the cloud container):
  - RSS: Cointelegraph, The Block, Decrypt, CoinDesk (429s sometimes, retried once),
    Federal Reserve press releases, SEC press releases, Google News search RSS (last 2 h).
  - Prices: Binance public market data (data-api.binance.vision) 1 h candles, cross-checked with the
    Hotcoin ticker (api.hotcoinfin.com/v1/market/ticker) for the price we quote.
  - Hotcoin's own announcements page (new listings, new futures, events), parsed from the HTML list.

Usage:
  python3 -I check.py                    # candidates as JSON on stdout
  python3 -I check.py --since-min 120    # widen the freshness window (default 75 min)
  python3 -I check.py --pretty           # human-readable table
"""
import argparse
import datetime as dt
import email.utils
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

UA = "Mozilla/5.0 (compatible; news-check/1.0)"
NOW = dt.datetime.now(dt.timezone.utc)

FEEDS = {
    "Cointelegraph": "https://cointelegraph.com/rss",
    "The Block": "https://www.theblock.co/rss.xml",
    "Decrypt": "https://decrypt.co/feed",
    "CoinDesk": "https://www.coindesk.com/arc/outboundfeeds/rss/",
    "Federal Reserve": "https://www.federalreserve.gov/feeds/press_all.xml",
    "SEC": "https://www.sec.gov/news/pressreleases.rss",
}
GNEWS_QUERIES = [
    "bitcoin", "crypto", "ethereum", "Federal Reserve rate", "Bank of England rates", "ECB rate decision", "Bank of Japan rate", "stablecoin",
    "SEC crypto", "crypto ETF", "Nvidia stock", "gold price record",
]
WATCH = ["BTCUSDT", "ETHUSDT", "SOLUSDT", "XRPUSDT", "BNBUSDT", "DOGEUSDT"]
WATCH_NAMES = {"BTCUSDT": "BTC", "ETHUSDT": "ETH", "SOLUSDT": "SOL", "XRPUSDT": "XRP",
               "BNBUSDT": "BNB", "DOGEUSDT": "DOGE"}
MOVE_1H = {"BTCUSDT": 2.5, "ETHUSDT": 3.5}   # % in the last 60 min that counts as breaking
MOVE_1H_DEFAULT = 5.0

# Competitor exchanges: never named in Hotcoin copy (CLAUDE.md). A story that is only about one of
# them is dropped; a story that mentions one in passing is flagged so the writer leaves it out.
COMPETITORS = [
    "binance", "okx", "bybit", "bitget", "gate.io", "gate ", "mexc", "kucoin", "htx", "huobi",
    "coinbase", "kraken", "crypto.com", "bitfinex", "upbit", "bithumb", "lbank", "bingx", "weex",
    "bitmart", "robinhood", "hyperliquid", "deribit",
]
# Never BREAKING: opinion, previews, price predictions, sponsored, recaps, rumours.
SOFT = re.compile(
    r"\b(could|may|might|analyst|analysts|predict|prediction|forecast|price analysis|why |how to|"
    r"what is|explained|guide|opinion|op-ed|podcast|interview|weekly|recap|roundup|this week|"
    r"sponsored|press release|rumou?r|reportedly considering|eyes|set to|poised|here['’]?s|watch:|"
    r"update for|evening update|morning update|bonus code|sign-up|promo code|odds|live:|live updates|"
    r"\?$)", re.I)
# A rate decision by a big central bank always goes to the top (missed BoE Dec 17, BoJ buried Dec 18).
CB_DECISION = re.compile(r"\b(Fed|FOMC|Federal Reserve|ECB|European Central Bank|Bank of England|BoE|Bank of Japan|BOJ|PBOC|People's Bank of China)\b"
                         r".{0,40}\b(raises|hikes|cuts|holds|leaves|keeps|lifts|lowers)\b", re.I)
HARD = re.compile(
    r"\b(approves?|approved|rejects?|cuts?|hikes?|raises?|holds? rates|rate decision|signs?|signed|"
    r"bans?|banned|launch(es|ed)?|lists?|listed|delists?|hack(ed)?|exploit(ed)?|drained|stolen|"
    r"files?|filed|charges?|charged|sues?|sued|arrest(ed)?|halts?|halted|seize[sd]?|"
    r"buys?|bought|acquires?|acquired|record|all-time high|ath|plunges?|plunged|surges?|surged|"
    r"crash(es|ed)?|liquidat\w+|outflows?|inflows?|bankrupt\w*|default\w*|resigns?|fired|"
    r"wins?|passes|passed|votes?|ruling|rules|orders?|cpi|jobs report|payrolls|fomc|etf)\b", re.I)
BIG = re.compile(
    r"\b(fed|federal reserve|powell|sec|treasury|white house|congress|senate|ecb|boj|pboc|"
    r"blackrock|strategy|saylor|tether|circle|usdt|usdc|nvidia|tesla|apple|microsoft|"
    r"jpmorgan|goldman|visa|mastercard|paypal|etf|bitcoin|ethereum|imf|g7|china|japan|"
    r"nasdaq|s&p|dow|gold|oil)\b", re.I)
POLITICS = re.compile(r"\b(trump|biden|harris|vance|democrat|republican|election|campaign|"
                      r"maga|gop|putin|zelensky|netanyahu|xi jinping|war|missile|strike[sd]?)\b", re.I)
DROP = re.compile(r"\b(killed|dies|died|death|murder|suicide|kidnap|shooting|assault)\b", re.I)


def fetch(url, tries=2, timeout=15):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            err = e
            time.sleep(2 + i * 3)
    print(f"warn: {url} -> {err}", file=sys.stderr)
    return None


def parse_date(s):
    if not s:
        return None
    try:
        d = email.utils.parsedate_to_datetime(s)
    except Exception:  # noqa: BLE001
        try:
            d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:  # noqa: BLE001
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=dt.timezone.utc)
    return d.astimezone(dt.timezone.utc)


def rss_items(name, url):
    raw = fetch(url)
    if not raw:
        return []
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        return []
    out = []
    ns = {"a": "http://www.w3.org/2005/Atom"}
    for it in root.iter("item"):
        title = html.unescape((it.findtext("title") or "").strip())
        src = it.find("source")
        outlet = src.text.strip() if src is not None and src.text else name
        if name.startswith("Google") and " - " in title:
            title, outlet = title.rsplit(" - ", 1)
        out.append({"title": title, "url": (it.findtext("link") or "").strip(),
                    "outlet": outlet, "at": parse_date(it.findtext("pubDate"))})
    for it in root.findall("a:entry", ns):
        link = it.find("a:link", ns)
        out.append({"title": html.unescape((it.findtext("a:title", namespaces=ns) or "").strip()),
                    "url": link.get("href") if link is not None else "", "outlet": name,
                    "at": parse_date(it.findtext("a:updated", namespaces=ns))})
    return out


def news(since_min):
    items = []
    for name, url in FEEDS.items():
        items += rss_items(name, url)
    for q in GNEWS_QUERIES:
        url = ("https://news.google.com/rss/search?q=" + urllib.parse.quote(q + " when:2h")
               + "&hl=en-US&gl=US&ceid=US:en")
        items += rss_items("Google News", url)
    cutoff = NOW - dt.timedelta(minutes=since_min)
    return [i for i in items if i["title"] and i["at"] and i["at"] >= cutoff]


WORD = re.compile(r"[a-z0-9$]{3,}")
STOP = set("the and for with from that this into over after amid says said new its are has have will "
           "than more just today report reports first".split())


def tokens(t):
    return {w for w in WORD.findall(t.lower()) if w not in STOP}


def cluster(items):
    groups = []
    for it in sorted(items, key=lambda x: x["at"], reverse=True):
        tk = tokens(it["title"])
        for g in groups:
            # compare with the story's first headline only, so clusters can't snowball
            inter = len(tk & g["tokens"])
            if inter >= 3 and inter / max(1, min(len(tk), len(g["tokens"]))) >= 0.5:
                g["items"].append(it)
                break
        else:
            groups.append({"tokens": set(tk), "items": [it]})
    return groups


def score(g):
    titles = " | ".join(i["title"] for i in g["items"])
    outlets = sorted({i["outlet"] for i in g["items"]})
    lead = g["items"][-1]  # earliest
    s, why, flags = 0, [], []
    if HARD.search(titles):
        s += 3; why.append("hard verb")
    if BIG.search(titles):
        s += 2; why.append("big name/market")
    if CB_DECISION.search(titles):
        first = min((i["at"] for i in g["items"] if i.get("at")), default=None)
        if first and (NOW - first).total_seconds() > 3 * 3600:
            s -= 3; flags.append("old central bank decision (first report over 3 h ago)")
        else:
            s += 4; why.append("central bank decision")
    if re.search(r"\$\s?\d|\d+(\.\d+)?\s?(%|bn|billion|million|m\b|k\b)", titles, re.I):
        s += 1; why.append("has a number")
    s += min(len(outlets), 4) - 1
    if len(outlets) >= 2:
        why.append(f"{len(outlets)} outlets")
    if SOFT.search(lead["title"]):
        s -= 4; flags.append("soft/opinion wording")
    low = titles.lower()
    comp = [c.strip() for c in COMPETITORS if c in low]
    if comp:
        flags.append("names competitor: " + ", ".join(sorted(set(comp))))
        s -= 2
    if POLITICS.search(titles):
        flags.append("political: data only, no side")
    if DROP.search(titles):
        flags.append("violence/death: never post")
        s -= 10
    age = int((NOW - lead["at"]).total_seconds() // 60)
    return {
        "kind": "news", "score": s, "headline": lead["title"], "age_min": age,
        "outlets": outlets, "why": why, "flags": flags,
        "links": [{"outlet": i["outlet"], "title": i["title"], "url": i["url"],
                   "at": i["at"].isoformat()} for i in g["items"][:6]],
    }


def price_moves():
    out = []
    for sym in WATCH:
        raw = fetch(f"https://data-api.binance.vision/api/v3/klines?symbol={sym}&interval=5m&limit=13")
        if not raw:
            continue
        k = json.loads(raw)
        if len(k) < 13:
            continue
        o, c = float(k[0][1]), float(k[-1][4])
        hi = max(float(x[2]) for x in k)
        lo = min(float(x[3]) for x in k)
        pct = (c - o) / o * 100
        lim = MOVE_1H.get(sym, MOVE_1H_DEFAULT)
        if abs(pct) >= lim:
            out.append({"kind": "price", "score": 6 + int(abs(pct) // lim),
                        "headline": f"${WATCH_NAMES[sym]} {'+' if pct > 0 else ''}{pct:.1f}% in the last hour",
                        "age_min": 0, "outlets": ["market data"], "why": [f">= {lim}% in 60 min"],
                        "flags": ["find the cause before posting; if none is confirmed, post the move only"],
                        "data": {"symbol": sym, "open_1h": o, "last": c, "high_1h": hi, "low_1h": lo,
                                 "pct_1h": round(pct, 2)}})
    return out


def hotcoin_prices(symbols):
    raw = fetch("https://api.hotcoinfin.com/v1/market/ticker")
    if not raw:
        return {}
    try:
        data = json.loads(raw)
    except ValueError:
        return {}
    rows = data.get("ticker") or data.get("data") or []
    want = {s.lower() for s in symbols}
    out = {}
    for r in rows if isinstance(rows, list) else []:
        sym = str(r.get("symbol", "")).lower()
        if sym in want:
            out[sym] = {"last": r.get("last") or r.get("close"), "change": r.get("change")}
    return out


def hotcoin_announcements(since_min):
    raw = fetch("https://www.hotcoin.com/en_US/announcement/")
    if not raw:
        return []
    s = raw.decode("utf8", "ignore")
    rows = re.findall(r'href="(/en_US/announcement/[^"]+/)"><div>([^<]+)</div><div>(\d{4}-\d\d-\d\d \d\d:\d\d)</div>', s)
    out = []
    cutoff = NOW - dt.timedelta(minutes=since_min)
    for href, title, when in rows:
        at = dt.datetime.strptime(when, "%Y-%m-%d %H:%M").replace(
            tzinfo=dt.timezone(dt.timedelta(hours=8))).astimezone(dt.timezone.utc)
        if at < cutoff:
            continue
        title = html.unescape(title)
        big = re.search(r"\b(list|listing|launch|new|campaign|airdrop|reward|ronaldinho|partner)", title, re.I)
        out.append({"kind": "hotcoin", "score": 7 if big else 2, "headline": title,
                    "age_min": int((NOW - at).total_seconds() // 60), "outlets": ["Hotcoin"],
                    "why": ["our own announcement"], "flags": [] if big else ["routine notice: usually skip"],
                    "links": [{"outlet": "Hotcoin", "title": title,
                               "url": "https://www.hotcoin.com" + href, "at": at.isoformat()}]})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--since-min", type=int, default=75)
    ap.add_argument("--pretty", action="store_true")
    ap.add_argument("--top", type=int, default=8)
    a = ap.parse_args()

    cands = [score(g) for g in cluster(news(a.since_min))]
    cands += price_moves()
    cands += hotcoin_announcements(max(a.since_min, 90))
    cands = [c for c in cands if c["score"] > 0]
    cands.sort(key=lambda c: (c["score"], -c["age_min"]), reverse=True)
    hc = hotcoin_prices(["btc_usdt", "eth_usdt", "sol_usdt", "xrp_usdt"])
    out = {"checked_at_utc": NOW.isoformat(timespec="seconds"),
           "checked_at_beijing": NOW.astimezone(dt.timezone(dt.timedelta(hours=8))).strftime("%Y-%m-%d %H:%M"),
           "window_min": a.since_min, "hotcoin_prices": hc, "candidates": cands[: a.top]}
    if a.pretty:
        print(f"checked {out['checked_at_beijing']} Beijing, window {a.since_min} min")
        for c in out["candidates"]:
            print(f"[{c['score']:>2}] {c['kind']:<7} {c['age_min']:>3}m  {c['headline'][:110]}")
            print(f"       outlets: {', '.join(c['outlets'])}  why: {', '.join(c['why'])}"
                  + (f"  FLAGS: {'; '.join(c['flags'])}" if c['flags'] else ""))
        print("hotcoin:", json.dumps(hc))
    else:
        print(json.dumps(out, indent=1, default=str))


if __name__ == "__main__":
    main()
