# One part's voice track with its silences. From v3/: python3 tools/part_audio.py <part>   (parts: tools/parts.json, lines from..to)
# Writes audio/<part>.wav and web/<part>_timing.js (WT = lines with word times, PART_END). Prints what was heard, to compare with the script.
import json, subprocess, sys, wave, os, numpy as np
sys.path.insert(0, os.path.abspath('../../../maps')); import tools_research as R
SR, T = 24000, 1.05; PART = sys.argv[1]; P = json.load(open('tools/parts.json'))[PART]; L = json.load(open('lines.json')); rec = R.recognizer(); os.makedirs('audio/tmp', exist_ok=True)
AL = {'band': 'ban', 'bands': 'bans'}
def line(i):
    w = wave.open(f'audio/lines/{i:03d}.wav'); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16); q = np.where(abs(a) >= 250)[0]; a = a[max(0, q[0] - 600):q[-1] + 1800]; p = f'audio/tmp/{i}.wav'
    o = wave.open(p + '.raw.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(a.tobytes()); o.close(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p + '.raw.wav', '-af', f'atempo={T}', '-ar', str(SR), p], check=True)
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16), [(AL.get(x.lower().strip('.,!?'), x.lower().strip('.,!?')), float(t)) for x, t in R.transcribe(rec, p)[0]]
out, WT, t = [np.zeros(int(P['lead'] * SR), np.int16)], {}, P['lead']
for i, x in enumerate(L):
    if not P['lines'][0] <= x['line'] <= P['lines'][1]: continue
    a, ws = line(i); n = x['line']; W = WT.setdefault(n, dict(n=n, s=round(t, 2), e=0, text='', w=[])); W['w'] += [[y, round(t + z, 2)] for y, z in ws]; out.append(a); t += len(a) / SR; W['e'] = round(t, 2); W['text'] = (W['text'] + ' ' + x['text']).strip(); g = P.get('pause', {}).get(str(n), x['pause']); out.append(np.zeros(int(g * SR), np.int16)); t += g
if P.get('tail'): out.append(np.zeros(int(P['tail'] * SR), np.int16)); t += P['tail']   # the end card runs on after the last line
o = wave.open(f'audio/{PART}.wav', 'w'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(np.concatenate(out).tobytes()); o.close()
open(f'web/{PART}_timing.js', 'w').write('// made by tools/part_audio.py\nconst WT = ' + json.dumps(WT) + ', PART_END = ' + str(round(t, 2)) + ';\n')
for n, x in WT.items(): print(n, x['s'], x['e'], ' '.join(f'{a}@{b}' for a, b in x['w']))
print('end', round(t, 2))
