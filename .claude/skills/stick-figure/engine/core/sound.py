#!/usr/bin/env python3
"""core/sound.py: the shared sound for 2D films, all made from math (no samples, no AI).

  node <engine>/tools/render.js cues            # in the film folder: writes cues.json (the page's CUES, shots, cuts)
  python3 <engine>/core/sound.py <film> [--mux video.mp4 out.mp4]

Builds <film>/audio/mix.wav at -14 LUFS:
  - every cue(t, name, gain) the shots recorded, from the library below;
  - a sound on every cut that has none within 0.1 s (whip -> whoosh, zoom -> swish, flash -> boom, cut -> soft hit),
    so the scroll-stop CUT-SYNC check passes by construction;
  - a music bed from film.json "music": {"style": "tense"|"playful"|"none", "bpm": 120, "gain": .5,
    "silence": [[t0, t1], ...], "build": true}  (silence windows, e.g. just before a reveal);
  - beds from film.json "beds": [{"name": "water", "t0": 0, "t1": 40, "gain": .4}];
  - a narration from film.json "voice": {"file": "audio/voice.wav", "at": 0, "gain": 1, "duck": .6}: placed at "at" seconds,
    and the music and beds duck by "duck" (0..1) wherever the voice speaks. Music style "doc" is a quiet pad and pluck for
    long narrated films (documentary scoring: the voice leads, hits only on turns).
Library: whoosh swish hit thud pop click tick clank snap boom splash drip bubble water_loop riser sting ding fail boing step crack cheer
"""
import json, re, os, subprocess, sys
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def T(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.2, curve=4):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * np.maximum(0, t - a) / max(r, 1e-4)); return e
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, k):   # one-pole low-pass, k in 0..1 (smaller = darker)
    y = np.empty_like(x); acc = 0.
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y
def lp_fast(x, cutoff):
    # FFT low-pass (fast for long buffers)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / max(cutoff, 1)) ** 4); return np.fft.irfft(X, len(x))
def bp_fast(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4)); return np.fft.irfft(X, len(x))
def sweep(f0, f1, d, shape='sine'):
    t = T(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == 'sine' else 2 * ((ph / (2 * np.pi)) % 1) - 1
def norm(x, p=.9): m = np.max(np.abs(x)) or 1; return x / m * p

# ---- the library: each returns a mono float array
def whoosh(d=.42):
    n = noise(d); t = T(d); c = 600 + 3200 * np.sin(np.pi * t / d) ** 2
    out = np.zeros_like(n)
    for k, (a, b) in enumerate([(0, .33), (.33, .66), (.66, 1.0)]):
        i0, i1 = int(a * len(n)), int(b * len(n)); seg = n[i0:i1]
        out[i0:i1] = bp_fast(seg, 200, float(np.mean(c[i0:i1])))
    return norm(out * np.sin(np.pi * t / d) ** 1.5, .8)
def swish(): return whoosh(.22)
def hit(f=70, d=.35):
    t = T(d); body = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 11)
    click = bp_fast(noise(d), 1500, 7000) * np.exp(-t * 90)
    return norm(body + .5 * click)
def thud(): return hit(55, .3) * .9
def pop():
    t = T(.12); return norm(np.sin(2 * np.pi * (400 + 900 * np.exp(-t * 60)) * t) * np.exp(-t * 35))
def click():
    t = T(.04); return norm(bp_fast(noise(.04), 2000, 9000) * np.exp(-t * 160), .7)
def tick():
    t = T(.06); return norm(np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90), .5)
def clank(f=310, d=.9):
    t = T(d); parts = [(1, 1), (2.76, .6), (5.4, .4), (8.93, .25), (13.3, .15)]
    x = sum(a * np.sin(2 * np.pi * f * m * t + m) * np.exp(-t * (3 + m)) for m, a in parts)
    return norm(x + .3 * bp_fast(noise(d), 2000, 8000) * np.exp(-t * 60))
def snap():
    t = T(.25); return norm(bp_fast(noise(.25), 1200, 9000) * np.exp(-t * 45) + .6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30))
