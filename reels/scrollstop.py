#!/usr/bin/env python3
"""scrollstop.py - the scroll-stop gate for a finished Short. Checks the rules in reels/SCROLL_STOP.md that can be measured.

Usage:  python3 reels/scrollstop.py <film dir> [video.mp4]
        (the video defaults to the newest .mp4 in the film dir whose name does not start with "test")

Reads <film>/shots.json (from `render2d.mjs <page> shots`, with each shot's meta), <film>/timing.json, <film>/words.json and the video.
Shot meta the director sets in the page (window.SHOTMETA[i]):
  stake: true    the thing at stake is on screen in this shot (the chicken, the money, the danger)
  kind: 'wide' | 'establish' | 'aerial' | 'map'    a shot that shows the place rather than the stake
  change: true   something inside the shot changes (a count, a fill, a reveal), so it may run past the shot ceiling
Writes <film>/scroll_report.txt. Exit 0 on pass, 1 when any check FAILs. WARN lines are judged by eye and answered in the report.
"""
import json, math, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '.claude', 'skills', 'motionmaxxing', 'scripts'))
import look  # noqa: E402  (audio onsets, the same detector the second audit uses)

W, H = 96, 170          # analysis frame (9:16)
LIMITS = dict(first_cut=2.5, stake_by=3.0, no_wide_before=10.0, hook_max=5.5, hook_gap=0.6, avg_shot=3.0, shot_max=5.0,
              shot_max_change=7.0, open_motion=5.0, still_win=1.2, still_eps=1.2, cut_sync=0.35, sync_tol=0.08,
              lufs=(-15.0, -13.0), true_peak=-1.0, loop_warn=0.55)


def frames(video, fps=30):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'fps={fps},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                       capture_output=True, check=True)
    n = W * H
    return [r.stdout[i:i + n] for i in range(0, len(r.stdout) - n + 1, n)]


def diff(a, b):
    return sum(abs(x - y) for x, y in zip(a[::3], b[::3])) / (len(a[::3]))


def stats(f):
    v = f[::2]; m = sum(v) / len(v)
    return m, math.sqrt(sum((x - m) ** 2 for x in v) / len(v))


def corr(a, b):
    a, b = a[::2], b[::2]; ma, mb = sum(a) / len(a), sum(b) / len(b)
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    den = math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) or 1
    return num / den


