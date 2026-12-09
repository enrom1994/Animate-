# Lays the voiced sentences end to end with their pauses and writes timing.json (each sentence's start and end in film seconds),
# and, when every sentence is voiced, audio/voice.wav. Sentences not voiced yet get an estimated length (2.17 words a second, the
# opening's measured pace), so the picture can be timed before the voice is finished.   python3 tools_assemble.py
import json, os, re, wave, array
D = os.path.dirname(os.path.abspath(__file__)); items = json.load(open(D + '/lines.json'))
CHAPTER = {18: .8, 28: .8, 43: .8, 55: .8, 69: .8, 79: .8}   # a breath before each new chapter
SR = 24000; t = 0; out = []; pcm = array.array('h'); have = 0
def trim(a, thr=250):   # cut leading and trailing silence, keep 40 ms
    i = 0; j = len(a)
    while i < j and abs(a[i]) < thr: i += 1
    while j > i and abs(a[j - 1]) < thr: j -= 1
    return a[max(0, i - 960):min(len(a), j + 960)]
for k, it in enumerate(items):
    if k and it['line'] != items[k - 1]['line'] and it['line'] in CHAPTER: t += CHAPTER[it['line']]; pcm.extend([0] * int(SR * CHAPTER[it['line']]))
    f = f'{D}/audio/lines/{k:03d}.wav'
    if os.path.exists(f):
        w = wave.open(f); assert w.getframerate() == SR and w.getsampwidth() == 2; a = array.array('h', w.readframes(w.getnframes())); a = trim(a); dur = len(a) / SR; pcm.extend(a); have += 1
    else: dur = len(it['text'].split()) / 2.17; pcm.extend([0] * int(SR * dur))
    out.append({'i': k, 'line': it['line'], 'text': it['text'], 'start': round(t, 3), 'end': round(t + dur, 3), 'voiced': os.path.exists(f)})
    t += dur + it['pause']; pcm.extend([0] * int(SR * it['pause']))
json.dump({'duration': round(t + 1.5, 3), 'items': out}, open(D + '/timing.json', 'w'), indent=0)
print(f'{have}/{len(items)} voiced, film {t / 60:.2f} min')
if have == len(items):
    os.makedirs(D + '/audio', exist_ok=True); w = wave.open(D + '/audio/voice.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close(); print('wrote audio/voice.wav')
