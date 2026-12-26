#!/usr/bin/env python3
"""storycheck.py <film>: checks a long script against reels/STORY_PLAYBOOK.md. Reads script.json and loops.json. Exit 1 on errors."""
import json, os, re, sys
FILM = sys.argv[1]
SCRIPT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(FILM, 'script.json')
WPS = 2.38            # ep. 1: 1,003 words in 7:01, pauses included
lines = [l if isinstance(l, str) else l['text'] for l in json.load(open(SCRIPT))]
P = json.load(open(os.path.join(FILM, 'loops.json')))
nw = lambda s: len(re.findall(r"[\w'’]+", s))
start, t = [], 0.0
for l in lines:
    start.append(t); t += nw(l) / WPS
total = t; end = start[1:] + [total]
errors, warns = [], []
clock = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
def find(q):
    hits = [i for i, l in enumerate(lines) if l.startswith(q)]
    if len(hits) != 1: errors.append(f'"{q}" matches {len(hits)} lines, needs exactly 1'); return None
    return hits[0]

if not P.get('retell') or nw(P['retell']) > 14: errors.append('RETELL: loops.json needs a "retell" sentence of 14 words or fewer')
spans = []
for L in P['loops']:
    a, b = find(L['open']), find(L['close'])
    if a is None or b is None: continue
    if b <= a: errors.append(f'LOOP "{L["q"]}" closes before it opens'); continue
    spans.append((start[a], start[b], L['q'] + (' (background)' if L.get('big') else '')))
spans.sort()
print('Open questions'); [print(f'  {clock(a)}-{clock(b)}  {q}') for a, b, q in spans]
if not spans or spans[0][0] > 30: errors.append('HOOK: no question is open in the first 30 s')
cover = spans[0][0] if spans else 0
for a, b, q in spans + [(total, total, 'the end')]:
    if a - cover > 15 and cover < total - 25: errors.append(f'NO OPEN QUESTION {clock(cover)}-{clock(a)} ({a - cover:.0f} s)')
    cover = max(cover, b)
# a background question ("big": true) runs under the whole film, so it cannot carry a slow stretch alone for long
near = [x for x in spans if not x[2].endswith('(background)')]
cover = spans[0][0] if spans else 0
for a, b, q in near:
    if a - cover > 40: warns.append(f'SLOW {clock(cover)}-{clock(a)} ({a - cover:.0f} s): only a background question is open, add a rehook')
    cover = max(cover, b)
opens = [a for a, _, _ in spans]
for a, b in zip(opens, opens[1:] + [total]):
    if b - a > 90: warns.append(f'NO NEW QUESTION {clock(a)}-{clock(b)} ({b - a:.0f} s): a rehook would help')
peaks = sorted(start[i] for i in map(find, P['peaks']) if i is not None)
print('Peaks:', ', '.join(map(clock, peaks)))
if not peaks or peaks[0] > 120: errors.append('PEAK: the first conflict comes after 2 minutes')
for a, b in zip(peaks, peaks[1:] + [total]):
    if b - a > 300: errors.append(f'PEAK: nothing between {clock(a)} and {clock(b)}')
if re.match(r'(?i)(it (is|was) |in \d|on a |this is |last |once )', lines[0]): warns.append(f'LINE 1 opens with when or where: "{lines[0]}"')
for i, l in enumerate(lines):
    if re.search(r'(?i)\band then\b', l): warns.append(f'AND THEN at {clock(start[i])}: "{l}"')
S = [(nw(s), start[i], s) for i, l in enumerate(lines) for s in re.split(r'(?<=[.!?])\s+', l) if nw(s)]
i = 0
while i < len(S):
    j = i
    while j + 1 < len(S) and S[j + 1][0] == S[i][0]: j += 1
    if j - i >= 3 and S[i][0] > 2: warns.append(f'FLAT RHYTHM at {clock(S[i][1])}: {j - i + 1} sentences of {S[i][0]} words')
    i = j + 1
print(f'{len(lines)} lines, {sum(map(nw, lines))} words, about {clock(total)}')
[print('ERROR', e) for e in errors]; [print('warn ', w) for w in warns]
print('PASS' if not errors else 'FAIL', f'({len(errors)} errors, {len(warns)} warnings)'); sys.exit(bool(errors))