def crack(): return snap()
def boom(d=1.6):
    t = T(d); low = np.sin(2 * np.pi * (45 + 80 * np.exp(-t * 8)) * t) * np.exp(-t * 2.6)
    rumble = lp_fast(noise(d), 300) * np.exp(-t * 2.2)
    return norm(low + 1.2 * norm(rumble, .6))
def splash(d=.9):
    t = T(d); body = bp_fast(noise(d), 300, 6000) * (np.minimum(1, t / .01) * np.exp(-t * 6))
    drops = np.zeros_like(t)
    for k in range(14):
        s0 = int(SR * (.05 + rng.random() * .6)); f = 700 + rng.random() * 1500; tt = T(.06)
        b = np.sin(2 * np.pi * f * (1 + 1.5 * tt / .06) * tt) * np.exp(-tt * 60) * .35
        drops[s0:s0 + len(b)] += b[:max(0, len(drops) - s0)]
    return norm(body + drops)
def drip():
    t = T(.18); return norm(np.sin(2 * np.pi * (900 + 1400 * (t / .18)) * t) * np.exp(-t * 30), .6)
def bubble():
    t = T(.1); return norm(np.sin(2 * np.pi * (300 + 1600 * (t / .1) ** 2) * t) * np.exp(-t * 25), .5)
def water_loop(d=4.0):
    n = noise(d); t = T(d); x = bp_fast(n, 150, 2500) * (1 + .35 * np.sin(2 * np.pi * .6 * t) + .2 * np.sin(2 * np.pi * 1.7 * t))
    return norm(x, .6)
def riser(d=2.0):
    t = T(d); x = bp_fast(noise(d), 400, 9000) * (t / d) ** 2 + .5 * sweep(200, 1200, d, 'saw') * (t / d) ** 2
    return norm(x, .8)
def sting(root=220, d=1.4):
    t = T(d); ch = [1, 1.26, 1.5, 2, 2.52]
    x = sum(np.sign(np.sin(2 * np.pi * root * m * t)) * .25 + np.sin(2 * np.pi * root * m * t) for m in ch)
    return norm(lp_fast(x, 3500) * env(len(t), .01, .7, 3) + .8 * hit(60, d))
def ding(f=1320, d=1.2):
    t = T(d); return norm((np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3.5), .7)
def fail(d=1.0):
    t = T(d); parts = []
    for k, f in enumerate([392, 370, 349, 294]):
        tt = T(d / 4); parts.append(np.sign(np.sin(2 * np.pi * f * tt)) * .4 * np.exp(-tt * 3))
    return norm(lp_fast(np.concatenate(parts), 2500), .7)
def boing(d=.6):
    t = T(d); f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4), .7)
def step():
    t = T(.12); return norm(lp_fast(noise(.12), 900) * np.exp(-t * 50), .5)
def cheer(d=1.8):
    t = T(d); x = bp_fast(noise(d), 600, 4000) * (1 + .5 * np.sin(2 * np.pi * 7 * t)) * env(len(t), .15, 1.2, 2)
    return norm(x, .6)

LIB = {k: v for k, v in globals().items() if k in __doc__.split('Library:')[1].split() and callable(v)}

