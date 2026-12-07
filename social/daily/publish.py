#!/usr/bin/env python3
"""Post one image to X, Facebook (and Telegram) through Publer, right now. (LinkedIn paused by the owner, Nov 19 2026.)

  PUBLER_API_KEY=... python3 social/daily/publish.py <image.png> <caption.txt> [--draft] [--only x,facebook,telegram]

<caption.txt> is the X caption (with @handles). Facebook gets the same text with the @handles removed, unless
facebook.txt sits next to it. Telegram (the "Hotcoin Announcements" channel) is added automatically when
telegram.txt sits next to the caption (watch.py writes one: What to Watch goes to Telegram too, owner Nov 26 2026). --draft saves drafts
instead of publishing (for tests). Writes published.json next to the caption with each network's link.
The API key comes from the environment only. Never commit it.
"""
import argparse, json, os, re, subprocess, sys, time, unicodedata

KEY = os.environ['PUBLER_API_KEY']
WS = '6a6d512f7524b69b86f9c4dc'  # Publer workspace "hotcoin"
ACCOUNTS = {
    'twitter': '6a72f2aa4bc9fe4b339c4e09',   # Hotcoin 🟩 (X)
    'facebook': '6a72f281aed075b6f35a33c0',  # Hotcoin page
    'linkedin': '6a980801cb0f88ac5ed64d81',  # Hotcoin company page
    'telegram': '6b06a3329879bc40ec04e64e',  # Hotcoin Announcements channel
}
API = 'https://app.publer.com/api/v1'
H = ['-H', f'Authorization: Bearer-API {KEY}', '-H', f'Publer-Workspace-Id: {WS}']


def curl(*args):
    r = subprocess.run(['curl', '-s', '-m', '300', *H, *args], capture_output=True, text=True)
    return json.loads(r.stdout) if r.stdout.strip() else {}


def wait_job(job):
    r = {}
    for _ in range(60):
        r = curl(f'{API}/job_status/{job}')
        if r.get('status') not in ('working', 'queued', None):
            return r
        time.sleep(5)
    return r


def strip_handles(t):
    return re.sub(r'[ \t]*(?<![\w$])@\w+', '', t)


LIGHT = ((0, 4351), (8192, 8205), (8208, 8223), (8242, 8247))  # twitter-text: these code points weigh 1, all else 2


def x_len(t):
    """X's weighted length (twitter-text v3), erring high: emoji and CJK count 2, URLs 23, no free joiners."""
    t = re.sub(r'https?://\S+', 'x' * 23, unicodedata.normalize('NFC', t))
    n = 0
    for ch in t:
        c = ord(ch)
        if c in (0xFE0F, 0x200D):
            continue  # variation selector / zero-width joiner ride on the emoji before them
        n += 1 if any(a <= c <= b for a, b in LIGHT) and c != 0x20E3 else 2
    return n


def x_premium(account):
    for acc in curl(f'{API}/accounts') or []:
        if isinstance(acc, dict) and acc.get('id') == account:
            return bool(acc.get('premium'))
    return False


def x_check(link, text):
    """Read the live post back from X and confirm the whole caption is there. True / False / None (couldn't read)."""
    tid = (link or '').rstrip('/').split('/')[-1]
    if not tid.isdigit():
        return None
    for _ in range(3):
        r = subprocess.run(['curl', '-s', '-m', '30', f'https://cdn.syndication.twimg.com/tweet-result?id={tid}&token=a'],
                           capture_output=True, text=True)
        try:
            d = json.loads(r.stdout)
        except ValueError:
            time.sleep(10)
            continue
        live = ((d.get('note_tweet') or {}).get('text') or '') + '\n' + (d.get('text') or '')
        if d.get('note_tweet') and not d['note_tweet'].get('text'):
            # syndication returns only the note id for long posts: read the full text from fxtwitter instead
            f = subprocess.run(['curl', '-s', '-m', '30', f'https://api.fxtwitter.com/status/{tid}'],
                               capture_output=True, text=True)
            try:
                live = ((json.loads(f.stdout).get('tweet') or {}).get('text') or '') + '\n' + live
            except ValueError:
                pass
        # X shows links as 23-char t.co: compare with every URL collapsed so a link doesn't look like a cut
        norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'https?://\S+', 'URL', s)).strip()
        last = [l for l in text.strip().splitlines() if l.strip()][-1]
        return norm(last) in norm(live) and len(norm(live)) >= len(norm(text)) * 0.9
    return None


def find_post(account, start, state):
    for _ in range(30):
        r = curl(f'{API}/posts?account_ids[]={account}&state={state}&limit=8')
        for p in (r.get('posts', r) if isinstance(r, dict) else r) or []:
            if (p.get('text') or '').startswith(start) and (state == 'draft' or p.get('state') in ('published', 'failed', 'error')):
                return p
        time.sleep(10)
    return {}


ap = argparse.ArgumentParser()
ap.add_argument('image')
ap.add_argument('caption')
ap.add_argument('--draft', action='store_true')
ap.add_argument('--only', default='auto')
a = ap.parse_args()
if a.only == 'auto':
    has_tg = os.path.exists(os.path.join(os.path.dirname(os.path.abspath(a.caption)), 'telegram.txt'))
    a.only = 'twitter,facebook' + (',telegram' if has_tg else '')
