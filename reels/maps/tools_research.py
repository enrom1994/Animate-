# The research step before every script: find the Shorts that already went viral on the topic, then take at least three with
# over 1,000,000 views apart (hook, pacing, twists) and write <film>/REFERENCES.md. The script is written from that file.
# No AI images or generators anywhere: speech recognition is the local Parakeet model; cuts are measured with ffmpeg.
#
#   python3 tools_research.py find <film dir> "query one" "query two" ...     -> <film>/refs.json (candidates, best first;
#                                                                                this year's uploads only, unless --any-date)
#   python3 tools_research.py analyze <film dir> video1.mp4 video2.mp4 ...     -> <film>/REFERENCES.md (+ refs_analysis.json)
#
# YouTube refuses downloads from cloud machines, so the reference videos are fetched on your own computer (the links are in
# refs.json and REFERENCES.md) or uploaded; analyze then works on the files. Name each file by its video id (EocJm3Dry4E.mp4) so
# the report can join it to its views and link.
import json, os, re, sys, glob, subprocess, numpy as np

MIN_VIEWS, MAX_DUR = 1_000_000, 180
# The "rules in other countries" channel (reels/maps/rules/) has its own bar, set by the user on 2026-12-19: no topic in that format has
# three Shorts over 1M this year (reels/research/2026-12-19_RULES_COMPETITORS.md), so a reference there needs 300,000+ views AND 20x or
# more its own channel's median (the median of that channel's latest 30 Shorts or videos), so a big channel's ordinary video never counts.
RULES_VIEWS, RULES_MULT = 300_000, 20
def bar(film):
    return (RULES_VIEWS, RULES_MULT) if '/maps/rules/' in os.path.abspath(film) + '/' else (MIN_VIEWS, None)
_med = {}
_PAT = re.compile(r'"overlayMetadata":\{"primaryText":\{"content":"(?:[^"\\]|\\.)*"\},"secondRow":\{"metadataParts":\[\{"text":\{"content":"([^"]*) views?"')
def _num(t):
    t = t.replace(',', ''); k = {'K': 1e3, 'M': 1e6, 'B': 1e9}
    if not t or not t[0].isdigit(): return 0
    return int(float(t[:-1]) * k[t[-1]]) if t[-1] in k else int(float(t))
def channel_median(cid):
    if not cid: return None
    if cid not in _med:
        # the Shorts tab's view counts are only on the public page (yt-dlp's flat listing leaves them empty); a channel with no
        # Shorts tab falls back to its latest 30 videos, whose counts yt-dlp does give
        r = subprocess.run(['curl', '-s', '-H', 'Accept-Language: en-US', f'https://www.youtube.com/channel/{cid}/shorts'], capture_output=True, text=True, timeout=60)
        vals = [v for v in (_num(t) for t in _PAT.findall(r.stdout)[:30]) if v > 0]
        if len(vals) < 4:
            r = subprocess.run(['yt-dlp', f'https://www.youtube.com/channel/{cid}/videos', '--flat-playlist', '--playlist-end', '30', '-J'], capture_output=True, text=True, timeout=300)
            try: vals = [e.get('view_count') for e in json.loads(r.stdout).get('entries', []) if e.get('view_count')]
            except Exception: vals = []
        _med[cid] = float(np.median(vals)) if len(vals) >= 4 else None
    return _med[cid]
SHORT_FILTER = 'EgIYAQ%253D%253D'   # YouTube's "under 4 minutes" search filter (any upload date)
# "uploaded this year" + "under 4 minutes": the default since ep. 1 of the rules channel, whose three 1M+ references turned out to be
# horizontal videos from a decade ago. Lifetime views on an old video say little about what the Shorts feed rewards now.
RECENT_FILTER = 'EgQIBRgB'

