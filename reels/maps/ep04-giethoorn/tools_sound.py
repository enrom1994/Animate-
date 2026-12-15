# The sound of maps ep. 4, Giethoorn (EDITING.md section 4, Shorts). One spot, four times: canal water and a light wind today (no
# traffic: the village has no road), wind over the bog in the past, a projector hum in 1958, a crowd for the tourists. A whoosh on the
# cuts (only into the big moves in the first 20 s), a stamp on every number, a click on every label, and the story's own sounds: the
# pole in the water, the slow-motion pass under the bridge, the rewind, the spade in the bog, the fire, the lakes filling, the bread
# thrown, the hay scraping, the wedding, a silence for the funeral, the clapper, the crowd.
# Real recorded sounds only (.claude/kit/sfx/library, Mixkit).   python3 tools_sound.py  ->  audio/mix.wav (voice + sound, 48 kHz stereo)
import json, os, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(D + '/../../../.claude/kit/sfx/library'); SR = 48000
SHOTS = json.load(open(D + '/shots.json'))['shots']; DUR = SHOTS[-1][1]; N = int(DUR * SR) + SR
WORDS = json.load(open(D + '/words.json')); norm = lambda s: ''.join(c for c in s.lower() if c.isalnum())
def W(w, n=1):   # start of the n-th spoken word w
    c = 0
    for x in WORDS:
        if norm(x['w']) == norm(w):
            c += 1
            if c == n: return x['s']
    raise KeyError(w)
