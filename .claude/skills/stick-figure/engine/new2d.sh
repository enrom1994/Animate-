#!/usr/bin/env bash
# new2d.sh <film_dir> [9:16|16:9]: start a 2D film on the shared core engine.
# The film keeps only its own shots.js (and any set files it adds); the engine is loaded from core/, never copied.
set -e
FILM="$1"; FMT="${2:-9:16}"; [ -n "$FILM" ] || { echo "usage: new2d.sh <film_dir> [9:16|16:9]"; exit 2; }
CORE="$(cd "$(dirname "$0")/core" && pwd)"
mkdir -p "$FILM/web"; WEB="$(cd "$FILM/web" && pwd)"
REL=$(python3 -c 'import os,sys; print(os.path.relpath(sys.argv[1], sys.argv[2]))' "$CORE" "$WEB")
[ "$FMT" = "16:9" ] && echo "window.FORMAT = '16:9';" > "$WEB/format.js" || : > "$WEB/format.js"
[ -f "$WEB/words.js" ] || echo "const WORDS = [];" > "$WEB/words.js"
cat > "$WEB/index.html" <<HTML
<!doctype html><html><head><meta charset="utf-8">
<style>@font-face{font-family:Poppins;font-weight:700;src:url($REL/fonts/Poppins-Bold.ttf)} @font-face{font-family:Lora;font-weight:400 700;src:url($REL/fonts/Lora-Variable.ttf)} body{margin:0;background:#000}</style></head><body>
<canvas id="c"></canvas>
<script src="format.js"></script><script src="$REL/lib.js"></script><script src="$REL/rig.js"></script><script src="$REL/tl.js"></script><script src="$REL/fx.js"></script><script src="$REL/warmth.js"></script>
<script src="words.js"></script><!-- film set files go here --><script src="shots.js"></script>
<script src="$REL/main.js"></script><script src="$REL/probe2d.js"></script>
</body></html>
HTML
[ -f "$WEB/shots.js" ] || cat > "$WEB/shots.js" <<'JS'
// shots for this film: see core/README.md for actors, poses, moods and the camera
const FLOOR = 1380;
const hero = actor({ name: 'hero', style: 'classic', s: 520, x: 300, y: FLOOR, cols: ['#3d7be8', '#3d7be8'] });
hero.pose(0, 'stand').pose(.6, 'wave').face(.6, 'happy');
const cam = camera([[0, { x: 540, y: 1000, z: 1 }], [2, { x: 420, y: 1000, z: 1.3 }]]);
const SHOTS = [{ start: 0, end: 2, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  cam.apply(ctx, t); ctx.fillStyle = '#f3e2c4'; ctx.fillRect(-2000, -2000, 5080, 4000); ctx.fillStyle = '#c99a6b'; ctx.fillRect(-2000, FLOOR, 5080, 2000);
  hero.draw(ctx, t);
} }];
JS
echo "film ready: $FILM (core at $REL)"
