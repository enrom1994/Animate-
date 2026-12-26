# Sound for the rough wood run: voice + wind + fire + placed hits. Writes audio/wood_mix.wav. Run from the film folder.
import json, subprocess, numpy as np, re
SR = 48000; K = '../../../.claude/kit/sfx/'; LB = K + 'library/'
W = json.loads(re.search(r'const WT = (.*), WOOD_END = ([\d.]+);', open('web/wood_timing.js').read()).group(1)); END = float(re.search(r'WOOD_END = ([\d.]+)', open('web/wood_timing.js').read()).group(1))
def w(n, x, k=0): return [t for y, t in W[str(n)]['w'] if y == x][k]
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
N = int(END * SR); vo = np.zeros(N); fx = np.zeros(N); a = load('audio/wood.wav')[:N]; vo[:len(a)] = a * .75 / np.abs(a).max()
def put(p, t, g, mx=2.5, lead=.35, x=None):   # its loudest moment lands on t
    a = load(p) if x is None else x; pk = int(np.argmax(np.abs(a[:int(4 * SR)]))); s = max(0, pk - int(lead * SR)); a = a[s:s + int(mx * SR)].copy(); f = int(.03 * SR); a[:f] *= np.linspace(0, 1, f); f = min(len(a) // 2, int(.5 * SR)); a[-f:] *= np.linspace(1, 0, f)
    i = int(t * SR) - (pk - s); 
    if i < 0: a = a[-i:]; i = 0
    m = min(len(a), N - i); fx[i:i + m] += a[:m] * g / np.abs(a).max()
def bed(p, keys, g):
    a = load(p); a = a / np.sqrt((a ** 2).mean()); f = SR; body = a[f:]; body = body.copy(); body[-f:] = body[-f:] * np.linspace(1, 0, f) + a[:f] * np.linspace(0, 1, f); a = np.tile(body, N // len(body) + 1)[:N]; t = np.arange(N) / SR; return a * g * np.interp(t, [k[0] for k in keys], [k[1] for k in keys])
wind, fire = LB + 'ambience/wind_blowing_ambience_mixkit2658.mp3', LB + 'fire/campfire_burning_crackles_mixkit1329.mp3'
SL = w(70, 'away') + .3; ONE, TWO, THR = w(78, 'one'), w(78, 'two'), w(78, 'three'); C2, C3 = TWO - .42, TWO + .5; C4 = C3 + .52; C5 = THR - .1; CA = w(79, 'catches'); FR = w(76, 'loose') - .12; T3 = w(76, 'three') - .05
o = lambda t0, t1, v: [(t0 - .02, .12), (t0 + .02, v), (t1 - .02, v), (t1 + .02, .12)]
k = [(0, .1), (3.58, .1), (3.64, .7), (SL + .1, .8), (SL + .16, .12), (11.7, .12), (11.74, 1), (13, 1.5), (15, 1), (FR - .05, 1), (FR + .05, .25), (T3 - .4, .25), (T3 - .33, 1), (34.1, 1.2), (34.2, .1)] + o(ONE + .55, C2, 1.5) + o(C4, C5, 1.5) + [(C5 + .04, 1.3), (44.15, 1), (44.22, .0), (46, 0), (48.5, .3), (END - .6, .3), (END, 0)]
amb = bed(wind, k, .05) + bed(fire, [(0, 1), (w(69, 'two'), 1), (w(69, 'two') + .5, .5), (3.6, .5), (3.64, 0), (7.4, 0), (7.45, .4), (11.7, .3), (11.74, 0), (34.3, 0), (35, .16), (38, .2), (44.1, .1), (44.2, 0), (CA, 0), (CA + .8, 1.1), (END - .6, 1.1), (END, 0)], .04)
F = K + 'freesound/'
put(F + 'crack_403645.mp3', w(69, 'two') + .03, .8); put(F + 'snap_322411.mp3', w(69, 'two') + .05, .45)
put(LB + 'foley/door_hard_shut_mixkit196.mp3', SL + .1, .8); put(LB + 'whoosh/transition_windy_swoosh_mixkit1474.mp3', SL - .05, .3)
put(LB + 'whoosh/ghostly_whoosh_passing_mixkit2623.mp3', 12.9, .35, 3, 1)
put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(73, 'slap') + .02, .5); put(LB + 'whoosh/deep_air_woosh_mixkit2604.mp3', w(73, 'freeze'), .35)
for n in ('10', '20'): put(LB + 'foley/impact_of_a_blow_thud_mixkit2150.mp3', w(74, n), .28)
for i in (0, 1): put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', w(75, 'kicks', i) + .17, .75)
put(LB + 'foley/body_punch_quick_hit_thud_mixkit2153.mp3', w(75, 'kicks') + .58, .3)
put(F + 'crack_443293.mp3', FR + .03, .85); put(F + 'glass_566446.mp3', FR + .1, .22, 2.4); put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', T3 + .1, .35)
put(LB + 'whoosh/cinematic_whoosh_fast_transition_mixkit1492.mp3', 34.12, .35)
for t in (34.6, 36.0, 37.4, 39.0): put(LB + 'impact/deep_heartbeat_impact_mixkit498.mp3', t, .3, 1.2)
# the cow bell: made here, two strikes, dull bronze
tt = np.arange(int(1.6 * SR)) / SR; bell = sum(g * np.exp(-tt * d) * np.sin(2 * np.pi * f * tt) for f, g, d in [(540, 1, 6), (815, .7, 8), (1370, .5, 11), (2210, .3, 16), (3120, .2, 22)]); b2 = bell.copy(); q = int(.21 * SR); b2[q:] += .8 * bell[:-q]
put(None, C3 + .04, .5, 1.6, .02, b2); put(None, C4 + .1, .16, 1.6, .02, b2)
put(LB + 'foley/door_hard_shut_mixkit196.mp3', C5 + .05, .8); put(LB + 'foley/wood_hard_hit_stamp_mixkit2182.mp3', C5 + .78, .45)
fx[int(44.2 * SR):int(44.28 * SR)] *= np.linspace(1, 0, int(44.28 * SR) - int(44.2 * SR)); fx[int(44.28 * SR):int((CA - .1) * SR)] = 0
put(LB + 'fire/fast_ignition_fire_mixkit1349.mp3', CA + .05, .4, 2.2, .1)
env = np.convolve(np.abs(vo), np.ones(4800) / 4800, 'same'); duck = 1 - .35 * np.clip(env / .05, 0, 1)
mix = vo + fx * duck + amb * (1 - .3 * np.clip(env / .05, 0, 1)); mix[int(44.6 * SR):int(45.65 * SR)] *= 0
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'aresample=192000,alimiter=limit=0.8:level=false,aresample=48000', 'audio/wm.wav'], input=mix.astype(np.float32).tobytes(), check=True)
def lufs(p): e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1])
g = -14 - lufs('audio/wm.wav')[0]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/wm.wav', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.79:level=false,aresample=48000', 'audio/wood_mix.wav'], check=True)
def rms(x, a, b): x = x[int(a * SR):int(b * SR)]; return round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
print('LUFS, peak', lufs('audio/wood_mix.wav')); print('voice', rms(vo, 15.2, 19.7), 'wind under it', rms(amb, 15.2, 19.7), 'wind alone', rms(amb, 13, 15), 'silence', rms(mix, 44.7, 45.6))
