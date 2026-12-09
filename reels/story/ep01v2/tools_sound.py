# The sound of film 1 v2, scored like a documentary (EDITING.md section 4, long films): the place on screen sets the bed (wind and
# the stream on the ravine, water under the ice, rotor in and around the helicopter, room tone and machines in the hospital), a few
# sounds land on the moments that turn the story, and the heaviest lines get silence. Real recorded sounds only (.claude/kit/sfx).
#   1. audio/places.json: each shot's [start, end, place], from the page:  JSON.stringify(window.PLACES())
#   2. python3 tools_sound.py   ->  audio/mix.wav (voice + sound, 48 kHz stereo; loudness is set to -14 LUFS when muxed)
import json, os, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(D + '/../../../.claude/kit/sfx/library'); SR = 48000; LEAD = .18
TM = json.load(open(D + '/timing.json')); PL = json.load(open(D + '/audio/places.json')); DUR = TM['duration'] + 14
def S0(n, k=0): return [i for i in TM['items'] if i['line'] == n][k]['start']
def E0(n): return [i for i in TM['items'] if i['line'] == n][-1]['end']
N = int(DUR * SR) + SR
_cache = {}
def load(name, af=None):   # decoded to 48 kHz stereo and levelled to an RMS of -20 dBFS, so gains below are relative to the voice
    key = (name, af)
    if key not in _cache:
        cmd = ['ffmpeg', '-v', 'error', '-i', f'{LIB}/{name}.mp3'] + (['-af', af] if af else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
        a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
        rms = np.sqrt(np.mean(a ** 2)) + 1e-9; _cache[key] = a * (10 ** (-20 / 20) / rms)
    return _cache[key]
db = lambda g: 10 ** (g / 20)
beds = np.zeros((N, 2), np.float32); hits = np.zeros((N, 2), np.float32)
def fade(n, fi, fo):
    e = np.ones(n, np.float32); fi = min(fi, n // 2); fo = min(fo, n // 2)
    if fi: e[:fi] = np.linspace(0, 1, fi)
    if fo: e[-fo:] = np.linspace(1, 0, fo)
    return e[:, None]
def bed(name, a, b, g, af=None, fi=.4, fo=.4, off=0.0):   # loops the sound over [a, b]
    s = load(name, af); i0 = max(0, int(a * SR)); i1 = min(N, int(b * SR)); n = i1 - i0
    if n <= 0: return
    st = int((off * SR) % len(s)); reps = (st + n) // len(s) + 2; x = np.tile(s, (reps, 1))[st:st + n]
    beds[i0:i1] += x * fade(n, int(fi * SR), int(fo * SR)) * db(g)
def one(name, t, g, af=None, dur=None, fo=.15, to=None):
    s = load(name, af); s = s[:int(dur * SR)] if dur else s; i0 = int(t * SR); n = min(len(s), N - i0)
    (to if to is not None else hits)[i0:i0 + n] += s[:n] * fade(n, int(.005 * SR), int(fo * SR)) * db(g)

WIND, RIVER, UNDER, HUM = 'story/winter_wind_loop_mixkit1175', 'ambience/river_water_flowing_mixkit2454', 'story/underwater_white_noise_mixkit1209', 'story/deep_cinematic_wind_hum_mixkit1177'
ROOM, RESP, ROTOR, FAR = 'atmosphere/cinematic_room_tone_loop_mixkit3199', 'story/An_artificial_respirator_mixkit2229', 'story/helicopter_propellers_in_the_sky_mixkit2704', 'story/helicopter_flying_far_away_mixkit2696'
PLACE = {
    'ravine': [(WIND, -15, None), (RIVER, -25, 'lowpass=f=900')],
    'under': [(UNDER, -13, 'lowpass=f=650'), (HUM, -20, None)],
    'police': [(ROOM, -21, None)],
    'heli': [(ROTOR, -11, None), (WIND, -22, None)],
    'cabin': [(ROTOR, -11, 'lowpass=f=450'), (RESP, -26, None)],
    'out': [(WIND, -21, None)],
    'or': [(ROOM, -20, None), (RESP, -27, None)],
    'icu': [(ROOM, -21, None), (RESP, -29, None)],
    'corridor': [(ROOM, -21, None)],
    'room': [(ROOM, -22, None)],
}
# runs of shots in one place share one bed; it starts a quarter second before the cut (a J-cut) and crosses into the next
runs = []
for a, b, p in PL:
    if runs and runs[-1][2] == p and abs(runs[-1][1] - a) < .05: runs[-1][1] = b
    else: runs.append([a, b, p])
for a, b, p in runs:
    for name, g, af in PLACE[p]: bed(name, a - .25, b + .25, g, af, fi=.5, fo=.5, off=a * 1.7)
shots = lambda p: [(a, b) for a, b, q in runs if q == p]
# the heart-lung machine hums under the operating-room shots once it is connected
for a, b in shots('or'):
    a2, b2 = max(a, S0(62) - LEAD), min(b, S0(69) - LEAD)
    if b2 > a2: bed('foley/hairdryer_hum_mixkit1894', a2 - .25, b2 + .25, -33, 'lowpass=f=260', fi=.6, fo=.6)

# moments
one('story/breaking_apart_mixkit3208', S0(4) + .2, -21, 'lowpass=f=1800', dur=2.5, fo=1)        # the ice creaks: the water underneath is moving
one('story/male_scared_effort_breathing_mixkit379', S0(5) - .1, -17, dur=2.6, fo=.6)            # they pull
one('story/slow_heartbeat_mixkit494', S0(9) - .2, -22, dur=4.5, fo=1.5)                           # no way to tell if she's alive
one('story/breaking_apart_mixkit3208', S0(27) - .05, -10, dur=2.2, fo=.8)                       # and the ice gives way
one('water/water_splash_mixkit1311', S0(28) - .1, -16, 'lowpass=f=1500', fo=.5)                 # the current pulls her under
one('story/male_scared_effort_breathing_mixkit379', S0(31) + .6, -17, dur=2.6, fo=.6)           # they pull; the water pulls back
one('story/old_telephone_ring_mixkit1357', S0(32) - .3, -19, dur=2.6, fo=.5)                    # they get a call through
one('story/human_single_heart_beat_mixkit490', S0(41) - .5, -12, fo=.3)                          # her heart stops
one('story/male_scared_effort_breathing_mixkit379', S0(44) + 1, -18, dur=2.6, fo=.6)            # the rope
n = 0
while True:   # the snow shovel bouncing off the ice (rescue.js 'shovel': the blade lands at phase .66 of each strike)
    t = S0(45) - .2 + (n + .66) / .85
    if t >= S0(46) - LEAD: break
    one('foley/metal_hammer_hit_mixkit833', t, -24, 'lowpass=f=2500', dur=.5); n += 1
for k, dt in enumerate([0, .75, 1.5]):   # the spade: two short thrusts, the third goes through (rescue.js 'stab')
    t = S0(47) - 1.2 + dt + .03
    one('foley/wood_hard_hit_stamp_mixkit2182', t, -19 if k < 2 else -15, 'lowpass=f=2200', dur=.6)
one('story/breaking_apart_mixkit3208', S0(47) - 1.2 + 1.5, -12, dur=2.0, fo=.7)
one('impact/suspense_cinematic_impact_mixkit2917', S0(47) + .1, -17, fo=1)                       # it cuts through
one('water/water_splash_mixkit1311', S0(48) + .2, -15, fo=.5)                                     # they pull her out
bed(FAR, S0(51) - 1.8, S0(52) - LEAD + .2, -12, fi=1.6, fo=.3)                                    # the helicopter over the ridge
tS = S0(53, 3) + .6                                                                                # the defibrillator
one('foley/small_electric_glitch_mixkit2595', tS - .05, -20, dur=.4); one('foley/body_punch_quick_hit_thud_mixkit2153', tS, -16, 'lowpass=f=900')
bed(FAR, S0(55) - LEAD, S0(56) - LEAD, -16, fi=.3, fo=1.4)                                        # landing at the hospital
one('impact/suspense_cinematic_impact_mixkit2917', S0(59, 1) - .1, -16, fo=1.2)                 # thirteen point seven: colder than anyone had survived
one('impact/deep_heartbeat_impact_mixkit498', E0(61) - .35, -13, fo=.8)                          # warm and dead
tB = S0(65) + 1.1                                                                                  # the monitor moves: the first beat, then a slow heart
one('story/human_single_heart_beat_mixkit490', tB, -11, fo=.3); one('story/slow_heartbeat_mixkit494', S0(66) - .2, -20, dur=7, fo=2.5)
one('impact/suspense_cinematic_impact_mixkit2917', E0(86) - .3, -20, fo=1.2)                     # nine people did

# silence under the heaviest lines: the beds drop away and come back
env = np.ones(N, np.float32)
def hush(a, b, depth, ramp=.35):
    i0, i1, r = int(a * SR), int(b * SR), int(ramp * SR); w = np.ones(N, np.float32)
    w[i0:i1] = depth; w[max(0, i0 - r):i0] = np.linspace(1, depth, i0 - max(0, i0 - r)); w[i1:i1 + r] = np.linspace(depth, 1, len(w[i1:i1 + r]))
    np.minimum(env, w, out=env)
hush(S0(41) + .3, E0(41) + 1.4, .2)       # her heart stops
hush(S0(54) - .2, E0(54) + 1.2, .25)      # nothing
hush(S0(74) - .1, E0(74) + .7, .35)       # angry that they saved her
hush(S0(89) - .2, E0(89) + 1.3, .2)       # they didn't
end = int((DUR - 7) * SR); env[end:] *= np.linspace(1, 0, N - end) ** 1.5   # the sound fades out under the end card
beds *= env[:, None]

# the voice, with the beds ducked a little under it
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
k = int(.05 * SR); e = np.convolve(np.abs(voice), np.ones(k) / k, 'same'); e = np.convolve((e > .01).astype(np.float32), np.ones(int(.3 * SR)) / int(.3 * SR), 'same')
mix = voice[:, None] + beds * (1 - .35 * e)[:, None] + hits
mix *= .9 / max(1e-9, np.abs(mix).max())
import wave
w = wave.open(D + '/audio/mix.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
print(f'mix.wav {N / SR / 60:.2f} min, {len(runs)} place runs:', ', '.join(f'{p} {b - a:.0f}s' for a, b, p in runs[:8]), '...')
