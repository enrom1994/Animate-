# The sound of rules ep. 1, baby teeth (EDITING.md section 4, Shorts). One yard: a garden morning bed (birds, a hen now and then),
# a quiet room inside the bedroom, the coop's hens near it. A whoosh into the big moves, a click on every flag, a stamp on every number,
# and the story's own sounds: the tooth popping out in slow motion, the fairy's sparkle and the coin, the mice squeaking, the book,
# the throws (slowed with the world in the slow-motion beats), the magpie, the dog, the hens, night and the rooster, the freeze.
# Real recorded sounds only (.claude/kit/sfx/library, Mixkit).   python3 tools_sound.py  ->  audio/mix.wav (voice + sound, 48 kHz stereo)
import json, os, subprocess, wave, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(D + '/../../../../.claude/kit/sfx/library'); SR = 48000
J = json.load(open(D + '/shots.json')); SHOTS = J['shots']; DUR = J['dur']; N = int(DUR * SR) + SR
WORDS = json.load(open(D + '/words.json')); norm = lambda s: ''.join(c for c in s.lower() if c.isalnum())
LINES = json.load(open(D + '/timing.json'))['items']
# Times set by hand on the voice of 17 Dec, carried onto the current voice: kept relative to the start of their line, or to the
# word they were set against inside a line that was re-voiced (line 10's "sky", line 12's "throw" and its end).
OLDS = [0.0, 5.382, 8.212, 11.996, 16.213, 22.134, 25.816, 30.441, 36.435, 41.721, 46.914, 49.564, 55.832, 58.816, 64.717]
def W(w, n=1):   # start of the n-th spoken word w in the whole film
    c = 0
    for x in WORDS:
        if norm(x['w']) == norm(w):
            c += 1
            if c == n: return x['s']
    raise KeyError((w, n))
def OT(x):
    i = max(k for k in range(len(OLDS)) if OLDS[k] <= x)
    if i == 9: return W('sky') + (x - 45.3)
    if i == 11: return W('throw', 2) + (x - 51.09) if x < 53.6 else LINES[11]['end'] + (x - 54.27)
    return LINES[i]['start'] + (x - OLDS[i])
_c = {}
def load(name, af=None):   # 48 kHz stereo, levelled to an RMS of -20 dBFS
    if (name, af) not in _c:
        d, b = name.split('/'); f = next(f'{LIB}/{d}/{x}' for x in sorted(os.listdir(f'{LIB}/{d}')) if x.startswith(b + '_mixkit'))
        cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
        a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy(); _c[(name, af)] = a * (.1 / (np.sqrt(np.mean(a ** 2)) + 1e-9))
    return _c[(name, af)]
def peak_at(name, af=None):   # seconds from the start of a sound to its loudest 10 ms: the moment a whoosh 'hits', placed on the cut
    a = load(name, af).mean(1); hop = SR // 100; e = [float(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)]; return int(np.argmax(e)) * 0.01
