#!/usr/bin/env python3
"""CHART LESSON data step: fresh candles + indicators for one lesson spec, with a second-source check.

usage: python3 ig-news/chartlesson/fetch_data.py <lesson.json> [out.json]

Source 1: HOTCOIN public market data (ig-news/tools/hotcoin_price.py, owner rule Dec 5 2026), pair "asset.hotcoin"
  (default derived from asset.symbol, e.g. BTCUSDT -> btc_usdt). Hotcoin day bars open 00:00 UTC+8, month bars on the
  1st, WEEK bars on Saturday 00:00 UTC+8: labels are those UTC+8 open dates, and a mark date resolves to the first bar
  on or after it. Public text may say "Hotcoin price".
Fallback (only when Hotcoin does not list the pair or its history does not reach the start): Binance public klines.
  That data is INTERNAL ONLY: public text (video, captions, first comment) then names no price source at all.
  Older history can be prepended from history/<SYMBOL>_<interval>_pre.json ([[label, close], ...]); it is used only
  to warm up indicators, never drawn.
Check: Yahoo Finance chart API ("asset.yahoo", e.g. BTC-USD) for the same bars, plus CoinGecko daily
  ("asset.coingecko", e.g. bitcoin) for the last close; differences over 1.5% are flagged. Keep the check and the
  source in the post log only, never in public text.

Indicators ("indicators" and "panel" in the spec, each with an "id"):
  {"id": "ma", "type": "sma", "period": 50}   simple average of closes
  {"id": "e21", "type": "ema", "period": 21}  exponential average of closes
  {"id": "rsi", "type": "rsi", "period": 14}  Wilder RSI
  {"id": "dd", "type": "drawdown"}            close vs the highest high so far, in %
  {"id": "vol", "type": "volume"}             raw volume (base asset)
Output JSON: {"asset", "interval", "rows": [[label, o, h, l, c, v], ...] (from spec "start"), "series": {id: [...]},
  "last_final": index of the last complete bar, "fetched", "check": {...}}.
"""
import json, os, sys, time, urllib.request, datetime as dt

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'tools'))
import hotcoin_price  # noqa: E402
UA = {'User-Agent': 'Mozilla/5.0 (chartlesson data step)'}
BIN = 'https://data-api.binance.vision/api/v3/klines'
MS = {'1d': 86400000, '1w': 7 * 86400000}


def get(url, tries=3):
    for k in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40))
        except Exception as e:  # noqa
            if k == tries - 1:
                raise
            time.sleep(2 + 3 * k)


def label(ms, interval):
    d = dt.datetime.fromtimestamp(ms / 1000, dt.UTC)
    return d.strftime('%Y-%m') if interval == '1M' else d.strftime('%Y-%m-%d')


def binance(symbol, interval, start_label):
    y, m = int(start_label[:4]), int(start_label[5:7])
    d = int(start_label[8:10]) if len(start_label) > 7 else 1
    t0 = int(dt.datetime(y, m, d, tzinfo=dt.UTC).timestamp() * 1000)
    out = []
    while True:
        k = get(f'{BIN}?symbol={symbol}&interval={interval}&startTime={t0}&limit=1000')
        if not k:
            break
        out += k
        if len(k) < 1000:
            break
        t0 = k[-1][0] + 1
    now = time.time() * 1000
    rows = [[label(x[0], interval), float(x[1]), float(x[2]), float(x[3]), float(x[4]), float(x[5])] for x in out]
    partial = bool(out) and out[-1][6] > now        # close time in the future = bar still open
    return rows, partial


def sma(c, n):
    return [None if i + 1 < n else sum(c[i + 1 - n:i + 1]) / n for i in range(len(c))]


def ema(c, n):
    out, e, a = [], None, 2 / (n + 1)
    for i, x in enumerate(c):
        if i + 1 < n:
            out.append(None); continue
        e = sum(c[:n]) / n if e is None else x * a + e * (1 - a)
        out.append(e)
    return out