_c = {}
def load(name, af=None):   # 48 kHz stereo, levelled to an RMS of -20 dBFS
    if (name, af) not in _c:
        f = next(p for p in [f'{LIB}/{name}.mp3'] + [f'{LIB}/{name.split("/")[0]}/{x}' for x in os.listdir(f'{LIB}/{name.split("/")[0]}') if x.startswith(name.split('/')[1] + '_mixkit')] if os.path.exists(p))
        cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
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
def bed(name, a, b, g, af=None, fi=.3, fo=.5):
    s = load(name, af); i0, i1 = int(a * SR), min(N, int(b * SR)); x = np.tile(s, ((i1 - i0) // len(s) + 2, 1))[:i1 - i0]; fx[i0:i1] += x * env(i1 - i0, int(fi * SR), int(fo * SR)) * db(g)
WH, WH2, WH3, TUN = 'whoosh/cinematic_whoosh_fast_transition', 'whoosh/deep_air_woosh', 'whoosh/quick_air_woosh', 'whoosh/cinematic_tunnel_reverb_whoosh'
HIT, STAMP, BIG, CLICK, SLIDE = 'impact/movie_impact_intro_presentation', 'foley/wood_hard_hit_stamp', 'impact/big_cinematic_impact', 'camera/classic_camera_click', 'paper/paper_slide'
RIVER, WIND, PROJ, FAIR, CHEER = 'ambience/river_water_flowing', 'ambience/wind_blowing_ambience', 'atmosphere/antique_movie_projector_hum', 'ambience/people_in_fair_ambience_and_laughter', 'ambience/auditorium_moderate_applause_and_cheering'
COINS, SPLASH, MUD, SOGGY, FIRE, DOOR = 'foley/clinking_coins', 'water/water_splash', 'foley/footsteps_in_a_muddy_puddle', 'foley/squishing_a_soggy_cloth_shirt', 'fire/campfire_burning_crackles', 'foley/car_door_slam'
SHUTTER, CLOTH, GRASS, AIR = 'camera/vintage_camera_shutter', 'foley/cloth_slide_out', 'foley/heavy_grass_step', 'whoosh/air_woosh'
REW0, REW1, FWD = 27.4, 28.25, 39.1      # the rewind into the past and the jump back to today (shot 25)
T58, TOUR = SHOTS[29][0], SHOTS[31][0]   # 1958 starts; the tourists start
# beds: today's canal (water and a light wind, no traffic), the bog's wind in the past (low and lonely), 1958's projector, the crowd
bed(RIVER, 0, REW0 + .2, -31, 'lowpass=f=2500'); bed(WIND, 0, REW0 + .2, -40)
bed(WIND, REW1 - .2, FWD + .4, -30, 'lowpass=f=1200'); bed(RIVER, W('lakes') - .4, FWD + .4, -26, fi=1.2)   # the lakes fill
bed(RIVER, FWD, T58, -31, 'lowpass=f=2500')
bed(PROJ, T58 - .1, TOUR + .2, -27); bed(RIVER, T58, TOUR, -36, 'lowpass=f=2000')
bed(FAIR, TOUR, DUR, -30, fi=1.0, fo=1.5); bed(RIVER, TOUR, DUR, -34, 'lowpass=f=2500')
# a whoosh on every cut after 20 s; in the first 20 s only into the big moves (EDITING.md: 8-13 cues there)
BIGMOVES = (2, 3, 9, 17, 24, 29, 31, 33, 37)
for i, (a, b) in enumerate(SHOTS[1:], 1):
    if a < 20 and i not in (2, 9): continue
    if i in (16, 17): continue                    # the rewind carries its own sound
    one(WH if i in BIGMOVES else WH3 if i % 2 else WH2, a, -14 if i in BIGMOVES else -17, lead=.18)
# line 1: the key, the count, the stamp
one(HIT, 0.0, -13); one(COINS, 0.15, -21, dur=0.7, fo=.3)                     # cold open; the car key jangles
one(SLIDE, W('176') - .1, -15); one(STAMP, W('bridges'), -10)                 # 0 -> 176 bridges
one(BIG, W('no') + .05, -9)                        # NO ROADS; why?
# line 2-4: Giethoorn, the flag, 3,000, the car that cannot come in, footpath and water, islands, the bridge
one(STAMP, W('giethoorn'), -11); one(CLICK, W('netherlands'), -12); one(STAMP, W('3000'), -10)
one(DOOR, W('road') - .1, -15)                                                # the car stops short (no road)
one(CLICK, W('footpath'), -13); one(SLIDE, W('islands'), -15)
one(STAMP, W('bridge', 1), -12) if W('bridge', 1) > 20 else None
# line 5: built high; the pole; slow motion under the bridge (25.8-27.0, the world at a fifth of its speed)
one(STAMP, W('high'), -12); one(SPLASH, W('pole') + .1, -20, dur=0.9, fo=.4)
one(TUN, 25.75, -15, 'asetrate=48000*0.7,aresample=48000', dur=1.4, fo=.5); one(CLICK, W('under'), -11)
# line 6: the rewind (a reversed tunnel whoosh) into the past
one(TUN, REW0, -12, 'areverse'); one(HIT, REW1, -15)
# line 7: dug, peat, the soggy block, the fire
one(MUD, W('dug') - .05, -16, dur=0.5); one(STAMP, W('peat'), -11)
one(SOGGY, W('boggy') + .1, -15, dur=1.0, fo=.4); one(MUD, W('dug', 2), -17, dur=0.5)
bed(FIRE, W('burned') - .15, SHOTS[23][0], -19, fi=.15); one(STAMP, W('heat'), -12)
# line 8: whole lakes; back to today
one(SLIDE, W('whole'), -15); one(BIG, W('lakes') + .1, -12); one(TUN, FWD - .3, -14)
# line 9: bread (thrown in slow motion 41.1-41.6), hay (scraping the bridge), the wedding, the funeral in silence
one(STAMP, W('everything'), -12)
one(AIR, W('bread') - .05, -14, 'asetrate=48000*0.6,aresample=48000', dur=0.9, fo=.3); one(CLOTH, W('bread') + .55, -15, dur=0.4)
one(GRASS, W('hay') - .1, -14, dur=0.5); one(SLIDE, W('hay') + .2, -18)
one(CHEER, W('weddings') - .1, -23, dur=0.9, fo=.4)
# (no cue on "funerals": the sound drops away)
# line 10: 1958, the clapper, Fanfare
one(STAMP, W('1958'), -9); one(SHUTTER, W('film'), -14); one(STAMP, W('crew') + .3, -11)   # the clapper snaps
one(HIT, W('fanfare'), -12); one(CHEER, W('fanfare') + .3, -22, dur=1.2, fo=.5)
# line 11-12: the visitors came; 1 to 1.5 million; hundreds for every one
one(SLIDE, W('visitors'), -15); one(CLICK, W('too'), -13)
one(STAMP, W('estimated'), -12); [one(CLICK, W('1') + 0.22 * k, -18, dur=0.15) for k in range(6)]; one(BIG, W('million'), -10)
one(STAMP, W('hundreds'), -10); one(CLICK, W('every', 2), -13); one(CLICK, W('here', 4), -14)
# line 13: back to the opening frame; the loop
one(HIT, W('no', 3), -12); one(CLICK, W('bridges', 3), -14); one(CLICK, W('boats', 2), -14); one(STAMP, W('million', 2), -12)
one(HIT, W('door') + .3, -14)
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
mix = fx.copy(); mix[:len(v)] += np.repeat(v[:N, None], 2, 1)
import wave; w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR:.1f} s, {len(cues)} cues, {sum(c < 20 for c in cues)} in the first 20 s')