db = lambda g: 10 ** (g / 20); fx = np.zeros((N, 2), np.float32); cues = []
def env(n, fi, fo):
    e = np.ones(n, np.float32); fi, fo = min(fi, n // 2), min(fo, n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[-fo:] = np.linspace(1, 0, fo)
    return e[:, None]
def one(name, t, g, af=None, dur=None, fo=.12, lead=0.0):
    s = load(name, af); s = s[:int(dur * SR)] if dur else s; i0 = max(0, int((t - lead) * SR)); n = min(len(s), N - i0)
    fx[i0:i0 + n] += s[:n] * env(n, int(.004 * SR), int(fo * SR)) * db(g); cues.append(round(t, 2))
def bed(name, a, b, g, af=None, fi=.3, fo=.5):
    s = load(name, af); i0, i1 = int(a * SR), min(N, int(b * SR)); x = np.tile(s, ((i1 - i0) // len(s) + 2, 1))[:i1 - i0]; fx[i0:i1] += x * env(i1 - i0, int(fi * SR), int(fo * SR)) * db(g)
SLOW = lambda r: f'asetrate=48000*{r},aresample=48000'
WH, WH2, WH3, TUN, AIR = 'whoosh/cinematic_whoosh_fast_transition', 'whoosh/deep_air_woosh', 'whoosh/quick_air_woosh', 'whoosh/cinematic_tunnel_reverb_whoosh', 'whoosh/air_woosh'
HIT, STAMP, BIG, CLICK, SLIDE = 'impact/movie_impact_intro_presentation', 'foley/wood_hard_hit_stamp', 'impact/big_cinematic_impact', 'camera/classic_camera_click', 'paper/paper_slide'
GARDEN, ROOM, COOP = 'ambience/morning_sound_in_a_garden', 'atmosphere/cinematic_room_tone_loop', 'animal/chickens_and_pigeons'
CLUCK, ROOSTER, BARK, SNIFF, CHIRP, MAGPIE = 'animal/chickens_clucking_short', 'animal/short_rooster_crowing', 'animal/dog_barking_twice', 'animal/dog_sniffing_the_ground', 'animal/little_bird_calling_chirp', 'animal/bird_singing_and_flapping_wings'
SQUEAK, SQUEAK2, FAIRY, SPARK, WAND, COIN = 'animal/mouse_squeak', 'animal/little_squeak', 'magic/fairy_sparkle_whoosh', 'magic/fairy_magic_sparkle', 'magic/magic_wand_sparkle', 'magic/magical_coin_win'
POP, POPW, BOING, FALLW = 'cartoon/hard_pop_click', 'cartoon/explainer_video_pops_whoosh_light_pop', 'cartoon/boing_hit_sound', 'cartoon/cartoon_falling_whistle'
BOOK, PAPER, CLOTH = 'paper/big_paper_page_turn', 'paper/newspaper_falling_to_the_floor', 'foley/cloth_slide_out'
S = lambda i: SHOTS[i - 1][0]   # start of shot i (1-based, as in SHOTLIST.md)
IN0, IN1 = S(5), S(12)          # inside the bedroom: shots 5-11
NIGHT, FREEZE = (OT(53.8), OT(54.55)), (OT(56.81), OT(58.46))
# beds: the garden outside, a quiet room inside, the hens near the coop; the garden goes quiet for night and the freeze
bed(GARDEN, 0, IN0 + .15, -30); bed(ROOM, IN0 - .1, IN1 + .1, -34); bed(GARDEN, IN0, IN1, -44, 'lowpass=f=1500')
bed(GARDEN, IN1 - .15, NIGHT[0] + .2, -30, fo=.4)
bed(COOP, S(2), S(4), -31); bed(COOP, S(23) - .2, NIGHT[0] + .1, -30)
bed(GARDEN, NIGHT[1] - .05, FREEZE[0], -30, fi=.2, fo=.15); bed(GARDEN, FREEZE[0], FREEZE[1], -46, 'lowpass=f=600', fi=.1, fo=.2)
bed(GARDEN, FREEZE[1] - .1, DUR, -30, fi=.3, fo=1.0)
# a whoosh into every big move (whips); in the first 20 s only a few, so the count stays in EDITING.md's 8-13 there
WHIPS = (2, 4, 7, 9, 11, 12, 14, 17, 19, 21, 23, 24, 26, 27, 29, 30)
for i in WHIPS:
    a = S(i)
    if a < 20: continue
    if i in (26,): continue                       # the freeze carries its own sound
    w = WH if i in (12, 17, 23, 29) else WH3 if i % 2 else WH2; one(w, a, -15 if i in (12, 17, 23, 29) else -18, lead=peak_at(w))   # the whoosh peaks on the cut
# line 1: the tooth pops out in slow motion (0.5-1.35 s, the world at 0.15), 20, Mali, the hen, "But how?"
one(POP, 0.42, -10); one(STAMP, W('20'), -10)
one(CLICK, W('mali'), -13); one(CLUCK, W('chicken') + .05, -14, dur=1.0, fo=.3); one(BOING, W('how') - .05, -17)
# line 2-3: where you live; America, the pillow, the fairy, the coin and "$5"
one(CLICK, W('america'), -13)
one(FAIRY, W('fairy') - .35, -14); one(COIN, W('pays') + .25, -14, dur=1.2, fo=.4)
# line 4: Spain, the mouse, Ratoncito Pérez
one(SQUEAK, W('mouse') + .1, -16); one(SQUEAK2, W('ratoncito') + .1, -15)
# line 5: the book falls on the blanket, 1894, AGE 8, the crown
one(BOOK, S(9) + .2, -15); one(STAMP, W('1894'), -10); one(CLICK, W('eight'), -13) if W('eight') >= 20 else None
# line 6: France, the second mouse bumps the first
one(CLICK, W('france'), -13); one(SQUEAK2, W('petite') + .05, -16); one(SQUEAK, W('souris') + .05, -18)
# line 7: South Africa, the tooth drops in the shoe, the Tooth Mouse
one(CLICK, W('africa'), -13); one(POP, W('shoe') - .2, -16, SLOW(0.8)); one(SQUEAK, W('mouse', 3) + .1, -16)
# line 8: Korea; the throw onto the roof in slow motion (32.05-32.8), it lands, the magpie comes, good luck, it flies off
one(CLICK, W('korea'), -13); one(AIR, OT(31.95), -13, SLOW(0.55), dur=1.1, fo=.4); one(POP, OT(32.95), -15)
one(MAGPIE, W('magpie') - .5, -16, dur=2.2, fo=.6); one(SPARK, W('luck') + .1, -17, dur=1.0, fo=.4); one(STAMP, W('luck'), -13)
# line 9: Japan; down to the ground, then straight up
one(CLICK, W('japan'), -13); one(FALLW, W('down') - .2, -18, dur=0.6, fo=.2); one(POP, W('ground'), -15)
one(WH3, W('straight') - .1, -15); one(CLICK, W('lower'), -14)
# line 10: four flags, the throw to the sun in slow motion (45.85-46.65)
for c in ('iraq', 'jordan', 'egypt', 'sudan'): one(CLICK, W(c), -14)
one(AIR, W('throw', 1) - .05, -14); one(TUN, OT(45.8), -14, SLOW(0.55), dur=1.4, fo=.5); one(WAND, OT(46.0), -18, dur=1.0, fo=.4)
# line 11: Mongolia; the dog sniffs, gulps, barks
one(CLICK, W('mongolia'), -13); one(SNIFF, W('go', 1) - .3, -18, dur=0.8, fo=.3); one(POP, W('dog') - .05, -15, SLOW(0.55)); one(BARK, W('dog') + .45, -16)
# line 12: Mali; the throw into the coop in slow motion (51.45-52.25), the hens, night falls, the rooster, a chicken
one(CLICK, W('mali', 2), -13); one(AIR, W('throw', 2) - .05, -14, SLOW(0.6), dur=1.0, fo=.3); one(CLUCK, W('coop') + .2, -13, dur=1.2, fo=.4)
one(TUN, NIGHT[0] - .1, -15); one(ROOSTER, NIGHT[1] - .05, -15, dur=1.6, fo=.5); one(CLUCK, W('chicken', 3) + .1, -15, dur=0.9, fo=.3)
# line 13: the twist; the world freezes (55.65-57.3); NEW
one(BIG, W('twist') - .05, -11); one(TUN, FREEZE[0] - .05, -14, 'areverse'); one(FAIRY, W('new') - .3, -18); one(STAMP, W('new'), -10)
one(WH, FREEZE[1] - .05, -15, lead=peak_at(WH))
# line 14: 1894 again, the newspaper flutters in, 1908
one(STAMP, W('1894', 2), -11); one(PAPER, S(28) + .1, -15); one(STAMP, W('1908'), -9)
# line 15: five dollars, a magpie's luck, a chicken; the question
one(COIN, W('five', 2) - .05, -15, dur=0.9, fo=.3); one(CHIRP, W('magpies') + .05, -16, dur=0.7, fo=.3); one(CLUCK, W('chicken', 4) + .05, -15, dur=0.8, fo=.3)
one(POPW, W('where', 2) - .1, -15); one(HIT, W('go', 2) + .35, -14)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
mix = fx.copy(); mix[:len(v)] += np.repeat(v[:N, None], 2, 1)
w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR:.1f} s, {len(cues)} cues, {sum(c < 20 for c in cues)} in the first 20 s')
