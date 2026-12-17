#!/usr/bin/env python3
"""Daily 18:30 trader data post: data fetcher.

Usage: python3 social/trader-data/fetch.py <type> [--date YYYY-MM-DD]
Types: funding | stables | fear | oi | trending   (see rota.json for the weekday plan)
Writes social/trader-data/data/<date>-<type>.json with every number, its source URL and the fetch time.
Every run also saves an open interest snapshot (snapshots/<date>.json) so the "oi" type can compare days.

Sources (all free, no key, reachable from the cloud, checked 2026-12-17):
- Funding: api.hyperliquid.xyz/info {"type":"predictedFundings"}: current funding rate AND interval (h) per coin for
  three large perp venues. We publish only the cross-venue average, never venue names (no competitor names).
- Open interest: CoinGecko /derivatives/exchanges/<id>?include_tickers=unexpired for four large venues, perpetuals only,
  summed per coin. Venues with self-reported, implausible OI are left out on purpose.
- Stablecoins: DefiLlama stablecoins.llama.fi/stablecoincharts/all (total USD-pegged supply, daily).
- Fear & Greed: api.alternative.me/fng (daily, 0 to 100).
- Trending: CoinGecko /search/trending (most searched coins, last 24h) + /coins/markets for 24h % (never named on
  the graphic or in the caption, Alex Dec 17).
- Coin logos: CoinGecko /coins/markets image. X handles: CoinGecko /coins/<id> links.twitter_screen_name.
"""
import json, os, sys, time, datetime as dt, urllib.request, urllib.error

DIR = os.path.dirname(os.path.abspath(__file__))
CG = 'https://api.coingecko.com/api/v3'
OI_VENUES = ['binance_futures', 'okex_swap', 'bybit', 'hyperliquid']
NO_TAG_OR_SHOW = {'TRUMP', 'MELANIA', 'WLFI', 'USD1'}   # political / person-linked tokens: CLAUDE.md politics rule
BASE_APR = 10.95       # 0.01% per 8h, the default funding most venues charge when nothing is crowded
MIN_OI = 30e6          # funding board only shows markets with at least $30M open interest
TZ8 = dt.timezone(dt.timedelta(hours=8))
# OI snapshots must outlive the cloud container, so they live in the project's shared folder when it exists.
SNAP = '/mnt/project-files/trader-data/snapshots' if os.path.isdir('/mnt/project-files') else f'{DIR}/snapshots'


def get(url, data=None, tries=5):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None,
                                         headers={'User-Agent': 'trader-data/1.0', 'content-type': 'application/json'})
            with urllib.request.urlopen(req, timeout=90) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < tries - 1:
                time.sleep(20 * (i + 1)); continue
            raise
        except Exception:
            if i < tries - 1:
                time.sleep(5); continue
            raise


def now8():
    return dt.datetime.now(TZ8)


def oi_by_coin():
    """Sum perpetual open interest (USD) per base symbol across OI_VENUES. Returns {SYM: {oi, coin_id}}."""
    out = {}
    for v in OI_VENUES:
        d = get(f'{CG}/derivatives/exchanges/{v}?include_tickers=unexpired')
        for t in d.get('tickers', []):
            if t.get('contract_type') != 'perpetual' or not t.get('open_interest_usd'):
                continue
            sym = t['base'].upper()
            o = out.setdefault(sym, {'oi': 0.0, 'coin_id': None})
            o['oi'] += float(t['open_interest_usd'])
            o['coin_id'] = o['coin_id'] or t.get('coin_id')
        time.sleep(4)
    return out


def coin_meta(ids):
    """Logo URL, name and X handle for CoinGecko ids. Logos are downloaded to logos/<id>.png."""
    meta = {}
    if not ids:
        return meta
    mk = get(f'{CG}/coins/markets?vs_currency=usd&ids={",".join(ids)}')
    for m in mk:
        meta[m['id']] = {'name': m['name'], 'image': m['image'], 'price': m['current_price']}
    for cid in ids:
        if cid not in meta:
            continue
        p = f'{DIR}/logos/{cid}.png'
        if not os.path.exists(p):
            req = urllib.request.Request(meta[cid]['image'], headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=60) as r, open(p, 'wb') as f:
                f.write(r.read())
        try:
            c = get(f'{CG}/coins/{cid}?localization=false&tickers=false&market_data=false&community_data=false&developer_data=false')
            meta[cid]['x'] = (c.get('links') or {}).get('twitter_screen_name') or None
        except Exception:
            meta[cid]['x'] = None
        time.sleep(3)
    return meta