def find(film, queries, recent=True):
    seen, out = set(), []; mv, mm = bar(film)
    for q in queries:
        url = f"https://www.youtube.com/results?search_query={q.replace(' ', '+')}&sp={RECENT_FILTER if recent else SHORT_FILTER}"
        r = subprocess.run(['yt-dlp', url, '--flat-playlist', '--playlist-end', '40', '-J'], capture_output=True, text=True, timeout=300)
        try: entries = json.loads(r.stdout).get('entries', [])
        except Exception: print('search failed:', q, r.stderr[-300:]); continue
        for e in entries:
            vid, v, d = e.get('id'), e.get('view_count') or 0, e.get('duration') or 0
            if not vid or vid in seen: continue
            seen.add(vid); x = {'id': vid, 'title': e.get('title'), 'channel': e.get('channel') or e.get('uploader'), 'views': v, 'duration': d,
                                'url': f'https://www.youtube.com/shorts/{vid}', 'query': q, 'qualifies': v >= mv and 0 < d <= MAX_DUR}
            if mm and x['qualifies']:
                med = channel_median(e.get('channel_id')); x['channel_median'] = med; x['multiple'] = round(v / med, 1) if med else None
                x['qualifies'] = bool(med) and v / med >= mm
            out.append(x)
    out.sort(key=lambda x: (not x['qualifies'], -x['views']))
    os.makedirs(film, exist_ok=True); json.dump(out, open(f'{film}/refs.json', 'w'), indent=1)
    ok = [x for x in out if x['qualifies']]
    print(f'{len(out)} candidates, {len(ok)} with over {mv:,} views' + (f' at {mm}x+ their channel median' if mm else '') + f' and under {MAX_DUR} s')
    for x in ok[:10]: print(f"  {x['views']:>12,}  {x['duration']:>4}s  {x['id']}  " + (f"{x['multiple']:>6}x  " if mm else '') + f"{x['title'][:70]}")
    return ok

# --- analysis -------------------------------------------------------------------------------------------------------------
TWIST = ['but', 'however', 'actually', 'turns out', 'except', 'until', 'instead', 'wait', 'secret', 'only', 'the catch', 'the real reason',
         'here\'s the thing', 'nobody', 'never', 'yet', 'so why', 'which means', 'and that\'s why', 'plot twist', 'in fact']
def recognizer():
    import sherpa_onnx
    m = glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '.claude', 'kit', 'models', 'sherpa-onnx-nemo-parakeet*'))[0]
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{m}/encoder.int8.onnx', decoder=f'{m}/decoder.int8.onnx', joiner=f'{m}/joiner.int8.onnx', tokens=f'{m}/tokens.txt', model_type='nemo_transducer')
def transcribe(rec, path):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    words, sr, step = [], 16000, 20 * 16000
    for i in range(0, len(a), step):
        s = rec.create_stream(); s.accept_waveform(sr, a[i:i + step]); rec.decode_stream(s); r = s.result
        for tk, t in zip(r.tokens, r.timestamps):
            t += i / sr
            if tk.startswith(' ') or tk.startswith('▁') or not words: words.append([tk.strip(' ▁'), t])
            else: words[-1][0] += tk
    return [(w, t) for w, t in words if w], len(a) / sr
def cuts(path, thr=0.3):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-vf', f"select='gt(scene,{thr})',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True)
    return [float(x) for x in re.findall(r'pts_time:([0-9.]+)', r.stderr)]
def sentences(words):
    out, cur = [], []
    for w, t in words:
        cur.append((w, t))
        if re.search(r'[.?!]$', w): out.append(cur); cur = []
    if cur: out.append(cur)
    return [{'t': s[0][1], 'text': ' '.join(w for w, _ in s)} for s in out]
