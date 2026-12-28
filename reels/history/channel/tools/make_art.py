# Channel art from the layers: python3 tools/make_art.py <layers dir>. Writes profile_picture.png, banner.png, watermark.png and preview.png
import sys, math
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1]; FONT = '../../../.claude/skills/stick-figure/engine/core/fonts/Poppins-Bold.ttf'; INK = (27, 20, 32)
L = lambda n: Image.open(f'{D}/{n}.png').convert('RGBA')
def rays(w, h, cx, cy, a, b, n=22):
    im = Image.new('RGB', (w, h), a); d = ImageDraw.Draw(im); R = 2 * max(w, h)
    for i in range(n): t = 2 * math.pi * i / n; u = t + math.pi / n; d.polygon([(cx, cy), (cx + R * math.cos(t), cy + R * math.sin(t)), (cx + R * math.cos(u), cy + R * math.sin(u))], fill=b)
    return im
def put(im, lay, cx, top, h):   # lay scaled to height h, centred on cx; the drawn part starts at top
    q = lay.crop(lay.getbbox()); w = round(q.width * h / q.height); q = q.resize((w, round(h)), Image.LANCZOS); im.paste(q, (round(cx - w / 2), round(top)), q)
def text(d, xy, s, size, col, st): d.text(xy, s, font=ImageFont.truetype(FONT, size), fill=col, stroke_width=st, stroke_fill=INK, anchor='ls')
# profile picture: Bix's head, curl and scarf inside the circle YouTube cuts
p = rays(1600, 1600, 800, 860, (255, 92, 60), (247, 78, 47)); b = L('bix_happy'); b = b.crop((0, 0, 1400, 1750)); put(p, b, 780, 95, 1660); p.resize((800, 800), Image.LANCZOS).save('profile_picture.png')
m = Image.new('L', (1600, 1600), 0); ImageDraw.Draw(m).ellipse((8, 8, 1592, 1592), fill=255); r = p.convert('RGBA'); r.putalpha(m); r.resize((300, 300), Image.LANCZOS).save('watermark.png')
# banner: 2560x1440 for TV; phones see only the middle 1546x423 (x 507-2053, y 508-931)
S = 2; W, H = 2560 * S, 1440 * S; im = rays(W, H, W // 2, 1000 * S, (25, 92, 100), (21, 82, 91), 30)
for n, cx, top, h in [('lady', 2150, 530, 978), ('cow', 285, 440, 1230), ('stamp', 2400, 540, 1150)]: put(im, L(n), cx * S, top * S, h * S)
put(im, L('bix_happy'), 725 * S, 516 * S, 990 * S)
d = ImageDraw.Draw(im); text(d, (945 * S, 762 * S), 'BIX', 215 * S, '#ffc21a', 13 * S); text(d, (945 * S, 0), '', 10, '#fff', 0)
x = 945 * S + d.textlength('BIX', font=ImageFont.truetype(FONT, 215 * S)) + 34 * S; text(d, (x, 670 * S), 'BACK', 112 * S, '#ffffff', 10 * S); text(d, (x, 770 * S), 'THEN', 112 * S, '#ffffff', 10 * S)
text(d, (950 * S, 868 * S), 'How ordinary people really lived', 55 * S, '#ffe9b0', 6 * S)
im = im.resize((2560, 1440), Image.LANCZOS); im.save('banner.png', optimize=True)
# preview: TV, computer strip, phone, and the picture as a small circle
o = Image.new('RGB', (1500, 1330), (250, 250, 250)); o.paste(im.resize((1100, 619)), (20, 20)); o.paste(im.crop((0, 508, 2560, 931)).resize((1460, 241)), (20, 660)); o.paste(im.crop((507, 508, 2053, 931)).resize((760, 208)), (20, 925))
w = Image.open('watermark.png'); x = 830
for s in (300, 176, 98, 48): q = w.resize((s, s), Image.LANCZOS); o.paste(q, (x, 925), q); x += s + 14
o.save(f'{D}/../preview.png'); import os; print({f: os.path.getsize(f) for f in ('profile_picture.png', 'banner.png', 'watermark.png')})