def save_snapshot(date, oi):
    os.makedirs(SNAP, exist_ok=True)
    p = f'{SNAP}/{date}.json'
    json.dump({'fetched': now8().isoformat(), 'venues': OI_VENUES,
               'oi': {k: round(v['oi']) for k, v in oi.items()}}, open(p, 'w'))


def t_funding(date):
    pf = get('https://api.hyperliquid.xyz/info', {'type': 'predictedFundings'})
    oi = oi_by_coin()
    save_snapshot(date, oi)
    rows = []
    for coin, venues in pf:
        sym = coin.upper()
        if sym in NO_TAG_OR_SHOW or sym not in oi or oi[sym]['oi'] < MIN_OI or not oi[sym]['coin_id']:
            continue
        aprs, per = [], []
        for _, v in venues:
            if not v or v.get('fundingRate') is None:
                continue
            r, h = float(v['fundingRate']), float(v['fundingIntervalHours'])
            aprs.append(r * (24 / h) * 365 * 100)
            per.append({'rate_pct': r * 100, 'interval_h': h})
        if len(aprs) < 2:          # need at least two venues to call it a market-wide reading
            continue
        rows.append({'sym': sym, 'coin_id': oi[sym]['coin_id'], 'apr': sum(aprs) / len(aprs),
                     'oi': oi[sym]['oi'], 'venues': per})
    rows.sort(key=lambda r: r['apr'])
    shorts = [r for r in rows if r['apr'] < 0][:5]                    # most negative: shorts pay longs
    longs = [r for r in rows if r['apr'] > BASE_APR + 4][-5:][::-1]   # clearly above the default: longs crowded
    ref = {r['sym']: r for r in rows if r['sym'] in ('BTC', 'ETH')}
    meta = coin_meta([r['coin_id'] for r in longs + shorts])
    hc = {t['base'].upper(): t['trade_url'] for t in
          get(f'{CG}/derivatives/exchanges/hotcoin-futures?include_tickers=unexpired').get('tickers', [])
          if t.get('target') == 'USDT' and t.get('trade_url')}
    for r in longs + shorts + list(ref.values()):
        r.update(meta.get(r['coin_id'], {}))
        r['hotcoin_url'] = hc.get(r['sym'])
    return {'type': 'funding', 'date': date, 'fetched': now8().isoformat(), 'min_oi': MIN_OI, 'base_apr': BASE_APR,
            'n_negative': sum(r['apr'] < 0 for r in rows), 'n_crowded_long': sum(r['apr'] > BASE_APR + 4 for r in rows),
            'markets_checked': len(rows), 'longs': longs, 'shorts': shorts, 'ref': ref,
            'sources': ['https://api.hyperliquid.xyz/info predictedFundings',
                        *[f'{CG}/derivatives/exchanges/{v}' for v in OI_VENUES]]}


def t_stables(date):
    d = get('https://stablecoins.llama.fi/stablecoincharts/all')
    pts = [(dt.datetime.fromtimestamp(int(x['date']), dt.timezone.utc).date().isoformat(),
            x['totalCirculatingUSD'].get('peggedUSD', 0)) for x in d]
    last90 = pts[-91:]
    cur, m30 = pts[-1][1], pts[-31][1]
    peak = max(pts, key=lambda p: p[1])
    return {'type': 'stables', 'date': date, 'fetched': now8().isoformat(), 'series': last90,
            'now': cur, 'd30': cur - m30, 'd30_pct': (cur / m30 - 1) * 100, 'peak': peak,
            'sources': ['https://stablecoins.llama.fi/stablecoincharts/all']}


