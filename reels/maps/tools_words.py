# Checks each voiced sentence against its text (Parakeet speech recognition) and writes <film>/words.json: every spoken word with
# its start and end in film seconds (from timing.json, so run tools_assemble.py first) and a caption group (2-3 words).
#   python3 tools_words.py <film dir>
import json, os, re, sys, glob, difflib, numpy as np, soundfile as sf, sherpa_onnx
D = os.path.abspath(sys.argv[1]); items = json.load(open(D + '/lines.json')); T = json.load(open(D + '/timing.json')); TEMPO = T['tempo']
m = glob.glob(os.path.join(os.path.dirname(__file__), '..', '..', '.claude', 'kit', 'models', 'sherpa-onnx-nemo-parakeet*'))[0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{m}/encoder.int8.onnx', decoder=f'{m}/decoder.int8.onnx', joiner=f'{m}/joiner.int8.onnx', tokens=f'{m}/tokens.txt', model_type='nemo_transducer')
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower()); words = []; grp = 0
def trimmed_offset(a, thr=250 / 32768):
    i = 0
    while i < len(a) and abs(a[i]) < thr: i += 1
    return max(0, i - 960 * len(a) // max(1, len(a))) / 24000
for k, it in enumerate(items):
    a, sr = sf.read(f'{D}/audio/lines/{k:03d}.wav', dtype='float32'); a = a.mean(1) if a.ndim > 1 else a
    i0 = 0
    while i0 < len(a) and abs(a[i0]) < 250 / 32768: i0 += 1
    lead = max(0, i0 - 960) / sr   # tools_assemble trims to 40 ms before the first sound
    b = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / sr)), np.arange(len(a)), a).astype(np.float32)
    s = rec.create_stream(); pad = 4000; s.accept_waveform(16000, np.concatenate([np.zeros(pad, np.float32), b, np.zeros(8000, np.float32)])); rec.decode_stream(s); r = s.result
    toks, ts = r.tokens, r.timestamps; got = []
    for tk, t0 in zip(toks, ts):
        if tk.startswith(' ') or tk.startswith('▁') or not got: got.append([tk.strip(' ▁'), t0 - pad / 16000])
        else: got[-1][0] += tk
    want = [w for w in it['text'].split()]; sm = difflib.SequenceMatcher(None, [norm(w) for w in it['voice'].split()], [norm(w) for w, _ in got])
    print(f'{k:03d} {sm.ratio():.2f}', [(' '.join(it['voice'].split()[i1:i2]), ' '.join(w for w, _ in got[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != 'equal'] if sm.ratio() < .999 else '')
    st, en = T['items'][k]['start'], T['items'][k]['end']
    # caption words are the written text; spread them over the recognised word times (numbers are spoken as several words)
    times = [max(0, t - lead) / TEMPO + st for _, t in got] or [st]
    n = len(want)
    for j, w in enumerate(want):
        t0 = times[min(len(times) - 1, round(j * len(times) / n))]; t1 = times[min(len(times) - 1, round((j + 1) * len(times) / n))] if j + 1 < n else en
        if j % 3 == 0 or (words and words[-1]['w'].endswith(('.', '?', ',', ':'))): grp += 1
        words.append({'w': w, 's': round(t0, 3), 'e': round(max(t1, t0 + .12), 3), 'g': grp})
    grp += 1
json.dump(words, open(D + '/words.json', 'w'), indent=0); print(len(words), 'words')
