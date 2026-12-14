# The sound of maps ep. 2, Diomede (EDITING.md section 4, Shorts): wind and sea under the whole film, a whoosh on every cut,
# a stamp on every number, a slide or click on every label, the ice, the gate, the swim. Real recorded sounds only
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
ICE, CLANK, SWIM, SPLASH, LAUGH = 'story/breaking_apart_mixkit3208', 'foley/prison_metal_door_close_mixkit201', 'water/sea_swimming_loop_mixkit1181', 'water/water_splash_mixkit1311', 'ambience/people_in_fair_ambience_and_laughter_mixkit368'
STEPS, HUM = 'story/footsteps_on_the_snow_mixkit539', 'story/deep_cinematic_wind_hum_mixkit1177'
bed('story/winter_wind_loop_mixkit1175', 0, DUR, -31); bed('ambience/sea_waves_ambience_mixkit1189', 0, 23.9, -33); bed('ambience/sea_waves_ambience_mixkit1189', 36.9, 49.3, -33)
bed(HUM, 23.9, 42.0, -33, 'lowpass=f=400'); bed('story/wind_in_the_top_of_the_mountain_mixkit1267', 49.3, 56.0, -29)
one(HIT, 0.0, -12)                                                   # cold open; TOMORROW
one(WH3, 1.85, -15); one(STAMP, 4.68, -11)                            # 4 km; why?
one(WH, 5.36, -11, lead=.25)   # up over the strait; labels
one(WH3, 8.99, -16); one(STAMP, 9.66, -10)                                                  # USA
one(WH3, 10.54, -16); one(STAMP, 11.23, -10)                                                # Russia
one(WH, 11.92, -12, lead=.2)                 # the date line
one(WH3, 15.25, -16); one(HIT, 16.51, -10)    # two calendars; +21 h
one(STAMP, 18.72, -9)                                                 # almost a whole day
one(WH2, 19.59, -12); one(CLICK, 20.66, -13); one(CLICK, 22.45, -13)                        # Yesterday / Tomorrow
one(WH, 23.87, -12, lead=.2); one(ICE, 26.0, -12, dur=1.6, fo=.6); one(BIG, 26.15, -11)     # the sea freezes
one(WH3, 26.81, -16); one(STEPS, 26.9, -17, dur=1.5, fo=.4); one(SLIDE, 27.22, -15)         # onto the ice bridge
one(WH3, 28.45, -16); one(SLIDE, 29.6, -15); one(STEPS, 29.0, -18, dur=2.8, fo=.6)          # the Inupiat cross
one(WH3, 31.47, -16); one(LAUGH, 31.6, -21, dur=1.2, fo=.5)                                 # the hug
one(WH, 32.68, -12, lead=.2); one(STAMP, 33.33, -8); one(CLANK, 35.0, -9, dur=1.2, fo=.4)   # 1948; the barrier falls
one(WH3, 36.91, -17); one(SLIDE, 39.04, -15)                                                # to the mainland
one(RUMBLE, 40.0, -12, 'lowpass=f=700', dur=2.4, fo=.8); one(ICE, 40.1, -12, dur=1.8, fo=.6); one(STAMP, 40.82, -9)   # the Ice Curtain
one(WH, 41.99, -12, lead=.2); one(STAMP, 42.13, -8); one(SPLASH, 42.3, -16); one(SLIDE, 44.2, -15)   # 1987; Lynne Cox
bed(SWIM, 42.1, 49.3, -22)
one(WH2, 46.15, -13); one(SLIDE, 46.49, -15)                                                # ice-cold water
one(WH3, 47.73, -16); [one(CLICK, 47.9 + i * 0.22, -19) for i in range(6)]; one(HIT, 49.0, -12)   # the clock runs; two hours
one(WH, 49.32, -12, lead=.2); one(BIG, 51.24, -10); one(SLIDE, 51.38, -15)                  # 0 villagers
one(WH3, 52.83, -16); one(CLICK, 53.67, -13); one(CLICK, 54.95, -13)                        # border post; weather station
one(WH2, 56.01, -13); one(STAMP, 56.45, -9)                                                 # about 80 people
one(WH3, 60.04, -16); one(HIT, 61.3, -14)                                                   # the wave; the end
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
mix = fx.copy(); mix[:len(v)] += np.repeat(v[:N, None], 2, 1)
import wave; w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR:.1f} s, {len(cues)} cues, {sum(c < 20 for c in cues)} in the first 20 s')
