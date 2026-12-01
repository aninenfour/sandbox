#!/usr/bin/env python3
"""Morning "What to Watch Today" post: 5 assets across crypto and TradFi, all live on Hotcoin.

  python3 social/daily/watch.py social/daily/watch/<YYYY-MM-DD>/picks.json

picks.json (written by the run after its news research, see RUNBOOK.md):
  {"items": [
     {"sym": "BTC",   "kind": "crypto", "why": "Fed decision tonight, 02:00 UTC+8"},
     {"sym": "NVDAB", "kind": "tradfi", "name": "NVIDIA", "handle": "nvidia", "why": "Earnings after the US close"},
     ...5 items, at least 2 crypto and 2 tradfi]}
  "sym" is the Hotcoin base symbol (the part before _usdt). "handle" (X handle, no @) and "name" are optional
  overrides; otherwise crypto handles come from CoinGecko (coins.json cache) and TradFi from TRADFI below.

Checks every symbol against Hotcoin's live ticker (exits non-zero if one is missing), takes live price and
24h change, renders the poster (square.mjs sq-watch) and writes three captions next to picks.json:
  x.txt (with @handles), facebook.txt, linkedin.txt and telegram.txt (no @handles). Each carries one Hotcoin page link.
The poster style rotates through TEMPLATES (--template list|ink|bento|board|paper|athena|gallery to force one); the image is always
sq-watch.png and the style is saved as "template" in data.json.
"""
import datetime as dt, glob, json, os, random, re, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bgset  # noqa: E402  (the gallery background set)
import links  # noqa: E402  (one Hotcoin page link per post: Converter here)
import live  # noqa: E402  (reuses ticker, CoinGecko resolve, logo + colour helpers)

# X handles for the companies / issuers behind Hotcoin's tokenized stocks and gold tokens.
TRADFI = {
    'AAPL': ('Apple', 'Apple'), 'NVDA': ('NVIDIA', 'nvidia'), 'TSLA': ('Tesla', 'Tesla'), 'MSFT': ('Microsoft', 'Microsoft'),
    'GOOGL': ('Alphabet', 'Google'), 'AMZN': ('Amazon', 'amazon'), 'META': ('Meta', 'Meta'), 'NFLX': ('Netflix', 'netflix'),
    'COIN': ('Coinbase', 'coinbase'), 'HOOD': ('Robinhood', 'RobinhoodApp'), 'MSTR': ('Strategy', 'Strategy'),
    'PLTR': ('Palantir', 'PalantirTech'), 'AMD': ('AMD', 'AMD'), 'AVGO': ('Broadcom', 'Broadcom'), 'MU': ('Micron', 'MicronTech'),
    'TSM': ('TSMC', None), 'ORCL': ('Oracle', 'Oracle'), 'INTC': ('Intel', 'intel'), 'BABA': ('Alibaba', 'AlibabaGroup'),
    'CRCL': ('Circle', 'circle'), 'SPCX': ('SpaceX', 'SpaceX'), 'QCOM': ('Qualcomm', 'Qualcomm'), 'ARM': ('Arm', 'Arm'),
    'ASML': ('ASML', 'ASMLcompany'), 'IBM': ('IBM', 'IBM'), 'PYPL': ('PayPal', 'PayPal'), 'CRWD': ('CrowdStrike', 'CrowdStrike'),
    'SMCI': ('Supermicro', 'Supermicro_SMCI'), 'DELL': ('Dell', 'Dell'), 'GME': ('GameStop', 'GameStop'), 'RKLB': ('Rocket Lab', 'RocketLab'),
    'MRVL': ('Marvell', 'MarvellTech'), 'NOK': ('Nokia', 'nokia'), 'GS': ('Goldman Sachs', 'GoldmanSachs'), 'BMNR': ('BitMine', None),
    'SPY': ('S&P 500 ETF', None), 'QQQ': ('Nasdaq 100 ETF', None), 'TQQQ': ('Nasdaq 100 3x ETF', None), 'SMH': ('Semiconductor ETF', None),
    'XAUT': ('Tether Gold', None), 'PAXG': ('PAX Gold', 'PaxosGlobal'),
}
TZ = live.TZ
# Five poster styles rotate so the morning post doesn't look the same every day (owner, Nov 26 2026).
# 'auto' picks at random, never a style used on either of the last two posted days; the newest style (last in TEMPLATES) debuts first.
TEMPLATES = {'list': 'sq-watch', 'ink': 'sq-watch-ink', 'bento': 'sq-watch-bento', 'board': 'sq-watch-board', 'paper': 'sq-watch-paper',
             'athena': 'sq-watch-athena-a',  # athena: halftone bust in brand green (owner, Nov 30 2026)
             'gallery': 'sq-watch-gallery'}  # the designer's 17 backgrounds, one per day (owner, Dec 1 2026)
