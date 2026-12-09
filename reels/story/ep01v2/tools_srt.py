# English captions for YouTube from timing.json: one cue per spoken sentence, two lines of at most 42 characters, a long sentence
# split at a comma or the middle into two cues timed by their share of the words.   python3 tools_srt.py  ->  subtitles.srt
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(D + '/timing.json'))['items']
def ts(s): h, s = divmod(s, 3600); m, s = divmod(s, 60); return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}'
def wrap(t, w=42):
    if len(t) <= w: return t
    words = t.split(); best = None
    for k in range(1, len(words)):
        a, b = ' '.join(words[:k]), ' '.join(words[k:])
        if len(a) <= w and len(b) <= w and (best is None or abs(len(a) - len(b)) < abs(len(best[0]) - len(best[1]))): best = (a, b)
    return '\n'.join(best) if best else t
def split(text, a, b):   # until each piece fits two lines
    if len(text) <= 42 or len(text) <= 84 and '\n' in wrap(text): return [(a, b, text)]
    cut = [m.end() for m in re.finditer(r',\s', text)]; mid = len(text) / 2
    k = min(cut, key=lambda c: abs(c - mid)) if cut and min(abs(c - mid) for c in cut) < len(text) * .3 else text.rfind(' ', 0, int(mid)) + 1
    p, q = text[:k].strip(), text[k:].strip(); m = a + (b - a) * len(p.split()) / len(text.split())
    return split(p, a, m) + split(q, m, b)
cues = []
for it in T: cues += split(re.sub(r'\s*\[beat\]|\s*⚑', '', it['text']).strip(), it['start'], it['end'])
cues = [(a, min(b + .25, cues[n + 1][0] - .02) if n + 1 < len(cues) else b + .25, t) for n, (a, b, t) in enumerate(cues)]
with open(D + '/subtitles.srt', 'w') as o:
    for n, (a, b, t) in enumerate(cues, 1): o.write(f'{n}\n{ts(a)} --> {ts(b)}\n{wrap(t)}\n\n')
print(len(cues), 'cues')
