# The sound of maps ep. 3, the Haskell library (EDITING.md section 4, Shorts): a small-town bed outside, room tone inside, a whoosh on
# every cut, a stamp on every number, a pop on every badge or label, and the story's own sounds: the doors, the water, the surveyors,
# the building going up, the coins, the cheer, the stairs. Real recorded sounds only (.claude/kit/sfx/library, Mixkit).
#   python3 tools_sound.py   ->  audio/mix.wav (voice + sound, 48 kHz stereo). Cut times come from shots.json (render2d.mjs ... shots).
import json, os, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(D + '/../../../.claude/kit/sfx/library'); SR = 48000
TM = json.load(open(D + '/timing.json')); IT = TM['items']; SHOTS = json.load(open(D + '/shots.json'))['shots']; DUR = SHOTS[-1][1]; N = int(DUR * SR) + SR
S = lambda i: IT[i]['start']; E = lambda i: IT[i]['end']
WORDS = json.load(open(D + '/words.json')); norm = lambda s: ''.join(c for c in s.lower() if c.isalnum())
def W(w, n=1):   # start of the n-th spoken word w (as the film's Wd)
    c = 0
    for x in WORDS:
        if norm(x['w']) == norm(w):
            c += 1
            if c == n: return x['s']
    raise KeyError(w)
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
    s = load(name, af); i0, i1 = int(a * SR), min(N, int(b * SR)); x = np.tile(s, ((i1 - i0) // len(s) + 2, 1))[:i1 - i0]; fx[i0:i1] += x * env(i1 - i0, int(.3 * SR), int(.5 * SR)) * db(g)
WH, WH2, WH3 = 'whoosh/cinematic_whoosh_fast_transition_mixkit1492', 'whoosh/deep_air_woosh_mixkit2604', 'whoosh/quick_air_woosh_mixkit2605'
HIT, STAMP, BIG, CLICK, SLIDE = 'impact/movie_impact_intro_presentation_mixkit2902', 'foley/wood_hard_hit_stamp_mixkit2182', 'impact/big_cinematic_impact_mixkit788', 'camera/classic_camera_click_mixkit1440', 'paper/paper_slide_mixkit1530'
SHUT, OPEN, COINS, BAG, CHEER = 'foley/door_hard_shut_mixkit196', 'foley/creaky_door_open_mixkit195', 'foley/clinking_coins_mixkit1993', 'foley/money_bag_drop_mixkit1989', 'ambience/auditorium_moderate_applause_and_cheering_mixkit502'
POUR, TAPE, BUILD, STEPS, GRASS = 'kitchen/pouring_water_in_a_glass_mixkit2826', 'foley/tape_measure_extend_mixkit810', 'ambience/wooden_construction_assembly_ambience_mixkit797', 'foley/crunchy_road_fast_walking_loop_mixkit1274', 'foley/heavy_grass_step_mixkit1922'
PAGES, RIVER, TOWN, ROOM = 'paper/browsing_book_by_pages_mixkit1099', 'ambience/river_water_flowing_mixkit2454', 'ambience/urban_park_and_traffic_mixkit2932', 'ambience/wind_blowing_ambience_mixkit2658'
INSIDE = [0, 17, 18, 19, 20, 27]     # shots inside the building
# beds: the town outside (quiet park and traffic), soft air inside
for i, (a, b) in enumerate(SHOTS):
    if i in INSIDE: bed(ROOM, a, b, -38, 'lowpass=f=900')
    else: bed(TOWN, a, b, -32)
# a whoosh on every cut (the deep one into the big moves)
for i, (a, b) in enumerate(SHOTS[1:], 1):
    if a < 20 and i not in (1, 3, 5): continue   # the first 20 s carry 8-13 cues (EDITING.md): whoosh only into the big moves
    one(WH if i in (3, 10, 13, 21, 29) else WH3 if i % 2 else WH2, a, -14 if i in (3, 10, 13, 21, 29) else -16, lead=.18)
one(HIT, 0.0, -12)                                                                     # cold open
one(STAMP, W('2'), -10)                               # 2 countries
one(SHUT, W('lose') + 0.1, -9); one(BIG, W('door'), -11)                               # the doors shut; X
one(STAMP, W('vermont'), -11)                             # Derby Line
one(STAMP, W('quebec'), -11)                          # Stanstead
one(SLIDE, W('border'), -14) if W('border') >= 20 else None # the line draws; Canusa Street
one(STAMP, W('america'), -11)                                                          # USA
one(STAMP, W('canada'), -10)          # down the drive, over the line
one(POUR, W('drinks') - 0.3, -15, dur=1.4, fo=.5); one(STAMP, W('american'), -12)      # the glass of water
bed(RIVER, W('from', 1), S(5) - 0.05, -22); one(CLICK, W('wells'), -12)                # the water main
one(SLIDE, W('45th'), -14); one(CLICK, W('parallel'), -13)                             # the plan
one(TAPE, W('survey') - 0.2, -14, dur=1.2, fo=.4); one(STAMP, W('old'), -11); one(BIG, W('north'), -11)   # surveyors; too far north
one(STAMP, W('countries', 2), -9); one(CLICK, W('mistake'), -12)                       # 1842
one(STAMP, W('century'), -10); one(SLIDE, W('martha'), -14)                            # Martha Haskell
bed(BUILD, W('built'), W('built') + 1.2, -16); one(BIG, W('built') + 0.9, -9)          # the building rises
one(STAMP, W('purpose'), -8)                                                           # on purpose
one(STEPS, W('both', 2), -19, dur=1.8, fo=.5); one(CLICK, W('countries', 3), -13)      # both sides walk up
one(SLIDE, W('black'), -14); one(PAGES, W('books'), -16, dur=1.0, fo=.3); one(STAMP, W('canada', 2), -11)   # line, books, stage
one(STAMP, W('america', 2), -11)                                                       # the front door
one(OPEN, S(8), -14, dur=1.4, fo=.4); one(STEPS, S(8) + 0.3, -18, dur=2.0, fo=.5); one(HIT, W('customs'), -14)   # no customs
one(SLIDE, W('straight'), -14); one(CLICK, W('home'), -12)                             # straight back
one(SHUT, W('2025') + 0.05, -8); one(STAMP, W('2025'), -8)                             # 2025
one(BIG, W('customs', 2), -12)                                                         # customs first
one(COINS, W('fundraiser'), -14); one(CLICK, W('100000'), -11)                         # the jar
one(BAG, W('raised'), -12); [one(COINS, W('raised') + 0.25 * k, -17, dur=0.4) for k in range(4)]; one(CHEER, W('170000') + 0.2, -16, dur=2.4, fo=.8); one(STAMP, W('week'), -10)
[one(GRASS, W('climbed') + 0.32 * k, -19, dur=0.35) for k in range(8)]; one(STAMP, W('three'), -11)                     # the stairs
one(SLIDE, W('crossed'), -14); one(CLICK, W('came'), -13)
one(OPEN, W('door', 4) - 0.2, -13, dur=1.2, fo=.4); one(BIG, W('door', 4) + 0.1, -11)                                   # the Canadian door
one(CHEER, W('own') + 0.1, -19, dur=1.6, fo=.6)
one(CLICK, W('front', 3), -13); one(CLICK, W('doors'), -13); one(HIT, E(12) + 0.4, -14)                                 # two doors; the end
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
mix = fx.copy(); mix[:len(v)] += np.repeat(v[:N, None], 2, 1)
import wave; w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR:.1f} s, {len(cues)} cues, {sum(c < 20 for c in cues)} in the first 20 s')
