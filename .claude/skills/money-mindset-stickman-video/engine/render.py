#!/usr/bin/env python3
"""Money-mindset stickman video renderer.

  python3 engine/render.py examples/plant-vs-spend.json            -> MP4 (1080x1920, 30 fps)
  python3 engine/render.py story.json --still 9.5                   -> one PNG frame at 9.5 s
  python3 engine/render.py story.json --fast                        -> quick 540x960 preview
  python3 engine/render.py story.json --voice free                  -> override the voice provider

A story is a list of beats. Each beat changes the scene (poses, props, lights, labels);
numbers glide from the last beat to the new one, so the world grows on screen.
See reference/story-format.md for every field.
"""
import argparse
import copy
import json
import math
import os
import re
import subprocess
import sys
import wave

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import draw as D  # noqa: E402
import sfx  # noqa: E402
import voice  # noqa: E402

W, H, G = D.W, D.H, D.GROUND
RATE = sfx.RATE
SIDES = ('left', 'right')
NUM_PROPS = ('tree', 'fruit', 'pile', 'bars', 'debt', 'jar', 'bills', 'bags')
FLAG_PROPS = ('tv', 'car', 'hammock', 'phone')
OFFS = {'tree': -150, 'pile': 100, 'bars': 100, 'debt': -120, 'jar': 105, 'tv': -150, 'car': -150, 'bills': -70, 'bags': 90}
DEFAULT_SIDE = {
    'left': {'x': 290, 'face': 1, 'pose': 'stand', 'tone': 'white', 'show': True, 'props': {}, 'flow': 'none', 'sign': '', 'at': {}},
    'right': {'x': 790, 'face': -1, 'pose': 'stand', 'tone': 'white', 'show': True, 'props': {}, 'flow': 'none', 'sign': '', 'at': {}},
}