def loudness(video):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    I = P = None
    for line in r.stderr.splitlines()[::-1]:
        s = line.strip()
        if I is None and s.startswith('I:') and 'LUFS' in s: I = float(s.split()[1])
        if P is None and s.startswith('Peak:') and 'dBFS' in s: P = float(s.split()[1])
    return I, P


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    film = sys.argv[1].rstrip('/')
    video = sys.argv[2] if len(sys.argv) > 2 else max((os.path.join(film, f) for f in os.listdir(film) if f.endswith('.mp4') and not f.startswith('test')),
                                                       key=os.path.getmtime, default=None)
    if not video: print('no video found'); sys.exit(2)
    sh = json.load(open(f'{film}/shots.json')); shots, meta = sh['shots'], sh.get('meta') or [{}] * len(sh['shots'])
    meta = [m or {} for m in meta] + [{}] * (len(shots) - len(meta))
    timing = json.load(open(f'{film}/timing.json'))['items']; words = json.load(open(f'{film}/words.json'))
    out, fails = [], 0

    def rep(ok, code, msg, warn=False):
        nonlocal fails
        tag = 'PASS' if ok else ('WARN' if warn else 'FAIL')
        fails += (not ok and not warn); out.append(f'{tag:4}  {code:13} {msg}')

    if not sh.get('meta'): rep(False, 'META', 'shots.json has no shot meta: re-run render2d <page> shots (stake/kind tags are needed)')
    # 1. the first frame
    rep(bool(meta[0].get('stake')), 'FRAME0-STAKE', 'the thing at stake is on screen at frame 0' if meta[0].get('stake') else
        'shot 1 is not tagged stake: frame 0 must show what the viewer could win or lose, not only the presenter')
    first_stake = next((shots[i][0] for i, m in enumerate(meta) if m.get('stake')), None)
    rep(first_stake is not None and first_stake <= LIMITS['stake_by'], 'STAKE-BY-3S', f'first stake shot at {first_stake} s (by {LIMITS["stake_by"]} s)')
    fj = json.load(open(f'{film}/film.json')) if os.path.exists(f'{film}/film.json') else {}
    if '/comedy/' in os.path.abspath(film) + '/' and fj.get('title_card'):   # comedy: a title card held from frame 0 (as its references do)
        rep(True, 'FRAME0-WORDS', f'title card on screen from frame 0: "{fj.get("title")}"')
    else:
        rep(bool(words) and words[0]['s'] <= 0.15, 'FRAME0-WORDS', f'first caption word at {words[0]["s"]:.2f} s (on frame 0 means by 0.15 s)')
    F = frames(video); fps = 30
    m0, s0 = stats(F[0])
    rep(m0 > 35 and s0 > 30, 'FRAME0-READS', f'frame 0 brightness {m0:.0f}, contrast {s0:.0f} (needs > 35 and > 30: not dark, not flat)')
    # 2. the hook
    hook_end = timing[0]['end']
    rep(hook_end <= LIMITS['hook_max'], 'HOOK-LENGTH', f'hook spoken 0-{hook_end:.2f} s (max {LIMITS["hook_max"]} s)')
    hw = [w for w in words if w['e'] <= hook_end + 0.05]
    gaps = [(a['e'], b['s'] - a['e']) for a, b in zip(hw, hw[1:]) if b['s'] - a['e'] > LIMITS['hook_gap']]
    rep(not gaps, 'HOOK-GAP', 'no silence over 0.6 s inside the hook' if not gaps else f'gaps inside the hook: {gaps}')
    span = timing[-1]['end'] - timing[0]['start']; wps = len(words) / max(1e-6, span)
    if '/comedy/' in os.path.abspath(film) + '/':   # gags breathe: the comedy references run 0 to 0.94 words a second (reels/comedy/ep01-knock/REFERENCES.md)
        rep(wps >= 0.9, 'WORD-RATE', f'{wps:.2f} words a second over the voiced span (comedy bar 0.9: its references run 0 to 0.94)')
    else:
        rep(wps >= 3.3, 'WORD-RATE', f'{wps:.2f} words a second over the voiced span (needs 3.3; the references run 3.6 to 4.6): raise the tempo in film.json or cut words')
    # 3. the first ten seconds
    rep(shots[0][1] <= LIMITS['first_cut'], 'FIRST-CUT', f'first cut at {shots[0][1]:.2f} s (by {LIMITS["first_cut"]} s)')
    wide = [(i + 1, round(a, 2)) for i, ((a, b), m) in enumerate(zip(shots, meta)) if a < LIMITS['no_wide_before'] and m.get('kind') in ('wide', 'establish', 'aerial', 'map')]
    rep(not wide, 'NO-ESTABLISH', 'no wide, establishing, aerial or map shot before 10 s' if not wide else f'shots showing the place before 10 s: {wide}')
    D = [diff(a, b) for a, b in zip(F, F[1:])]
    om = sum(D[:3 * fps]) / (3 * fps)
    rep(om >= LIMITS['open_motion'], 'OPEN-MOTION', f'mean frame change in the first 3 s: {om:.1f} (needs {LIMITS["open_motion"]})')
    # 4. pace and stillness through the whole film
    lens = [b - a for a, b in shots]; avg = sum(lens) / len(lens)
    rep(avg <= LIMITS['avg_shot'], 'SHOT-PACE', f'{len(shots)} shots, average {avg:.2f} s (max {LIMITS["avg_shot"]} s for a Short)')
    long_ = [(i + 1, round(l, 2)) for i, (l, m) in enumerate(zip(lens, meta)) if l > (LIMITS['shot_max_change'] if m.get('change') else LIMITS['shot_max'])]
    rep(not long_, 'SHOT-MAX', 'no shot over 5 s (7 s when something changes inside it)' if not long_ else f'shots too long: {long_}')
    win = int(LIMITS['still_win'] * fps); still = []
    i = 0
    while i + win <= len(D):
        if sum(D[i:i + win]) / win < LIMITS['still_eps']:
            still.append(round(i / fps, 1)); i += win
        else: i += 1
    rep(not still, 'NO-STILL', 'nothing freezes for 1.2 s' if not still else f'near-still 1.2 s stretches start at {still} (something must move: a face, a prop, the camera)')
    mm = sum(D) / len(D)
    rep(mm >= 4.4, 'MOTION', f'mean frame change over the film: {mm:.1f} (human-made films: median 6.8, low quartile 4.4)', warn=True)
    # 5. sound on the cuts
    cuts = [a for a, b in shots[1:]]
    au = look.audio_audit(video, len(F) / fps, cuts)
    on = (au or {}).get('onsets') or []
    hit = sum(1 for c in cuts if on and min(abs(o - c) for o in on) <= LIMITS['sync_tol'])
    rep(cuts and hit / len(cuts) >= LIMITS['cut_sync'], 'CUT-SYNC', f'{hit} of {len(cuts)} cuts have a sound onset within 80 ms ({100 * hit / max(1, len(cuts)):.0f} %, needs 35 %)')
    I, P = loudness(video)
    rep(I is not None and LIMITS['lufs'][0] <= I <= LIMITS['lufs'][1], 'LOUDNESS', f'{I} LUFS (target -14)')
    rep(P is not None and P <= LIMITS['true_peak'], 'TRUE-PEAK', f'{P} dBTP (max {LIMITS["true_peak"]})')
    # 6. the loop: the last frame should lead back into the first
    c = corr(F[-1], F[0])
    rep(c >= LIMITS['loop_warn'], 'LOOP', f'last frame vs first frame correlation {c:.2f} (a loop wants about {LIMITS["loop_warn"]} or more)', warn=True)

    head = f'scroll-stop gate: {film}  video {os.path.basename(video)}  ({len(F) / fps:.1f} s)'
    res = 'RESULT: ' + ('PASS' if not fails else f'FAIL ({fails})')
    txt = '\n'.join([head, *out, res])
    print(txt); open(f'{film}/scroll_report.txt', 'w').write(txt + '\n')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
