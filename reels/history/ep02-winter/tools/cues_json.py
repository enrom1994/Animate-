# cues.json for the reviewers: every shot's start and end in the whole film, and every placed sound with its file name. Run after tools/assemble.py
import json, re, glob, subprocess, os
ORDER = ['open', 'day', 'heat', 'bed', 'palace', 'wood', 'morning', 'hunger', 'seed', 'year']; AT = json.load(open('parts_at.json')); shots, cues = [], []
for p in ORDER:
    t = AT[p]
    for f in sorted(glob.glob(f'seg/{p}/shot_??.mp4')):
        n = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout); shots.append([round(t, 3), round(t + n / 30, 3)]); t += n / 30
    s = open(f'web/{p}_timing.js').read(); W = json.loads(re.search(r'const WT = (.*), PART_END', s).group(1)); END = float(re.search(r'PART_END = ([\d.]+)', s).group(1))
    if not os.path.exists(f'tools/cues_{p}.py'): print('no cue file', p); continue
    g = dict(W=W, END=END, K='', LB='', wind='wind', fire='fire', b2='b', bell='b', SR=48000, load=lambda x: x, w=lambda n, x, k=0: [q for y, q in W[str(n)]['w'] if y == x][k], bed=lambda *a: 0)
    g['put'] = lambda f, t, gain, *a: cues.append({'t': round(AT[p] + t, 2), 'name': os.path.basename(f).split('_mixkit')[0].replace('.mp3', '') if f else 'cow bell', 'gain': gain})
    try: exec(open(f'tools/cues_{p}.py').read(), g)
    except Exception as e: print(p, 'cues only in part:', repr(e))
cues.sort(key=lambda c: c['t']); json.dump({'cues': cues, 'shots': shots}, open('cues.json', 'w'), indent=0); print(len(shots), 'shots', len(cues), 'sounds; mean shot', round(AT['end'] / len(shots), 2), 's; longest', sorted(((round(b - a, 1), a) for a, b in shots), reverse=True)[:6])
