# Speech check of the lines recorded for v2 (ids over 200): prints any line whose recognised words differ from its voice text.
import json, glob, re, numpy as np, soundfile as sf, sherpa_onnx, difflib, os, math
from math import gcd
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = os.path.join(D, '..', '..', '..')
m = glob.glob(R + '/.claude/kit/models/sherpa-onnx-nemo-parakeet*')[0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{m}/encoder.int8.onnx', decoder=f'{m}/decoder.int8.onnx', joiner=f'{m}/joiner.int8.onnx', tokens=f'{m}/tokens.txt', model_type='nemo_transducer', num_threads=4)
n = lambda s: re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' ')).split()
for i, x in enumerate(json.load(open(D + '/lines.json'))):
    if x['line'] <= 200: continue
    a, sr = sf.read(f'{D}/audio/lines/{i:03d}.wav'); a = a if a.ndim == 1 else a.mean(1)
    k = int(len(a) * 16000 / sr); a16 = np.interp(np.arange(k) * sr / 16000, np.arange(len(a)), a).astype('float32')
    s = rec.create_stream(); s.accept_waveform(16000, a16); rec.decode_stream(s); got = s.result.text
    e = np.abs(a) > .02 * np.abs(a).max(); idx = np.flatnonzero(e); wps = len(n(x['voice'])) / ((idx[-1] - idx[0]) / sr)
    print('ok ' if n(got) == n(x['voice']) else 'BAD', i, f"{len(a)/sr:.1f}s {wps:.1f}w/s peak {np.abs(a).max():.2f}", x['voice'], '' if n(got) == n(x['voice']) else f'=> {got}')
