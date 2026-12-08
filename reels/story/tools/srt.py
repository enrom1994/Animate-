#!/usr/bin/env python3
"""Subtitles for a long-form film: python3 reels/story/tools/srt.py <film folder>  ->  <film>/subtitles.srt
Long-form videos carry no burned-in captions; YouTube shows these when a viewer turns subtitles on. Built from the voice's word
timings (audio/vo.words.json) and the script's own spelling (script.json): lines of at most 42 characters, at most two lines
and about 6 seconds a cue, broken at sentence ends and pauses."""
import json, os, re, sys
F = sys.argv[1]; W = json.load(open(os.path.join(F, 'audio/vo.words.json')))
words = [w for line in json.load(open(os.path.join(F, 'script.json'))) for w in line.split()]   # the script's spelling (Bågenholm, 1999)
if len(words) == len(W):
    for w, s in zip(W, words): w['w'] = s
ts = lambda t: f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
cues, cur = [], []
def flush():
    global cur
    if not cur: return
    text = ' '.join(w['w'] for w in cur); lines = [text]
    if len(text) > 42:   # two balanced lines
        best = min(range(1, len(cur)), key=lambda k: abs(len(' '.join(w['w'] for w in cur[:k])) - len(text) / 2))
        lines = [' '.join(w['w'] for w in cur[:best]), ' '.join(w['w'] for w in cur[best:])]
    cues.append((cur[0]['s'], cur[-1]['e'] + .15, '\n'.join(lines))); cur = []
for i, w in enumerate(W):
    cur.append(w); nxt = W[i + 1] if i + 1 < len(W) else None; n = len(' '.join(x['w'] for x in cur))
    if re.search(r'[.?!]$', w['w']) and n > 20 or n > 72 or w['e'] - cur[0]['s'] > 5.5 or (nxt and nxt['s'] - w['e'] > .45): flush()
flush()
for a, b in zip(cues, cues[1:]): a_end = min(a[1], b[0] - .02); cues[cues.index(a)] = (a[0], a_end, a[2])
open(os.path.join(F, 'subtitles.srt'), 'w').write(''.join(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n\n" for i, (a, b, t) in enumerate(cues)))
print(len(cues), 'cues ->', os.path.join(F, 'subtitles.srt'))
