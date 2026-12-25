"""Turns a finished video into what a reviewer can read: a sheet of stills plus an edit list.
Usage: python3 prep.py <video.mp4> <outdir> [--srt subtitles.srt] [--cues cues.json]
With --cues (our own films) each row is one shot; without it, cuts are found in the picture."""
import argparse, json, os, re, subprocess
from PIL import Image, ImageDraw
p = argparse.ArgumentParser(); p.add_argument('video'); p.add_argument('out'); p.add_argument('--srt'); p.add_argument('--cues'); a = p.parse_args()
os.makedirs(a.out + '/sheets', exist_ok=True)
dur, w, h = 0, 0, 0
j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,avg_frame_rate:format=duration', '-of', 'json', a.video], capture_output=True, text=True, check=True).stdout)
dur = float(j['format']['duration']); w, h = j['streams'][0]['width'], j['streams'][0]['height']
if a.cues:
    c = json.load(open(a.cues)); shots = [tuple(s) for s in c['shots']]; cues = c['cues']
else:
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.video, '-vf', "scale=320:-2,select='gt(scene,0.25)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    t = [0.0] + [float(x) for x in re.findall(r'pts_time:([\d.]+)', r)] + [dur]; shots = [(x, y) for x, y in zip(t, t[1:]) if y - x > .15]; cues = []
H = 270 if w >= h else 480; W = round(H * w / h)
fmt = lambda t: f'{int(t // 60)}:{t % 60:05.2f}'
jobs = [(i, s + (e - s) * k) for i, (s, e) in enumerate(shots) for k in (.08, .36, .64, .93)]
# one pass through the film: far faster than a seek per still
num, den = map(int, j['streams'][0]['avg_frame_rate'].split('/')); fps = num / den
want = [int(min(t, dur - .15) * fps) for _, t in jobs]; uniq = sorted(set(want)); got = {}
sel = '+'.join(f'eq(n,{n})' for n in uniq)
open(a.out + '/select.txt', 'w').write(f"select='{sel}',scale={W}:{H}:flags=fast_bilinear")
r = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', a.video, '-filter_script:v', a.out + '/select.txt', '-fps_mode', 'passthrough', '-an', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
for n in uniq:
    b = r.stdout.read(W * H * 3)
    if len(b) == W * H * 3: got[n] = Image.frombytes('RGB', (W, H), b)
r.wait(); missing = [n for n in uniq if n not in got]
if missing: print('WARNING:', len(missing), 'stills could not be read, shown in red')
ims = [got.get(n) or Image.new('RGB', (W, H), 'red') for n in want]
per = 6 if w >= h else 3
for n0 in range(0, len(shots), per):
    o = Image.new('RGB', (4 * W, per * (H + 20)), 'black'); d = ImageDraw.Draw(o)
    for n in range(n0 * 4, min(len(jobs), (n0 + per) * 4)):
        x, y = (n % 4) * W, (n // 4 - n0) * (H + 20); o.paste(ims[n], (x, y + 20)); d.text((x + 6, y + 4), f'shot {jobs[n][0]}  {fmt(jobs[n][1])}', fill='yellow')
    o.save(f'{a.out}/sheets/shots_{n0:03d}.jpg', quality=88)
with open(a.out + '/edit_list.txt', 'w') as f:
    L = [e - s for s, e in shots]; f.write(f'{fmt(dur)} long, {len(shots)} shots, average {sum(L) / len(L):.2f} s, longest {max(L):.2f} s\n\nSHOTS: index start end length\n')
    for i, (s, e) in enumerate(shots): f.write(f'{i} {fmt(s)} {fmt(e)} {e - s:.2f}s\n')
    if a.srt: f.write('\nNARRATION (captions)\n' + open(a.srt).read())
    if cues: f.write('\nSOUND CUES: time name gain\n' + ''.join(f"{fmt(q['t'])} {q['name']} {q.get('gain')}\n" for q in cues))
print(open(a.out + '/edit_list.txt').readline().strip(), '->', a.out)
