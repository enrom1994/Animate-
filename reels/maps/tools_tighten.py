# Shortens the pauses inside each voiced sentence (Chatterbox leaves 0.5-0.8 s between sentences of one line) to at most MAXGAP
# seconds, so a line reads at Shorts pace. The untouched takes are kept in <film>/audio/lines_raw/ and re-running starts from them.
#   MAXGAP=0.3 python3 tools_tighten.py <film dir>        then tools_assemble.py and tools_words.py as usual
import os, sys, glob, shutil, numpy as np, soundfile as sf
D = os.path.abspath(sys.argv[1]); MAX = float(os.environ.get('MAXGAP', 0.3)); RAW = D + '/audio/lines_raw'; os.makedirs(RAW, exist_ok=True)
for f in sorted(glob.glob(D + '/audio/lines/*.wav')):
    r = os.path.join(RAW, os.path.basename(f))
    if not os.path.exists(r): shutil.copy2(f, r)
    a, sr = sf.read(r, dtype='int16'); win = int(sr * 0.01); n = len(a) // win
    loud = np.array([np.sqrt(np.mean(a[i * win:(i + 1) * win].astype(np.float64) ** 2)) > 300 for i in range(n)])
    keep = np.ones(len(a), bool); i = 0; first = np.argmax(loud) if loud.any() else n; last = n - np.argmax(loud[::-1]) if loud.any() else 0
    while i < n:
        if not loud[i]:
            j = i
            while j < n and not loud[j]: j += 1
            if i > first and j < last and (j - i) * win > MAX * sr:   # only pauses between words, never the edges
                cut0 = i * win + int(MAX * sr / 2); cut1 = j * win - int(MAX * sr / 2); keep[cut0:cut1] = False
            i = j
        else: i += 1
    out = a[keep]; sf.write(f, out, sr, subtype='PCM_16')
    print(os.path.basename(f), f'{len(a) / sr:.2f} -> {len(out) / sr:.2f} s')
