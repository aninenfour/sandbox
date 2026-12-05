#!/usr/bin/env python3
"""Public-text guard (owner rules, Dec 5 2026). Run on EVERY post before scheduling; any ERROR must be fixed first.

Rule 1  Competitors may be named as the NEWS SUBJECT ("Binance outage", "Coinbase Code Red": owner, Dec 5), but
        NEVER as a price/data source anywhere a reader can see: captions, first comment, replies, slides, chart
        labels, video text, Story, X, TikTok, TG ("Coinbase price", "data: Bitstamp", "BTC/USD Binance", exchange
        domains = ERROR). Price checks against other sources stay INTERNAL (post.json "sources"/"facts"/"notes",
        state/log.json). Public text says "Hotcoin price" / "on Hotcoin" (only when the number really came from
        ig-news/tools/hotcoin_price.py) or names no price source. A plain news-subject mention is a WARNING (check
        it is the story, not the data).
Rule 2  Cashtags for every asset in captions and X/TG posts ($BTC, $ETH, $SOL, $MSTR, $COIN, $NVDA ...), at least
        on the first mention.
Rule 3  Viral hook: first line < ~70 characters, short lines, no data dumps (WARNINGs).

What is scanned:
  * post.json / chartlesson lesson / dotmotion spec / memereact spec: every string a viewer can see. Internal keys
    are skipped: sources, facts, notes, note, check, internal, log, music (file/credit lines are checked separately
    in the first comment), plus file paths and ids.
  * Captions: post.json "captions" {ig, fb, tiktok, x, x_research, tg, linkedin, story, first_comment, reply},
    and/or --captions FILE.json (same shape), and/or --text "..." (one caption, kind from --kind).

usage:
  python3 ig-news/tools/lint_public_text.py ig-news/posts/<id>/post.json [--captions c.json] [--text "..." --kind x]
  exit code 1 if any ERROR.

From Python: import lint_public_text as L; errs = L.run(spec_path=..., captions={...}, where='render.py')
"""
import json
import pathlib
import re
import sys

# Competitor exchanges/venues. (pattern, display name). Distinctive names match in any case; short or common words
# (Gate, Gemini, OKX, HTX, MEXC, Kraken) match only in their brand spelling.
_CI = ['Binance', 'Coinbase', 'Bitstamp', 'Bybit', 'Bitget', 'KuCoin', 'Kucoin', 'Bitfinex', 'Upbit', 'Bithumb',
       'Huobi', 'Deribit', 'BitMEX', 'Bitmart', 'BingX', 'Phemex', 'WhiteBIT', 'Poloniex', 'Bittrex', 'CoinEx',
       'Bitvavo', 'LBank', 'Hyperliquid', 'Backpack Exchange', 'Coinone', 'Korbit', 'bitFlyer', 'Bitpanda',
       'Toobit', 'Pionex', 'XT.com', 'BitMart', 'Zoomex', 'WEEX', 'Blofin', 'BloFin', 'Bitunix', 'CoinW']
_CS = ['OKX', 'OKEx', 'HTX', 'MEXC', 'Kraken', 'Gemini', 'Gate.io', 'Gate', 'Crypto.com', 'Bullish exchange',
       'Coincheck', 'Bitkub', 'Indodax', 'WazirX', 'CoinDCX']
COMPETITOR = [(re.compile(r'(?<![\w$])' + re.escape(n) + r'(?![\w])', re.I), n) for n in _CI] + \
             [(re.compile(r'(?<![\w$])' + re.escape(n) + r'(?![\w])'), n) for n in _CS] + \
             [(re.compile(r'(?i)(?<![\w$])crypto\.com(?!\w)'), 'Crypto.com'),
              (re.compile(r'(?i)binance\.vision|coinbase\.com|okx\.com|bybit\.com'), 'exchange domain')]
# Brokers/apps that also sell crypto: WARNING (owner decides case by case).
BROKERS = [(re.compile(r'(?<![\w$])' + n + r'(?!\w)'), n) for n in ['Robinhood', 'eToro', 'Revolut', 'Webull', 'Bitpanda']]

# Assets: name/bare-ticker patterns -> cashtag that must appear in the same caption.
ASSETS = {
    'BTC': r'Bitcoin|BTC', 'ETH': r'Ethereum|Ether|ETH', 'SOL': r'Solana|SOL', 'XRP': r'XRP|Ripple',
    'DOGE': r'Dogecoin|DOGE', 'BNB': r'BNB', 'ADA': r'Cardano|ADA', 'TRX': r'Tron|TRX', 'TON': r'Toncoin|TON',
    'LINK': r'Chainlink|LINK', 'DOT': r'Polkadot', 'LTC': r'Litecoin|LTC', 'AVAX': r'Avalanche|AVAX',
    'SHIB': r'Shiba Inu|SHIB', 'PEPE': r'PEPE|Pepe coin', 'SUI': r'SUI', 'HYPE': r'HYPE', 'USDT': r'Tether|USDT',
    'USDC': r'USDC', 'XAUT': r'XAUT|Tether Gold',
    'MSTR': r'MicroStrategy|Strategy Inc|MSTR|Strategy\'s stock|Strategy stock|Strategy \(MSTR\)', 'COIN': r'COIN',
    'NVDA': r'Nvidia|NVIDIA|NVDA', 'TSLA': r'Tesla|TSLA', 'AAPL': r'Apple stock|Apple shares|AAPL',
    'AMZN': r'Amazon stock|Amazon shares|AMZN', 'MSFT': r'Microsoft stock|Microsoft shares|MSFT',
    'GOOGL': r'Alphabet|GOOGL', 'META': r'Meta stock|Meta shares', 'HOOD': r'HOOD', 'MARA': r'MARA|Marathon Digital',
    'RIOT': r'Riot Platforms|RIOT', 'IBIT': r'IBIT', 'GLD': r'GLD', 'SPY': r'SPY', 'QQQ': r'QQQ',
}
ASSET_RE = {t: re.compile(r'(?<![\w$#@])(?:' + p + r')(?![\w])') for t, p in ASSETS.items()}