# LinkedIn is paused (owner, Nov 19 2026: no daily Top 5 / What to Watch updates there until a new LinkedIn strategy).
if 'linkedin' in a.only.split(','):
    sys.exit('LinkedIn is paused by the owner (Nov 19, 2026). Remove linkedin from --only.')

d = os.path.dirname(os.path.abspath(a.caption))
x_text = open(a.caption).read().strip()
texts = {'twitter': x_text}
for net, f in (('facebook', 'facebook.txt'), ('linkedin', 'linkedin.txt'), ('telegram', 'telegram.txt')):
    p = os.path.join(d, f)
    texts[net] = open(p).read().strip() if os.path.exists(p) else strip_handles(x_text)

# X: never let a caption get cut. Over 280 goes out as an X Premium long post; without Premium, fall back to
# x-short.txt (watch.py writes one) or skip X rather than post a truncated caption.
x_long = x_len(texts['twitter']) > 280
x_skip = None
if 'twitter' in a.only.split(',') or 'x' in a.only.split(','):
    if x_long and not x_premium(ACCOUNTS['twitter']):
        short = os.path.join(d, 'x-short.txt')
        if os.path.exists(short) and x_len(open(short).read().strip()) <= 280:
            texts['twitter'], x_long = open(short).read().strip(), False
            print('twitter: account not Premium, using x-short.txt', file=sys.stderr)
        else:
            x_skip = f'caption is {x_len(texts["twitter"])} weighted chars, account not Premium and no x-short.txt <= 280'
if 'telegram' in a.only.split(',') and len(texts['telegram']) > 1024:
    sys.exit(f'telegram caption is {len(texts["telegram"])} chars, Telegram allows 1024 under a photo')
print(f'twitter: weighted length {x_len(texts["twitter"])}, long_post={x_long}', file=sys.stderr)

up = curl('-X', 'POST', f'{API}/media', '-F', f'file=@{a.image};type=image/png', '-F', 'in_library=false')
if 'id' not in up:
    sys.exit(f'image upload failed: {up}')
media = [{'id': up['id'], 'type': 'image', 'path': up.get('path')}]

nets = [{'x': 'twitter'}.get(n.strip(), n.strip()) for n in a.only.split(',')]
state = 'draft' if a.draft else 'scheduled'
endpoint = f'{API}/posts/schedule' if a.draft else f'{API}/posts/schedule/publish'
results = {}
for net in nets:
    if net == 'twitter' and x_skip:
        results[net] = {'state': None, 'link': None, 'id': None, 'error': x_skip}
        print(net, json.dumps(results[net], ensure_ascii=False))
        continue
    spec = {'type': 'photo', 'text': texts[net], 'media': media}
    if net == 'twitter' and x_long:
        spec['details'] = {'type': 'long_post'}
    body = json.dumps({'bulk': {'state': state, 'posts': [
        {'networks': {net: spec}, 'accounts': [{'id': ACCOUNTS[net]}]}]}})
    err = None
    for attempt in range(4):
        job = curl('-X', 'POST', endpoint, '-H', 'Content-Type: application/json', '-d', body).get('job_id')
        st = wait_job(job) if job else {'error': 'no job id'}
        pl = st.get('payload') or {}
        if isinstance(pl, dict):  # {"failures": {...}} for photo posts
            fails = [json.dumps(v, ensure_ascii=False)[:300] for v in (pl.get('failures') or {}).values()]
        else:
            fails = [p.get('failure', {}).get('message', '') for p in pl if isinstance(p, dict) and p.get('status') == 'failed']
        err = fails or st.get('error')
        if not err:
            break
        if 'duplicat' in json.dumps(err).lower():
            break  # the same post already went out (or is queued): never retry into a double post
        print(f'{net}: attempt {attempt + 1} failed: {err}', file=sys.stderr)
        time.sleep(75)  # Publer wants a one-minute gap between posts on the same account
    post = find_post(ACCOUNTS[net], texts[net][:100],  # 30 chars matched yesterday's same-template post (Dec 7 bug)
                      'draft' if a.draft else 'published') if not err else {}
    results[net] = {'state': post.get('state'), 'link': post.get('post_link'), 'id': post.get('id'),
                    'error': err or post.get('error')}
    if net == 'twitter' and not a.draft and not results[net]['error']:
        time.sleep(20)
        ok = x_check(results[net]['link'], texts[net])
        results[net]['verified_full_text'] = ok
        if ok is False:
            results[net]['error'] = 'X post is live but the caption was cut: fix it on X (edit) and check publish.py'
    print(net, json.dumps(results[net], ensure_ascii=False))

if not a.draft:
    pj = os.path.join(d, 'published.json')
    prev = json.load(open(pj)) if os.path.exists(pj) else {}  # a retry with --only keeps the other networks' links
    json.dump({**prev, **results}, open(pj, 'w'), indent=1)
sys.exit(1 if any(r['error'] for r in results.values()) else 0)
