#!/usr/bin/env python3
"""CHART LESSON build: fresh data -> render -> ig-news/media/<id>/ (v916.mp4, v916_tiktok.mp4, cover.jpg, contact.jpg, safezones.jpg).

usage:
  python3 ig-news/chartlesson/build.py ig-news/chartlesson/lessons/<lesson>.json            # full build (~6-8 min)
  python3 ig-news/chartlesson/build.py <lesson.json> --stills 0,5,12                        # PNG stills only (layout check)
  python3 ig-news/chartlesson/build.py <lesson.json> --skip-fetch                           # reuse out/<id>/data.json
  python3 ig-news/chartlesson/build.py <lesson.json> --skip-fetch --out <dir>               # test render, not into media/

First run: (cd ig-news/chartlesson && npm install). Chromium: /opt/pw-browsers/chromium (env CHROME to change).

Lesson spec (JSON; copy lessons/2026-12-02-btc-50-month-average.json):
  id, topic ("[word]" = accent colour; shown big for the whole video, plain words, no em dashes),
  asset {symbol (e.g. BTCUSDT), hotcoin (pair, default from symbol: btc_usdt; Hotcoin is the first price source), pair, name, ticker, logo (file in ig-news/assets/logos/), yahoo, coingecko},
  interval (1M | 1w | 1d), start (first bar shown), scale (log | linear),
  indicators [{id, type sma|ema|rsi|drawdown|volume, period, label, color blue|red|green|orange|purple, draw_step, dash}],
  panel (optional lower panel: {id, type rsi|volume|drawdown, period, levels, label}),
  steps [{title, note [<= 2 short lines], marks [...], focus [from, to|null] (zoom), dur (s)}]  (step 0 = hook/cover),
  sowhat {title, points [3 short sentences, "[x]" = highlighter], footer}, cta (IG only; TikTok gets none),
  music {id (Mixkit id, optional: default = least recently used calm track), start (s)}.
Marks: span (double arrow between two fields at t, e.g. from "ma" to "high"), ring (on low|high|close|"close-ma"),
  label (text at value v with an arrow to a series), shade (closes under/over a series), hline (level v or series@t),
  vband (t..t2 zone), dot, arrow (from [t, v] to [t, v]), panel_ring. Each: t, at (s into the step), color, text, sub, side, keep.
Tokens in any text (replaced with real numbers from the fetched data, printed for checking):
  {close@2026-11:$} -> $59,613   {high@2017-12:k} -> $19.8K   {high@2017-12/ma} -> 14.2x   {rsi@2026-11:1} -> 38.2
  {pct@2026-11:close/ma} -> -7.2%   inside a mark: {ratio} (to/from) {pct} {low:k} {close:$} {ma:k}

Music (owner, Dec 2): a real free track (Mixkit, via ig-news/tools/music.py, logged in state/music_used.json), never
generated music. Quiet background bed: two-pass loudnorm to -22 LUFS integrated, 1 s fade in, 2.5 s fade out.
"""
import json, os, re, subprocess, sys, shutil, math
HERE = os.path.dirname(os.path.abspath(__file__))
IG = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import fetch_data  # noqa: E402

FPS = 30
CHROME = os.environ.get('CHROME', '/opt/pw-browsers/chromium')
MUSIC_LUFS = -22
CALM = re.compile(r'(?i)lo-fi|serene|relax|sleepy|slow walk|tides|dreamin|thinking about|sweet september|dreamy|new york|hamptons|these nights')
PRICE_FIELDS = ('open', 'high', 'low', 'close')


def sh(cmd, **kw):
    print('$', ' '.join(cmd) if isinstance(cmd, list) else cmd, flush=True)
    return subprocess.run(cmd, check=True, **kw)


