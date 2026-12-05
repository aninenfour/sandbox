#!/usr/bin/env python3
"""Hotcoin public market data: the FIRST source for every crypto price and chart (owner rule, Dec 5 2026).

Public text may then say "Hotcoin price" / "on Hotcoin". If a number does NOT come from here, public text names
no price source at all (never another exchange, never label another exchange's data as Hotcoin).

Endpoints (no key, checked Dec 5 2026):
  ticker : https://api.hotcoinfin.com/v1/market/ticker            all pairs (357), 24h open/high/low/last/change
           https://api.hotcoinfin.com/v1/market/ticker?symbol=btc_usdt
  klines : https://api.hotcoinfin.com/v1/ticker?symbol=btc_usdt&step=<seconds>
           rows [open_ms, open, high, low, close, base_vol, quote_vol], oldest first, newest bar still open.
           Up to ~500 bars, no paging (startTime/endTime are ignored): 1m ~8 h, 1h ~21 days, 4h ~83 days,
           1d ~500 days, 1w back to Apr 2019, 1M back to May 2019.
           Day bars open at 00:00 UTC+8, month bars on the 1st 00:00 UTC+8, WEEK bars on Saturday 00:00 UTC+8
           (not Monday). Labels below are the bar's open date in UTC+8.
  Pairs are lowercase base_quote: btc_usdt, eth_usdt, sol_usdt, xaut_usdt; tokenised stocks end in b:
  mstrb_usdt, coinb_usdt, nvdab_usdt, tslab_usdt, aaplb_usdt.

usage:
  python3 ig-news/tools/hotcoin_price.py ticker btc eth sol        last / 24h change / high / low
  python3 ig-news/tools/hotcoin_price.py klines btc 1d [N]          last N bars (default 10)
  python3 ig-news/tools/hotcoin_price.py pairs [filter]             listed pairs
"""
import datetime as dt
import json
import sys
import time
import urllib.request

BASE = 'https://api.hotcoinfin.com'
UA = {'User-Agent': 'Mozilla/5.0 (hotcoin desk price helper)'}
STEP = {'1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400, '1d': 86400, '1w': 604800,
        '1M': 2592000}
UTC8 = dt.timezone(dt.timedelta(hours=8))


def _get(url, tries=3):
    for k in range(tries):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except Exception:  # noqa
            if k == tries - 1:
                raise
            time.sleep(2 + 3 * k)


def pair(sym, quote='usdt'):
    """'BTC' / '$BTC' / 'btc_usdt' / 'BTCUSDT' -> 'btc_usdt'."""
    s = sym.lower().lstrip('$')
    if '_' in s:
        return s
    for q in ('usdt', 'usdc'):
        if s.endswith(q) and len(s) > len(q):
            return f'{s[:-len(q)]}_{q}'
    return f'{s}_{quote}'


def tickers():
    """{pair: {last, open, high, low, change_pct, vol, ts}} for every listed pair."""
    out = {}
    for t in _get(f'{BASE}/v1/market/ticker')['ticker']:
        out[t['symbol']] = {'last': float(t['last']), 'open': float(t['open']), 'high': float(t['high']),
                            'low': float(t['low']), 'change_pct': float(t['change']), 'vol': float(t['vol']),
                            'ts': int(t['ts'])}
    return out


def ticker(sym):
    p = pair(sym)
    d = _get(f'{BASE}/v1/market/ticker?symbol={p}')
    rows = [t for blk in d.get('ticker', []) for t in (blk.get('ticker') or [blk])]
    t = next((t for t in rows if t.get('symbol') == p), None)
    if not t:
        raise SystemExit(f'hotcoin: no ticker for {p}')
    return {'pair': p, 'last': float(t['last']), 'open': float(t['open']), 'high': float(t['high']),
            'low': float(t['low']), 'change_pct': float(t['change']), 'vol': float(t['vol']), 'ts': int(t['ts'])}


def label(ms, interval):
    d = dt.datetime.fromtimestamp(ms / 1000, UTC8)
    if interval == '1M':
        return d.strftime('%Y-%m')
    if interval in ('1d', '1w'):
        return d.strftime('%Y-%m-%d')
    return d.strftime('%Y-%m-%d %H:%M')


def klines(sym, interval='1d'):
    """[[label_utc8, o, h, l, c, v], ...] oldest first, and partial (True if the last bar is still open)."""
    p = pair(sym)
    d = _get(f'{BASE}/v1/ticker?symbol={p}&step={STEP[interval]}')
    if d.get('code') != 200 or not d.get('data'):
        raise SystemExit(f"hotcoin: no klines for {p} {interval}: {d.get('msg')}")
    raw = d['data']
    rows = [[label(int(r[0]), interval)] + [float(x) for x in r[1:6]] for r in raw]
    last_open = int(raw[-1][0]) / 1000
    if interval == '1M':
        o = dt.datetime.fromtimestamp(last_open, UTC8)
        nxt = o.replace(year=o.year + (o.month == 12), month=o.month % 12 + 1).timestamp()
    else:
        nxt = last_open + STEP[interval]
    return rows, nxt > time.time()


def _main(a):
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    cmd = a[0]
    if cmd == 'ticker':
        for s in a[1:] or ['btc']:
            t = ticker(s)
            print(f"{t['pair']}: last {t['last']:,.2f}  24h {t['change_pct']:+.2f}%  high {t['high']:,.2f}  "
                  f"low {t['low']:,.2f}  (Hotcoin price, {dt.datetime.fromtimestamp(t['ts'] / 1000, UTC8):%b %d %H:%M} UTC+8)")
    elif cmd == 'klines':
        iv = a[2] if len(a) > 2 else '1d'
        n = int(a[3]) if len(a) > 3 else 10
        rows, partial = klines(a[1], iv)
        for r in rows[-n:]:
            print(r[0], *[f'{x:,.2f}' for x in r[1:5]])
        print(f'{len(rows)} bars, last bar still open: {partial}')
    elif cmd == 'pairs':
        f = a[1].lower() if len(a) > 1 else ''
        print(' '.join(sorted(p for p in tickers() if f in p)))
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    _main(sys.argv[1:])
