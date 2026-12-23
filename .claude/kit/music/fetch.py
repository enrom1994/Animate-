"""Fetch the licensed music library into kit/music/library. The tracks may not be redistributed on their own
(Scott Buckley's terms), so they are NOT committed: run this once per machine.   python3 .claude/kit/music/fetch.py
The Scott Buckley tracks are CC BY 4.0 (the Open Goldberg recordings are CC0): put its credit line (catalog.csv, column credit) in the YouTube description of any video
that uses it, or the video may get a copyright claim. Source of the shortlist: the cinetic-studio catalog (MIT)."""
import csv, os, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.join(HERE, 'library')
CREDIT = "'{title}' by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au"
TRACKS = [  # file, title, tags, url
    ('sb_awakening.mp3', 'Awakening', 'cinematic intimate harp strings', 'https://www.scottbuckley.com.au/wp-content/audio/sb_awakening.mp3'),
    ('sb_lifeinsilico.mp3', 'Life in Silico', 'piano strings playful tender', 'https://www.scottbuckley.com.au/library/wp-content/uploads/2021/07/sb_lifeinsilico.mp3'),
    ('sb_eidolon.mp3', 'Eidolon', 'chamber cello harp pulse playful', 'https://www.scottbuckley.com.au/library/wp-content/uploads/2016/01/sb_eidolon.mp3'),
    ('sb_wonderful.mp3', 'Wonderful', 'pop playful organ piano warm', 'https://www.scottbuckley.com.au/wp-content/audio/sb_wonderful.mp3'),
    ('goldberg_aria.mp3', 'Goldberg Variations, BWV 988: Aria (Kimiko Ishizaka, Open Goldberg)', 'solo piano calm slow classical',
     'https://archive.org/download/OpenGoldbergVariations/Kimiko%20Ishizaka%20-%20J.S.%20Bach-%20-Open-%20Goldberg%20Variations%2C%20BWV%20988%20%28Piano%29%20-%2001%20Aria.mp3'),
    ('goldberg_aria_dacapo.mp3', 'Goldberg Variations, BWV 988: Aria da capo (Kimiko Ishizaka, Open Goldberg)', 'solo piano calm slow classical ending',
     'https://archive.org/download/OpenGoldbergVariations/KimikoIshizaka-J.s.Bach--open-GoldbergVariationsBwv988piano-31AriaDaCapoEFine.mp3'),
]
os.makedirs(LIB, exist_ok=True)
with open(os.path.join(LIB, 'catalog.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['file', 'title', 'tags', 'license', 'credit', 'url'])
    for fn, title, tags, url in TRACKS:
        p = os.path.join(LIB, fn)
        if not os.path.exists(p):
            data = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'animate-music/0.1'}), timeout=120).read()
            open(p, 'wb').write(data); print('fetched', fn, len(data))
        cc0 = fn.startswith('goldberg')
        w.writerow([fn, title, tags, 'CC0 1.0' if cc0 else 'CC BY 4.0', 'No credit required (CC0). Courtesy: ' + title if cc0 else CREDIT.format(title=title), url])