# ---------------- tokens ----------------
def fmt(v, f, is_price):
    if f == 'k':
        if abs(v) >= 1000:
            s = f'{v / 1000:.1f}'.rstrip('0').rstrip('.'); return f'${s}K'
        return f'${v:,.0f}' if abs(v) >= 100 else f'${v:,.2f}'
    if f == '$':
        return f'${v:,.0f}' if abs(v) >= 100 else f'${v:,.2f}'
    if f == 'pct':
        return f'{v:+.1f}%'
    if f and f.isdigit():
        return f'{v:,.{int(f)}f}'
    return (f'${v:,.0f}' if abs(v) >= 100 else f'${v:,.2f}') if is_price else f'{v:,.1f}'


def resolver(data):
    rows, series = data['rows'], data['series']
    pos = {r[0]: i for i, r in enumerate(rows)}

    def val(name, t):
        if t not in pos:
            i = next((k for k, r in enumerate(rows) if r[0] >= t), None)
            if i is None: raise SystemExit(f'token: no bar for {t}')
        else:
            i = pos[t]
        r = rows[i]
        if name in PRICE_FIELDS: return r[1 + PRICE_FIELDS.index(name)]
        if name in series and series[name][i] is not None: return series[name][i]
        raise SystemExit(f'token: no value {name}@{t}')

    def is_price(name, spec):
        return name in PRICE_FIELDS or any(ind['id'] == name and ind['type'] in ('sma', 'ema') for ind in spec.get('indicators', []))

    pat = re.compile(r'\{([A-Za-z_][A-Za-z0-9_]*)(?:@([0-9-]+))?(?:/([A-Za-z0-9_]+))?(?::([a-z$0-9]+|[A-Za-z0-9_]+/[A-Za-z0-9_]+))?\}')

    def resolve(text, spec, mark=None):
        def rep(m):
            name, t, den, f = m.groups()
            t = t or (mark or {}).get('t')
            if t is None: raise SystemExit(f'token {m.group(0)} needs @date (outside a mark)')
            if name in ('ratio', 'pct'):
                if f and '/' in f: a, b = f.split('/')
                else: a, b = (mark or {}).get('to', 'high'), (mark or {}).get('from', 'close')
                x, y = val(a, t), val(b, t)
                return f'{x / y:.1f}x' if name == 'ratio' else f'{(x / y - 1) * 100:+.1f}%'
            if den:
                return f'{val(name, t) / val(den, t):.1f}x'
            return fmt(val(name, t), f, is_price(name, spec))
        return pat.sub(rep, text)
    return resolve


def resolve_spec(spec, data):
    r = resolver(data)
    s = json.loads(json.dumps(spec))
    s['topic'] = r(s['topic'], spec)
    for st in s['steps']:
        st['title'] = r(st['title'], spec)
        st['note'] = [r(x, spec) for x in st.get('note', [])]
        for m in st.get('marks', []):
            for k in ('text', 'sub'):
                if m.get(k): m[k] = r(m[k], spec, m)
    s['sowhat']['points'] = [r(x, spec) for x in s['sowhat']['points']]
    if s['sowhat'].get('footer'): s['sowhat']['footer'] = r(s['sowhat']['footer'], spec)
    if s.get('cta'): s['cta'] = r(s['cta'], spec)
    bad = [t for t in json.dumps(s, ensure_ascii=False).split('"') if '\u2014' in t or '\u2013' in t]
    if bad: raise SystemExit(f'em/en dash in copy: {bad[:3]}')
    return s


def timeline(spec):
    starts, t = [], 0.0
    for st in spec['steps']:
        words = sum(len(x.split()) for x in st.get('note', []))
        d = st.get('dur') or max(6.0, 2.5 + 1.7 * len(st.get('marks', [])) + 0.18 * words)
        starts.append(round(t * FPS)); t += d
    sw = round(t * FPS)
    n = len(spec['sowhat']['points'])
    sd = spec['sowhat'].get('dur') or (1.6 + 1.9 * n + 3.2)
    return {'starts': starts, 'sowhat': sw, 'cta_at': sw + round((1.4 + 1.9 * n) * FPS), 'total': sw + round(sd * FPS)}


