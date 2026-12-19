import json, re, subprocess, sys, time, statistics, urllib.request, datetime as dt
OUT = sys.argv[1]
Q = {
 'history-life': ['your life as a medieval peasant', 'what life was like in ancient rome animated', 'history explained stick figures', 'worst jobs in history animated', 'things that used to be illegal history', 'daily life in history explained'],
 'finance-simple': ['economics explained simply animated', 'how money works explained like you are 5', 'why are things so expensive explained animation', 'how rich people avoid taxes explained animated'],
 'psychology': ['psychology explained animated stick figure', 'why your brain does this animated', 'dark psychology explained animation', 'stoicism explained animated'],
 'gym-traits': ['talent vs discipline animation', 'discipline vs motivation stick figure', 'day 1 vs day 365 gym animation', 'stickman gym motivation'],
 'science-whatif': ['what if explained animation stick figure', 'how does it work explained cartoon', 'what happens to your body if animated'],
}
def get(url):
    r = urllib.request.Request(url, headers={'Accept-Language': 'en-US,en', 'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(r, timeout=40).read().decode('utf-8', 'ignore')
hits = {}
for niche, qs in Q.items():
    for q in qs:
        try:
            o = subprocess.run(['yt-dlp', '--flat-playlist', '-J', f'ytsearch50:{q}'], capture_output=True, text=True, timeout=300).stdout
            for e in json.loads(o).get('entries') or []:
                c = e.get('channel_id')
                if not c: continue
                h = hits.setdefault(c, {'channel': e.get('channel'), 'niche': set(), 'hits': []})
                h['niche'].add(niche); h['hits'].append((e.get('view_count') or 0, int(e.get('duration') or 0), e.get('title')))
        except Exception as ex: print('search fail', q, ex, flush=True)
        print('searched', niche, q, len(hits), flush=True)
now = dt.datetime.now(dt.timezone.utc)
def num(s):
    s = s.replace(',', ''); m = re.match(r'([\d.]+)\s*(thousand|million|billion|K|M|B)?', s)
    if not m: return None
    f = {'thousand': 1e3, 'K': 1e3, 'million': 1e6, 'M': 1e6, 'billion': 1e9, 'B': 1e9}.get(m.group(2), 1)
    return int(float(m.group(1)) * f)
rows = []
for i, (c, h) in enumerate(hits.items()):
    try:
        x = get(f'https://www.youtube.com/feeds/videos.xml?channel_id={c}')
        pub = re.findall(r'<yt:videoId>([^<]+)</yt:videoId>.*?<published>([^<]+)</published>.*?views="(\d+)"', x, re.S)
        if not pub: continue
        p = get(f'https://www.youtube.com/channel/{c}/videos')
        sub = re.findall(r'"accessibilityLabel":"([\d.,]+ ?(?:thousand|million|billion)? subscribers?)', p)
        subs = num(sub[0]) if sub else None
        lens = dict(re.findall(r'"contentId":"([\w-]{11})".{0,4000}?"text":"(\d{1,2}:\d{2}(?::\d{2})?)"', p, re.S))
        vids = []
        for vid, d, v in pub:
            t = dt.datetime.fromisoformat(d); age = (now - t).total_seconds() / 86400
            L = lens.get(vid); sec = None
            if L:
                parts = [int(z) for z in L.split(':')]; sec = parts[-1] + 60 * parts[-2] + (3600 * parts[0] if len(parts) == 3 else 0)
            vids.append({'id': vid, 'age': round(age, 1), 'views': int(v), 'sec': sec})
        rows.append({'cid': c, 'channel': h['channel'], 'niche': sorted(h['niche']), 'subs': subs, 'videos': vids, 'search': h['hits'][:5]})
    except Exception as ex: print('chan fail', h['channel'], ex, flush=True)
    if i % 20 == 0: print('chan', i, len(hits), flush=True)
    time.sleep(0.4)
json.dump(rows, open(OUT, 'w'), indent=0); print('DONE', len(rows), flush=True)