def t_fear(date):
    d = get('https://api.alternative.me/fng/?limit=91')['data']
    pts = [(dt.datetime.fromtimestamp(int(x['timestamp']), dt.timezone.utc).date().isoformat(), int(x['value']),
            x['value_classification']) for x in d][::-1]
    cur = pts[-1]
    streak = 0
    for p in reversed(pts):
        if p[1] <= 25: streak += 1
        else: break
    return {'type': 'fear', 'date': date, 'fetched': now8().isoformat(), 'series': pts,
            'now': cur[1], 'label': cur[2], 'week_ago': pts[-8][1], 'month_ago': pts[-31][1],
            'extreme_fear_streak_days': streak, 'low90': min(pts, key=lambda p: p[1]),
            'sources': ['https://api.alternative.me/fng/?limit=91']}


def t_oi(date):
    oi = oi_by_coin()
    save_snapshot(date, oi)
    prev_date = (dt.date.fromisoformat(date) - dt.timedelta(days=1)).isoformat()
    pp = f'{SNAP}/{prev_date}.json'
    if not os.path.exists(pp):
        sys.exit(f'oi: no snapshot for {prev_date} yet; snapshots start accumulating from the first run')
    prev = json.load(open(pp))['oi']
    rows = []
    for s, v in oi.items():
        if s in prev and prev[s] >= MIN_OI and v['coin_id']:
            rows.append({'sym': s, 'coin_id': v['coin_id'], 'oi': v['oi'], 'prev': prev[s],
                         'chg_pct': (v['oi'] / prev[s] - 1) * 100})
    rows.sort(key=lambda r: -r['chg_pct'])
    up, down = rows[:3], rows[-3:][::-1]
    meta = coin_meta([r['coin_id'] for r in up + down])
    for r in up + down:
        r.update(meta.get(r['coin_id'], {}))
    tot, totp = sum(v['oi'] for v in oi.values()), sum(prev.values())
    return {'type': 'oi', 'date': date, 'fetched': now8().isoformat(), 'up': up, 'down': down,
            'total': tot, 'total_prev': totp, 'sources': [f'{CG}/derivatives/exchanges/{v}' for v in OI_VENUES]}

# exchange / trading-venue tokens: CLAUDE.md never-name-competitors rule
VENUE = {'BNB', 'OKB', 'BGB', 'CRO', 'GT', 'KCS', 'MX', 'LEO', 'HYPE', 'ASTER', 'LIT', 'WOO', 'HT'}
STABLE = {'USDT', 'USDC', 'DAI', 'FDUSD', 'USDE', 'PYUSD', 'TUSD', 'USDS'}


def t_trending(date):
    tr = get(f'{CG}/search/trending')['coins']
    items = [c['item'] for c in tr if c['item']['symbol'].upper() not in NO_TAG_OR_SHOW | STABLE | VENUE][:5]
    ids = [i['id'] for i in items]
    mk = {m['id']: m for m in get(f'{CG}/coins/markets?vs_currency=usd&ids={",".join(ids)}&price_change_percentage=24h')}
    meta = coin_meta(ids)
    rows = []
    for rank, i in enumerate(items, 1):
        m = mk.get(i['id'], {})
        rows.append({'rank': rank, 'sym': i['symbol'].upper(), 'coin_id': i['id'], 'name': i['name'],
                     'mcap_rank': i.get('market_cap_rank'), 'price': m.get('current_price'),
                     'chg24': m.get('price_change_percentage_24h'), 'x': meta.get(i['id'], {}).get('x')})
    return {'type': 'trending', 'date': date, 'fetched': now8().isoformat(), 'rows': rows,
            'sources': [f'{CG}/search/trending', f'{CG}/coins/markets']}


if __name__ == '__main__':
    kind = sys.argv[1]
    date = sys.argv[sys.argv.index('--date') + 1] if '--date' in sys.argv else now8().date().isoformat()
    if kind in ('stables', 'fear'):   # keep the daily OI history going on days without a derivatives post
        try: save_snapshot(date, oi_by_coin())
        except Exception as e: print('snapshot skipped:', e)
    res = {'funding': t_funding, 'stables': t_stables, 'fear': t_fear, 'oi': t_oi, 'trending': t_trending}[kind](date)
    p = f'{DIR}/data/{date}-{kind}.json'
    json.dump(res, open(p, 'w'), indent=1, default=str)
    print(p)
