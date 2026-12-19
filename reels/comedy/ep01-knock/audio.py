import numpy as np, soundfile as sf, json
from scipy import signal
SR = 44100
import json as _j, os as _os
WARP = _j.load(open('audio/warp.json')) if _os.path.exists('audio/warp.json') else None
def toNew(x):
    if not WARP: return x
    A = WARP['anchors']
    if x <= A[0][0]: return x - A[0][0] + A[0][1]
    for i in range(len(A) - 1):
        if x <= A[i + 1][0]: k = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + k * (A[i + 1][1] - A[i][1])
    return x - A[-1][0] + A[-1][1]
DUR = 19.6
N = int(DUR * SR)
rng = np.random.default_rng(3)
def T(n): return np.arange(n) / SR
def env(n, a=.005, d=.2, curve=4):
    t = T(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4)); return e
def place(buf, x, at, g=1.0):
    i = int(toNew(at) * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)

# ---------------- SFX ----------------
def whoosh(dur=.35, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 250, 1200), bp(x, 1500, 6000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * e * 1.6
def thud(f0=70, dur=.35, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * .6
    return x * g
def clang(f0=520, dur=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for k, (r, a, d) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]):
        x += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * d)
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 60) * .8
    return x * .5 + thud(90, dur, .7)[:n]
def pluck(f, dur=.5, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * .5 * (buf[i % p] + buf[(i + 1) % p]) * .996 if False else .5 * (buf[i % p] + buf[(i + 1) % p]) * .995
    return out
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): n = int(.04 * SR); t = T(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet():
    out = np.zeros(int(1.2 * SR))
    for i in range(4):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .25)
    return out
def scribble(dur=.18):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / dur) * .5
def riser(dur=2.8):
    n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.5))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(n), 800, 5000) * .3 * (t / dur)
    return x * (t / dur) ** 2
def waves(dur):
    n = int(dur * SR); t = T(n); x = lp(rng.standard_normal(n), 700, 2)
    return x * (0.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .5
def heartbeat():
    out = np.zeros(int(.8 * SR)); place(out, thud(55, .3, .8), 0); place(out, thud(50, .3, .6), .22); return out

import re
JS = open('web/shots.js').read()
SHOTS = [(float(a), float(b), c) for a, b, c in re.findall(r"start: ([\d.]+), end: ([\d.]+), tr: '(\w+)'", JS)]
CUES = [(float(a), k, float(g)) for a, k, g in re.findall(r"\[([\d.]+), '(\w+)', ([\d.]+)\]", JS[JS.index('const CUES'):])]
def stamp_sfx(): return thud(70, .3, 1.0) + np.pad(hp(rng.standard_normal(int(.06 * SR)), 1500) * np.exp(-T(int(.06 * SR)) * 60) * .6, (0, int(.24 * SR)))[:int(.3 * SR)]
def paper(dur=.35):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1200, 7000) * (0.4 + .6 * np.abs(np.sin(2 * np.pi * 14 * t))) * np.sin(np.pi * t / dur) * .6
def slide(dur=.3):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 600, 3000) * np.sin(np.pi * t / dur) * .5
def squish():
    n = int(.3 * SR); t = T(n); f = 180 * (1 - .5 * t / .3); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + lp(rng.standard_normal(n), 600) * .4) * np.exp(-t * 8)
def rewind_sfx(dur=1.1):
    n = int(dur * SR); t = T(n); f = 900 * (1 - .6 * t / dur) * (1 + .15 * np.sin(2 * np.pi * 18 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .25 + bp(rng.standard_normal(n), 2000, 7000) * .2) * np.minimum(1, t / .05) * np.minimum(1, (dur - t) / .1)
def crowd(dur=1.3):
    out = np.zeros(int(dur * SR))
    for i in range(7):
        n = int(.45 * SR); t = T(n); f = (180 + i * 40) * (1 + .3 * np.sin(2 * np.pi * (3 + i) * t)); x = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1500) * np.sin(np.pi * t / .45) * .15
        place(out, x, i * .12)
    return out
