"""Upload a finished reel to Publer and publish it now to Instagram (Reel, also on grid),
TikTok and Facebook (Reel). Retries when Publer reports a clash with another post
(it needs a one-minute gap). Prints the live links.

Usage: PUBLER_API_KEY=... python3 scripts/publish.py out/<slug>.mp4 episodes/<slug>/caption.md [out/<slug>-thumb.jpg] [--at ISO-time]
--at schedules the posts for that time (with UTC offset) instead of publishing now.
Before uploading it refuses to post within 6 h of another video on IG/TikTok, 2 h of a photo post there, or 1 h of any FB post (gap_check);
--force skips that check, --only limits it to the listed networks.
The optional third argument is a cover image (see scripts/thumb.sh). It is uploaded to Publer and set as the
default thumbnail on all three networks (Instagram cover, Facebook Reel cover, TikTok cover).
The API key comes from the environment only. Never commit it.
"""
import json, os, subprocess, sys, time
from datetime import datetime, timedelta, timezone

KEY = os.environ['PUBLER_API_KEY']
WS = '6a6d512f7524b69b86f9c4dc'  # Publer workspace "hotcoin"
ACCOUNTS = {
    'instagram': '6a72f29a4bc9fe4b339c4dec',  # Hotcoin Exchange
    'tiktok': '6adffa89cedef2e3f1877ef6',     # Hotcoin Exchange (@hotcoin.com)
    'facebook': '6a72f281aed075b6f35a33c0',   # Hotcoin page
}
API = 'https://app.publer.com/api/v1'
H = ['-H', f'Authorization: Bearer-API {KEY}', '-H', f'Publer-Workspace-Id: {WS}']


def curl(*args):
    r = subprocess.run(['curl', '-s', '-m', '600', *H, *args], capture_output=True, text=True)
    return json.loads(r.stdout) if r.stdout.strip() else {}


def wait_job(job):
    for _ in range(90):
        r = curl(f'{API}/job_status/{job}')
        if r.get('status') not in ('working', 'queued', None):
            return r
        time.sleep(10)
    return r


def find_post(account, text_start):
    for _ in range(40):
        r = curl(f'{API}/posts?account_ids[]={account}&limit=6')
        posts = r.get('posts', r) if isinstance(r, dict) else r
        for p in posts or []:
            if (p.get('text') or '').startswith(text_start):
                if p.get('state') in ('published', 'failed', 'error'):
                    return p
        time.sleep(15)
    return {}


GAP_H = 6  # min hours between this video and another VIDEO on Instagram/TikTok (review 2026-12-14:
# TikTok gave 7 and 8 reach to the two story reels posted ~3 to 6 h after another reel, vs 200 to 700 normally)
# Owner, Dec 15 2026: IG/TikTok go to 2 videos a day (news clip ~12:00, story reel 21:30), so the gap is per kind:
GAP_PHOTO_H = 2   # vs a photo/carousel post on Instagram/TikTok
GAP_FB_H = 1      # Facebook carries 5+ posts a day from other routines; only avoid landing on top of one


def is_video(p):
    """Publer post type; unknown counts as video so the check stays strict."""
    t = str(p.get('type') or p.get('post_type') or '').lower()
    return not t or any(k in t for k in ('video', 'reel', 'short'))


def gap_hours(net, p):
    if net == 'facebook':
        return GAP_FB_H
    return GAP_H if is_video(p) else GAP_PHOTO_H
BJ = timezone(timedelta(hours=8))  # Beijing; the container clock is UTC, never read it as Beijing time


def post_time(p):
    for k in ('scheduled_at', 'published_at', 'created_at'):
        v = p.get(k) if isinstance(p, dict) else None
        if v:
            try:
                t = datetime.fromisoformat(str(v).replace('Z', '+00:00'))
                return t if t.tzinfo else t.replace(tzinfo=timezone.utc)
            except ValueError:
                pass
    return None


def gap_check(at_iso=None):
    """Stop if another post on the IG/TikTok/FB accounts is within GAP_H hours of our posting time.
    Fails open (warns and goes on) if Publer's answer can't be read. --force skips it."""
    when = datetime.fromisoformat(at_iso) if at_iso else datetime.now(timezone.utc)
    clashes, seen = [], 0
    for net, acc in ACCOUNTS.items():
        if ONLY and net not in ONLY:
            continue
        for q in ('', '&state=scheduled'):
            r = curl(f'{API}/posts?account_ids[]={acc}&limit=10{q}')
            posts = r.get('posts', []) if isinstance(r, dict) else (r if isinstance(r, list) else [])
            for p in posts:
                t = post_time(p)
                if not t:
                    continue
                seen += 1
                if abs((t - when).total_seconds()) < gap_hours(net, p) * 3600:
                    clashes.append(f"{net}: {(p.get('text') or '')[:50]!r} at {t.astimezone(BJ):%Y-%m-%d %H:%M} Beijing")
    print(f'posting time {when.astimezone(BJ):%Y-%m-%d %H:%M} Beijing')
    if not seen:
        print('gap check: could not read post times from Publer, check the queue by hand')
    elif clashes:
        sys.exit(f'gap check: another post is too close ({GAP_H} h video / {GAP_PHOTO_H} h photo on IG/TikTok, {GAP_FB_H} h on FB), pick a later --at (or --force):\n  ' + '\n  '.join(dict.fromkeys(clashes)))


