"""Drawing for the money-mindset stickman videos (Pillow only).

Logical canvas: 1080 x 1920. Moving things are drawn at 2x on a transparent layer and
reduced, so lines stay smooth. Lights are pre-blurred colour layers added on top of the
dark stage, which gives the soft 'spotlight in the dark' look cheaply.
"""
import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

W, H = 1080, 1920
GROUND = 1240
K = 2  # supersampling for the moving layer
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'fonts')

COL = {
    'bg': (10, 10, 12), 'floor': (20, 20, 23), 'line': (58, 58, 64),
    'white': (238, 238, 232), 'gray': (120, 120, 128), 'dim': (78, 78, 86),
    'gold': (232, 184, 58), 'gold2': (170, 122, 28), 'red': (214, 52, 52), 'green': (66, 146, 92),
    'green2': (40, 98, 60), 'pot': (170, 84, 52), 'brick': (122, 58, 40), 'paper': (236, 232, 220),
    'blue': (90, 150, 230), 'cyan': (70, 210, 220), 'pink': (230, 80, 170), 'yellow': (245, 210, 80),
}
TOK = {'*': 'red', '^': 'gold', '_': 'green', '~': 'blue'}

_fc = {}


def font(name, size):
    key = (name, size)
    if key not in _fc:
        files = {'black': 'Inter-Black.otf', 'bold': 'Inter-Bold.otf', 'italic': 'Inter-ExtraBoldItalic.otf',
                 'mono': 'DejaVuSansMono-Bold.ttf'}
        _fc[key] = ImageFont.truetype(os.path.join(FONTS, files[name]), size)
    return _fc[key]


def rgb(c):
    if isinstance(c, str):
        if c in COL:
            return COL[c]
        c = c.lstrip('#')
        if len(c) == 3:
            c = ''.join(ch * 2 for ch in c)
        return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
    return tuple(c)


def lerp(a, b, t):
    return a + (b - a) * t


# ------------------------------------------------------------------ stage (static)
def stage_base(kind, seed=1):
    img = Image.new('RGB', (W, H), COL['bg'])
    d = ImageDraw.Draw(img)
    for y in range(0, GROUND, 8):  # soft vertical gradient
        v = int(10 + 8 * (y / GROUND))
        d.rectangle([0, y, W, y + 8], fill=(v, v, v + 2))
    d.rectangle([0, GROUND, W, H], fill=COL['floor'])
    for y in range(GROUND, GROUND + 120, 4):  # floor fades into the dark
        a = 1 - (y - GROUND) / 120
        v = int(20 + 14 * a)
        d.rectangle([0, y, W, y + 4], fill=(v, v, v + 3))
    d.line([0, GROUND, W, GROUND], fill=COL['line'], width=3)
    rnd = random.Random(seed)
    for _ in range(70):  # faint dust in the air
        x, y = rnd.randrange(W), rnd.randrange(180, GROUND - 40)
        v = rnd.randrange(22, 40)
        d.ellipse([x, y, x + 2, y + 2], fill=(v, v, v))
    if kind == 'houses':
        for x0, x1 in ((60, 520), (560, 1020)):
            house(d, x0, x1)
    if kind == 'street':
        d.line([920, 560, 920, GROUND], fill=(70, 70, 76), width=9)  # lamp post
        d.line([920, 560, 880, 548], fill=(70, 70, 76), width=9)
        d.rounded_rectangle([846, 540, 892, 560], 6, fill=(96, 96, 104))
    return img


def house(d, x0, x1):
    top = GROUND - 470
    c = (88, 88, 96)
    d.rectangle([x0, top, x1, GROUND], outline=c, width=6)
    mid = (x0 + x1) // 2
    d.polygon([(x0 - 26, top + 3), (mid, top - 120), (x1 + 26, top + 3)], outline=c, width=6)
    d.line([x0 - 26, top + 3, x1 + 26, top + 3], fill=c, width=6)
    d.rectangle([x0 + 6, top + 6, x1 - 6, GROUND - 3], fill=(16, 16, 19))
    wx = x0 + 40
    d.rectangle([wx, top + 70, wx + 90, top + 160], outline=(70, 70, 78), width=5)
    d.line([wx + 45, top + 70, wx + 45, top + 160], fill=(70, 70, 78), width=4)
    d.line([wx, top + 115, wx + 90, top + 115], fill=(70, 70, 78), width=4)
    d.line([mid, top + 6, mid, top + 40], fill=(70, 70, 78), width=3)  # ceiling bulb cord


