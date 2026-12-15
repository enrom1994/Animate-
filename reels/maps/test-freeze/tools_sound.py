# The sound of the freeze test (private). Two clocks, so two kinds of sound: the WORLD's sounds (the cannon, the blast, the wind,
# the sea) stop dead when the clock stops and play backwards on the rewind; the KID's sounds (whooshes on the whips, the chip clicks)
# carry on. While the world is stopped only a low hum is left. The voice starts 0.7 s in (LEAD), after the shot is fired.
# Real recorded sounds only (.claude/kit/sfx/library, Mixkit).   python3 tools_sound.py  ->  audio/mix.wav (voice + sound, 48 kHz stereo)
import json, os, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(D + '/../../../.claude/kit/sfx/library'); SR = 48000; LEAD = 0.7
J = json.load(open(D + '/shots.json')); SHOTS = J['shots']; DUR = SHOTS[-1][1]; N = int(round(DUR * SR))
WORDS = [{**w, 's': w['s'] + LEAD, 'e': w['e'] + LEAD} for w in json.load(open(D + '/words.json'))]; norm = lambda s: ''.join(c for c in s.lower() if c.isalnum())
def W(w, n=1):
    c = 0
    for x in WORDS:
        if norm(x['w']) == norm(w):
            c += 1
            if c == n: return x['s']
    raise KeyError(w)
_c = {}
def load(name, af=None):   # 48 kHz stereo, levelled to an RMS of -20 dBFS
    if (name, af) not in _c:
        d, base = name.split('/'); f = next(f'{LIB}/{d}/{x}' for x in os.listdir(f'{LIB}/{d}') if x.startswith(base + '_mixkit'))
        cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
        a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy(); _c[(name, af)] = a * (.1 / (np.sqrt(np.mean(a ** 2)) + 1e-9))
    return _c[(name, af)]
db = lambda g: 10 ** (g / 20); fx = np.zeros((N, 2), np.float32); cues = []
def env(n, fi, fo):
    e = np.ones(n, np.float32); fi, fo = min(fi, n // 2), min(fo, n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[-fo:] = np.linspace(1, 0, fo)
    return e[:, None]
def one(name, t, g, af=None, dur=None, fo=.12, lead=0.0, fi=.004):
    s = load(name, af); s = s[:int(dur * SR)] if dur else s; i0 = max(0, int((t - lead) * SR)); n = min(len(s), N - i0)
    if n <= 0: return
    fx[i0:i0 + n] += s[:n] * env(n, int(fi * SR), int(fo * SR)) * db(g); cues.append(round(t, 2))
def bed(name, a, b, g, af=None, fi=.3, fo=.5):
    s = load(name, af); i0, i1 = int(a * SR), min(N, int(b * SR)); x = np.tile(s, ((i1 - i0) // len(s) + 2, 1))[:i1 - i0]; fx[i0:i1] += x * env(i1 - i0, int(fi * SR), int(fo * SR)) * db(g)
WH, WH2, WH3, TUN, GHOST = 'whoosh/cinematic_whoosh_fast_transition', 'whoosh/deep_air_woosh', 'whoosh/quick_air_woosh', 'whoosh/cinematic_tunnel_reverb_whoosh', 'whoosh/ghostly_whoosh_passing'
CANNON, BOOM, ECHO, SUSP, HIT = 'impact/epic_movie_impact', 'thunder/strong_close_thunder_explosion', 'impact/underground_explosion_impact_echo', 'impact/suspense_cinematic_impact', 'impact/movie_impact_intro_presentation'
CLICK, WIND, HUM, SEA, HEART, RUN, CREAK = 'foley/on_or_off_light_switch_tap', 'ambience/wind_blowing_ambience', 'story/deep_cinematic_wind_hum', 'ambience/sea_waves_ambience', 'story/slow_heartbeat', 'foley/man_running_in_the_forest', 'story/breaking_apart'
STOP, REW0, REW1, STILL1, SLIP, GO = 1.0, SHOTS[7][0] + .08, SHOTS[8][0] + .05, SHOTS[8][0] + .05, 16.0, 18.45   # the clock's turns (film.html RATE)
SEA0, SEA1 = SHOTS[6]
# beds: wind while the world runs; a low hum while it is stopped (muffled sea under the wave shot)
bed(WIND, 0, STOP + .05, -26, fi=0, fo=.06); bed(WIND, GO - .3, DUR, -26, fi=.25, fo=0)
bed(HUM, STOP, REW0, -27, 'lowpass=f=900', fi=.05); bed(HUM, STILL1, GO, -27, 'lowpass=f=900')
bed(SEA, SEA0, SEA1, -30, 'lowpass=f=500', fi=.08, fo=.08)
# t 0: the cannon; 0.3: the burst; both cut dead at the freeze (a tape-stop: the tail drops in pitch over 0.12 s)
one(CANNON, 0.0, -11, dur=STOP, fo=.1); one(BOOM, 0.3, -7, dur=STOP - 0.3, fo=.12); one(ECHO, 0.32, -14, dur=STOP - 0.32, fo=.1)
one(BOOM, STOP - .05, -16, 'atrim=0.7:1.4,asetrate=48000*0.45,aresample=48000', dur=.35, fo=.3)
one(SUSP, STOP, -9); one(CLICK, STOP, -10)
# whooshes on the whips (the kid's world: they keep playing)
for a, b in J['whips'][::2]: one(WH if a < 10 else WH3, a, -16, lead=.16)
# "Every flame. Every rock." a soft hit; "clock": the chip
one(CLICK, W('clock'), -11); one(HIT, W('flame'), -18)
# "Anywhere": a snap and a rising whoosh into the wave
one(CLICK, W('anywhere') + .35, -9); one(TUN, W('anywhere') + .4, -15, dur=1.1, fo=.4)
# the rewind: the burst played backwards, ending as the shell goes back into the barrel; then the hum again
one(CLICK, REW0, -10); one(BOOM, REW0 + .02, -9, 'atrim=0:1.6,areverse', fo=.06); one(TUN, REW0 + .4, -15, 'areverse', dur=1.2, fo=.2)
# gravity off: a ghostly lift, the tank's steel creaks as it leaves the road
GOFF = SHOTS[8][0] + .05 + 0.75
one(GHOST, GOFF - .1, -13, 'asetrate=48000*1.25,aresample=48000'); one(CREAK, GOFF + .3, -19, 'lowpass=f=1500', dur=1.6, fo=.5)
one(WH2, W('goodbye') + .2, -16, 'asetrate=48000*1.2,aresample=48000')
# slipping: a heartbeat under it and a rising tunnel
one(CLICK, SLIP, -11); bed(HEART, SLIP - .3, GO, -20, fi=.3, fo=.1); one(TUN, SLIP + .6, -16, 'asetrate=48000*0.8,aresample=48000', dur=2.2, fo=.2, fi=1.2)
# "Run for it!": the world back to speed, a hit and his feet
one(HIT, GO - .05, -12); one(CLICK, GO, -10); one(RUN, W('run') + .3, -17, dur=DUR - W('run') - .3, fo=.05)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
mix = fx.copy(); i0 = int(LEAD * SR); n = min(len(v), N - i0); mix[i0:i0 + n] += np.repeat(v[:n, None], 2, 1)
import wave; w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR:.2f} s, {len(cues)} cues, {sum(c < 20 for c in cues)} in the first 20 s')
