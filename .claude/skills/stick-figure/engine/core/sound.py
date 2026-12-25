#!/usr/bin/env python3
"""core/sound.py: the shared sound for 2D films: real recordings where the kit library has them, math otherwise (no AI).

  node <engine>/tools/render.js cues            # in the film folder: writes cues.json (the page's CUES, shots, cuts)
  python3 <engine>/core/sound.py <film> [--mux video.mp4 out.mp4]

Builds <film>/audio/mix.wav at -14 LUFS:
  - every cue(t, name, gain) the shots recorded, from the library below;
  - a sound on every cut that has none within 0.35 s (whip -> whoosh, zoom -> swish, flash -> boom, cut -> soft hit),
    so the scroll-stop CUT-SYNC check passes by construction. Long films set film.json "cut_sounds": "transitions":
    plain cuts stay silent and only whips, zooms and flashes get a sound (documentary editing);
  - REAL SOUNDS: a name in REAL below plays a recording from .claude/kit/sfx/library (Mixkit, fetched by kit/sfx/fetch.py),
    rotating between takes so repeats differ; each take is trimmed of leading silence, levelled to the same loudness, and
    placed so its loudest moment lands on the cue's time (a hammer's crack on the hammer's frame, a whoosh's peak on the
    cut). film.json "sfx_files": {"name": ["path", ...]} adds or replaces takes (paths relative to the film or absolute).
    A name with no recording falls back to its math version;
  - a music bed from film.json "music": {"style": "tense"|"playful"|"none", "bpm": 120, "gain": .5,
    "silence": [[t0, t1], ...], "build": true}  (silence windows, e.g. just before a reveal);
    style "tracks" plays real recordings from kit/music/library: "tracks": [{"file", "t0", "t1", "from", "gain"}];
  - beds from film.json "beds": [{"name": "water", "t0": 0, "t1": 40, "gain": .4}];
  - a narration from film.json "voice": {"file": "audio/voice.wav", "at": 0, "gain": 1, "duck": .6}: placed at "at" seconds,
    and the music and beds duck by "duck" (0..1) wherever the voice speaks; effects dip by a fifth under it. Music style "doc" is a quiet pad and pluck for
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

# ---- real recordings (Mixkit; see .claude/kit/sfx/fetch.py). Takes rotate; (file, gain in dB, max seconds)
KIT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../kit/sfx/library'))
MUSIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'kit', 'music', 'library')
REAL = {
    # CC0 recordings from Freesound (kit/sfx/freesound/catalog.csv lists ids and names)
    'glass': [('../freesound/glass_848312.mp3', 0, 2.6), ('../freesound/glass_566446.mp3', 0, 1.6), ('../freesound/glass_613311.mp3', 0, 2.1)],
    'crack': [('../freesound/crack_443293.mp3', -2, .9), ('../freesound/crack_403645.mp3', -2, .8)],
    'snap': [('../freesound/snap_322411.mp3', -4, .6), ('../freesound/snap_546121.mp3', -4, .6)],
    'fail': [('../freesound/fail_335906.mp3', -3, 2.2)],
  'whoosh': [('whoosh/cinematic_whoosh_fast_transition_mixkit1492.mp3', 0, 1.0), ('whoosh/air_woosh_mixkit1489.mp3', 0, 1.0),
             ('whoosh/quick_air_woosh_mixkit2605.mp3', 0, .8), ('whoosh/transition_windy_swoosh_mixkit1474.mp3', -2, 1.1)],
  'swish': [('whoosh/quick_air_woosh_mixkit2605.mp3', -3, .6), ('whoosh/air_woosh_mixkit1489.mp3', -4, .7)],
  'hit': [('foley/body_punch_quick_hit_thud_mixkit2153.mp3', -4, .6), ('foley/impact_of_a_blow_thud_mixkit2150.mp3', -4, .7)],
  'thud': [('foley/wood_hard_hit_stamp_mixkit2182.mp3', -2, .6), ('foley/impact_of_a_blow_thud_mixkit2150.mp3', -3, .7)],
  'pop': [('cartoon/hard_pop_click_mixkit2364.mp3', -6, .4), ('cartoon/explainer_video_pops_whoosh_light_pop_mixkit3005.mp3', -6, .5)],
  'click': [('foley/on_or_off_light_switch_tap_mixkit2585.mp3', -4, .4), ('kitchen/electric_switch_mixkit1808.mp3', -4, .4)],
  'tick': [('foley/clinking_coins_mixkit1993.mp3', -8, .5), ('foley/coins_sound_mixkit2003.mp3', -8, .5)],
  'hammer': [('foley/metal_hammer_hit_mixkit833.mp3', -6, .45), ('foley/wood_hard_hit_stamp_mixkit2182.mp3', -4, .45)],
  'build': [('ambience/wooden_construction_assembly_ambience_mixkit797.mp3', 3, 5.5, 22.0)],   # hammering on a building site; a 4th value = start here in the file and play from the cue (no peak alignment)
  'cell': [('foley/prison_metal_door_close_mixkit201.mp3', 0, 1.8)],
  'clank': [('foley/metal_hammer_hit_mixkit833.mp3', -1, 1.0)],
  'boom': [('impact/big_cinematic_impact_mixkit788.mp3', -2, 2.5), ('impact/epic_movie_impact_mixkit2901.mp3', -2, 2.5)],
  'sting': [('impact/suspense_cinematic_impact_mixkit2917.mp3', -4, 2.0)],
  'splash': [('water/water_splash_mixkit1311.mp3', -2, 1.5)],
  'drip': [('water/bathroom_sink_water_drip_mixkit1879.mp3', -6, .6)],
  'water_loop': [('ambience/river_water_flowing_mixkit2454.mp3', -4, 20)],
  'riser': [('whoosh/cinematic_tunnel_reverb_whoosh_mixkit1486.mp3', -4, 2.5)],
  'ding': [('foley/doorbell_single_press_mixkit333.mp3', -6, 1.2)],
  'boing': [('cartoon/boing_hit_sound_mixkit2894.mp3', -5, .8)],
  'step': [('foley/heavy_grass_step_mixkit1922.mp3', -6, .5)],
  'cheer': [('ambience/auditorium_moderate_applause_and_cheering_mixkit502.mp3', -4, 3.0)],
  'stamp': [('foley/wood_hard_hit_stamp_mixkit2182.mp3', -1, .6)],
  'coins': [('foley/clinking_coins_mixkit1993.mp3', -4, 1.2), ('foley/coins_sound_mixkit2003.mp3', -4, 1.2)],
  'paper': [('paper/paper_slide_mixkit1530.mp3', -4, .8), ('paper/paper_quick_movement_mixkit2380.mp3', -4, .8)],
  'door': [('foley/door_hard_shut_mixkit196.mp3', -2, 1.0)],
  'crowd': [('ambience/people_in_fair_ambience_and_laughter_mixkit368.mp3', -6, 4.0)],
}
def smooth(x, k):
    # the same as np.convolve(x, np.ones(k) / k, 'same') for len(x) >= k, by a running sum (seconds instead of half an hour on a long film)
    c = np.concatenate([[0.], np.cumsum(x)]); n = len(x); hi = np.arange(n) + (k - 1) // 2 + 1
    return (c[np.minimum(hi, n)] - c[np.maximum(hi - k, 0)]) / k


def decode(path, maxs, start=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', *(['-ss', str(start)] if start else []), '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    if not len(x): return None
    e = np.abs(x); th = .02 * e.max(); i0 = max(0, int(np.argmax(e > th)) - int(.005 * SR)); x = x[i0:]   # trim leading silence
    x = x[:int(maxs * SR)]; f = min(len(x) // 4, int(.08 * SR)); x[-f:] *= np.linspace(1, 0, f) ** 2     # cap length with a fade
    w = int(.03 * SR); en = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same'))
    pk = int(np.argmax(en)); loud = np.sqrt(np.mean(x[max(0, pk - w * 3):pk + w * 3] ** 2)) or 1
    if start: x[:int(.15 * SR)] *= np.linspace(0, 1, int(.15 * SR)); pk = 0
    return x / loud * .17, pk / SR                                                                         # level by the loud part


# ---- music beds
def music(dur, style='tense', bpm=120, gain=.5, silence=(), build=True, tracks=None):
    out = np.zeros(int(dur * SR) + SR)
    if style == 'none': return out[:int(dur * SR)]
    beat = 60 / bpm; t = T(dur)
    def put(x, at, g=1.):
        i = int(at * SR); n = min(len(x), len(out) - i)
        if n > 0 and i >= 0: out[i:i + n] += x[:n] * g
    if style == 'tracks':
        # real recordings: tracks = [{"file", "t0", "t1", "from", "gain"}], each levelled by loudness, 2 s crossfades
        for tr in tracks or []:
            p = tr['file'] if os.path.isabs(tr['file']) else os.path.join(MUSIC, tr['file'])
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(tr.get('from', 0)), '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
            x = np.frombuffer(raw, np.float32).astype(float)
            if not len(x): print('music: cannot read', p); continue
            x = x / (np.sqrt(np.mean(x ** 2)) or 1) * .12 * 10 ** (tr.get('gain', 0) / 20)
            n = min(len(x), int((tr['t1'] - tr['t0']) * SR)); x = x[:n].copy()
            fi, fo = int(tr.get('fade_in', 2) * SR), int(tr.get('fade_out', 2) * SR)
            x[:min(fi, n)] *= np.linspace(0, 1, min(fi, n)); x[n - min(fo, n):] *= np.linspace(1, 0, min(fo, n))
            put(x, tr['t0'])
        out = out[:int(dur * SR)]
        m = np.ones_like(out)
        for a, b in silence:
            i0, i1 = int(a * SR), int(b * SR); fade = int(.4 * SR)
            m[i0:i1] = 0; m[max(0, i0 - fade):i0] *= np.linspace(1, 0, min(fade, i0)); m[i1:i1 + fade] *= np.linspace(0, 1, len(m[i1:i1 + fade]))
        return out * gain * m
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
            else: cache[name] = LIB[name if name in LIB else {'glass': 'crack'}.get(name, 'hit')]()
        return cache[name]
    # real takes: film.json "sfx_files" first, then the kit library; each name keeps a turn counter so takes rotate
    takes, turn, real_cache = {}, {}, {}
    for name, lst in REAL.items(): takes[name] = [(os.path.join(KIT, e[0]), *e[1:]) for e in lst if os.path.exists(os.path.join(KIT, e[0]))]
    for name, lst in fj.get('sfx_files', {}).items():
        takes[name] = [(p if os.path.isabs(p) else os.path.join(film, p), 0, 4.0) for p in lst]
    def real(name):
        tk = takes.get(name) or []
        if not tk: return None
        k = turn.get(name, 0); turn[name] = k + 1; path, g, m, *st = tk[k % len(tk)]
        if path not in real_cache: real_cache[path] = decode(path, m, st[0] if st else None)
        r = real_cache[path]
        return None if r is None else (r[0] * 10 ** (g / 20), r[1])
    cues = list(cj.get('cues', []))
    # a sound on cuts that have none nearby: every cut for Shorts, only whips, zooms and flashes for long films
    only_tr = fj.get('cut_sounds', 'all') == 'transitions'
    for (a, b), tr in zip(cj['shots'][:-1], cj['tr'][:-1]):
        cut = b
        if only_tr and tr not in ('whip', 'zoom', 'flash'): continue
        if any(abs(c['t'] - cut) < .35 for c in cues): continue
        name, at, g = {'whip': ('whoosh', cut, .8), 'zoom': ('swish', cut, .8), 'flash': ('boom', cut, .7)}.get(tr, ('hit', cut, .45))
        cues.append({'t': at, 'name': name, 'gain': g, 'auto': True})
    sfx = np.zeros_like(mix); used_real = 0
    def puts(x, at, g):
        i = int(at * SR); n = min(len(x), len(sfx) - max(i, 0)); j = max(0, -i)
        if n - j > 0: sfx[max(i, 0):max(i, 0) + n - j] += x[j:n] * g
    for c in cues:
        r = real(c['name'])
        if r is not None: used_real += 1; puts(r[0], c['t'] - r[1], c.get('gain', 1) * .9); c['real'] = True   # peak on the cue
        else: puts(get(c['name']), c['t'], c.get('gain', 1) * .9)
    under = np.zeros_like(mix)
    def putu(x, at, g):
        i = int(at * SR); n = min(len(x), len(under) - i)
        if n > 0 and i >= 0: under[i:i + n] += x[:n] * g
    for bed in fj.get('beds', []):
        bn = bed.get('name', 'water_loop'); rb = real(bn)
        loop = rb[0] * .5 if rb is not None else get(bn if bn in LIB else 'water_loop'); t0, t1 = bed['t0'], min(bed['t1'], dur)
        n = int((t1 - t0) * SR); x = np.tile(loop, n // len(loop) + 1)[:n]; f = min(n, int(.3 * SR)); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        putu(x, t0, bed.get('gain', .4))
    mu = fj.get('music', {'style': 'tense'})
    bedm = music(dur, mu.get('style', 'tense'), mu.get('bpm', 120), mu.get('gain', .5), mu.get('silence', []), mu.get('build', True), mu.get('tracks'))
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
        w_ = int(.05 * SR); e = np.sqrt(np.maximum(smooth(vbuf ** 2, w_), 0)); on = (e > .02).astype(float)
        k = int(.25 * SR); on = smooth(on, k); on = np.clip(on * 3, 0, 1)
        under *= 1 - vo.get('duck', .6) * on
        sfx *= 1 - .2 * on
        mix += vbuf
    mix += under + sfx
    if os.environ.get('SOUND_STEMS'):   # debugging: the effects and the voice alone, before mastering
        np.save(f'{film}/audio/stem_sfx.npy', sfx[:int(dur * SR)].astype(np.float32)); np.save(f'{film}/audio/stem_voice.npy', (mix - under - sfx)[:int(dur * SR)].astype(np.float32))
    mix = mix[:int(dur * SR)]
    os.makedirs(f'{film}/audio', exist_ok=True)
    raw = f'{film}/audio/mix_raw.wav'; outp = f'{film}/audio/mix.wav'
    import wave
    pcm = (np.clip(norm(mix, .95), -1, 1) * 32767).astype(np.int16)
    with wave.open(raw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    # mastering: one plain gain to -14 LUFS and a fast peak limiter at -2.4 dBFS (true peak under -1). (loudnorm's dynamic mode, used before,
    # works as a compressor and flattened every hit and whoosh into the voice; the limiter only touches the peaks.)
    def lufs(p):
        r = subprocess.run(['ffmpeg', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        m = re.findall(r'^\s+I:\s+(-?[\d.]+) LUFS', r, re.M); return float(m[-1]) if m else -14
    g0 = -14 - lufs(raw)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f'volume={g0:.2f}dB,alimiter=limit=0.72:attack=4:release=80:level=false', '-ar', str(SR), outp], check=True)
    # the limiter takes a little level off the peaks; measure and lift towards -14 LUFS, twice
    for _ in range(2):
        r = subprocess.run(['ffmpeg', '-i', outp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        m = re.findall(r'^\s+I:\s+(-?[\d.]+) LUFS', r, re.M)
        if not m or abs(float(m[-1]) + 14) < .4: break
        gain = -14 - float(m[-1])
        tmp = outp + '.tmp.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', outp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.72:attack=4:release=80:level=false', '-ar', str(SR), tmp], check=True)
        os.replace(tmp, outp)
    json.dump(sorted(cues, key=lambda c: c['t']), open(f'{film}/audio/cues_used.json', 'w'), indent=0)
    print(f'mix: {outp} ({dur:.1f} s, {len(cues)} cues, {used_real} recorded, {sum(1 for c in cues if c.get("auto"))} added on cuts)')
    if '--mux' in sys.argv:
        i = sys.argv.index('--mux'); v, o = sys.argv[i + 1], sys.argv[i + 2]
        # cut the sound to the video's own length; -shortest with a copied video stream drops its last frames
        vd = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout.strip()
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', v, '-i', outp, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-af', f'apad,atrim=0:{vd}', '-movflags', '+faststart', o], check=True)
        print('muxed', o)


if __name__ == '__main__':
    main()
