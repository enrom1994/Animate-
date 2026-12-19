# Lays a film's voiced sentences end to end with their pauses, sped up by TEMPO (pitch kept, ffmpeg atempo), and writes
# <film>/timing.json (each sentence's start and end in film seconds) and, once every sentence is voiced, <film>/audio/voice.wav.
# Unvoiced sentences get an estimated length, so the picture can be timed first.   python3 tools_assemble.py <film dir>
import json, os, sys, wave, array, subprocess
D = os.path.abspath(sys.argv[1]); items = json.load(open(D + '/lines.json'))
TEMPO = float(os.environ.get('TEMPO', json.load(open(D + '/film.json')).get('tempo', 1.0) if os.path.exists(D + '/film.json') else 1.0))
LEAD = float(json.load(open(D + '/film.json')).get('lead', 0)) if os.path.exists(D + '/film.json') else 0.0   # silence before the first line (film seconds)
SR = 24000; t = LEAD * TEMPO; out = []; pcm = array.array('h', [0] * int(SR * LEAD * TEMPO)); have = 0
def trim(a, thr=250):   # cut leading and trailing silence, keep 40 ms
    i, j = 0, len(a)
    while i < j and abs(a[i]) < thr: i += 1
    while j > i and abs(a[j - 1]) < thr: j -= 1
    return a[max(0, i - 960):min(len(a), j + 960)]
for k, it in enumerate(items):
    f = f'{D}/audio/lines/{k:03d}.wav'
    if os.path.exists(f):
        w = wave.open(f); assert w.getframerate() == SR and w.getsampwidth() == 2; a = trim(array.array('h', w.readframes(w.getnframes()))); dur = len(a) / SR; pcm.extend(a); have += 1
    else: dur = len(it['text'].split()) / 2.4; pcm.extend([0] * int(SR * dur))
    out.append({'i': k, 'line': it['line'], 'text': it['text'], 'start': round(t / TEMPO, 3), 'end': round((t + dur) / TEMPO, 3), 'voiced': os.path.exists(f)})
    t += dur + it['pause']; pcm.extend([0] * int(SR * it['pause']))
json.dump({'tempo': TEMPO, 'duration': round(t / TEMPO + 1.0, 3), 'items': out}, open(D + '/timing.json', 'w'), indent=0)
print(f'{have}/{len(items)} voiced, voice {t / TEMPO:.1f} s at tempo {TEMPO}')
if have == len(items):
    raw = D + '/audio/voice_raw.wav'; w = wave.open(raw, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'atempo={TEMPO}', '-ar', '48000', D + '/audio/voice.wav'], check=True); print('wrote audio/voice.wav')
