#!/usr/bin/env python3
"""Weekly Hotcoin roles scan on Moledao, with a diff against the last scan and a draft issue for render.mjs.

Owner rule (Alex, Dec 17, 2026): the LinkedIn careers posts carry Hotcoin's own roles only, as listed on Moledao.
No other companies' jobs.

What it does
  1. Pulls every live Hotcoin listing from Moledao's public API (career/list filtered by Hotcoin's organization id,
     then career/details per listing for pay, location, currency and status).
  2. Saves data/hotcoin-<date>.json and compares it with the newest earlier data/hotcoin-*.json:
     NEW roles, CLOSED roles, PAY changes. Duplicate listings of the same title are merged.
  3. Writes issues/<date>-hotcoin.json (draft) with up to 12 roles that show pay, highest pay first, NEW roles
     flagged, pay strings built from the data (currency symbol from Moledao, never typed by hand: the Dec 15 draft
     showed a CNY salary as USD).
  4. Prints whether a post is worth it: post when at least one role is NEW or CLOSED since the last posted issue;
     otherwise skip the week (same Monday rule as the old roles carousel).

Run:  python3 linkedin-jobs/hotcoin_scan.py [--issue N]
Then: check the draft JSON (titles may need shortening), PW_PATH=$(npm root -g)/playwright node linkedin-jobs/render.mjs issues/<date>-hotcoin.json
"""
import argparse, datetime, json, pathlib, re, time, urllib.request

API = 'https://api.moledao.io/api'
HOTCOIN_ORG = '3fd9de5b-fa3b-427c-93cb-ad7a90c6f3fa'  # belonging.id of every Hotcoin listing on Moledao
COMPANY_PAGE = 'https://moledao.io/companies/hotcoin/jobs/'
HERE = pathlib.Path(__file__).parent
DATA, ISSUES = HERE / 'data', HERE / 'issues'
SYM = {'USD': '$', 'CNY': '¥', 'EUR': '€', 'SGD': 'S$', 'HKD': 'HK$', 'GBP': '£'}
PERIOD = {1: 'hour', 2: 'day', 3: 'week', 4: 'month', 5: 'year'}
# Section by keywords in the title (first match wins). Order = order in the issue.
SECTIONS = [
    ('Engineering and product', 'Build the exchange.', r'engineer|developer|architect|backend|frontend|data|product|quant|devops|security'),
    ('Markets and BD', 'Grow the markets.', r'\bbd\b|business|derivatives|futures|contract|c2c|spot|listing|sales|partner'),
    ('Growth and brand', 'Bring in the users.', r'.'),
]


def get(path, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={'Accept-Language': 'en', 'User-Agent': 'jobs-scan/1.0'})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception:
            if i == tries - 1:
                raise
            time.sleep(2 * (i + 1))


def k(n):  # 5000 -> 5K, 5200 -> 5.2K, 500 -> 500
    n = float(n)
    return f'{n / 1000:g}K' if n >= 1000 else f'{n:g}'


def pay_str(r):
    s = SYM.get(r['currency'], r['currency'] + ' ')
    a, b = r['pay_from'], r['pay_to']
    return f'{s}{k(a)}' if float(a) == float(b) else f'{s}{k(a)} to {k(b)}'


def scan():
    lst = []
    for page in range(1, 11):  # the API caps pageSize at 50
        d = get(f'/career/list?belonging={HOTCOIN_ORG}&current={page}&pageSize=50&activeOnly=1')['data']
        lst += d['list']
        if len(lst) >= d.get('total', 0) or not d['list']:
            break
    roles = {}
    for item in lst:
        d = get(f"/career/details?shortCode={item['shortCode']}&timezone=UTC").get('data')
        time.sleep(0.15)
        if not d or d.get('closed') or not d.get('canApply') or d.get('availability') != 'active':
            continue
        hidden = str(d.get('salaryFrom')) == '***' or not d.get('showSalary')
        r = {'code': d['shortCode'], 'title': d['name'].strip(), 'pay_from': None if hidden else d['salaryFrom'],
             'pay_to': None if hidden else d['salaryTo'], 'currency': d.get('symbol') or 'USD',
             'period': PERIOD.get(d.get('salaryPeriod'), 'month'),
             'remote': d.get('type') == 3, 'location': (d.get('location') or {}).get('full') or 'Remote',
             'published': d['publishedAt'][:10],
             'url': f"https://moledao.io/jobs/{d['publicCompanySlug']}/{d['publicTitleSlug']}/{d['shortCode']}/"}
        key = r['title'].lower()
        if key in roles:  # duplicate listing of the same role: keep the newest, remember the other code
            old = roles[key]
            keep, other = (r, old) if r['published'] > old['published'] else (old, r)
            keep.setdefault('dupes', []).append(other['code']); roles[key] = keep
        else:
            roles[key] = r
    return list(roles.values())


def short(t, limit=38):
    """Fit a title on one or two lines: 'X (A / B)' -> 'X, A'; common long words shortened."""
    t = re.sub(r'\s+-\s+', ', ', t.strip())
    for a, b in (('Quantitative', 'Quant'), ('On-chain Trading and ', ''), ('Europe & US Markets', 'Europe and US'), ('&', 'and')):
        if len(t) > limit:
            t = t.replace(a, b)
    m = re.match(r'^(.*?)\s*\(([^)]*)\)\s*$', t)
    if m and len(t) > limit:
        parts = [x.replace('Web3 ', '').strip() for x in re.split(r'\s*/\s*', m.group(2))]
        inner = next((x for x in parts if x.lower() != 'web3'), '')
        t = f'{m.group(1)}, {inner}' if inner else m.group(1)
    return t


