#!/usr/bin/env python3
# The gag gate: the comedy channel's hook rule, in place of hookgate.py (set by the user on 2026-12-19). A gag's hook is the absurd
# image at frame 0 and the title, not a narrated first line with stakes words. Run after the voice is placed (words.json) and the 2D
# check has written shots.json:   python3 reels/comedy/gaggate.py <film>
#   1. film.json names the title and what is on screen at frame 0 (the absurd act); the first shot is tagged meta.stake (the act is on screen)
#   2. the first spoken word starts within 2.0 s
#   3. a line marked "punch" in lines.json has finished by 15.0 s
#   4. the whole gag runs 35 s or less
#   5. every spoken line is simple and super clear (the 4 S's line rules from hookgate.py: 16 words a sentence, no 4+ syllable word, no passive)
import json, os, re, sys
D = os.path.abspath(sys.argv[1]); errs = []
film = json.load(open(D + '/film.json')) if os.path.exists(D + '/film.json') else {}
if len(film.get('title', '')) < 3: errs.append("film.json has no 'title' (the title and frame 0 are the hook)")
if len(film.get('frame0', '').split()) < 4: errs.append("film.json has no 'frame0': what the absurd act at 0.0 s is")
sj = json.load(open(D + '/shots.json')) if os.path.exists(D + '/shots.json') else None
if not sj: errs.append('no shots.json: run the 2D check first')
elif not (sj['meta'][0] or {}).get('stake'): errs.append('shot 1 is not tagged meta.stake: frame 0 must show the absurd act')
W = json.load(open(D + '/words.json')); L = json.load(open(D + '/lines.json')); T = json.load(open(D + '/timing.json'))
first = min(w['s'] for w in W)
(errs.append if first > 2.0 else print)(f'first spoken word at {first:.2f} s' + (' (must be 2.0 s or sooner)' if first > 2.0 else ''))
punch = [it for it, l in zip(T['items'], L) if l.get('punch')]
if not punch: errs.append("no line marked \"punch\" in lines.json")
else:
    p = min(x['end'] for x in punch)
    (errs.append if p > 15.0 else print)(f'first punchline lands at {p:.2f} s' + (' (must be 15.0 s or sooner)' if p > 15.0 else ''))
dur = film.get('duration', T['duration'])
(errs.append if dur > 35 else print)(f'length {dur:.1f} s' + (' (35 s at most)' if dur > 35 else ''))
PASSIVE = re.compile(r"\b(?:is|are|was|were|be|been|being|get|gets|got)\s+(?:\w+ly\s+)?(\w+(?:ed|en)|made|told|sold|paid|held|kept|left|lost|caught|thrown|known|seen|done|eaten|given|taken|written)\b", re.I)
OK = {'need', 'seed', 'speed', 'red', 'bed', 'often', 'ten', 'then', 'when', 'even', 'open', 'happen', 'listen', 'broken', 'kitchen', 'garden'}
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()); w = re.sub(r'(?:[^laeiouy]es|ed|[^laeiouy]e)$', '', w); w = re.sub(r'^y', '', w)
    return max(1, len(re.findall(r'[aeiouy]{1,2}', w)))
for n, l in enumerate(L, 1):
    for sent in re.split(r'(?<=[.?!])\s+', l['text'].strip()):
        ws = sent.split()
        if len(ws) > 16: errs.append(f'line {n}: {len(ws)} words in one sentence (16 at most)')
        for m in PASSIVE.finditer(sent):
            if m.group(1).lower() not in OK: errs.append(f'line {n}: passive voice "{m.group(0)}"')
        for i, w in enumerate(ws):
            b = re.sub(r"[^A-Za-z'-]", '', w)
            if b and not (b[0].isupper() and i > 0) and syl(b) >= 4: errs.append(f'line {n}: "{b}" has {syl(b)} syllables')
rep = ['GAG GATE ' + ('FAIL' if errs else 'PASS'), f"title: {film.get('title')}", f"frame 0: {film.get('frame0')}"] + [f'  - {e}' for e in errs]
open(D + '/gag_report.txt', 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep)); sys.exit(1 if errs else 0)
