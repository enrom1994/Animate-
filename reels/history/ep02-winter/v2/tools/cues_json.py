# Lists every shot and sound of the whole film in film time, for the reviewers. Run from v2/: python3 tools/cues_json.py  -> cues.json
import json, os, re, numpy as np
src = open('tools/part_mix.py').read(); head = src[:src.index('exec(open(')]; AT = json.load(open('parts_at.json')); shots, cues = [], []
for p in list(AT)[:-1]:
    code = head.replace('sys.argv[1]', repr(p)); g = {}; exec(code, g); got = []
    name = lambda f: os.path.basename(f).rsplit('_mixkit', 1)[0].rsplit('.', 1)[0] if isinstance(f, str) else 'made sound'
    def put(f, t, gain, mx=2.5, lead=.35, x=None): got.append((t, name(f), round(gain, 2)))
    def bed(f, keys, gain): got.append((max(0, min(k[0] for k in keys if k[1] > 0) if any(k[1] > 0 for k in keys) else 0), 'BED ' + name(f), gain)); return np.zeros(g['N'])
    g['put'], g['bed'] = put, bed; exec(open(f'tools/cues_{p}.py').read(), g)
    for a, b in g['SILENCE']: got.append((a, f'SILENCE for {b - a:.2f}s', 0))
    cues += [{'t': round(AT[p] + float(t), 2), 'name': n, 'gain': float(v)} for t, n, v in got]
    shots += [[AT[p] + s[0], AT[p] + s[1]] for s in json.load(open(f'shots_{p}.json'))['shots']]
cues.sort(key=lambda c: c['t']); json.dump({'shots': shots, 'cues': cues}, open('cues.json', 'w')); print(len(shots), 'shots', len(cues), 'cues')