def ease(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def merge(base, new):
    out = copy.deepcopy(base)
    for k, v in (new or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = merge(out[k], v)
        else:
            out[k] = v
    return out


# ------------------------------------------------------------------ load
def load(path, voice_override=None):
    st = json.load(open(path, encoding='utf8'))
    st['_dir'] = os.path.dirname(os.path.abspath(path))
    st['voice'] = voice_override or st.get('voice', 'none')
    st.setdefault('stage', 'street')
    st.setdefault('music', 'calm')
    cur = {'left': DEFAULT_SIDE['left'], 'right': DEFAULT_SIDE['right'], 'lights': {}, 'storm': 0, 'crowd': 0,
           'label': '', 'quote': '', 'title': [], 'tag': '', 'say': '', 'end': False}
    for side in SIDES:
        cur[side] = merge(cur[side], st.get('cast', {}).get(side, {}))
    states = []
    for b in st['beats']:
        nxt = copy.deepcopy(cur)
        nxt['say'] = ''
        nxt['sfx'] = []
        for k, v in b.items():
            if k in SIDES:
                nxt[k] = merge(nxt[k], v)
            elif k == 'lights':
                nxt['lights'] = merge(nxt['lights'], v)
            else:
                nxt[k] = v
        nxt['dur'] = float(b.get('dur', 3.0))
        states.append(nxt)
        cur = nxt
    st['_states'] = states
    return st


def decode(path):
    out = subprocess.run([voice.ffmpeg_bin(), '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(out, dtype=np.float32).copy()


def build_voice(st):
    prov = st['voice']
    if prov == 'none':
        return
    cache = os.path.join(st['_dir'], '.voice-cache')
    member = {'voice': st.get('narrator', {})}
    v = voice.voice_for(prov, member, 0) if prov != 'files' else {'id': '', 'cartoon': 1.0, 'speed': float(st.get('narrator', {}).get('speed', 1.0))}
    n = 0
    for b in st['_states']:
        if not b.get('say'):
            continue
        n += 1
        src = os.path.join(st['_dir'], 'voices', f'line{n:02d}.mp3') if prov == 'files' else None
        if prov == 'files' and not os.path.exists(src):
            raise SystemExit(f'Missing {src} (files mode needs one recording per "say" line).')
        clean = re.sub(r'[*^_~]', '', b['say'])
        b['_pcm'] = decode(voice.make_line(prov, clean, v, cache, src))
        b['dur'] = max(b['dur'], len(b['_pcm']) / RATE + 0.7)


def timeline(st):
    t = 0.0
    for b in st['_states']:
        b['t0'] = t
        t += b['dur']
    st['_len'] = t


# ------------------------------------------------------------------ state at time t
def num(prev, cur, key, u):
    a, b = float(prev.get(key, 0) or 0), float(cur.get(key, 0) or 0)
    return a + (b - a) * u


def scene_at(st, t):
    S = st['_states']
    i = 0
    while i + 1 < len(S) and S[i + 1]['t0'] <= t:
        i += 1
    cur = S[i]
    prev = S[i - 1] if i > 0 else cur
    lt = t - cur['t0']
    u = ease(lt / float(cur.get('ease', 1.1)))
    out = {'i': i, 'cur': cur, 'prev': prev, 'lt': lt, 'u': u}
    lights = {}
    for k in set(prev['lights']) | set(cur['lights']):
        lights[k] = num(prev['lights'], cur['lights'], k, u)
    out['lights'] = lights
    out['storm'] = num(prev, cur, 'storm', u)
    out['crowd'] = cur.get('crowd', 0)
    out['crowd_a'] = num(prev, cur, 'crowd', u)
    for side in SIDES:
        p, c = prev[side], cur[side]
        s = {'x': num(p, c, 'x', u), 'face': c['face'], 'tone': c['tone'], 'show': c['show'], 'flow': c['flow'],
             'sign': c['sign'], 'signc': c.get('signc'), 'pose': c['pose'], 'ppose': p['pose'], 'at': c.get('at', {})}
        s['props'] = {k: num(p['props'], c['props'], k, u) for k in NUM_PROPS}
        for k in FLAG_PROPS:
            s['props'][k] = c['props'].get(k, 0)
        s['pu'] = ease(lt / 0.55)
        out[side] = s
    return out


# ------------------------------------------------------------------ text
def parse_tokens(line):
    """'*TRIPS* VS ^GOLD^' -> [('TRIPS','red'),(' VS ','white'),('GOLD','gold')]"""
    out, buf, col = [], '', 'white'
    i = 0
    while i < len(line):
        ch = line[i]
        if ch in D.TOK:
            if buf:
                out.append((buf, col))
            buf = ''
            col = D.TOK[ch] if col == 'white' else 'white'
        else:
            buf += ch
        i += 1
    if buf:
        out.append((buf, col))
    return out


def draw_line(pen, y, line, f, alpha=255, spacing=0):
    parts = parse_tokens(line)
    widths = [f.getlength(s) / D.K for s, _ in parts]
    x = W / 2 - sum(widths) / 2
    for (s, c), w in zip(parts, widths):
        pen.text((x, y), s, f, c, anchor='lm', alpha=alpha)
        x += w


def wrap(text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for wd in words:
        test = (cur + ' ' + wd).strip()
        if f.getlength(re.sub(r'[*^_~]', '', test)) / D.K > maxw and cur:
            lines.append(cur)
            cur = wd
        else:
            cur = test
    if cur:
        lines.append(cur)
    return lines


def text_layer(pen, st, sc, t):
    cur, prev, lt = sc['cur'], sc['prev'], sc['lt']

    def fade(key):
        if sc['i'] > 0 and cur.get(key) == prev.get(key):
            return 255
        return int(255 * ease(lt / 0.45))

    title = cur.get('title') or []
    y = 160
    if cur.get('tag'):
        f = D.font('mono', 22 * D.K)
        w = f.getlength(cur['tag']) / D.K + 40
        a = fade('tag')
        pen.rect([W / 2 - w / 2, y - 22, W / 2 + w / 2, y + 22], outline=(170, 170, 176), w=3, r=22, alpha=a)
        pen.text((W / 2, y), cur['tag'], f, (200, 200, 206), alpha=a)
        y += 80
    if title:
        f = D.font('mono', 70 * D.K)
        a = fade('title')
        for ln in title:
            draw_line(pen, y, ln, f, a)
            y += 92
        y += 20
    if cur.get('label'):
        f = D.font('mono', 30 * D.K)
        pen.text((W / 2, max(y, 210)), cur['label'], f, (170, 170, 178), alpha=fade('label'), spacing=10)
    if cur.get('quote'):
        f = D.font('italic', 62 * D.K)
        a = fade('quote')
        lines = cur['quote'].split('\n')
        qy = cur.get('quote_y', 1420)
        for k, ln in enumerate(lines):
            draw_line(pen, qy + k * 82, ln, f, a)
    if cur.get('say') and st.get('captions', True):
        f = D.font('black', 46 * D.K)
        a = int(255 * ease(lt / 0.3))
        for k, ln in enumerate(wrap(cur['say'], f, 900)[:3]):
            draw_line(pen, cur.get('say_y', 1600) + k * 62, ln, f, a)
    if st.get('handle'):
        pen.text((W / 2, 1790), st['handle'], D.font('mono', 22 * D.K), (90, 90, 98))


# ------------------------------------------------------------------ renderer
class Renderer:
    def __init__(self, st):
        self.st = st
        self.base = D.stage_base(st['stage'], st.get('seed', 1))
        self.lights = D.Lights(st['stage'])
        self.events = []  # (time, sound) for coin landings etc.
        self._plan_coins()

    # coins that fly between people and props, planned once so audio matches video
    def _plan_coins(self):
        self.coins = []
        for b in self.st['_states']:
            for side in SIDES:
                flow = b[side].get('flow', 'none')
                if flow == 'none':
                    continue
                rate = float(b[side].get('rate', 0.5))
                k = 0
                while True:
                    ts = b['t0'] + 0.35 + k * rate
                    if ts > b['t0'] + b['dur'] - 0.7:
                        break
                    self.coins.append({'t': ts, 'side': side, 'flow': flow, 'beat': b, 'k': k})
                    snd = {'save': 'coin', 'harvest': 'coin', 'payday': 'coin', 'spend': 'pop'}.get(flow)
                    self.events.append((ts + (0.75 if flow != 'spend' else 0.05), snd, 0.3 if flow == 'spend' else 0.45))
                    k += 1

    def anchors(self, sc, side):
        s = sc[side]
        x, f = s['x'], s['face']
        at = lambda k: x + s['at'].get(k, OFFS.get(k, 0)) * f  # noqa: E731
        return at

    def target(self, sc, side, flow):
        s = sc[side]
        at = self.anchors(sc, side)
        if flow in ('save', 'harvest'):
            for k in ('pile', 'bars', 'jar'):
                if s['props'].get(k, 0) > 0 or sc['cur'][side]['props'].get(k, 0):
                    return at(k), G - 40 - (min(60, s['props'].get('pile', 0)) ** 0.5) * 9
            if s['props'].get('tree', 0) > 0 or sc['cur'][side]['props'].get('tree', 0):
                return at('tree'), G - 90
            return at('pile'), G - 20
        if flow == 'spend':
            return s['x'] - 60 * s['face'] + 40, 360
        return s['x'] + 40 * s['face'], G - 170

    def frame(self, t):
        st = self.st
        sc = scene_at(st, t)
        img = self.base.copy()
        lv = dict(sc['lights'])
        storm = sc['storm']
        if storm > 0.05:
            lv = {k: v * (1 - 0.6 * storm) for k, v in lv.items()}
        img = self.lights.apply(img, lv, t)
        pen = D.Pen()
        if lv.get('moon', 0) > 0.05:
            pen.circle(170, 300, 26, fill=(210, 210, 222), alpha=int(255 * min(1, lv['moon'])))
            pen.circle(162, 292, 6, fill=(180, 180, 194), alpha=int(255 * min(1, lv['moon'])))
        if storm > 0.05:
            a = int(255 * min(1, storm))
            D.cloud(pen, 330, 400, 1.2, a)
            D.rain(pen, 0, 620, 440, t, int(190 * min(1, storm)))
            if sc['cur'].get('lightning') and 0.2 < sc['lt'] < 0.32:
                img = Image.blend(img, Image.new('RGB', (W, H), (60, 60, 80)), 0.5)
        # crowd of gray party people around the left person
        n = int(round(sc['crowd_a']))
        lx = sc['left']['x']
        for k in range(n):
            ox = (-1) ** k * (70 + 55 * (k // 2))
            ph = t * 2.2 + k * 1.7
            pose = D.pose_at('dance', ph / 2.2)
            D.stickman(pen, lx + ox, pose, face=1 if ox < 0 else -1, tone='gray', scale=0.95, alpha=235)
        for side in SIDES:
            self.draw_side(pen, sc, side, t)
        self.draw_coins(pen, sc, t)
        text_layer(pen, st, sc, t)
        ov = pen.done()
        img.paste(ov, (0, 0), ov)
        if sc['cur'].get('end'):
            pass
        return img

    def draw_side(self, pen, sc, side, t):
        s = sc[side]
        at = self.anchors(sc, side)
        P = s['props']
        ff = D.font
        if P['tree'] > 0.01:
            D.tree(pen, at('tree'), P['tree'], P['fruit'], t)
        if P['tv']:
            D.tv(pen, at('tv'), t)
        if P['car']:
            D.car(pen, at('car'), 'gray' if P['car'] != 'owned' else (150, 150, 160))
        if P['debt'] > 0.02:
            D.debt_bag(pen, at('debt'), min(1.6, P['debt']), ff)
        if P['bills'] >= 1:
            D.bills(pen, at('bills'), P['bills'], ff)
        if P['jar'] > 0.01:
            D.jar(pen, at('jar'), P['jar'])
        if P['pile'] >= 1:
            D.pile(pen, at('pile'), P['pile'])
        if P['bars'] >= 1:
            D.pile(pen, at('bars'), P['bars'], 'bars')
        if P['bags'] >= 1:
            D.bags(pen, at('bags'), int(P['bags']))
        if not s['show']:
            return
        if P['hammock']:
            D.hammock(pen, at('tree'), s['x'], s['tone'], s['face'])
        else:
            pa = D.pose_at(s['ppose'], t)
            pb = D.pose_at(s['pose'], t)
            pose = D.blend(pa, pb, s['pu'])
            bob = math.sin(t * 2.0 + (0 if side == 'left' else 1.3)) * 2.5
            D.stickman(pen, s['x'], pose, face=s['face'], tone=s['tone'], bob=bob)
            if P['phone']:
                hx = s['x'] + pose['ah'][0] * s['face']
                hy = G + pose['ah'][1]
                pen.rect([hx - 12, hy - 22, hx + 12, hy + 18], fill=(30, 40, 60), outline=(150, 190, 255), w=3, r=4)
        D.sign(pen, s['x'] if not P['hammock'] else (s['x'] + at('tree')) / 2, s['sign'], ff,
               s.get('signc') or ('red' if side == 'left' else 'gold'))

    def draw_coins(self, pen, sc, t):
        for c in self.coins:
            u = (t - c['t']) / 0.8
            if not 0 <= u <= 1:
                continue
            side, flow = c['side'], c['flow']
            s = sc[side]
            pose = D.pose_at(s['pose'], t)
            hand = (s['x'] + pose['ah'][0] * s['face'], G + pose['ah'][1])
            if flow == 'payday':
                p0, p2 = (hand[0] + (c['k'] % 3 - 1) * 30, 200), hand
            elif flow == 'harvest':
                at = self.anchors(sc, side)
                tx = at('tree')
                h = 90 + 400 * s['props']['tree']
                R = 60 + 115 * s['props']['tree']
                p0 = (tx + ((c['k'] * 37) % 100 - 50) / 100 * R, G - 82 - h - R * 0.2)
                p2 = self.target(sc, side, 'save')
            else:
                p0, p2 = hand, self.target(sc, side, flow)
            mid = ((p0[0] + p2[0]) / 2, min(p0[1], p2[1]) - (160 if flow != 'payday' else 0))
            x = (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * mid[0] + u * u * p2[0]
            y = (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * mid[1] + u * u * p2[1]
            if flow == 'spend':
                a = int(255 * (1 - u) ** 0.6)
                D.coin_icon(pen, x, y, 14, a, spin=t * 9)
                if u > 0.7:
                    D.sparkle(pen, x, y, (u - 0.7) / 0.3)
            else:
                D.coin_icon(pen, x, y, 14, 255, spin=t * 9)

    # -------------------------------------------------------------- audio
    def audio(self):
        st = self.st
        n = int(RATE * (st['_len'] + 0.5))
        mix = np.zeros(n, np.float32)
        if st.get('music', 'calm') != 'none':
            mix += 1.5 * sfx.music(st['_len'] + 0.5, st.get('music', 'calm'))[:n]

        def put(sig, t, gain=1.0):
            if sig is None:
                return
            i = int(t * RATE)
            if i >= n:
                return
            seg = sig[:n - i] * gain
            mix[i:i + len(seg)] += seg

        for t, name, g in self.events:
            put(sfx.get(name), t, g)
        for b in st['_states']:
            for name in b.get('sfx', []) or []:
                put(sfx.get(name), b['t0'] + 0.05)
            if b.get('storm', 0) > 0.3:
                put(sfx.rain(b['dur']) * min(1, b['storm']), b['t0'])
            if b.get('lightning'):
                put(sfx.get('thunder'), b['t0'] + 0.2)
            if b.get('_pcm') is not None:
                # duck the music under the voice
                i0, i1 = int((b['t0'] + 0.25) * RATE), int((b['t0'] + 0.25) * RATE) + len(b['_pcm'])
                mix[i0:i1] *= 0.55
                put(b['_pcm'], b['t0'] + 0.25, 1.0)
        peak = float(np.max(np.abs(mix))) or 1.0
        mix = mix / max(1.0, peak / 0.89)
        return mix


def write_wav(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('story')
    ap.add_argument('--out')
    ap.add_argument('--still', type=float)
    ap.add_argument('--fast', action='store_true', help='540x960 preview, quicker')
    ap.add_argument('--voice', choices=['none', 'free', 'elevenlabs', 'openrouter', 'files'])
    ap.add_argument('--fps', type=int, default=30)
    a = ap.parse_args()
    st = load(a.story, a.voice)
    if a.still is None:
        build_voice(st)
    timeline(st)
    r = Renderer(st)
    base = os.path.splitext(os.path.abspath(a.story))[0]
    if a.still is not None:
        out = a.out or f'{base}-{a.still:.1f}s.png'
        r.frame(a.still).save(out)
        print('still ->', out)
        return
    out = a.out or base + '.mp4'
    wav = out + '.wav'
    write_wav(wav, r.audio())
    size = (540, 960) if a.fast else (W, H)
    ff = subprocess.Popen([voice.ffmpeg_bin(), '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                           '-s', f'{size[0]}x{size[1]}', '-r', str(a.fps), '-i', '-', '-i', wav, '-c:v', 'libx264',
                           '-preset', 'veryfast' if a.fast else 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
                           '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    total = int(st['_len'] * a.fps)
    for i in range(total):
        im = r.frame(i / a.fps)
        if a.fast:
            im = im.resize(size, Image.BILINEAR)
        ff.stdin.write(im.tobytes())
        if i % 60 == 0:
            print(f'\rframe {i}/{total}', end='', flush=True)
    ff.stdin.close()
    ff.wait()
    os.remove(wav)
    print(f'\nvideo -> {out} ({st["_len"]:.1f}s)')


if __name__ == '__main__':
    main()
