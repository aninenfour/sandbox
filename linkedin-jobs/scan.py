#!/usr/bin/env python3
"""Scan Moledao's public job API for live agency roles (roles posted on Moledao itself, sourceType 1).

Moledao is our recruiting agency. Aggregated roles (sourceType 3: scraped from company ATS pages such as Ashby or
Greenhouse) send applicants away from Moledao, so they are not leads and are left out.

Output: linkedin-jobs/data/moledao-<date>.json with
  stats  : open jobs and new jobs in 7 days for the whole board (career/seo-pages, path /jobs/)
  roles  : every live agency role with pay, location, company, a 'rival' flag (exchange or broker, never named in
           public copy, see CLAUDE.md) and the Moledao URL.
Run: python3 linkedin-jobs/scan.py   (about 1 minute; the list API only pages back 1,000 rows, newest first)
"""
import json, time, datetime, pathlib, urllib.request

API = 'https://api.moledao.io/api'
OUT = pathlib.Path(__file__).parent / 'data'
# Exchanges and brokers that compete with Hotcoin. Their roles go out as "Global exchange (confidential)".
RIVALS = {'kcex', 'mexc', 'fameex', 'weex', 'ktx', 'btcc', 'ourbit', 'bitunix', 'tapbit', 'xt exchange', 'msx',
          'tovest.com', 'cpt markets', 'coinbase', 'robinhood', 'uphold', 'bitget', 'bybit', 'okx', 'binance',
          'gate', 'htx', 'kucoin', 'lbank', 'bingx', 'phemex', 'toobit', 'blofin', 'zoomex', 'coinw', 'bitmart'}
PERIOD = {1: 'hour', 2: 'day', 3: 'week', 4: 'month', 5: 'year'}


def get(path, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={'Accept-Language': 'en', 'User-Agent': 'jobs-scan/1.0'})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # throttling or a dropped connection: back off and retry
            if i == tries - 1:
                raise
            time.sleep(2 * (i + 1))


def main():
    today = datetime.date.today().isoformat()
    board = next(p for p in get('/career/seo-pages?')['data'] if p['path'] == '/jobs/')
    rows = []
    for page in range(1, 21):
        d = get(f'/career/list?current={page}&pageSize=50&sortStr=latest&activeOnly=1')
        if d.get('code') != 200:
            break
        rows += d['data']['list']
    agency = {r['shortCode']: r for r in rows if r.get('sourceType') == 1}
    roles = []
    for code in agency:
        d = get(f'/career/details?shortCode={code}&timezone=UTC').get('data')
        time.sleep(0.15)
        if not d or d.get('closed') or not d.get('canApply') or d.get('availability') != 'active':
            continue
        co = d['belonging']['name']
        pay_hidden = str(d.get('salaryFrom')) == '***' or not d.get('showSalary')
        roles.append({
            'code': code, 'title': d['name'], 'company': co, 'rival': co.lower() in RIVALS,
            'pay_from': None if pay_hidden else d['salaryFrom'], 'pay_to': None if pay_hidden else d['salaryTo'],
            'currency': d.get('symbol'), 'period': PERIOD.get(d.get('salaryPeriod'), '?'),
            'scope': d.get('locationScope'), 'location': (d.get('location') or {}).get('full') or '',
            'type': d.get('type'), 'experience': d.get('experience'), 'languages': d.get('workLanguages') or [],
            'tags': [t['name'] for t in d.get('tags', [])], 'published': d['publishedAt'][:10],
            'url': f"https://moledao.io/jobs/{d['publicCompanySlug']}/{d['publicTitleSlug']}/{code}/",
        })
    out = {'scanned_at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
           'stats': {'open_jobs': board['currentOpenJobs'], 'new_jobs_7d': board['newJobs7d']},
           'agency_roles': len(roles), 'rival_roles': sum(r['rival'] for r in roles), 'roles': roles}
    OUT.mkdir(exist_ok=True)
    f = OUT / f'moledao-{today}.json'
    f.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f'{f}: {len(roles)} live agency roles ({out["rival_roles"]} at rival exchanges), '
          f'board {board["currentOpenJobs"]} open, {board["newJobs7d"]} new in 7 days')


if __name__ == '__main__':
    main()
