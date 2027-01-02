# Compare every recording with its script line. From v3/: python3 tools/asr_check.py
import json, sys, os, re, difflib, subprocess, wave
sys.path.insert(0, os.path.abspath('../../../maps')); import tools_research as R
rec = R.recognizer(); L = json.load(open('lines.json')); os.makedirs('audio/tmp', exist_ok=True)
n = lambda s: re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('-', ' ')).split()
for i, x in enumerate(L):
    p = f'audio/lines/{i:03d}.wav'
    if not os.path.exists(p): print(i, 'MISSING', x['line']); continue
    h = [w.strip('.,!?') for w, _ in R.transcribe(rec, p)[0]]; d = wave.open(p); s = d.getnframes() / d.getframerate(); a, b = n(x['voice']), n(' '.join(h)); q = [(' '.join(a[i1:i2]), ' '.join(b[j1:j2])) for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes() if t != 'equal']
    if q or not 1.6 < len(a) / s < 4.2: print(i, 'line', x['line'], f'{s:.1f}s {len(a)/s:.1f}w/s', q)