# ---------------- music ----------------
def pick_music(spec):
    m = spec.get('music') or {}
    lib = json.load(open(os.path.join(IG, 'assets', 'music', 'library.json')))
    used = json.load(open(os.path.join(IG, 'state', 'music_used.json')))
    tid = str(m['id']) if m.get('id') else None
    if not tid:
        pool = [k for k, v in lib.items() if v['tag'] in ('lo-fi', 'chill') and CALM.search(v['name'])]
        pool.sort(key=lambda k: (len(used) - used[::-1].index(k) if k in used else -1, int(k)))   # never used first, then oldest
        tid = pool[0]
    out = subprocess.run([sys.executable, os.path.join(IG, 'tools', 'music.py'), 'get', tid], check=True, capture_output=True, text=True).stdout.strip().splitlines()
    return tid, out[0], out[1].replace('CREDIT: ', ''), float(m.get('start', 0))


def make_bed(mp3, start, dur, out):
    base = f'atrim=start={start}:duration={dur},asetpts=PTS-STARTPTS,afade=t=in:d=1.0,afade=t=out:st={max(0, dur - 2.5):.2f}:d=2.5'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', mp3, '-af', f'{base},loudnorm=I={MUSIC_LUFS}:TP=-3:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    j = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
    ln = (f"loudnorm=I={MUSIC_LUFS}:TP=-3:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    sh(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', f'{base},{ln},aresample=48000', '-c:a', 'aac', '-b:a', '160k', out])


def lufs(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    return float(m[-1]) if m else None


# ---------------- checks ----------------
def contact(mp4, out, total_s):
    cols = 8; rows = math.ceil(total_s / cols)
    sh(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-vf', f"fps=1,scale=216:-1,drawtext=text='%{{pts\\:hms}}':x=4:y=4:fontsize=14:fontcolor=red,tile={cols}x{rows}", '-frames:v', '1', out])


def safezones(cover, out):
    sys.path.insert(0, os.path.join(IG, 'tools')); import safezones as sz   # Dec 7 rule: top 180, bottom 280, right 140
    sz.draw(cover, out, half=True)


def main():
    a = sys.argv[1:]
    spec_path = a[0]
    stills = a[a.index('--stills') + 1] if '--stills' in a else None
    spec = json.load(open(spec_path))
    sys.path.insert(0, os.path.join(IG, 'tools')); import lint_public_text  # owner rule Dec 5
    lint_public_text.guard(spec, 'chartlesson/build.py: ')
    sid = spec['id']
    work = os.path.join(HERE, 'out', sid); os.makedirs(work, exist_ok=True)
    pub = os.path.join(HERE, 'public'); os.makedirs(pub, exist_ok=True)
    dpath = os.path.join(work, 'data.json')
    if '--skip-fetch' in a and os.path.exists(dpath):
        data = json.load(open(dpath))
    else:
        data = fetch_data.fetch(spec); json.dump(data, open(dpath, 'w'))
    print(f"data: {len(data['rows'])} bars {data['rows'][0][0]}..{data['rows'][-1][0]}, last complete {data['rows'][data['last_final']][0]}")
    print('second-source check:', json.dumps(data['check']))
    if data['check'].get('flags'): print('WARNING check flags:', data['check']['flags'])

    rs = resolve_spec(spec, data)
    logo = spec['asset']['logo']
    shutil.copy(os.path.join(IG, 'assets', 'logos', logo), os.path.join(pub, 'asset-' + logo))
    shutil.copy(os.path.join(HERE, 'assets', 'hotcoin-logo-black.png'), os.path.join(pub, 'hotcoin-logo-black.png'))
    rs['asset']['logo_file'] = 'asset-' + logo
    tl = timeline(rs)
    print('copy (check every number):')
    print('  TOPIC:', rs['topic'])
    for k, st in enumerate(rs['steps']):
        print(f"  [{tl['starts'][k] / FPS:5.1f}s] {st['title']} | " + ' / '.join(st['note']) + ''.join(f"\n           mark {m['type']}: {m.get('text', '')} {m.get('sub', '')}" for m in st.get('marks', []) if m.get('text') or m.get('sub')))
    print(f"  [{tl['sowhat'] / FPS:5.1f}s] {rs['sowhat']['title']}"); [print('     -', p) for p in rs['sowhat']['points']]
    print(f"  total {tl['total'] / FPS:.1f}s")

    base = {'spec': rs, 'data': data, 'timeline': tl}
    for name, cta in (('ig', True), ('tiktok', False)):
        json.dump({**base, 'cta': cta}, open(os.path.join(work, f'props_{name}.json'), 'w'))
    rend = ['npx', 'remotion']
    common = [f'--browser-executable={CHROME}', '--log=error']
    if stills:
        for s in stills.split(','):
            fr = min(tl['total'] - 1, round(float(s) * FPS))
            sh(rend + ['still', 'src/index.ts', 'ChartLesson', os.path.join(work, f'still_{s}.png'), f'--frame={fr}', f"--props={os.path.join(work, 'props_ig.json')}"] + common, cwd=HERE)
        print('stills in', work); return

    media = a[a.index('--out') + 1] if '--out' in a else os.path.join(IG, 'media', sid)   # --out DIR: test renders
    os.makedirs(media, exist_ok=True)
    tid, mp3, credit, mstart = pick_music(spec)
    bed = os.path.join(work, 'music.m4a')
    make_bed(mp3, mstart, tl['total'] / FPS, bed)
    for name, outname in (('ig', 'v916.mp4'), ('tiktok', 'v916_tiktok.mp4')):
        raw = os.path.join(work, f'{name}_raw.mp4')
        sh(rend + ['render', 'src/index.ts', 'ChartLesson', raw, f"--props={os.path.join(work, f'props_{name}.json')}", '--muted', '--codec=h264', '--crf=18', '--concurrency=4'] + common, cwd=HERE)
        sh(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-i', bed, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', os.path.join(media, outname)])
    # 4:5 cuts (owner, Dec 2): v45.mp4 (with CTA) for Telegram, v45_tiktok.mp4 (no CTA) for Hotcoin Research X.
    # Dec 7 layout: content runs from the logo (y 188) to the low note (~y 1610), taller than 1350, so take y 186..1626
    # and scale it to 1350 high; the white background makes the 34 px side pads invisible.
    for src, dst in (('v916.mp4', 'v45.mp4'), ('v916_tiktok.mp4', 'v45_tiktok.mp4')):
        sh(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(media, src), '-vf',
            'crop=1080:1440:0:186,scale=1012:1350:flags=lanczos,pad=1080:1350:34:0:white', '-c:v', 'libx264', '-preset', 'medium',
            '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', os.path.join(media, dst)])
    v = os.path.join(media, 'v916.mp4')
    sh(['ffmpeg', '-v', 'error', '-y', '-i', v, '-frames:v', '1', '-q:v', '2', os.path.join(media, 'cover.jpg')])
    contact(v, os.path.join(media, 'contact.jpg'), tl['total'] / FPS)
    contact(os.path.join(media, 'v916_tiktok.mp4'), os.path.join(work, 'contact_tiktok.jpg'), tl['total'] / FPS)
    safezones(os.path.join(media, 'cover.jpg'), os.path.join(media, 'safezones.jpg'))
    L = lufs(v)
    info = {'id': sid, 'topic': rs['topic'], 'duration_s': round(tl['total'] / FPS, 2), 'music': {'mixkit_id': tid, 'credit': credit, 'start': mstart, 'lufs': L},
            'data_source': data['source'], 'fetched': data['fetched'], 'check': data['check'],
            'copy': {'steps': [{'title': s['title'], 'note': s['note'], 'marks': [m.get('text', '') + ' ' + m.get('sub', '') for m in s.get('marks', [])]} for s in rs['steps']],
                     'sowhat': rs['sowhat']['points']}}
    json.dump(info, open(os.path.join(media, 'build.json'), 'w'), indent=1, ensure_ascii=False)
    print(f'music: {credit} (Mixkit #{tid}), integrated loudness {L} LUFS')
    print('done:', media)


if __name__ == '__main__':
    main()