# Since Dec 1 2026 every post uses 'gallery' (owner asked where the custom backgrounds went); the other styles stay for --template.
DEFAULT = 'gallery'
TG_MAX = 1024  # Telegram photo caption limit
LIGHT = ((0, 4351), (8192, 8205), (8208, 8223), (8242, 8247))


def x_len(t):
    """X's weighted length, erring high (same rule as publish.py): emoji count 2."""
    n = 0
    t = re.sub(r'https?://\S+', 'x' * 23, t)  # X counts every link as 23
    for ch in t:
        c = ord(ch)
        if c in (0xFE0F, 0x200D):
            continue
        n += 1 if any(a <= c <= b for a, b in LIGHT) and c != 0x20E3 else 2
    return n


def base(sym):
    """AAPLB -> AAPL (Hotcoin's tokenized stocks end in B)."""
    return sym[:-1] if sym.endswith('B') and sym[:-1] in TRADFI else sym


def posted_days(out):
    here = os.path.basename(out)
    for d in sorted(glob.glob(os.path.join(live.HERE, 'watch', '20*')), reverse=True):
        if os.path.basename(d) < here and os.path.exists(os.path.join(d, 'published.json')):
            try:
                yield json.load(open(os.path.join(d, 'data.json')))
            except Exception:
                pass


LAYOUTS = ['split', 'hero', 'tiles', 'panel']  # gallery layouts (owner, Dec 1 2026: "play with pattern, not same everyday")


def pick_bg(out):
    """Least recently posted background of the set (no image repeats until all 17 have run), in a layout
    not used on either of the last two posted days."""
    last, recent = {}, []
    for i, data in enumerate(posted_days(out)):
        if i < 2:
            recent.append((data.get('bg') or {}).get('layout') or ('split' if data.get('template') == 'athena' else None))
        b = (data.get('bg') or {}).get('id') or ('04' if data.get('template') == 'athena' else None)  # Nov 30 Athena = bg 04
        if b and b not in last:
            last[b] = i
    fresh = [k for k in bgset.SET if k not in last]
    k = random.choice(fresh) if fresh else max(last, key=last.get)
    side, _, x = bgset.SET[k]
    ok = ['split', 'panel'] if k in bgset.LOW else LAYOUTS
    return {'id': k, 'side': side, 'x': x, 'layout': random.choice([l for l in ok if l not in recent] or ok)}


def pick_template(out, want):
    if want != 'auto':
        return want
    if DEFAULT:
        return DEFAULT
    here = os.path.basename(out)
    recent = []
    for d in sorted(glob.glob(os.path.join(live.HERE, 'watch', '20*')), reverse=True):
        if os.path.basename(d) < here and os.path.exists(os.path.join(d, 'published.json')):
            try:
                recent.append(json.load(open(os.path.join(d, 'data.json'))).get('template', 'list'))
            except Exception:
                recent.append('list')
        if len(recent) == 2:
            break
    posted = set()
    for d in glob.glob(os.path.join(live.HERE, 'watch', '20*')):
        if os.path.basename(d) < here and os.path.exists(os.path.join(d, 'published.json')):
            try:
                posted.add(json.load(open(os.path.join(d, 'data.json'))).get('template', 'list'))
            except Exception:
                pass
    newest = list(TEMPLATES)[-1]
    if newest not in posted:  # the most recently added style goes out on its first day
        return newest
    return random.choice([t for t in TEMPLATES if t not in recent])