INTERNAL_KEYS = {'sources', 'facts', 'notes', 'note', 'check', 'internal', 'log', 'music', 'id', 'out_dir', 'path',
                 'photo', 'cutout', 'svg_png', 'src', 'logo', 'logo_file', 'symbol', 'yahoo', 'coingecko', 'hotcoin',
                 'color', 'bg', 'pos', 'photo_pos', 'file', 'clip', 'meme', 'audio', 'captions', 'data_source',
                 'credit', 'photo_credits'}
CAPTION_KEYS = ('ig', 'fb', 'tiktok', 'x', 'x_main', 'x_research', 'tg', 'telegram', 'linkedin', 'story',
                'first_comment', 'reply', 'yt')
NO_CASHTAG_KINDS = {'story', 'first_comment', 'reply'}   # Story text is not shown; first comment = sources/credits
FILEISH = re.compile(r'\.(jpg|jpeg|png|svg|mp4|mov|mp3|m4a|webp|json|gif)$', re.I)


def competitor_hits(text):
    hits = []
    for rx, name in COMPETITOR:
        if rx.search(text):
            hits.append(name)
    # 'Gate' alone is also an English word: only flag when it looks like the brand (Gate + exchange/price/.io).
    if 'Gate' in hits and not re.search(r'Gate(\.io| exchange|,| price| data|\))', text):
        hits.remove('Gate')
    if 'Gemini' in hits and re.search(r'Gemini (AI|model|app|3|2\.5|Pro|Flash)|Google', text):
        hits.remove('Gemini')
    return sorted(set(hits))


def missing_cashtags(text):
    """Tickers whose asset is named in text without its $CASHTAG anywhere in the text."""
    miss = []
    for t, rx in ASSET_RE.items():
        body = re.sub(r'#\w+', ' ', text)          # hashtags (#Bitcoin) are not a mention
        body = re.sub(r'@\w+', ' ', body)
        body = re.sub(r'\$[A-Za-z]{1,6}\b', ' ', body)
        if rx.search(body) and not re.search(r'\$' + t + r'\b', text):
            miss.append(t)
    return miss


# A competitor used as a price/data source: source words or a trading pair/price next to the name (same clause).
_SRC_WORDS = (r'price[sd]?|pricing|data|quote[sd]?|close[sd]?|closing|open|feed|ticker|chart|candles?|spot|'
              r'order ?book|source[sd]?|index|rate|pair|USD|USDT|USDC|BTC/|ETH/|\$\d')
_DOMAIN = re.compile(r'(?i)\b(binance|coinbase|okx|bybit|bitstamp|kraken|kucoin|bitget|gate|mexc|htx|bitfinex)\.'
                     r'(com|vision|io|us|net)\b')


def competitor_source_hits(text):
    """Competitors named as a price/data source (ERROR), vs. any mention (see competitor_hits)."""
    out = []
    if _DOMAIN.search(text):
        out.append('exchange domain')
    for n in competitor_hits(text):
        if n == 'exchange domain':
            continue
        name = re.escape(n)
        near = (rf'(?i)(?:\b(?:{_SRC_WORDS})\b[^.\n;!?]{{0,25}}?(?:\bon\b|\bfrom\b|\bvia\b|\bper\b|:|=|·|\||-|,|\()?\s*{name}'
                rf'|{name}[\s\'’s]*[^.\n;!?]{{0,12}}?\b(?:{_SRC_WORDS}))')
        if re.search(near, text):
            out.append(n)
    return sorted(set(out))