def rsi(c, n=14):
    out = [None] * len(c)
    if len(c) <= n:
        return out
    g = [max(0, c[i] - c[i - 1]) for i in range(1, len(c))]
    l = [max(0, c[i - 1] - c[i]) for i in range(1, len(c))]
    ag, al = sum(g[:n]) / n, sum(l[:n]) / n
    for i in range(n, len(c)):
        if i > n:
            ag = (ag * (n - 1) + g[i - 1]) / n; al = (al * (n - 1) + l[i - 1]) / n
        out[i] = 100.0 if al == 0 else 100 - 100 / (1 + ag / al)
    return out


def compute(ind, closes, highs, vols):
    t = ind['type']
    if t == 'sma': return sma(closes, ind['period'])
    if t == 'ema': return ema(closes, ind['period'])
    if t == 'rsi': return rsi(closes, ind.get('period', 14))
    if t == 'volume': return vols
    if t == 'drawdown':
        out, mx = [], 0
        for h, c in zip(highs, closes):
            mx = max(mx, h); out.append((c / mx - 1) * 100)
        return out
    raise SystemExit(f'unknown indicator type {t}')


def yahoo(sym, interval, start_label):
    iv = {'1M': '1mo', '1w': '1wk', '1d': '1d'}[interval]
    y, m = int(start_label[:4]), int(start_label[5:7])
    p1 = int(dt.datetime(y, m, 1, tzinfo=dt.UTC).timestamp())
    r = get(f'https://query1.finance.yahoo.com/v8/finance/chart/{sym}?period1={p1}&period2={int(time.time())}&interval={iv}')['chart']['result'][0]
    q = r['indicators']['quote'][0]
    out = {}
    for i, ts in enumerate(r['timestamp']):
        if q['close'][i] is None: continue
        out[label(ts * 1000, interval)] = (q['high'][i], q['low'][i], q['close'][i])
    return out


def fetch(spec):
    a, iv = spec['asset'], spec['interval']
    inds = list(spec.get('indicators', [])) + ([spec['panel']] if spec.get('panel') else [])
    warm = max([i.get('period', 1) for i in inds] + [1]) + 2
    # start fetching early enough to warm up the indicators
    s = spec['start']
    if iv == '1M':
        y, m = int(s[:4]), int(s[5:7]); t = y * 12 + m - 1 - warm; fs = f'{t // 12}-{t % 12 + 1:02d}'
    else:
        d0 = dt.date.fromisoformat(s) - dt.timedelta(days=warm * (7 if iv == '1w' else 1)); fs = d0.isoformat()
    src = None
    try:
        hp = a.get('hotcoin') or hotcoin_price.pair(a['symbol'])
        rows, partial = hotcoin_price.klines(hp, iv)
        if rows and rows[0][0] <= fs:
            src = f"Hotcoin {hp} {iv} (api.hotcoinfin.com)"
            rows = [r for r in rows if r[0] >= fs] or rows
        else:
            print(f"Hotcoin {hp} {iv} history starts {rows[0][0] if rows else '-'}, need {s}: falling back (internal only, name NO source in public text)")
    except (Exception, SystemExit) as e:  # noqa
        print(f'Hotcoin klines failed ({str(e)[:80]}): falling back (internal only, name NO source in public text)')
    if src is None:
        rows, partial = binance(a['symbol'], iv, max(fs, '2017-01-01' if iv != '1M' else '2017-01'))
        src = f"Binance {a['symbol']} {iv} (data-api.binance.vision; INTERNAL ONLY, public text names no source)"
    pre_path = os.path.join(HERE, 'history', f"{a['symbol']}_{iv}_pre.json")
    pre = []
    if os.path.exists(pre_path):
        first = rows[0][0]
        pre = [[t, c, c, c, c, 0.0] for t, c in json.load(open(pre_path))['closes'] if t < first]
    allrows = pre + rows
    closes = [r[4] for r in allrows]; highs = [r[2] for r in allrows]; vols = [r[5] for r in allrows]
    series_all = {i['id']: compute(i, closes, highs, vols) for i in inds}
    k0 = next(i for i, r in enumerate(allrows) if r[0] >= s)
    shown = allrows[k0:]
    series = {k: [None if v is None else round(v, 6) for v in vals[k0:]] for k, vals in series_all.items()}
    last_final = len(shown) - (2 if partial else 1)
    data = {'asset': a, 'interval': iv, 'rows': [[r[0]] + [round(x, 8) for x in r[1:]] for r in shown], 'series': series,
            'last_final': last_final, 'partial': partial, 'fetched': dt.datetime.now(dt.UTC).isoformat(timespec='seconds'),
            'source': src + (f"; before {rows[0][0]}: {os.path.basename(pre_path)}" if pre else '')}
    data['check'] = check(spec, data, allrows, series_all)
    return data


