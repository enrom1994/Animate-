# The whole film: parts in order, one continuous music track under the part mixes, captions. Run from v2/: python3 tools/assemble.py [sound|video]
# sound: audio/film.wav, subtitles.srt, parts_at.json. video: also joins every segment into winter_v2.mp4
import json, re, subprocess, sys, glob, os, numpy as np
ORDER = ['open', 'day', 'room', 'bed', 'palace', 'wood', 'morning', 'wheat', 'seed', 'table']; SR = 48000; FPS = 30
M = '../../../../.claude/kit/music/library/'
def tm(p):
    s = open(f'web/{p}_timing.js').read(); return json.loads(re.search(r'const WT = (.*), PART_END = ([\d.]+);', s).group(1)), float(re.search(r'PART_END = ([\d.]+)', s).group(1))
def frames(f): return int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
AT, n = {}, 0
for p in ORDER:   # sound can be made while the picture still renders: a part's frame count comes from its voice; 'video' checks it against the segments
    k = round(tm(p)[1] * FPS)
    if 'video' in sys.argv: seg = sorted(glob.glob(f'seg/{p}/shot_??.mp4')); f = sum(frames(x) for x in seg); print(p, len(seg), 'segments', f, 'frames'); assert abs(f - k) <= 2, f'{p}: {f} frames, expected {k}'; k = f
    AT[p] = n / FPS; n += k
TOTAL = n / FPS; N = int(TOTAL * SR); json.dump({**AT, 'film_end': TOTAL}, open('parts_at.json', 'w'), indent=1)
base = np.zeros(N); voice = np.zeros(N)
for p in ORDER:
    i = int(AT[p] * SR)
    for buf, f in ((base, f'audio/{p}_mix.wav'), (voice, f'audio/{p}.wav')): a = load(f); m = min(len(a), N - i); buf[i:i + m] += a[:m]
def W(line, word, k=0):
    for p in ORDER:
        w, _ = tm(p)
        if str(line) in w: return AT[p] + [t for y, t in w[str(line)]['w'] if y == word][k]
# music: (file, from, to, where in the track, fade in, fade out). The gaps are the film's planned silences
E = lambda p: AT[p] + tm(p)[1]
L1 = lambda k: next(AT[p] + tm(p)[0][str(k)]['e'] for p in ORDER if str(k) in tm(p)[0])
L0 = lambda k: next(AT[p] + tm(p)[0][str(k)]['s'] for p in ORDER if str(k) in tm(p)[0])
CUES = [('sb_awakening', L0(4) - .1, L1(6) + .5, 0, .8, 1.2),
        ('sb_eidolon', L0(10), L1(13) + .3, 0, 2, 1), ('goldberg_aria', L0(17), L1(19) + .4, 0, 2, 1.5),
        ('sb_eidolon', L0(21), L1(23) + .3, 60, 1.5, 1.5), ('goldberg_aria', L0(28), L1(31) + .3, 40, 1.5, 1.2),
        ('goldberg_aria_dacapo', L0(37), L1(39) + .4, 0, 1.5, 1.2), ('sb_eidolon', L0(44), L1(46) + .2, 90, 1.5, .4),
        ('goldberg_aria', L0(54), W(55, 'but') - .1, 0, 1.5, .8), ('sb_awakening', L0(57), L1(57) + .4, 60, 1.5, 1.2), ('goldberg_aria', L0(58), W(59, 'but') - .1, 60, 1.5, .6),
        ('sb_awakening', L0(63), L1(66) + .3, 20, 2, 1.5), ('sb_eidolon', L0(69), L1(69) + .2, 20, 1.2, .5), ('sb_eidolon', L0(73), W(74, 'stops') - .1, 70, 1.5, .4),
        ('goldberg_aria', L0(76), L1(76) + .5, 0, 1, 1), ('sb_awakening', L0(79), L1(80) + .2, 75, 2, 1.5),
        ('goldberg_aria_dacapo', L0(84), L1(85) + .3, 0, 1.5, 1.2), ('goldberg_aria_dacapo', AT['table'] + 58.4, TOTAL, 22, 1, 2.5)]
print('music under', round(100 * sum(b - a for _, a, b, *_ in CUES) / TOTAL), '% of the film')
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
SCRIPT = json.load(open('script.json')); EXTRA = {}; words_of = lambda k: EXTRA[k]['text'] if k in EXTRA else SCRIPT[int(k) - 1]['text']; norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
def snap(L, word, t):   # the time the word is really spoken, when the recognizer heard it near where we expect it
    c = [y for x, y in L['w'] if norm(x) == norm(word) and abs(y - t) < 1.6]; return min(c, key=lambda y: abs(y - t)) if c else t
S = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}'; out = []
for p in ORDER:
    w, _ = tm(p)
    for k in sorted(w, key=lambda k: w[k]['s']):
        L = w[k]; words = words_of(k).split(); tot = sum(len(x) + 1 for x in words); cur, c0, c = [], 0, 0; n_ch = max(1, -(-len(words_of(k)) // 46)); lim = tot / n_ch
        for i, x in enumerate(words):
            cur.append(x); c += len(x) + 1
            if i == len(words) - 1 and len(cur) == 1 and c0: out[-1][1] = AT[p] + L['e']; out[-1][2] += ' ' + x; continue
            rest = tot - c
            if i == len(words) - 1 or (rest > 9 and (c - c0 >= lim + 4 or (c - c0 >= lim * .55 and x[-1] in '.,?!') or (c - c0 >= lim - 3 and not (len(cur) > 1 and any(y[-1] in '.,?!' for y in cur[-3:-1])) and x.lower() not in ('the', 'a', 'an', 'and', 'to', 'of', 'in', 'you', 'its', 'that')))):
                d = L['e'] - L['s']; a = L['s'] if not c0 else snap(L, cur[0], L['s'] + d * c0 / tot); out.append([AT[p] + a, AT[p] + (L['e'] if i == len(words) - 1 else snap(L, words[i + 1], L['s'] + d * c / tot)), ' '.join(cur)]); cur, c0 = [], c
out = [[a, b, x] for a, b, x in out]
open('subtitles.srt', 'w').write('\n'.join(f'{i + 1}\n{S(a)} --> {S(b)}\n{x}\n' for i, (a, b, x) in enumerate(out))); print(len(out), 'captions, film', round(TOTAL, 2), 's')
if 'video' in sys.argv:
    open('audio/tmp/list.txt', 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for p in ORDER for f in sorted(glob.glob(f'seg/{p}/shot_??.mp4'))))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'audio/tmp/list.txt', '-i', 'audio/film.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'winter_v2.mp4'], check=True); print('winter_v2.mp4', frames('winter_v2.mp4'), 'frames', os.path.getsize('winter_v2.mp4') // 1000000, 'MB')