AT = None  # optional --at 2026-11-25T20:30:00+08:00 schedules instead of posting now (uses /posts/schedule;
# /posts/schedule/publish ignores scheduled_at and posts immediately, learned 2026-11-23). Untested: check Publer's queue after use.
ONLY = None  # optional --only tiktok,facebook (e.g. to finish a run that stopped after one network)
if '--only' in sys.argv:
    i = sys.argv.index('--only'); ONLY = sys.argv[i + 1].split(','); del sys.argv[i:i + 2]
if '--at' in sys.argv:
    i = sys.argv.index('--at'); AT = sys.argv[i + 1]; del sys.argv[i:i + 2]
FORCE = '--force' in sys.argv
if FORCE:
    sys.argv.remove('--force')
if __name__ == '__main__' and not FORCE:
    gap_check(AT)
video, caption_file = sys.argv[1], sys.argv[2]
caption = open(caption_file).read().strip()
up = curl('-X', 'POST', f'{API}/media', '-F', f'file=@{video};type=video/mp4', '-F', 'in_library=true')
if 'id' not in up:
    sys.exit(f'upload failed: {up}')
media = up['id']
th = up['thumbnails'][0]

# media entry per network; with a cover image, append it to the video's thumbnails and select it
def vid(tiktok=False):
    m = {'id': media, 'type': 'video'}
    if tiktok:
        m['thumbnails'] = [{'real': th['real'], 'small': th['small']}]
    if cover:
        thumbs = [{'real': th['real'], 'small': th['small']}] if tiktok else list(up['thumbnails'])
        m['thumbnails'] = thumbs + [{'real': cover['path'], 'small': cover.get('thumbnail') or cover['path']}]
        m['default_thumbnail'] = len(thumbs)
    return m

cover = None
if len(sys.argv) > 3:
    cover = curl('-X', 'POST', f'{API}/media', '-F', f'file=@{sys.argv[3]};type=image/jpeg', '-F', 'in_library=false')
    if 'path' not in cover:
        print(f'cover upload failed, posting with the default frame: {cover}')
        cover = None

networks = {
    'instagram': {'type': 'video', 'text': caption, 'media': [vid()],
                  'details': {'type': 'reel', 'feed': True}},
    'tiktok': {'type': 'video', 'text': caption.replace('•', '#'), 'media': [vid(tiktok=True)],
               'details': {'privacy': 'PUBLIC_TO_EVERYONE', 'comment': True, 'duet': True, 'stitch': True}},
    'facebook': {'type': 'video', 'text': caption, 'media': [vid()],
                 'details': {'type': 'reel'}},
}

results = {}
for net, payload in networks.items():
    if ONLY and net not in ONLY:
        continue
    body = json.dumps({'bulk': {'state': 'scheduled', 'posts': [
        {'networks': {net: payload}, 'accounts': [dict({'id': ACCOUNTS[net]}, **({'scheduled_at': AT} if AT else {}))]}]}})
    for attempt in range(5):
        job = curl('-X', 'POST', f'{API}/posts/schedule' if AT else f'{API}/posts/schedule/publish', '-H', 'Content-Type: application/json',
                   '-d', body).get('job_id')
        st = wait_job(job) if job else {}
        pl = st.get('payload', []) if isinstance(st, dict) else []
        pl = pl if isinstance(pl, list) else []  # /posts/schedule returns a string payload on success (seen 2026-11-26)
        fails = [p.get('failure', {}).get('message', '') for p in pl if isinstance(p, dict) and p.get('status') == 'failed']
        if not fails:
            break
        print(f'{net}: attempt {attempt + 1} failed: {fails}')
        time.sleep(75)
    if AT:
        results[net] = {'state': 'scheduled' if not fails else 'failed', 'at': AT, 'error': fails or None}
        print(net, results[net]); time.sleep(5); continue
    post = find_post(ACCOUNTS[net], caption.replace('•', '#')[:30] if net == 'tiktok' else caption[:30])
    results[net] = {'state': post.get('state'), 'link': post.get('post_link'), 'error': post.get('error')}
    print(net, results[net])
    time.sleep(70)  # keep a gap before the next network

json.dump(results, open(os.path.join(os.path.dirname(caption_file), 'published.json'), 'w'), indent=1)