def steps(n_=4, gap=.28):
    out = np.zeros(int((n_ * gap + .2) * SR))
    for i in range(n_): place(out, thud(140, .12, .35), i * gap)
    return out
def flip_sfx(): return whoosh(.18) * .6 + np.pad(pop(1200), (int(.12 * SR), 0))[:int(.18 * SR)] * .5
def ladle(): return np.pad(lp(rng.standard_normal(int(.25 * SR)), 900) * np.exp(-T(int(.25 * SR)) * 10) * .5, (0, 0)) + clang(1400, .25)[:int(.25 * SR)] * .2
def knock():   # a knuckle on a wooden door: a short bright tap over a hollow low body
    n = int(.22 * SR); t = T(n)
    body = np.sin(2 * np.pi * 150 * t) * np.exp(-t * 38) + .5 * np.sin(2 * np.pi * 240 * t) * np.exp(-t * 55)
    tap = bp(rng.standard_normal(n), 900, 3800) * np.exp(-t * 140)
    return (body * .9 + tap * .7) * 1.3
def latch():
    n = int(.12 * SR); t = T(n); x = bp(rng.standard_normal(n), 1500, 6000) * np.exp(-t * 90)
    return x + np.pad(bp(rng.standard_normal(int(.06 * SR)), 2000, 7000) * np.exp(-T(int(.06 * SR)) * 120), (int(.05 * SR), n))[:n] * .8
def creak(dur=.55):
    n = int(dur * SR); t = T(n); f = 420 + 260 * np.sin(np.pi * t / dur) + 40 * np.sin(2 * np.pi * 7 * t)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** .7
    return bp(x, 300, 2500) * .35
def blink_sfx():
    n = int(.12 * SR); t = T(n); return np.sin(2 * np.pi * (900 + 1400 * t / .12) * t) * np.exp(-t * 30) * .4
def sting():   # comic "bum-bum" on the punchline
    a = pluck(98.0, .35, .6) + pluck(196.0, .35, .5) * .5; b = pluck(73.4, .6, .6) + pluck(146.8, .6, .5) * .5
    return np.concatenate([a[:int(.16 * SR)], b]) * 1.2
KIND = {
  'thud': lambda: thud(70, .35, 1), 'pop': lambda: pop(620), 'boing': lambda: boing(300, .45), 'whooshS': lambda: whoosh(.3),
  'ding': lambda: chime(1568, .9), 'riser': lambda: riser(1.0), 'squish': squish, 'rewind': rewind_sfx, 'burst': lambda: thud(55, .4, .8) + np.pad(pop(400), (0, int(.28 * SR)))[:int(.4 * SR)],
  'popRun': lambda: sum(np.pad(pop(500 + i * 80), (int(i * .05 * SR), int((5 - i) * .05 * SR))) for i in range(6)),
  'popRun8': lambda: sum(np.pad(pop(500 + i * 60), (int(i * .19 * SR), int((7 - i) * .19 * SR))) for i in range(8)),
  'sparkle': sparkle_sfx, 'stamp': stamp_sfx, 'paper': paper, 'slam': lambda: thud(45, .6, 1.2), 'swing': lambda: whoosh(.35, False),
  'slide': slide, 'tape': rewind_sfx, 'crowd': crowd, 'flick': lambda: whoosh(.25) + np.pad(pop(900), (0, int(.13 * SR)))[:int(.25 * SR)], 'steps': steps,
  'ladle': ladle, 'flip': flip_sfx,
  'knock': knock, 'latch': latch, 'creak': creak, 'blink': blink_sfx, 'sting': sting,
}
sfx = np.zeros(N)
for (a, b, tr) in SHOTS[:-1]:
    if tr == 'whip': place(sfx, whoosh(.36), b - .22, .35)
    else: place(sfx, thud(110, .15, .5), b)
for at, k, g in CUES: place(sfx, KIND[k](), at, g)
print(len(SHOTS), 'shots,', len(CUES), 'cues')

