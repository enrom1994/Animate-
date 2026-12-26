# The whole film: parts in order, one continuous music track under the part mixes, captions. Run from the film folder: python3 tools/assemble.py [sound|video]
# sound: audio/film.wav, subtitles.srt, parts_at.json. video: also joins every segment into ep02_winter.mp4
import json, re, subprocess, sys, glob, os, numpy as np
ORDER = ['open', 'day', 'heat', 'bed', 'palace', 'wood', 'morning', 'hunger', 'seed', 'year']; SR = 48000; FPS = 30
M = '../../../.claude/kit/music/library/'
def tm(p):
    s = open(f'web/{p}_timing.js').read(); return json.loads(re.search(r'const WT = (.*), PART_END = ([\d.]+);', s).group(1)), float(re.search(r'PART_END = ([\d.]+)', s).group(1))
def frames(f): return int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
AT, n = {}, 0
for p in ORDER:
    seg = sorted(glob.glob(f'seg/{p}/shot_??.mp4')); k = sum(frames(f) for f in seg); AT[p] = n / FPS; print(p, len(seg), 'segments', k, 'frames, starts', round(n / FPS, 2), 'voice part', tm(p)[1]); assert abs(k / FPS - tm(p)[1]) < .1, 'segments missing in ' + p; n += k
TOTAL = n / FPS; N = int(TOTAL * SR); json.dump({**AT, 'end': TOTAL}, open('parts_at.json', 'w'), indent=1)
base = np.zeros(N); voice = np.zeros(N)
for p in ORDER:
    i = int(AT[p] * SR)
    for buf, f in ((base, f'audio/{p}_mix.wav'), (voice, f'audio/{p}.wav')): a = load(f); m = min(len(a), N - i); buf[i:i + m] += a[:m]
def W(line, word, k=0):
    for p in ORDER:
        w, _ = tm(p)
        if str(line) in w: return AT[p] + [t for y, t in w[str(line)]['w'] if y == word][k]
# music: (file, from, to, where in the track, fade in, fade out). The gaps are the film's planned silences
CUES = [('sb_awakening', AT['open'] + 17.0, AT['day'] + 51, 0, 2, 3), ('sb_eidolon', AT['heat'] + 1, W(54, 'bang') - .5, 0, 3, 3), ('goldberg_aria', AT['palace'] + .3, W(68, 'a') - .15, 0, .6, .25),
        ('sb_eidolon', AT['wood'] + .5, AT['wood'] + 26.5, 70, 2, 3), ('sb_awakening', W(83, 'six') - .2, W(84, 'killer') + .1, 60, .8, .4), ('sb_awakening', AT['hunger'] + 17, W(103, 'dozen') + 1, 20, 3, 2),
        ('sb_eidolon', W(104, 'idea') - .3, W(107, 'there') - .2, 40, .6, .5), ('sb_awakening', W(112, 'that') - .5, W(117, 'but') - .6, 75, 2, 2), ('goldberg_aria', AT['year'] + .3, W(122, 'five') + .7, 0, 1, 1.4),
        ('goldberg_aria_dacapo', W(124, 'sets'), W(127, 'law') + .5, 0, 2, .6), ('goldberg_aria_dacapo', W(128, 'it') + .3, TOTAL, 22, 1.2, 2.5)]
GAIN = .034; mus = np.zeros(N)
for f, a, b, o, fi, fo in CUES:
    x = load(M + f + '.mp3'); x = x / np.sqrt((x[int(5 * SR):] ** 2).mean()); L = int((b - a) * SR); s = int(o * SR); x = x[s:s + L]
    if len(x) < L: print('  track ends early', f, round(len(x) / SR, 1), 'of', round(L / SR, 1))
    x = x.copy(); k = int(fi * SR); x[:k] *= np.linspace(0, 1, k); k = int(fo * SR); x[-k:] *= np.linspace(1, 0, k); i = int(a * SR); m = min(len(x), N - i); mus[i:i + m] += x[:m]; print('  music', f, round(a, 1), '-', round(b, 1))
env = np.convolve(np.abs(voice), np.ones(9600) / 9600, 'same'); mix = base + mus * GAIN * (1 - .45 * np.clip(env / .02, 0, 1))
os.makedirs('audio/tmp', exist_ok=True)
def ff(inp, out, af, raw=None): subprocess.run(['ffmpeg', '-v', 'error', '-y'] + (['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-'] if raw is not None else ['-i', inp]) + ['-af', af, out], input=raw, check=True)
def meas(p): e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1])
ff(None, 'audio/tmp/f.wav', 'aresample=48000', mix.astype(np.float32).tobytes()); g = -14 - meas('audio/tmp/f.wav')[0]; ff('audio/tmp/f.wav', 'audio/film.wav', f'volume={g}dB,aresample=192000,alimiter=limit=0.78:level=false,aresample=48000'); print('LUFS, peak', meas('audio/film.wav'))
# captions: the script's own words, timed by line, split at about 42 characters on the spoken words
S = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}'; out = []
for p in ORDER:
    w, _ = tm(p)
    for k in sorted(w, key=int):
        L = w[k]; words = L['text'].split(); tot = sum(len(x) + 1 for x in words); cur, c0, c = [], 0, 0; n_ch = max(1, -(-len(L['text']) // 46)); lim = tot / n_ch
        for i, x in enumerate(words):
            cur.append(x); c += len(x) + 1
            if i == len(words) - 1 and len(cur) == 1 and c0: out[-1][1] = AT[p] + L['e']; out[-1][2] += ' ' + x; continue
            if i == len(words) - 1 or c - c0 >= lim - 3:
                d = L['e'] - L['s']; out.append([AT[p] + L['s'] + d * c0 / tot, AT[p] + L['s'] + d * c / tot, ' '.join(cur)]); cur, c0 = [], c
open('subtitles.srt', 'w').write('\n'.join(f'{i + 1}\n{S(a)} --> {S(b)}\n{x}\n' for i, (a, b, x) in enumerate(out))); print(len(out), 'captions, film', round(TOTAL, 2), 's')
if 'video' in sys.argv:
    open('audio/tmp/list.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for p in ORDER for f in sorted(glob.glob(f'seg/{p}/shot_??.mp4'))))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'audio/tmp/list.txt', '-i', 'audio/film.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'ep02_winter.mp4'], check=True); print('ep02_winter.mp4', frames('ep02_winter.mp4'), 'frames', os.path.getsize('ep02_winter.mp4') // 1000000, 'MB')