# ---- music beds
def music(dur, style='tense', bpm=120, gain=.5, silence=(), build=True):
    out = np.zeros(int(dur * SR) + SR)
    if style == 'none': return out[:int(dur * SR)]
    beat = 60 / bpm; t = T(dur)
    def put(x, at, g=1.):
        i = int(at * SR); n = min(len(x), len(out) - i)
        if n > 0 and i >= 0: out[i:i + n] += x[:n] * g
    if style == 'doc':
        beat = 60 / bpm
        for b in range(int(dur / beat) + 1):
            at = b * beat; bar = (b // 4) % 4; semis = [0, -4, 5, 3][bar]; f0 = 110.0 * 2 ** (semis / 12)
            if b % 8 == 0:
                tt = T(beat * 8); pad = sum(np.sin(2 * np.pi * f0 * m * tt) * (.6 if m > 1 else 1) for m in (1, 1.5, 2, 2.5)) * env(len(tt), 1.2, 4, 1.2) * .2
                put(lp_fast(pad, 1800), at, 1)
            if b % 2 == 0:
                tt = T(beat * 1.5); f = f0 * (2, 3, 2.5, 4)[(b // 2) % 4]; pl = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3.5)
                put(pl, at, .16)
        out = out[:int(dur * SR)]
        m = np.ones_like(out)
        for a, b in silence:
            i0, i1 = int(a * SR), int(b * SR); fade = int(.3 * SR)
            m[i0:i1] = 0; m[max(0, i0 - fade):i0] *= np.linspace(1, 0, min(fade, i0)); m[i1:i1 + fade] *= np.linspace(0, 1, len(m[i1:i1 + fade]))
        return norm(out, .9) * gain * m
    root = 55.0 if style == 'tense' else 110.0
    prog = [0, 0, 3, -2] if style == 'tense' else [0, 5, 7, 5]
    nb = int(dur / beat) + 1
    for b in range(nb):
        at = b * beat; bar = (b // 4) % 4; k = (at / dur) if build else 1
        semis = prog[bar]
        if style == 'tense':
            put(hit(52, .32), at, .9)                                              # kick every beat
            for e in range(2):                                                     # bass pulse in eighths
                tt = T(beat / 2); f = root * 2 ** (semis / 12)
                bass = np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 6) * .5
                put(lp_fast(bass, 400 + 900 * k), at + e * beat / 2, .55)
            for s16 in range(4):                                                   # hats
                hh = bp_fast(noise(.05), 6000, 14000) * np.exp(-T(.05) * 120)
                put(hh, at + s16 * beat / 4, .12 + .18 * k)
            if b % 2 == 1: put(snap() * .5, at, .25 + .25 * k)
        else:
            put(pop() * .4, at, .5)
            tt = T(beat * .9); f = root * 2 ** (semis / 12) * (2 if b % 2 else 1.5)
            pl = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5) + .3 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt * 8)
            put(pl, at, .35)
            if b % 4 == 0:
                tt = T(beat * 4); f0 = root * 2 ** (semis / 12)
                pad = sum(np.sin(2 * np.pi * f0 * m * tt) for m in (1, 1.25, 1.5)) * env(len(tt), .3, 2.5, 1.5) * .12
                put(pad, at, 1)
    out = out[:int(dur * SR)]
    m = np.ones_like(out)
    for a, b in silence:
        i0, i1 = int(a * SR), int(b * SR); fade = int(.04 * SR)
        m[i0:i1] = 0; m[max(0, i0 - fade):i0] *= np.linspace(1, 0, min(fade, i0)); m[i1:i1 + fade] *= np.linspace(0, 1, len(m[i1:i1 + fade]))
    return norm(out, .9) * gain * m


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    film = sys.argv[1].rstrip('/')
    cj = json.load(open(f'{film}/cues.json')); fj = json.load(open(f'{film}/film.json')) if os.path.exists(f'{film}/film.json') else {}
    dur = cj['dur']; mix = np.zeros(int(dur * SR) + SR * 2)
    def put(x, at, g):
        i = int(at * SR); n = min(len(x), len(mix) - i)
        if n > 0 and i >= 0: mix[i:i + n] += x[:n] * g
    cache = {}
    def get(name):
        if name not in cache:
            if name not in LIB: print('unknown sound', name); cache[name] = np.zeros(10)
            else: cache[name] = LIB[name]()
        return cache[name]
    cues = list(cj.get('cues', []))
    # a sound on every cut that has none
    for (a, b), tr in zip(cj['shots'][:-1], cj['tr'][:-1]):
        cut = b
        if any(abs(c['t'] - cut) < .1 for c in cues): continue
        name, at, g = {'whip': ('whoosh', cut - .21, .8), 'zoom': ('swish', cut - .12, .8), 'flash': ('boom', cut, .7)}.get(tr, ('hit', cut, .45))
        cues.append({'t': at, 'name': name, 'gain': g, 'auto': True})
    for c in cues: put(get(c['name']), c['t'], c.get('gain', 1) * .9)
    under = np.zeros_like(mix)
    def putu(x, at, g):
        i = int(at * SR); n = min(len(x), len(under) - i)
        if n > 0 and i >= 0: under[i:i + n] += x[:n] * g
    for bed in fj.get('beds', []):
        loop = get(bed.get('name', 'water_loop') if bed.get('name', 'water_loop') in LIB else 'water_loop'); t0, t1 = bed['t0'], min(bed['t1'], dur)
        n = int((t1 - t0) * SR); x = np.tile(loop, n // len(loop) + 1)[:n]; f = min(n, int(.3 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        putu(x, t0, bed.get('gain', .4))
    mu = fj.get('music', {'style': 'tense'})
    bedm = music(dur, mu.get('style', 'tense'), mu.get('bpm', 120), mu.get('gain', .5), mu.get('silence', []), mu.get('build', True))
    under[:len(bedm)] += bedm
    vo = fj.get('voice')
    if vo:
        import wave as _w
        with _w.open(os.path.join(film, vo['file'])) as w:
            vr, vc, vn = w.getframerate(), w.getnchannels(), w.getnframes(); raw_v = np.frombuffer(w.readframes(vn), np.int16).astype(float) / 32768
        if vc > 1: raw_v = raw_v.reshape(-1, vc).mean(1)
        if vr != SR: raw_v = np.interp(np.arange(int(len(raw_v) * SR / vr)) * vr / SR, np.arange(len(raw_v)), raw_v)
        vbuf = np.zeros_like(mix); i0 = int(vo.get('at', 0) * SR); n = min(len(raw_v), len(vbuf) - i0); vbuf[i0:i0 + n] = raw_v[:n] * vo.get('gain', 1)
        # duck the music and beds under the voice: a smoothed envelope of where it speaks
        w_ = int(.05 * SR); e = np.sqrt(np.convolve(vbuf ** 2, np.ones(w_) / w_, 'same')); on = (e > .02).astype(float)
        k = int(.25 * SR); on = np.convolve(on, np.ones(k) / k, 'same'); on = np.clip(on * 3, 0, 1)
        under *= 1 - vo.get('duck', .6) * on
        mix += vbuf
    mix += under
    mix = mix[:int(dur * SR)]
    os.makedirs(f'{film}/audio', exist_ok=True)
    raw = f'{film}/audio/mix_raw.wav'; outp = f'{film}/audio/mix.wav'
    import wave
    pcm = (np.clip(norm(mix, .95), -1, 1) * 32767).astype(np.int16)
    with wave.open(raw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    chain = 'alimiter=limit=0.7:attack=2:release=60,loudnorm=I=-12.6:TP=-2:LRA=9,alimiter=limit=0.78:attack=1:release=50:level=false'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', chain, '-ar', str(SR), outp], check=True)
    # the peak limiter after loudnorm pulls the level down; measure and lift towards -14 LUFS, twice
    for _ in range(2):
        r = subprocess.run(['ffmpeg', '-i', outp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        m = re.findall(r'^\s+I:\s+(-?[\d.]+) LUFS', r, re.M)
        if not m or abs(float(m[-1]) + 14) < .4: break
        gain = -14 - float(m[-1])
        tmp = outp + '.tmp.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', outp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.89:attack=1:release=50:level=false', '-ar', str(SR), tmp], check=True)
        os.replace(tmp, outp)
    json.dump(sorted(cues, key=lambda c: c['t']), open(f'{film}/audio/cues_used.json', 'w'), indent=0)
    print(f'mix: {outp} ({dur:.1f} s, {len(cues)} cues, {sum(1 for c in cues if c.get("auto"))} added on cuts)')
    if '--mux' in sys.argv:
        i = sys.argv.index('--mux'); v, o = sys.argv[i + 1], sys.argv[i + 2]
        # cut the sound to the video's own length; -shortest with a copied video stream drops its last frames
        vd = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout.strip()
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', v, '-i', outp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-af', f'apad,atrim=0:{vd}', '-movflags', '+faststart', o], check=True)
        print('muxed', o)


if __name__ == '__main__':
    main()