def main():
    picks_path = sys.argv[1]
    want = sys.argv[sys.argv.index('--template') + 1] if '--template' in sys.argv else 'auto'
    if want not in ('auto', *TEMPLATES):
        sys.exit(f'--template must be auto or one of {list(TEMPLATES)}')
    out = os.path.dirname(os.path.abspath(picks_path))
    picks = json.load(open(picks_path))['items']
    if len(picks) != 5:
        sys.exit(f'need exactly 5 picks, got {len(picks)}')
    kinds = [p['kind'] for p in picks]
    if kinds.count('crypto') < 2 or kinds.count('tradfi') < 2:
        sys.exit(f'need at least 2 crypto and 2 tradfi picks, got {kinds}')

    tick = {x['symbol'][:-5].upper(): x for x in json.loads(live.get(live.TICKER))['ticker'] if x['symbol'].endswith('_usdt')}
    missing = [p['sym'] for p in picks if p['sym'].upper() not in tick]
    if missing:
        sys.exit(f'not listed on Hotcoin (no _usdt pair): {missing}. Pick something else.')

    cache = json.load(open(live.CACHE)) if os.path.exists(live.CACHE) else {}
    items = []
    for p in picks:
        sym = p['sym'].upper()
        t = tick[sym]
        last, ch = float(t['last']), float(t['change'])
        info = live.resolve(sym, last, cache)
        b = base(sym)
        name, handle = info.get('name') or sym, live.tag(info)
        if p['kind'] == 'tradfi' and b in TRADFI:
            name = TRADFI[b][0]
            handle = f'@{TRADFI[b][1]}' if TRADFI[b][1] else ''
        name = p.get('name') or name
        if 'handle' in p:
            handle = f'@{p["handle"]}' if p['handle'] else ''
        lf = live.logo_file(info)
        bg, glow = live.colours(lf)
        items.append({'sym': sym, 'name': name, 'kind': p['kind'], 'handle': handle, 'why': p['why'].strip(),
                      'last': last, 'ch': ch, 'vol': float(t['amount']),
                      'logo': os.path.splitext(os.path.basename(lf))[0] if lf else 'missing', 'bg': bg, 'glow': glow})
    json.dump(cache, open(live.CACHE, 'w'), indent=1, ensure_ascii=False)

    now = dt.datetime.now(TZ)
    tpl = pick_template(out, want)
    data = {'date': now.strftime('%b %-d').upper(), 'dow': now.strftime('%a').upper(), 'template': tpl,
            'window': f'Prices at {now.strftime("%b %-d %H:%M")} (UTC+8)', 'items': items}
    if tpl == 'gallery':
        data['bg'] = pick_bg(out)
    json.dump(data, open(os.path.join(out, 'data.json'), 'w'), indent=1, ensure_ascii=False)
    page = TEMPLATES[tpl]
    subprocess.run(['node', os.path.join(live.HERE, 'square.mjs'), page], check=True,
                   env={**os.environ, 'DATA': os.path.join(out, 'data.json'), 'OUT_DIR': out}, stdout=subprocess.DEVNULL)
    if page != 'sq-watch':
        os.replace(os.path.join(out, f'{page}.png'), os.path.join(out, 'sq-watch.png'))  # the post image is always sq-watch.png

    def price(v):
        return f'${v:,.2f}' if v >= 1 else f'${v:.6g}'

    def pct(v):
        return f'▲{v:.2f}%' if v >= 0 else f'▼{abs(v):.2f}%'

    link = links.converter_line([g['sym'] for g in items])  # one Hotcoin page link per post (links.py)

    def caption(with_handles):
        lines = [f'👀 What to Watch Today on Hotcoin | {now.strftime("%b %-d")}', '']
        for i, g in enumerate(items, 1):
            head = ' '.join(x for x in (f'🟩 ${g["sym"]}', g['handle'] if with_handles else '', f'{price(g["last"])} {pct(g["ch"])}') if x)
            lines += [head, f'→ {g["why"]}', '']
        lines += [f'⏱ {data["window"]}, 24h change', link, '', 'Which one is on your list? 👇', '', '#Hotcoin #Crypto #TradFi']
        return '\n'.join(lines)

    def short_caption():
        """Fallback for X without Premium: must fit 280 weighted chars, the poster carries the reasons."""
        for handles, prices in ((True, True), (False, True), (True, False), (False, False)):
            lines = [f'👀 What to Watch Today on Hotcoin | {now.strftime("%b %-d")}', '']
            for g in items:
                lines.append(' '.join(x for x in (f'${g["sym"]}', g['handle'] if handles else '',
                                                  f'{price(g["last"])} {pct(g["ch"])}' if prices else '') if x))
            lines += ['', link, '', 'Which one is on your list? 👇', '#Hotcoin #Crypto #TradFi']
            t = '\n'.join(lines)
            if x_len(t) <= 280:
                return t
        return t

    def telegram_caption():
        """Telegram channel: no @handles (they'd point at Telegram users), no hashtags, reactions instead of replies,
        and it must fit Telegram's 1024-char photo caption."""
        lines = [f'👀 What to Watch Today on Hotcoin | {now.strftime("%b %-d")}', '']
        for g in items:
            lines += [f'🟩 ${g["sym"]} {price(g["last"])} {pct(g["ch"])}', f'→ {g["why"]}', '']
        lines += [f'⏱ {data["window"]}, 24h change', link, '', 'Which one is on your list? Vote with a reaction 👇']
        t = '\n'.join(lines)
        if len(t) > TG_MAX:
            sys.exit(f'telegram caption is {len(t)} chars (max {TG_MAX}): shorten the "why" lines')
        return t

    caps = {'x': caption(True), 'x-short': short_caption(), 'facebook': caption(False), 'linkedin': caption(False),
            'telegram': telegram_caption()}
    for k, v in caps.items():
        if '—' in v:
            sys.exit('em dash in caption, rewrite the "why" lines')
        open(os.path.join(out, f'{k}.txt'), 'w').write(v)
    print(json.dumps({'dir': out, 'image': os.path.join(out, 'sq-watch.png'), 'template': tpl, 'items': items,
                      'x_len': x_len(caps['x']), 'x_short_len': x_len(caps['x-short'])}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