def where(r):
    if r['remote']:
        return 'Remote'
    return r['location'].split(',')[0]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--issue', type=int, help='issue number for the draft')
    a = ap.parse_args()
    today = datetime.date.today().isoformat()
    roles = scan()
    DATA.mkdir(exist_ok=True); ISSUES.mkdir(exist_ok=True)
    prev_files = sorted(p for p in DATA.glob('hotcoin-*.json') if p.stem != f'hotcoin-{today}')
    prev = json.loads(prev_files[-1].read_text())['roles'] if prev_files else []
    out = {'scanned_at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
           'company_page': COMPANY_PAGE, 'roles': roles}
    (DATA / f'hotcoin-{today}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))

    pt = {r['title'].lower(): r for r in prev}; nt = {r['title'].lower(): r for r in roles}
    new = [r for t, r in nt.items() if t not in pt]
    closed = [r for t, r in pt.items() if t not in nt]
    changed = [(pt[t], r) for t, r in nt.items() if t in pt and (pt[t]['pay_from'], pt[t]['pay_to'], pt[t]['currency']) != (r['pay_from'], r['pay_to'], r['currency'])]
    remote = sum(r['remote'] for r in roles)
    print(f'{len(roles)} live Hotcoin roles ({remote} remote), vs {prev_files[-1].name if prev_files else "no earlier scan"}:')
    for r in new: print(f'  NEW     {r["title"]} ({r["code"]})')
    for r in closed: print(f'  CLOSED  {r["title"]} ({r["code"]})')
    for o, r in changed: print(f'  PAY     {r["title"]}: {o["pay_from"]}-{o["pay_to"]} {o["currency"]} -> {r["pay_from"]}-{r["pay_to"]} {r["currency"]}')
    if prev_files and not (new or closed):
        print('No new or closed roles: skip this week\'s careers post.')

    # Draft issue: roles with pay, highest monthly-equivalent pay first, max 12, NEW ones first among equals.
    paid = [r for r in roles if r['pay_to'] is not None]
    newset = {r['code'] for r in new}
    fx = {'USD': 1, 'CNY': 0.14, 'EUR': 1.08, 'SGD': 0.74, 'HKD': 0.13, 'GBP': 1.27}  # rough, only for ordering
    per = {'year': 1 / 12, 'month': 1, 'week': 4.3, 'day': 22, 'hour': 176}
    rank = lambda r: (-float(r['pay_to']) * fx.get(r['currency'], 1) * per.get(r['period'], 1), r['code'] not in newset)
    picks = sorted(paid, key=rank)[:12]
    sections = []
    for kick, title, rx in SECTIONS:
        jobs = [r for r in picks if re.search(rx, r['title'], re.I) and not any(r in s['_r'] for s in sections)]
        if jobs:
            sections.append({'_r': jobs, 'kicker': f'{len(sections) + 1:02d} · {kick}', 'title': title})
    n = 0
    for s in sections:
        s['jobs'] = []
        for r in s.pop('_r'):
            n += 1
            s['jobs'].append({'id': f'J{n:02d}', 'code': r['code'], 'title': short(r['title']), 'co': 'Hotcoin' + (' · NEW' if r['code'] in newset and prev_files else ''),
                              'where': where(r), 'pay': pay_str(r), 'per': r['period']})
    top = picks[0] if picks else None
    issue = {
        'issue': a.issue or len(list(ISSUES.glob('*-hotcoin.json'))) + 1, 'series': 'Hotcoin Careers',
        'date': datetime.date.today().strftime('%b %-d, %Y'), 'scan': f'data/hotcoin-{today}.json',
        'note': f'DRAFT from hotcoin_scan.py. Skipped {len(roles) - len(paid)} roles with hidden pay. Shorten long titles by hand; check the cover lines.',
        'cover': {'big': f"{SYM.get(top['currency'], '')}{k(top['pay_to'])}" if top else '', 'bigUnit': f"a {top['period']}" if top else '',
                  'bigLabel': 'Hotcoin is hiring · top pay this week',
                  'h1': f'{n} roles at Hotcoin. Pay on every one.',
                  'h2': f'{remote} of our {len(roles)} open roles are remote.'},
        'sections': sections,
        'apply': {'blocks': [
            {'kick': 'Open now', 'big': str(len(roles)), 'green': True, 'text': f'Hotcoin roles on Moledao, {remote} of them remote.'},
            {'kick': 'New this week', 'big': str(len(new)), 'text': 'Roles added since our last careers post.'} if new else
            {'kick': 'Shenzhen', 'big': str(len(roles) - remote), 'text': 'roles at our Shenzhen office, the rest work from anywhere.'}]},
        'footer': '',
    }
    f = ISSUES / f'{today}-hotcoin.json'
    if f.exists():
        print(f'{f} exists, draft written to {f.with_suffix(".draft.json").name} instead')
        f = f.with_suffix('.draft.json')
    f.write_text(json.dumps(issue, ensure_ascii=False, indent=1))
    print(f'draft issue: {f}')


if __name__ == '__main__':
    main()
