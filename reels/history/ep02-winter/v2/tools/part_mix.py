# Sound for one part: voice + beds + placed hits (tools/cues_<part>.py). Usage, from the film folder: python3 tools/part_mix.py <part>. Writes audio/<part>_mix.wav
import json, subprocess, sys, numpy as np, re
PART = sys.argv[1]
SR = 48000; K = '../../../../.claude/kit/sfx/'; LB = K + 'library/'
W = json.loads(re.search(r'const WT = (.*), PART_END = ([\d.]+);', open(f'web/{PART}_timing.js').read()).group(1)); END = float(re.search(r'PART_END = ([\d.]+)', open(f'web/{PART}_timing.js').read()).group(1))
def w(n, x, k=0): return [t for y, t in W[str(n)]['w'] if y == x][k]
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
N = int(END * SR); vo = np.zeros(N); fx = np.zeros(N); a = load(f'audio/{PART}.wav')[:N]; vo[:len(a)] = a * .75 / np.abs(a).max()
def put(p, t, g, mx=2.5, lead=.35, x=None):   # its loudest moment lands on t
    a = load(p) if x is None else x; pk = int(np.argmax(np.abs(a[:int(4 * SR)]))); s = max(0, pk - int(lead * SR)); a = a[s:s + int(mx * SR)].copy(); f = int(.03 * SR); a[:f] *= np.linspace(0, 1, f); f = min(len(a) // 2, int(.5 * SR)); a[-f:] *= np.linspace(1, 0, f)
    i = int(t * SR) - (pk - s); 
    if i < 0: a = a[-i:]; i = 0
    m = min(len(a), N - i); fx[i:i + m] += a[:m] * g / np.abs(a).max()
def bed(p, keys, g):
    a = load(p); a = a / np.sqrt((a ** 2).mean()); f = SR; body = a[f:]; body = body.copy(); body[-f:] = body[-f:] * np.linspace(1, 0, f) + a[:f] * np.linspace(0, 1, f); a = np.tile(body, N // len(body) + 1)[:N]; t = np.arange(N) / SR; return a * g * np.interp(t, [k[0] for k in keys], [k[1] for k in keys])
wind, fire = LB + 'ambience/wind_blowing_ambience_mixkit2658.mp3', LB + 'fire/campfire_burning_crackles_mixkit1329.mp3'
def s0(n): return W[str(n)]['s']
def s1(n): return W[str(n)]['e']
SILENCE = []
# the cow bell: made here, two strikes, dull bronze
tt = np.arange(int(1.6 * SR)) / SR; bell = sum(g * np.exp(-tt * d) * np.sin(2 * np.pi * f * tt) for f, g, d in [(540, 1, 6), (815, .7, 8), (1370, .5, 11), (2210, .3, 16), (3120, .2, 22)]); b2 = bell.copy(); q = int(.21 * SR); b2[q:] += .8 * bell[:-q]
exec(open(f'tools/cues_{PART}.py').read())
env = np.convolve(np.abs(vo), np.ones(4800) / 4800, 'same'); duck = 1 - .35 * np.clip(env / .05, 0, 1)
mix = vo + fx * duck + amb * (1 - .3 * np.clip(env / .05, 0, 1)); 
tone = np.convolve(np.random.default_rng(3).standard_normal(N), np.ones(60) / 60, 'same'); tone *= .0011 / np.sqrt((tone ** 2).mean())   # a breath of room, so a silence is never a dropout
mix = mix + tone
for a, b in SILENCE:
    if b - a < .15: continue
    # a true silence, with short fades so it does not click
    i, j, f = int(a * SR), int(b * SR), int(.05 * SR); mix[i:i + f] *= np.linspace(1, 0, f); mix[i + f:j - f] = tone[i + f:j - f]; mix[j - f:j] *= np.linspace(0, 1, f)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'aresample=192000,alimiter=limit=0.8:level=false,aresample=48000', f'audio/tmp/mx_{PART}.wav'], input=mix.astype(np.float32).tobytes(), check=True)
def lufs(p): e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1])
g = -14 - lufs(f'audio/tmp/mx_{PART}.wav')[0]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'audio/tmp/mx_{PART}.wav', '-af', f'volume={g}dB,aresample=192000,alimiter=limit=0.79:level=false,aresample=48000', f'audio/{PART}_mix.wav'], check=True)
print('LUFS, peak', lufs(f'audio/{PART}_mix.wav'))
