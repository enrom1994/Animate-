#!/usr/bin/env python3
"""The hook gate: python3 reels/hookgate.py <film folder>     (exit 1 = do not record the voice yet)

Every Short, video or script in this repo runs this BEFORE its voice is recorded, so no finished film has to be reopened
for its hook. It uses the hooks toolkit (.claude/skills/yt-script: the 21 formulas in hooks.json and hookscore.py).

The film folder needs:
  script.json  the spoken lines; line 1 is the hook
  hooks.txt    at least five candidate hooks, one per line, written against the 21 formulas (the chosen one among them)
It also runs the 4 S's on the hook and on every spoken line (see "The 4 S's" in CLAUDE.md):
  Subject      hooks.txt names it in a '# subject: word, word' line; the hook's first sentence must say one of those words
  Stakes       the hook's STAKES score is at least 40 (a reason to keep watching: an outcome the viewer wants, or a pain)
  Simple       no word of four or more syllables outside names and numbers (third-grade words)
  Super clear  no sentence over 16 words, and no passive voice ("was thrown", "can be fed": say who does it)
A line that must break Simple or Super clear is kept only with a '# keep N: reason' line in hooks.txt (N = script line, 1-based).
It passes when line 1 of the script is one of the candidates, takes 5.5 s or less to say (voiced and timed), scores at least 60
(WORKABLE), and is the top scorer or within 5 points of it (a lower pick is allowed for a reason, written as a '# why:' line in hooks.txt). It writes hooks_report.txt
(every candidate's five properties and verdict) next to the script, to keep with the film.
"""
import json, os, subprocess, sys
FILM = os.path.realpath(sys.argv[1]); TOOL = os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', '.claude', 'skills', 'yt-script', 'hookscore.py')
MIN_SCORE, MIN_OPTIONS, SLACK = 60, 5, 5
norm = lambda s: ' '.join(s.lower().replace('’', "'").split())
fail = lambda msg: (print('HOOK GATE FAILED:', msg), sys.exit(1))
if not os.path.exists(os.path.join(FILM, 'script.json')): fail('no script.json')
if not os.path.exists(os.path.join(FILM, 'hooks.txt')): fail('no hooks.txt: write at least five candidate hooks against .claude/skills/yt-script/hooks.json')
hook = json.load(open(os.path.join(FILM, 'script.json')))[0]
lines = [l.strip() for l in open(os.path.join(FILM, 'hooks.txt')) if l.strip()]
why = [l for l in lines if l.startswith('#')]; cands = [l for l in lines if not l.startswith('#')]
if len(cands) < MIN_OPTIONS: fail(f'{len(cands)} candidates in hooks.txt; write at least {MIN_OPTIONS}')
tmp = os.path.join(FILM, '.hooks_tmp.txt'); open(tmp, 'w').write('\n'.join(cands) + '\n')
try: res = json.loads(subprocess.run([sys.executable, TOOL, '--json', tmp], capture_output=True, text=True, check=True).stdout)
finally: os.remove(tmp)
res.sort(key=lambda r: -r['verdict'])
rep = [f"hook gate · {os.path.basename(FILM)} · line 1: {hook}", '']
for r in res: rep.append(f"{r['verdict']:3d} {r['band']:<9} {r['formula']:<24} {'  '.join(f'{k[:4]} {v}' for k, v in r['properties'].items())}  |  {r['hook']}")
open(os.path.join(FILM, 'hooks_report.txt'), 'w').write('\n'.join(rep + why) + '\n'); print('\n'.join(rep))
def spoken_seconds(line):   # the hook voiced by the channel voice (Kokoro Fenrir, speed 1.08) and timed: numbers make word counts lie
    try:
        import numpy as np, espeakng_loader
        from kokoro_onnx import Kokoro, EspeakConfig
        kit = os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', '.claude', 'kit', 'models')
        k = Kokoro(os.path.join(kit, 'kokoro-v1.0.onnx'), os.path.join(kit, 'voices-v1.0.bin'), espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=espeakng_loader.get_data_path()))
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', '.claude', 'skills', 'stick-figure', 'engine', 'tools')); from saynum import say   # as the film's voice reads it
        a, sr = k.create(say(line), voice=os.environ.get('HOOK_VOICE', 'am_fenrir'), speed=float(os.environ.get('HOOK_SPEED', 1.08)), lang='en-us')
        i = np.where(np.abs(a) > .01)[0]; return (i[-1] - i[0]) / sr
    except Exception as e:
        print('(no voice to time the hook with:', e, '- estimating from the words, numbers counted as three)')
        return sum(3 if any(c.isdigit() for c in w) else 1 for w in line.split()) / 3.2
