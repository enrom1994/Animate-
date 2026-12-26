# The wood run's voice track (lines 69-79) with its silences. Writes audio/wood.wav and web/wood_timing.js. Run from the film folder.
import json, subprocess, sys, wave, os
import numpy as np
sys.path.insert(0, os.path.abspath('../../maps')); import tools_research as R
SR, T = 24000, 1.11
rec = R.recognizer(); L = json.load(open('lines.json')); os.makedirs('audio/tmp', exist_ok=True)
def line(n):
    w = wave.open(f'audio/lines/{n-1:03d}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16); q = np.where(abs(a) >= 250)[0]; a = a[max(0, q[0] - 960):q[-1] + 960]
    p = f'audio/tmp/{n}.wav'; o = wave.open(p + '.raw.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(a.tobytes()); o.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p + '.raw.wav', '-af', f'atempo={T}', '-ar', str(SR), p], check=True)
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16), [(x.lower().strip('.,!?'), float(t)) for x, t in R.transcribe(rec, p)[0]]
def quiet(a, t0, t1):   # the quietest 60 ms between two times: a safe place to cut
    s = [(np.abs(a[int(t * SR):int((t + .06) * SR)].astype(float)).mean(), t + .03) for t in np.arange(max(0, t0), t1 - .06, .01)]; return min(s)[1]
BEFORE = {69: .35, 70: .5, 71: .45, 72: .85, 73: 2.3, 74: .45, 75: .55, 76: .5, 77: .55, 78: .45, 79: 2.0}
STRETCH = {76: [('then', 1.15)], 78: [('one', .5), ('two', .75), ('three', .85)]}   # silence put in before that word
out, tl, t = [], [], 0.0
for n in range(69, 80):
    a, ws = line(n); g = BEFORE[n]; out.append(np.zeros(int(g * SR), np.int16)); t += g; s0 = t; pos = 0; add = 0; W = []; cuts = []
    al = {'1': 'one', '2': 'two', '3': 'three', 'free': 'three'}; ws = [(al.get(x, x), y) for x, y in ws]
    for key, sil in STRETCH.get(n, []):
        i = max(k for k, (x, _) in enumerate(ws) if x == key) if any(x == key for x, _ in ws) else None
        if i is None: print('MISSING', n, key, ws); continue
        cuts.append((quiet(a, ws[i][1] - .32, ws[i][1] + .1), sil, i))
    for c, sil, i in cuts: k = int(c * SR); out += [a[pos:k], np.zeros(int(sil * SR), np.int16)]; pos = k
    out.append(a[pos:]); 
    for i, (x, y) in enumerate(ws): W.append([x, round(s0 + y + sum(s for _, s, j in cuts if i >= j), 2)])
    t = s0 + len(a) / SR + sum(s for _, s, _ in cuts); tl.append(dict(n=n, s=round(s0, 2), e=round(t, 2), text=L[n-1]['text'], w=W))
out.append(np.zeros(int(3.2 * SR), np.int16)); t += 3.2
o = wave.open('audio/wood.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(np.concatenate(out).tobytes()); o.close()
open('web/wood_timing.js', 'w').write('// made by tools/wood_audio.py\nconst WT = ' + json.dumps({x['n']: x for x in tl}) + ', WOOD_END = ' + str(round(t, 2)) + ';\n')
for x in tl: print(x['n'], x['s'], x['e'], x['w'])
print('end', round(t, 2))