def midi(m): return 440 * 2 ** ((m - 69) / 12)
plk_cache = {}
# ---- whimsical comedic underscore (replaces jig) ----
music = np.zeros(N)
BEAT = 60 / 104
def pizz(m, dur=.45, g=1.0):
    k = ('pz', m, round(dur, 2))
    if k not in plk_cache:
        x = pluck(midi(m), dur); n = len(x); t = T(n)
        x = bp(x, 180, 3500) * np.exp(-t * 7) + bp(rng.standard_normal(n), 1500, 5000) * np.exp(-t * 300) * .15
        plk_cache[k] = x / (np.max(np.abs(x)) + 1e-9)
    return plk_cache[k] * g
def glock(m, dur=1.2, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    return x * np.exp(-t * 3.5) * np.minimum(1, t / .002) * .5 * g
def reed(m, dur=.22, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m); ph = (f * t) % 1
    x = lp(np.sign(np.sin(2 * np.pi * ph)) * .6 + (2 * ph - 1) * .4, 900)
    return x * np.minimum(1, t / .015) * np.exp(-t * 6) * np.minimum(1, (dur - t) / .03) * .5 * g
def strings(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    x = lp(x / (len(ms) * 3), 1100); e = np.minimum(1, t / .5) * np.minimum(1, (dur - t) / .5)
    return x * e * g
# progressions (root, chord tones) in midi
DM = [(38, (62, 65, 69)), (43, (62, 67, 71)), (38, (62, 65, 69)), (45, (61, 64, 67))]   # Dm G Dm A7
DMAJ = [(38, (62, 66, 69)), (43, (62, 67, 71)), (45, (61, 64, 69)), (38, (62, 66, 69))]  # D G A D
motif = [(0, 74), (.5, 77), (1, 81), (2, 79), (2.5, 77), (3, 76)]  # glock line over 1 bar
def playful(t0, t1, prog, g=1.0, glock_on=True, stabs=True):
    t = t0; bar = 0
    while t < t1 - .05:
        root, ch = prog[bar % 4]
        place(music, pizz(root, .5, .9), t, g); place(music, pizz(root + 7, .5, .7), t + 2 * BEAT, g)
        if stabs:
            for bt in (1, 3): 
                for m in ch: place(music, pizz(m - 12, .3, .28), t + bt * BEAT, g)
        if glock_on and bar % 2 == 0:
            for (bt, m) in motif:
                mm = m if prog is DM else m + (1 if m % 12 in (5,) else 0)
                if t + bt * BEAT < t1: place(music, glock(mm, 1.0, .35), t + bt * BEAT, g)
        t += 4 * BEAT; bar += 1
def sneak(t0, t1, g=1.0):
    steps = [38, 38, 41, 40, 39, 38, 36, 37]
    t = t0; i = 0
    while t < t1 - .05:
        place(music, reed(steps[i % 8] + 12, .2, .8), t, g); place(music, pizz(steps[i % 8], .35, .6), t, g)
        t += BEAT * (1 if i % 2 == 0 else 1); i += 1
playful(0, DUR, DMAJ, .55)
music = lp(music, 6000)

# ---------------- VO + mix ----------------
vo, vsr = sf.read('audio/voice.wav')
if vo.ndim > 1: vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 90)
# gentle compression
envv = np.abs(signal.hilbert(vo)); envv = lp(envv, 20)
gain = np.where(envv > .15, (.15 / np.maximum(envv, 1e-6)) ** .4, 1.0); vo = vo * gain
vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
# duck music under VO
venv = lp(np.abs(VO), 6); vtrack = np.clip(venv / .05, 0, 1)
duck = 1 - .55 * vtrack
mixL = VO * 1.0 + music * .22 * duck + sfx * .7
mixR = mixL.copy()
out = np.stack([mixL, mixR], 1)
fade = np.ones(N); fl = int(.08 * SR); fade[-fl:] = np.linspace(1, 0, fl); out *= fade[:, None]
pk = np.max(np.abs(out)); out = out / pk * .89
sf.write('audio/mix.wav', out, SR)
print('done', out.shape, 'rms dB', 20 * np.log10(np.sqrt(np.mean(out ** 2))))