MAX_S = 5.5
secs = spoken_seconds(hook); print(f'spoken length of the hook: {secs:.1f} s (limit {MAX_S} s)')
if secs > MAX_S: fail(f'the hook takes {secs:.1f} s to say; keep it to {MAX_S} s or less (ep. 1 ran 7.2 s and lost half its audience before it ended)')
mine = next((r for r in res if norm(r['hook']) == norm(hook)), None)
if not mine: fail('line 1 of script.json is not one of the candidates in hooks.txt')
if mine['verdict'] < MIN_SCORE: fail(f"the hook scores {mine['verdict']} ({mine['band']}); it needs {MIN_SCORE}. Weakest: {min(mine['properties'], key=mine['properties'].get)}")
if mine['verdict'] < res[0]['verdict'] - SLACK and not why: fail(f"a candidate scores {res[0]['verdict']} against the chosen {mine['verdict']}: use it, or say why in a '# why:' line")
# ---- the 4 S's (Subject, Stakes, Simple, Super clear), on the hook and every line -------------------------------------
import re
script = json.load(open(os.path.join(FILM, 'script.json')))
subj = [w.strip().lower() for l in why if l.lower().startswith('# subject:') for w in l.split(':', 1)[1].split(',') if w.strip()]
keep = {int(m.group(1)) for l in why for m in [re.match(r'#\s*keep\s+(\d+)\s*:', l, re.I)] if m}
first = re.split(r'(?<=[.?!])\s+', hook.strip())[0].lower()
if not subj: fail("no '# subject: ...' line in hooks.txt: name the video's subject (Subject, the first of the 4 S's)")
if not any(w in first for w in subj): fail(f"Subject: the hook's first sentence ('{first}') never names the subject ({', '.join(subj)})")
# ---- the through-line and frame 0, written with the hook (SCROLL_STOP.md; the tooth film's script review, Dec 2026) ----
decl = lambda k: next((l.split(':', 1)[1].strip() for l in why if l.lower().startswith(f'# {k}:')), '')
if len(decl('through-line').split()) < 4: fail("no '# through-line: ...' line in hooks.txt: one sentence every beat answers (a price list, a countdown, a ranking); a list of facts with no through-line loses the middle")
if len(decl('frame0').split()) < 4: fail("no '# frame0: ...' line in hooks.txt: what is on screen at 0.0 s (a face and the thing at stake); a hook is a line and a frame")
text = decl('text')   # the words on screen at frame 0: read before the voice is heard, so they must name the same thing (Kallaway, hooks email)
if not text: fail("no '# text: ...' line in hooks.txt: the words on screen at 0.0 s (7 at most)")
if len(text.split()) > 7: fail(f"Text hook: {len(text.split())} words on screen (7 at most): \"{text}\"")
if not any(w in text.lower() for w in subj): fail(f"Text hook: \"{text}\" never names the subject ({', '.join(subj)}); text, picture and voice must say the same thing")
if mine['properties'].get('STAKES', 100) < 40: fail(f"Stakes: the hook's stakes score is {mine['properties']['STAKES']} (needs 40): give the viewer an outcome they want or a pain they have")
PASSIVE = re.compile(r"\b(?:is|are|was|were|be|been|being|get|gets|got|it's|they're)\s+(?:\w+ly\s+)?(\w+(?:ed|en)|made|told|sold|paid|held|kept|left|lost|caught|brought|bought|built|found|fed|thrown|known|seen|done|eaten|given|taken|written|born)\b", re.I)
NOT_PASSIVE = {'need', 'seed', 'feed', 'speed', 'red', 'bed', 'shed', 'often', 'ten', 'then', 'when', 'even', 'seven', 'open', 'golden', 'hidden', 'garden', 'kitchen', 'chicken', 'children', 'women', 'men', 'happen', 'listen', 'eleven', 'heaven', 'oven', 'sudden', 'wooden', 'dozen', 'citizen', 'linen', 'kitten', 'mitten', 'broken'}
def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()); w = re.sub(r'(?:[^laeiouy]es|ed|[^laeiouy]e)$', '', w); w = re.sub(r'^y', '', w)
    return max(1, len(re.findall(r'[aeiouy]{1,2}', w)))
probs = []
for n, line in enumerate(script, 1):
    if n in keep: continue
    for sent in re.split(r'(?<=[.?!])\s+', line.strip()):
        words = sent.split()
        if len(words) > 16: probs.append(f"line {n}: Super clear: {len(words)} words in one sentence (16 at most): \"{sent}\"")
        for m in PASSIVE.finditer(sent):
            if m.group(1).lower() not in NOT_PASSIVE: probs.append(f"line {n}: Super clear: passive voice \"{m.group(0)}\" (say who does it)")
        for i, w in enumerate(words):
            bare = re.sub(r"[^A-Za-z'-]", '', w)
            if not bare or any(c.isdigit() for c in w) or (bare[0].isupper() and i > 0) or '-' in bare: continue
            if syl(bare) >= 4: probs.append(f"line {n}: Simple: \"{bare}\" ({syl(bare)} syllables); find a plainer word")
if probs: print('\n'.join(probs)); fail(f"{len(probs)} line(s) break the 4 S's: fix them, or keep one with a '# keep N: reason' line in hooks.txt")
print("4 S's: subject named, stakes " + str(mine['properties'].get('STAKES')) + ", every line simple and super clear")
print(f"\nHOOK GATE PASSED: {mine['verdict']} ({mine['band']}, {mine['formula']})")
