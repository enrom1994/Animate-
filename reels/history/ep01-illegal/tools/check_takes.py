# Recognises the current recording and every take of the doubtful lines, so the clearest "ban" can be chosen.
import json, glob, re, numpy as np, soundfile as sf, sherpa_onnx, os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); m = glob.glob(D + '/../../../.claude/kit/models/sherpa-onnx-nemo-parakeet*')[0]
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{m}/encoder.int8.onnx', decoder=f'{m}/decoder.int8.onnx', joiner=f'{m}/joiner.int8.onnx', tokens=f'{m}/tokens.txt', model_type='nemo_transducer', num_threads=4)
T = sorted(glob.glob(D + '/audio/takes/*.wav')); ids = sorted({os.path.basename(f)[:3] for f in T})
for f in sorted([f'{D}/audio/lines/{i}.wav' for i in ids] + T, key=lambda f: (os.path.basename(f)[:3], f)):
    a, sr = sf.read(f); a = a if a.ndim == 1 else a.mean(1); out = []
    for sp in (1.0, .92, 1.08):  # three speeds: a clear word survives all of them
        k = int(len(a) * 16000 / sr / sp); s = rec.create_stream(); s.accept_waveform(16000, np.interp(np.linspace(0, len(a) - 1, k), np.arange(len(a)), a).astype('float32')); rec.decode_stream(s); out.append(s.result.text)
    print(f"{sum('band' not in o.lower() for o in out)}/3", os.path.relpath(f, D + '/audio'), f'{len(a)/sr:.1f}s', out[0])