def check(spec, data, allrows, series_all):
    a, iv = spec['asset'], spec['interval']
    lf = data['rows'][data['last_final']]
    hot = data['source'].startswith('Hotcoin')
    res = {'bar': lf[0], 'source': data['source'].split(' (')[0], 'src_close': lf[4]}
    try:
        if a.get('yahoo'):
            y = yahoo(a['yahoo'], iv, allrows[0][0][:7])
            if lf[0] in y:
                res['yahoo_close'] = round(y[lf[0]][2], 2)
            for ind in spec.get('indicators', []):
                if ind['type'] in ('sma', 'ema'):
                    keys = sorted(k for k in y if k <= lf[0])
                    yc = [y[k][2] for k in keys]
                    if len(yc) >= ind['period']:
                        v = compute(ind, yc, yc, yc)[-1]
                        res[f"yahoo_{ind['id']}"] = round(v, 2)
                        res[f"src_{ind['id']}"] = round(series_all[ind['id']][len(allrows) - len(data['rows']) + data['last_final']], 2)
    except Exception as e:  # noqa
        res['yahoo_error'] = str(e)[:120]
    try:
        if a.get('coingecko') and iv in ('1M', '1w', '1d'):
            # Hotcoin bars close at 00:00 UTC+8 (16:00 UTC): use CoinGecko's hourly points (days <= 90) for those
            q = 'days=85' if hot and iv != '1M' else 'days=120&interval=daily'
            g = get(f"https://api.coingecko.com/api/v3/coins/{a['coingecko']}/market_chart?vs_currency=usd&{q}")['prices']
            # CoinGecko's daily point at 00:00 UTC of day D+1 ~ the close of day D
            end = {'1M': None, '1w': 7, '1d': 1}[iv]
            if iv == '1M':
                y, m = int(lf[0][:4]), int(lf[0][5:7]); nxt = dt.datetime(y + (m == 12), m % 12 + 1, 1, tzinfo=dt.UTC)
            else:
                nxt = dt.datetime.fromisoformat(lf[0]).replace(tzinfo=hotcoin_price.UTC8 if hot else dt.UTC) + dt.timedelta(days=end)
            pts = [p for p in g if abs(p[0] / 1000 - nxt.timestamp()) < (1 if hot and iv != '1M' else 6) * 3600]
            if pts: res['coingecko_close'] = round(pts[0][1], 2)
    except Exception as e:  # noqa
        res['coingecko_error'] = str(e)[:120]
    flags = []
    for k, v in list(res.items()):
        if k.startswith(('yahoo_', 'coingecko_')) and isinstance(v, (int, float)):
            base = res['src_close'] if k.endswith('_close') else res.get('src_' + k.split('_', 1)[1])
            if base and abs(v / base - 1) > 0.015: flags.append(f"{k} {v} vs {res['source']} {base}")
    res['flags'] = flags
    return res


if __name__ == '__main__':
    spec = json.load(open(sys.argv[1]))
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'public', 'data.json')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    d = fetch(spec)
    json.dump(d, open(out, 'w'))
    print(f"{len(d['rows'])} bars {d['rows'][0][0]} .. {d['rows'][-1][0]} (last complete {d['rows'][d['last_final']][0]}), partial={d['partial']}")
    print('check:', json.dumps(d['check']))
