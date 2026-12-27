# One part's voice track with its silences, from tools/parts.json. Usage, from the film folder: python3 tools/part_audio.py <part>
# Writes audio/<part>.wav and web/<part>_timing.js (WT = lines with word times, PART_END).
import json, subprocess, sys, wave, os
import numpy as np
sys.path.insert(0, os.path.abspath('../../../maps')); import tools_research as R
SR, T = 24000, 1.05
rec = R.recognizer(); L = json.load(open('../lines.json')); IDX = lambda n: n - 1 if n < 90 else n - 2   # n = the line's number in SCRIPT_V2.md (90 is the owner's line); os.makedirs('audio/tmp', exist_ok=True)
def line(n):
    w = wave.open('../audio/lines/owner.wav' if n == 90 else '../audio/lines/puritan.wav' if n == 725 else f'../audio/lines/{IDX(n):03d}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16); q = np.where(abs(a) >= 250)[0]; a = a[max(0, q[0] - 960):q[-1] + 960]
    p = f'audio/tmp/{n}.wav'; o = wave.open(p + '.raw.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(a.tobytes()); o.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p + '.raw.wav', '-af', f'atempo={T}', '-ar', str(SR), p], check=True)
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16), [(x.lower().strip('.,!?'), float(t)) for x, t in R.transcribe(rec, p)[0]]
def quiet(a, t0, t1):   # the quietest 60 ms between two times: a safe place to cut
    s = [(np.abs(a[int(t * SR):int((t + .06) * SR)].astype(float)).mean(), t + .03) for t in np.arange(max(0, t0), t1 - .06, .01)]; return min(s)[1]
OWN = json.load(open('../script_v2.json'))[89]['text']; PART = sys.argv[1]; P = json.load(open('tools/parts.json'))[PART]; BEFORE = {int(k): v for k, v in P['before'].items()}; STRETCH = {int(k): v for k, v in P['stretch'].items()}
out, tl, t = [], [], 0.0
EXTRA = json.load(open('tools/extra_lines.json')); NS = []   # lines added later: 725 = line 72b, and plays after 72
for n in range(P['lines'][0], P['lines'][1] + 1): NS += [n] + [int(k) for k, v in EXTRA.items() if v['after'] == n]
for n in NS:
    a, ws = line(n); g = BEFORE[n]; out.append(np.zeros(int(g * SR), np.int16)); t += g; s0 = t; pos = 0; add = 0; W = []; cuts = []
    al = {'band': 'ban', 'bands': 'bans'}; ws = [(al.get(x, x), y) for x, y in ws]
    for key, sil in STRETCH.get(n, []):
        i = max(k for k, (x, _) in enumerate(ws) if x == key) if any(x == key for x, _ in ws) else None
        if i is None: print('MISSING', n, key, ws); continue
        cuts.append((quiet(a, ws[i][1] - .32, ws[i][1] + .1), sil, i))
    for c, sil, i in cuts: k = int(c * SR); out += [a[pos:k], np.zeros(int(sil * SR), np.int16)]; pos = k
    out.append(a[pos:]); 
    for i, (x, y) in enumerate(ws): W.append([x, round(s0 + y + sum(s for _, s, j in cuts if i >= j), 2)])
    t = s0 + len(a) / SR + sum(s for _, s, _ in cuts); tl.append(dict(n=n, s=round(s0, 2), e=round(t, 2), text=OWN if n == 90 else EXTRA[str(n)]['text'] if str(n) in EXTRA else L[IDX(n)]['text'], w=W))
out.append(np.zeros(int(P['tail'] * SR), np.int16)); t += P['tail']
o = wave.open(f'audio/{PART}.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(np.concatenate(out).tobytes()); o.close()
open(f'web/{PART}_timing.js', 'w').write('// made by tools/part_audio.py\nconst WT = ' + json.dumps({x['n']: x for x in tl}) + ', PART_END = ' + str(round(t, 2)) + ';\n')
for x in tl: print(x['n'], x['s'], x['e'], x['w'])
print('end', round(t, 2))
