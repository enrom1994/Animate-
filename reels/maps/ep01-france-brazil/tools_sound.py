# The sound of maps ep. 1 (EDITING.md section 4, Shorts): a low bed under the whole film, a whoosh on every camera flight,
# a hit on every number that lands, a paper slide or click on every card, a rumble for each rocket. Real recorded sounds only
# (.claude/kit/sfx/library, Mixkit).   python3 tools_sound.py   ->  audio/mix.wav (voice + sound, 48 kHz stereo)
import json, os, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(D + '/../../../.claude/kit/sfx/library'); SR = 48000
TM = json.load(open(D + '/timing.json')); IT = TM['items']; DUR = TM['duration']; N = int(DUR * SR) + SR
S = lambda i: IT[i]['start']; E = lambda i: IT[i]['end']
WORDS = json.load(open(D + '/words.json'))
def word(w, after=0):   # start of the first caption word matching w after time `after`
    return next(x['s'] for x in WORDS if x['s'] >= after and w in x['w'].lower())
_c = {}
def load(name, af=None):   # 48 kHz stereo, levelled to an RMS of -20 dBFS
    if (name, af) not in _c:
        cmd = ['ffmpeg', '-v', 'error', '-i', f'{LIB}/{name}.mp3'] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
        a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy(); _c[(name, af)] = a * (.1 / (np.sqrt(np.mean(a ** 2)) + 1e-9))
    return _c[(name, af)]
db = lambda g: 10 ** (g / 20); fx = np.zeros((N, 2), np.float32); cues = []
def env(n, fi, fo):
    e = np.ones(n, np.float32); fi, fo = min(fi, n // 2), min(fo, n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[-fo:] = np.linspace(1, 0, fo)
    return e[:, None]
def one(name, t, g, af=None, dur=None, fo=.12, lead=0.0):
    s = load(name, af); s = s[:int(dur * SR)] if dur else s; i0 = max(0, int((t - lead) * SR)); n = min(len(s), N - i0)
    fx[i0:i0 + n] += s[:n] * env(n, int(.004 * SR), int(fo * SR)) * db(g); cues.append(round(t, 2))
def bed(name, a, b, g, af=None):
    s = load(name, af); i0, i1 = int(a * SR), min(N, int(b * SR)); x = np.tile(s, ((i1 - i0) // len(s) + 2, 1))[:i1 - i0]; fx[i0:i1] += x * env(i1 - i0, int(.8 * SR), int(2 * SR)) * db(g)
WH, WH2, WH3 = 'whoosh/cinematic_whoosh_fast_transition_mixkit1492', 'whoosh/deep_air_woosh_mixkit2604', 'whoosh/quick_air_woosh_mixkit2605'
HIT, STAMP, BIG, CLICK, SLIDE = 'impact/movie_impact_intro_presentation_mixkit2902', 'foley/wood_hard_hit_stamp_mixkit2182', 'impact/big_cinematic_impact_mixkit788', 'camera/classic_camera_click_mixkit1440', 'paper/paper_slide_mixkit1530'
RUMBLE, BOOM = 'other/distant_explosion_with_long_echo_mixkit1700', 'thunder/fast_thunder_impact_mixkit1279'
bed('atmosphere/cinematic_room_tone_loop_mixkit3199', 0, DUR, -30); bed('story/underwater_white_noise_mixkit1209', 0, DUR, -36, 'lowpass=f=260')
one(HIT, 0.0, -9); one(SLIDE, .15, -14); one(WH, 1.1, -11, lead=.25)                       # frame 0, the card, the flight
one(SLIDE, S(1), -14); one(WH3, S(1) + 1.3, -16); one(STAMP, word('brazil', S(1)), -10)     # not Spain; Brazil
one(HIT, S(2), -10); one(SLIDE, S(2) + 1.2, -16)                                            # 730 km
one(WH3, S(3), -16); one(BIG, S(3) + .9 * (E(3) - S(3)), -9)                                # it is France
one(CLICK, S(4), -12); one(STAMP, S(4) + 1.6, -9)                                           # 1946
d = (E(5) - S(5)) / 3; [one(CLICK, S(5) + i * d, -11) for i in range(3)]                     # passport, president, euros
one(WH2, S(6) - .3, -10, lead=.2); one(HIT, S(6) + .8, -12); one(STAMP, E(6) - .5, -9)      # the flight back; 7,000 km; why?
one(SLIDE, S(7), -14); one(SLIDE, S(7) + 1.6, -16); one(SLIDE, S(7) + 3.0, -16)            # the rule of thumb
one(WH, S(8) - .2, -11, lead=.2); one(WH3, S(8) + .6, -17); one(STAMP, S(8) + 2.2, -10)     # equator; 5 degrees
one(WH2, S(9) - .2, -11, lead=.2); one(HIT, E(9) - .3, -11)                                 # the globe; 460 m/s
one(RUMBLE, S(10) + .3, -12, 'lowpass=f=900', dur=3.5, fo=1.2); one(HIT, S(10) + 1.2, -12)  # the rocket heads east; +460
one(BOOM, S(11) + .2, -10, 'lowpass=f=500', dur=3, fo=1.5); one(RUMBLE, S(11) + .2, -13, 'lowpass=f=700', dur=3, fo=1)   # launch
one(WH, S(12) - .2, -11, lead=.2); one(STAMP, S(12) + 2.0, -9); one(STAMP, S(12) + .55 * (E(12) - S(12)), -9)          # 2011, 2017
one(WH2, S(13) - .2, -10, lead=.2); one(BIG, E(13) + .1, -10)                                # the pull-out; the end
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
mix = fx.copy(); mix[:len(v)] += np.repeat(v[:N, None], 2, 1)
import wave; w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR:.1f} s, {len(cues)} cues, {sum(c < 20 for c in cues)} in the first 20 s')