def lint_caption(text, kind, where=''):
    """Return [(level, message)] for one caption."""
    out, tag = [], f'{where}{kind}'
    src = competitor_source_hits(text)
    for n in src:
        out.append(('ERROR', f'{tag}: competitor "{n}" used as a price/data source (owner rule 1: say "Hotcoin price" or no source)'))
    for n in competitor_hits(text):
        if n not in src and n != 'exchange domain':
            out.append(('WARNING', f'{tag}: names "{n}": OK only as the news subject, never as the data/price source'))
    for rx, n in BROKERS:
        if rx.search(text):
            out.append(('WARNING', f'{tag}: names "{n}" (broker that sells crypto): owner decides, prefer no name'))
    if kind not in NO_CASHTAG_KINDS:
        m = missing_cashtags(text)
        if m:
            out.append(('ERROR', f'{tag}: asset without cashtag: {", ".join("$" + x for x in m)} (owner rule 2: cashtag on first mention)'))
        first = text.strip().split('\n', 1)[0]
        if len(first) > 75 and kind not in ('tiktok',):
            out.append(('WARNING', f'{tag}: first line is {len(first)} chars; hook must be < ~70 (rule 3)'))
        if kind == 'tiktok' and len(re.split(r'(?<=[.?!👇])\s', text)[0]) > 90:
            out.append(('WARNING', f'{tag}: first sentence > 90 chars; TikTok hook must be short (rule 3)'))
        if kind.startswith('x'):
            # "data" numbers: prices, %, K/M/B amounts, 3+ digit figures (dates and small counts are not counted)
            nums = re.findall(r'\$\d[\d,.]*[KMB]?|\d[\d,.]*%|\d[\d,.]*[KMB]\b|\b\d{3,}[\d,.]*',
                              re.sub(r'#\w+|\$[A-Z]+|\b(19|20)\d\d\b', '', text))
            if len(nums) > 6:
                out.append(('WARNING', f'{tag}: {len(nums)} numbers: reads like a data log, keep 2-3 (rule 3)'))
            if re.search(r'\(\s*[^)]*\b(UTC|GMT)\b[^)]*\)', first):
                out.append(('WARNING', f'{tag}: timestamp in brackets on the hook line: data-log style (rule 3)'))
            if '?' not in text:
                out.append(('WARNING', f'{tag}: no question: end with one one-tap question (rule 3)'))
    return out


def _walk(o, path=''):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in INTERNAL_KEYS:
                continue
            yield from _walk(v, f'{path}.{k}' if path else k)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from _walk(v, f'{path}[{i}]')
    elif isinstance(o, str):
        if FILEISH.search(o.strip()) or o.startswith(('http://', 'https://', 'ig-news/', '#')):
            return
        yield path, o


def lint_spec(spec, where=''):
    """Visible text in a slide/video spec: competitor as price/data source = ERROR (cashtags are for captions).
    Source lines, chart labels and axis/legend text never name a competitor at all."""
    out = []
    for path, s in _walk(spec):
        src = competitor_source_hits(s)
        labelish = re.search(r'(?i)source|label|axis|legend|chart|price|data|ticker|pair', path)
        for n in competitor_hits(s):
            if n in src or labelish:
                out.append(('ERROR', f'{where}{path}: competitor "{n}" shown as a price/data source: "{s[:90]}" (owner rule 1)'))
            else:
                out.append(('WARNING', f'{where}{path}: names "{n}": OK only as the news subject: "{s[:60]}"'))
    # slide-level "source" lines are rendered as "Source: ..."; an exchange there was caught above
    return out


def run(spec=None, spec_path=None, captions=None, where='', quiet=False):
    """Lint a spec and/or captions; print findings; return the number of ERRORs."""
    res = []
    if spec is None and spec_path:
        spec = json.loads(pathlib.Path(spec_path).read_text())
    caps = dict((spec or {}).get('captions') or {})
    caps.update(captions or {})
    if spec is not None:
        res += lint_spec(spec, where)
    for k, v in caps.items():
        if isinstance(v, str) and v.strip():
            res += lint_caption(v, k, where)
    if not quiet:
        for lvl, msg in res:
            print(f'{lvl} public-text {msg}', file=sys.stderr if lvl == 'ERROR' else sys.stdout)
        if spec is not None and not caps:
            print(f'{where}note: no "captions" in the spec yet: lint the captions too before scheduling '
                  f'(add "captions" to post.json or run with --captions)')
    n = sum(1 for lvl, _ in res if lvl == 'ERROR')
    if n and not quiet:
        print(f'{where}{n} public-text ERROR(s): fix before scheduling (STYLE_NOTES "OWNER FEEDBACK, Dec 5")', file=sys.stderr)
    return n


def guard(spec, where):
    """For renderers: lint and stop the run on any ERROR (owner rule: fix before scheduling)."""
    if run(spec=spec, where=where):
        raise SystemExit(f'{where}stopped: public-text lint found competitor names / missing cashtags. Fix the spec '
                         f'(or captions) and run again. Internal price checks go in "sources"/"notes" only.')


def main(argv):
    if not argv or argv[0] in ('-h', '--help'):
        print(__doc__); return 0
    spec_path, caps, kind, text = None, {}, 'ig', None
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--captions':
            caps.update(json.loads(pathlib.Path(argv[i + 1]).read_text())); i += 2
        elif a == '--text':
            text = argv[i + 1]; i += 2
        elif a == '--kind':
            kind = argv[i + 1]; i += 2
        else:
            spec_path = a; i += 1
    if text is not None:
        caps[kind] = text
    n = run(spec_path=spec_path, captions=caps, where='')
    print('public-text lint: ' + ('FAIL' if n else 'PASS'))
    return 1 if n else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