def analyze(film, files):
    mv, mm = bar(film)
    meta = {x['id']: x for x in json.load(open(f'{film}/refs.json'))} if os.path.exists(f'{film}/refs.json') else {}
    rec = recognizer(); res = []
    for f in files:
        vid = os.path.splitext(os.path.basename(f))[0]; m = meta.get(vid, {})
        words, dur = transcribe(rec, f); sn = sentences(words); cs = cuts(f)
        n = len(words); low = [w.lower().strip('.,?!') for w, _ in words]
        tw = []
        for s in sn:
            tx = ' ' + s['text'].lower() + ' '
            hit = [k for k in TWIST if f' {k} ' in tx or tx.startswith(f' {k},')]
            if hit and s['t'] > 2: tw.append({'t': round(s['t'], 1), 'markers': hit, 'text': s['text']})
        first, last = (sn[0]['text'] if sn else ''), (sn[-1]['text'] if sn else '')
        fw, lw = set(re.findall(r'[a-z]+', first.lower())) - {'the', 'a', 'and', 'is', 'of', 'to', 'in', 'it', 'this', 'that'}, set(re.findall(r'[a-z]+', last.lower()))
        r = {'id': vid, 'title': m.get('title', vid), 'views': m.get('views'), 'multiple': m.get('multiple'), 'url': m.get('url'), 'file': f, 'duration': round(dur, 1),
             'words': n, 'wps': round(n / max(dur, 1), 2), 'words_first_5s': sum(1 for _, t in words if t < 5),
             'hook': first, 'hook_ends_at': round(sn[1]['t'], 1) if len(sn) > 1 else round(dur, 1), 'hook_is_question': '?' in ' '.join(s['text'] for s in sn[:2]),
             'cuts': len(cs), 'avg_shot': round(dur / (len(cs) + 1), 2), 'cuts_first_5s': sum(1 for c in cs if c < 5),
             'twists': tw, 'ending': last, 'loops_to_hook': round(len(fw & lw) / max(1, len(fw)), 2),
             'sentences': [{'t': round(s['t'], 1), 'text': s['text']} for s in sn]}
        res.append(r); print(f"{vid}: {dur:.0f} s, {r['wps']} words/s, {len(cs)} cuts (avg shot {r['avg_shot']} s), {len(tw)} turns")
    json.dump(res, open(f'{film}/refs_analysis.json', 'w'), indent=1)
    L = [f'# References: {os.path.basename(os.path.abspath(film))}', '',
         f'At least three Shorts with over {mv:,} views each' + (f' and {mm}x or more their own channel\'s median' if mm else '') + ', transcribed locally (Parakeet) and measured (ffmpeg scene cuts). '
         'The script borrows their structure, never their words.', '',
         '| Video | Views | Length | Words/s | Cuts (avg shot) | Hook ends | Question hook | Turns | Loops to hook |', '|---|---|---|---|---|---|---|---|---|']
    for r in res:
        L.append(f"| [{(r['title'] or r['id'])[:50]}]({r['url'] or r['file']}) | {r['views'] or '?':,} | {r['duration']} s | {r['wps']} | {r['cuts']} ({r['avg_shot']} s) | {r['hook_ends_at']} s | {'yes' if r['hook_is_question'] else 'no'} | {len(r['twists'])} | {r['loops_to_hook']} |"
                 if isinstance(r['views'], int) else f"| {r['title']} | ? | {r['duration']} s | {r['wps']} | {r['cuts']} ({r['avg_shot']} s) | {r['hook_ends_at']} s | {'yes' if r['hook_is_question'] else 'no'} | {len(r['twists'])} | {r['loops_to_hook']} |")
    ok = [r for r in res if (r['views'] or 0) >= mv and (not mm or (r['multiple'] or 0) >= mm)]
    L += ['', f"**{len(ok)} of {len(res)} references have over {mv:,} views" + (f" at {mm}x+ their channel" if mm else '') + ".** " + ('Enough to write the script.' if len(ok) >= 3 else 'Not enough yet: the script waits for three.'), '']
    for r in res:
        L += [f"## {r['title']}", f"- Hook ({r['hook_ends_at']} s): \"{r['hook']}\"", f"- Pace: {r['wps']} words/s, {r['words_first_5s']} words in the first 5 s; {r['cuts']} cuts, one every {r['avg_shot']} s ({r['cuts_first_5s']} in the first 5 s)",
              '- Turns (where the story changes direction):'] + [f"  - {x['t']} s [{', '.join(x['markers'])}] {x['text']}" for x in r['twists']] + \
             [f"- Ending: \"{r['ending']}\" (shares {int(r['loops_to_hook'] * 100)}% of the hook's words)", '', '<details><summary>Transcript</summary>', ''] + \
             [f"{s['t']:>6.1f}  {s['text']}" for s in r['sentences']] + ['', '</details>', '']
    open(f'{film}/REFERENCES.md', 'w').write('\n'.join(L)); print(f'{film}/REFERENCES.md')

if __name__ == '__main__':
    cmd, film, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
    if cmd == 'find': find(film, [q for q in rest if q != '--any-date'], recent='--any-date' not in rest)
    else: analyze(film, rest)