# ------------------------------------------------------------------ lights
def _cone(apex, half_top, half_bottom, bottom_y, color, blur=38, strength=0.55, pool=True):
    m = Image.new('L', (W // 2, H // 2), 0)
    d = ImageDraw.Draw(m)
    ax, ay = apex[0] / 2, apex[1] / 2
    by = bottom_y / 2
    d.polygon([(ax - half_top / 2, ay), (ax + half_top / 2, ay), (ax + half_bottom / 2, by), (ax - half_bottom / 2, by)], fill=255)
    if pool:
        d.ellipse([ax - half_bottom / 1.6, by - 22, ax + half_bottom / 1.6, by + 26], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(blur / 2))
    grad = Image.linear_gradient('L').resize((W // 2, H // 2))  # dimmer near the apex? no: brighter at top
    grad = ImageChops.invert(grad).point(lambda v: int(120 + v * 135 / 255))
    m = ImageChops.multiply(m, grad).resize((W, H), Image.BILINEAR)
    r, g, b = rgb(color)
    s = strength
    return Image.merge('RGB', [m.point(lambda v, c=c: int(v * c / 255 * s)) for c in (r, g, b)])


def _glow(x, y, r, color, strength=0.9):
    m = Image.new('L', (W // 2, H // 2), 0)
    ImageDraw.Draw(m).ellipse([x / 2 - r / 2, y / 2 - r / 2, x / 2 + r / 2, y / 2 + r / 2], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(r / 3)).resize((W, H), Image.BILINEAR)
    cr, cg, cb = rgb(color)
    return Image.merge('RGB', [m.point(lambda v, c=c: int(v * c / 255 * strength)) for c in (cr, cg, cb)])


class Lights:
    """Pre-built light layers; each frame adds them with a 0-1 intensity."""

    def __init__(self, kind):
        L = {}
        if kind == 'street':
            L['lamp'] = ImageChops.add(_cone((868, 560), 30, 430, GROUND, (255, 214, 150), strength=0.36), _glow(868, 556, 80, (255, 230, 180), 0.8))
            L['disco'] = None  # built below as three colours
            L['spot'] = _cone((300, 300), 24, 520, GROUND, (220, 220, 235), strength=0.42)
            L['spotR'] = _cone((760, 300), 24, 520, GROUND, (220, 220, 235), strength=0.42)
        elif kind == 'houses':
            L['spotL'] = _cone((290, GROUND - 430), 20, 380, GROUND, (255, 222, 170), strength=0.5)
            L['spotR'] = _cone((790, GROUND - 430), 20, 380, GROUND, (255, 222, 170), strength=0.5)
        else:
            L['spot'] = _cone((470, 300), 24, 560, GROUND, (235, 225, 205), strength=0.32)
        # party lights: three tinted beams from one point (left side)
        apex = (250, 330) if kind != 'houses' else (290, GROUND - 430)
        disco = []
        for col, dx in (((230, 70, 170), -230), ((245, 210, 70), 0), ((70, 200, 230), 230)):
            m = Image.new('L', (W // 2, H // 2), 0)
            d = ImageDraw.Draw(m)
            ax, ay = apex[0] / 2, apex[1] / 2
            bx = ax + dx / 2
            d.polygon([(ax - 6, ay), (ax + 6, ay), (bx + 70, GROUND / 2), (bx - 70, GROUND / 2)], fill=255)
            m = m.filter(ImageFilter.GaussianBlur(16)).resize((W, H), Image.BILINEAR)
            disco.append(Image.merge('RGB', [m.point(lambda v, c=c: int(v * c / 255 * 0.42)) for c in col]))
        L['disco'] = disco
        L['moon'] = _glow(170, 300, 110, (190, 190, 225), 0.45)
        self.L = L
        self.cache = {}

    def _scaled(self, key, layer, v):
        q = round(v * 20) / 20
        ck = (key, q)
        if ck not in self.cache:
            self.cache[ck] = layer.point(lambda p: int(p * q))
        return self.cache[ck]

    def apply(self, img, levels, t):
        for k, v in levels.items():
            if v <= 0.02 or k not in self.L:
                continue
            if k == 'disco':
                for i, lay in enumerate(self.L['disco']):
                    pulse = 0.55 + 0.45 * math.sin(t * 3.1 + i * 2.1)
                    img = ImageChops.add(img, self._scaled(('disco', i), lay, v * pulse))
            else:
                img = ImageChops.add(img, self._scaled(k, self.L[k], min(1, v)))
        return img


# ------------------------------------------------------------------ pen (2x layer)
class Pen:
    def __init__(self):
        self.img = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)

    def line(self, pts, col, w, alpha=255):
        c = rgb(col) + (alpha,)
        p = [(x * K, y * K) for x, y in pts]
        self.d.line(p, fill=c, width=int(w * K), joint='curve')
        r = w * K / 2
        for x, y in (p[0], p[-1]):
            self.d.ellipse([x - r, y - r, x + r, y + r], fill=c)

    def circle(self, x, y, r, fill=None, outline=None, w=0, alpha=255):
        f = rgb(fill) + (alpha,) if fill else None
        o = rgb(outline) + (alpha,) if outline else None
        self.d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=f, outline=o, width=int(w * K))

    def ellipse(self, box, fill=None, outline=None, w=0, alpha=255):
        f = rgb(fill) + (alpha,) if fill else None
        o = rgb(outline) + (alpha,) if outline else None
        self.d.ellipse([v * K for v in box], fill=f, outline=o, width=int(w * K))

    def poly(self, pts, fill=None, outline=None, w=0, alpha=255):
        f = rgb(fill) + (alpha,) if fill else None
        o = rgb(outline) + (alpha,) if outline else None
        self.d.polygon([(x * K, y * K) for x, y in pts], fill=f, outline=o, width=int(w * K))

    def rect(self, box, fill=None, outline=None, w=0, r=0, alpha=255):
        f = rgb(fill) + (alpha,) if fill else None
        o = rgb(outline) + (alpha,) if outline else None
        self.d.rounded_rectangle([v * K for v in box], int(r * K), fill=f, outline=o, width=int(w * K))

    def text(self, xy, s, f, col, anchor='mm', alpha=255, spacing=0):
        x, y = xy
        if spacing:
            total = sum(f.getlength(ch) for ch in s) + spacing * K * (len(s) - 1)
            cx = x * K - total / 2 if anchor[0] == 'm' else x * K
            for ch in s:
                self.d.text((cx, y * K), ch, font=f, fill=rgb(col) + (alpha,), anchor='l' + anchor[1])
                cx += f.getlength(ch) + spacing * K
            return
        self.d.text((x * K, y * K), s, font=f, fill=rgb(col) + (alpha,), anchor=anchor)

    def done(self):
        return self.img.reduce(K)


# ------------------------------------------------------------------ stickman
#  joints relative to the feet point (0, 0); y up is negative. 'a' = arm facing the
#  direction of the person, 'b' = the other arm. Same for legs.
POSES = {
    'stand': {'hip': (0, -112), 'neck': (0, -198), 'head': (0, -232), 'ae': (14, -156), 'ah': (18, -112), 'be': (-14, -156), 'bh': (-18, -112), 'ak': (9, -56), 'af': (16, 0), 'bk': (-9, -56), 'bf': (-16, 0)},
    'give': {'hip': (0, -112), 'neck': (2, -198), 'head': (4, -232), 'ae': (36, -170), 'ah': (72, -160), 'be': (-14, -156), 'bh': (-18, -112), 'ak': (9, -56), 'af': (16, 0), 'bk': (-9, -56), 'bf': (-16, 0)},
    'toss': {'hip': (0, -112), 'neck': (4, -198), 'head': (8, -232), 'ae': (30, -236), 'ah': (46, -282), 'be': (-24, -166), 'bh': (-44, -138), 'ak': (12, -56), 'af': (20, 0), 'bk': (-8, -56), 'bf': (-16, 0)},
    'dance_a': {'hip': (-6, -108), 'neck': (4, -194), 'head': (8, -228), 'ae': (34, -230), 'ah': (40, -278), 'be': (-34, -170), 'bh': (-58, -196), 'ak': (14, -58), 'af': (22, 0), 'bk': (-18, -50), 'bf': (-16, 0)},
    'dance_b': {'hip': (6, -108), 'neck': (-4, -194), 'head': (-8, -228), 'ae': (34, -170), 'ah': (58, -196), 'be': (-34, -230), 'bh': (-40, -278), 'ak': (18, -50), 'af': (16, 0), 'bk': (-14, -58), 'bf': (-22, 0)},
    'plant': {'hip': (-6, -66), 'neck': (30, -140), 'head': (48, -168), 'ae': (52, -96), 'ah': (70, -40), 'be': (22, -100), 'bh': (30, -60), 'ak': (34, -54), 'af': (26, 0), 'bk': (-26, -36), 'bf': (-36, 0)},
    'tend': {'hip': (0, -112), 'neck': (10, -196), 'head': (18, -228), 'ae': (40, -150), 'ah': (74, -128), 'be': (16, -150), 'bh': (40, -122), 'ak': (9, -56), 'af': (16, 0), 'bk': (-9, -56), 'bf': (-16, 0)},
    'sad': {'hip': (0, -108), 'neck': (8, -186), 'head': (24, -210), 'ae': (12, -146), 'ah': (14, -100), 'be': (-4, -146), 'bh': (-8, -100), 'ak': (12, -54), 'af': (16, 0), 'bk': (-6, -54), 'bf': (-16, 0)},
    'cheer': {'hip': (0, -112), 'neck': (0, -198), 'head': (0, -232), 'ae': (34, -238), 'ah': (54, -280), 'be': (-34, -238), 'bh': (-54, -280), 'ak': (9, -56), 'af': (16, 0), 'bk': (-9, -56), 'bf': (-16, 0)},
    'think': {'hip': (0, -112), 'neck': (0, -198), 'head': (2, -232), 'ae': (30, -150), 'ah': (14, -212), 'be': (-16, -154), 'bh': (8, -140), 'ak': (9, -56), 'af': (16, 0), 'bk': (-9, -56), 'bf': (-16, 0)},
    'phone': {'hip': (0, -62), 'neck': (8, -144), 'head': (22, -170), 'ae': (36, -96), 'ah': (52, -130), 'be': (18, -100), 'bh': (46, -128), 'ak': (60, -70), 'af': (88, -10), 'bk': (54, -62), 'bf': (78, 0)},
    'beg': {'hip': (0, -104), 'neck': (14, -184), 'head': (30, -206), 'ae': (40, -142), 'ah': (74, -138), 'be': (0, -146), 'bh': (-4, -100), 'ak': (14, -52), 'af': (18, 0), 'bk': (-4, -54), 'bf': (-16, 0)},
    'walk_a': {'hip': (0, -110), 'neck': (6, -196), 'head': (10, -230), 'ae': (-10, -156), 'ah': (-24, -112), 'be': (24, -154), 'bh': (40, -116), 'ak': (22, -58), 'af': (34, 0), 'bk': (-12, -54), 'bf': (-30, 0)},
    'walk_b': {'hip': (0, -110), 'neck': (6, -196), 'head': (10, -230), 'ae': (24, -154), 'ah': (40, -116), 'be': (-10, -156), 'bh': (-24, -112), 'ak': (-12, -54), 'af': (-30, 0), 'bk': (22, -58), 'bf': (34, 0)},
    'carry': {'hip': (0, -112), 'neck': (0, -198), 'head': (0, -232), 'ae': (30, -164), 'ah': (44, -192), 'be': (24, -164), 'bh': (36, -192), 'ak': (9, -56), 'af': (16, 0), 'bk': (-9, -56), 'bf': (-16, 0)},
}
JOINTS = list(POSES['stand'].keys())
ANIM = {'dance': ('dance_a', 'dance_b', 2.2), 'walk': ('walk_a', 'walk_b', 3.0)}


def pose_at(name, t):
    if name in ANIM:
        a, b, hz = ANIM[name]
        u = 0.5 + 0.5 * math.sin(t * hz * math.pi)
        return blend(POSES[a], POSES[b], u)
    return POSES.get(name, POSES['stand'])


def blend(p, q, u):
    return {j: (lerp(p[j][0], q[j][0], u), lerp(p[j][1], q[j][1], u)) for j in JOINTS}


def stickman(pen, x, pose, face=1, tone='white', scale=1.0, alpha=255, bob=0.0, head_r=31):
    col = rgb(tone)
    w = 16 * scale
    P = {j: (x + v[0] * face * scale, GROUND + (v[1] + (bob if j in ('neck', 'head', 'ae', 'be', 'ah', 'bh') else 0)) * scale) for j, v in pose.items()}
    pen.ellipse([x - 40 * scale, GROUND - 6, x + 40 * scale, GROUND + 8], fill=(0, 0, 0), alpha=int(110 * alpha / 255))
    for a, b, c in (('neck', 'be', 'bh'), ('hip', 'bk', 'bf')):  # back limbs slightly darker
        pen.line([P[a], P[b], P[c]], tuple(int(v * 0.82) for v in col), w, alpha)
    pen.line([P['neck'], P['hip']], col, w * 1.05, alpha)
    for a, b, c in (('hip', 'ak', 'af'), ('neck', 'ae', 'ah')):
        pen.line([P[a], P[b], P[c]], col, w, alpha)
    hx, hy = P['head']
    pen.circle(hx, hy, head_r * scale, fill=col, alpha=alpha)
    return P


def lying(pen, x, y, tone='white', face=1):
    """A person relaxing on their back (used in the hammock)."""
    col = rgb(tone)
    pts = {'head': (x - 86 * face, y - 30), 'neck': (x - 54 * face, y - 12), 'hip': (x + 26 * face, y - 4),
           'k': (x + 70 * face, y - 34), 'f': (x + 118 * face, y - 20), 'e': (x - 20 * face, y - 52), 'h': (x - 58 * face, y - 62)}
    pen.line([pts['neck'], pts['hip']], col, 16)
    pen.line([pts['hip'], pts['k'], pts['f']], col, 16)
    pen.line([pts['neck'], pts['e'], pts['h']], col, 16)
    pen.circle(*pts['head'], 30, fill=col)


# ------------------------------------------------------------------ props
def coin_icon(pen, x, y, r=13, alpha=255, spin=0.0):
    sx = max(0.18, abs(math.cos(spin)))
    pen.ellipse([x - r * sx, y - r, x + r * sx, y + r], fill='gold', outline='gold2', w=3, alpha=alpha)
    if sx > 0.5:
        pen.ellipse([x - r * sx * 0.45, y - r * 0.45, x + r * sx * 0.45, y + r * 0.45], outline='gold2', w=2, alpha=alpha)


def pot(pen, x):
    pen.poly([(x - 46, GROUND - 70), (x + 46, GROUND - 70), (x + 34, GROUND), (x - 34, GROUND)], fill='pot', outline=(110, 52, 32), w=3)
    pen.rect([x - 52, GROUND - 82, x + 52, GROUND - 66], fill=(186, 96, 60), r=4)


def tree(pen, x, s, fruit=0, t=0.0):
    pot(pen, x)
    top = GROUND - 82
    if s < 0.12:  # sprout
        h = 20 + 200 * s
        pen.line([(x, top), (x, top - h)], 'green', 6)
        pen.ellipse([x - 30, top - h - 10, x, top - h + 8], fill='green')
        pen.ellipse([x, top - h - 16, x + 32, top - h + 4], fill='green')
        return
    h = 90 + 400 * s
    pen.line([(x, top), (x, top - h)], (92, 62, 40), 10 + 8 * s)
    R = 60 + 115 * s
    cy = top - h - R * 0.35
    sway = math.sin(t * 1.3) * 4
    blobs = [(-0.75, 0.15, 0.62), (0.75, 0.15, 0.62), (0, -0.35, 0.78), (-0.4, -0.05, 0.7), (0.4, -0.05, 0.7), (0, 0.25, 0.7)]
    for bx, by, br in blobs:
        pen.circle(x + bx * R + sway, cy + by * R, br * R + 5, fill='green2')
    for bx, by, br in blobs:
        pen.circle(x + bx * R + sway, cy + by * R, br * R, fill='green')
    rnd = random.Random(42)
    for i in range(int(fruit)):
        a = rnd.uniform(0, 2 * math.pi)
        d = rnd.uniform(0.15, 0.85)
        coin_icon(pen, x + math.cos(a) * R * d * 1.05 + sway, cy + math.sin(a) * R * d * 0.7, 11 + 3 * s, spin=t * 2 + i)
    return (x, cy, R)


def pile(pen, x, n, kind='coins'):
    n = int(n)
    if n <= 0:
        return
    if kind == 'bars' or n > 60:
        bars = max(1, n // 6) if kind != 'bars' else n
        row, y = 0, GROUND
        left = bars
        while left > 0:
            k = min(left, max(1, 5 - row))
            for i in range(k):
                bx = x - (k - 1) * 30 + i * 60
                pen.poly([(bx - 26, y), (bx + 26, y), (bx + 18, y - 22), (bx - 18, y - 22)], fill='gold', outline='gold2', w=3)
            left -= k
            row += 1
            y -= 22
        return
    rnd = random.Random(7)
    row, y, placed = 0, GROUND - 8, 0
    width = 8
    while placed < n:
        k = max(1, width - row)
        for i in range(k):
            if placed >= n:
                break
            cx = x + (i - (k - 1) / 2) * 24 + rnd.uniform(-3, 3)
            pen.ellipse([cx - 13, y - 7, cx + 13, y + 7], fill='gold', outline='gold2', w=2)
            placed += 1
        row += 1
        y -= 11


def debt_bag(pen, x, s, font_fn):
    if s <= 0.03:
        return
    r = 40 + 70 * s
    cy = GROUND - r * 0.92
    pen.ellipse([x - r, cy - r * 0.9, x + r, cy + r * 0.92], fill='red', outline=(150, 30, 30), w=3)
    pen.poly([(x - r * 0.28, cy - r * 0.86), (x + r * 0.28, cy - r * 0.86), (x + r * 0.14, cy - r * 1.12), (x - r * 0.14, cy - r * 1.12)], fill=(180, 40, 40))
    pen.line([(x - r * 0.3, cy - r * 0.9), (x + r * 0.3, cy - r * 0.9)], (120, 24, 24), 5)
    pen.text((x, cy + 4), 'DEBT', font_fn('mono', int(10 + 22 * s) * K), 'white')


def jar(pen, x, fill):
    top, bot = GROUND - 150, GROUND
    pen.rect([x - 50, top + 10, x + 50, bot], outline=(160, 170, 180), w=4, r=14, fill=(30, 34, 40), alpha=160)
    h = (bot - top - 20) * max(0, min(1, fill))
    if h > 4:
        pen.rect([x - 44, bot - h - 4, x + 44, bot - 6], fill='gold', r=8)
    pen.rect([x - 40, top, x + 40, top + 14], fill=(110, 110, 120), r=4)


def tv(pen, x, t=0.0):
    pen.rect([x - 70, GROUND - 210, x + 70, GROUND - 120], fill=(26, 26, 30), outline=(110, 110, 118), w=4, r=6)
    hue = int(t * 2) % 3
    cols = [('blue', 'pink'), ('yellow', 'cyan'), ('pink', 'blue')][hue]
    pen.rect([x - 60, GROUND - 202, x, GROUND - 128], fill=cols[0], alpha=150)
    pen.rect([x, GROUND - 202, x + 60, GROUND - 128], fill=cols[1], alpha=150)
    pen.line([(x, GROUND - 120), (x, GROUND - 70)], (90, 90, 98), 6)
    pen.rect([x - 50, GROUND - 72, x + 50, GROUND - 60], fill=(70, 70, 78), r=3)


def car(pen, x, tone='gray'):
    c = rgb(tone)
    y = GROUND - 30
    pen.poly([(x - 120, y), (x - 112, y - 48), (x - 60, y - 52), (x - 32, y - 92), (x + 50, y - 92), (x + 84, y - 52), (x + 124, y - 44), (x + 126, y)], fill=c)
    pen.poly([(x - 22, y - 84), (x + 10, y - 84), (x + 10, y - 56), (x - 46, y - 56)], fill=(40, 46, 56))
    pen.poly([(x + 18, y - 84), (x + 44, y - 84), (x + 70, y - 56), (x + 18, y - 56)], fill=(40, 46, 56))
    for wx in (x - 70, x + 74):
        pen.circle(wx, y + 2, 26, fill=(30, 30, 34))
        pen.circle(wx, y + 2, 11, fill=(120, 120, 128))


def bills(pen, x, n, font_fn):
    for i in range(int(n)):
        bx = x - 30 + i * 14
        by = GROUND - 340 - i * 10
        pen.rect([bx, by, bx + 82, by + 104], fill='paper', outline=(180, 176, 166), w=2, r=4)
        for k in range(4):
            pen.line([(bx + 12, by + 26 + k * 18), (bx + 70, by + 26 + k * 18)], 'red' if k == 0 else (170, 166, 156), 4)
    if n >= 1:
        pen.text((x + 10 + (int(n) - 1) * 7, GROUND - 356 - (int(n) - 1) * 10), 'BILLS', font_fn('mono', 15 * K), 'red')


def bags(pen, x, n):
    cols = ['pink', 'blue', 'yellow', 'cyan']
    for i in range(int(n)):
        bx = x + (i - (n - 1) / 2) * 56
        c = cols[i % 4]
        pen.rect([bx - 24, GROUND - 76, bx + 24, GROUND], fill=c, r=4)
        pen.line([(bx - 12, GROUND - 76), (bx - 12, GROUND - 98), (bx + 12, GROUND - 98), (bx + 12, GROUND - 76)], c, 4)


def hammock(pen, x0, x1, tone='white', face=1):
    y = GROUND - 120
    pen.line([(x1, GROUND), (x1, y - 60)], (92, 62, 40), 12)  # a post on the far side
    pts = [(x0, y - 50)] + [(x0 + (x1 - x0) * u, y + 40 * math.sin(math.pi * u)) for u in (0.2, 0.4, 0.6, 0.8)] + [(x1, y - 50)]
    pen.line(pts, (210, 196, 160), 8)
    lying(pen, (x0 + x1) / 2, y + 28, tone, face)


def cloud(pen, x, y, s=1.0, alpha=255):
    c = (52, 52, 60)
    for dx, dy, r in ((-120, 10, 70), (-40, -30, 90), (60, -10, 80), (140, 20, 60), (0, 30, 80)):
        pen.circle(x + dx * s, y + dy * s, r * s, fill=c, alpha=alpha)


def rain(pen, x0, x1, y0, t, alpha=200):
    rnd = random.Random(5)
    for i in range(70):
        rx = rnd.uniform(x0, x1)
        speed = rnd.uniform(900, 1300)
        ry = y0 + ((rnd.uniform(0, 900) + t * speed) % (GROUND - y0))
        pen.line([(rx, ry), (rx - 6, ry + 34)], (150, 160, 180), 2.2, alpha)


def sign(pen, x, text, font_fn, col='white'):
    if not text:
        return
    f = font_fn('mono', 20 * K)
    w = f.getlength(text) / K + 36
    pen.rect([x - w / 2, GROUND + 52, x + w / 2, GROUND + 92], outline=col, w=3, r=8, fill=(14, 14, 16))
    pen.text((x, GROUND + 72), text, f, col)


def sparkle(pen, x, y, u):
    a = int(255 * (1 - u))
    for k in range(6):
        ang = k * math.pi / 3
        r0, r1 = 8 + 30 * u, 16 + 46 * u
        pen.line([(x + math.cos(ang) * r0, y + math.sin(ang) * r0), (x + math.cos(ang) * r1, y + math.sin(ang) * r1)], 'yellow', 4, a)
