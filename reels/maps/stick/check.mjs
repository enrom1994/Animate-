// check.mjs: the layout gate for the stick-figure Shorts. Run before every full render:
//   GL=swiftshader node reels/maps/stick/check.mjs /maps/<film>/film.html [fps=4]
// It draws the film at <fps>, asks the page what it drew (stick/probe.js + the overlay boxes from overlay.js) and reports:
//   OFF-FRAME   a label, stamp, flag or caption cut by the frame edge, or a pointer line that points off the frame
//   ON-FACE     a label, stamp or flag over a character's head; a caption over a big head
//   OVERLAP     two overlay boxes on top of each other
//   CLASH       two pieces of scenery inside each other (a tree in a house or on its porch), from the solids a set tags (userData.solid)
//   IN-SOLID    the camera inside a mesh (a tree crown, a wall), or pressed against one (over 25% of the view within 0.9 m)
//   HEAD-CUT    a big face (head over 160 px; the hat may be cut) cut by the frame edge: under 80% in frame is an error, under 92% a warning.
//               Not during a whip pan (the page's window.WHIPS), where faces are meant to swing out.
//   BLOCKED     (warning) scenery within 2.5 m filling over 30% of the view (a tree crown in front of the lens)
//   PATH-FACE   (warning) a dashed path or pointer line drawn across a face
// Faults are merged into time ranges per shot. Exit code 1 if any error.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [page, fpsArg] = process.argv.slice(2); const fps = Number(fpsArg || 4);
if (!page) { console.log('usage: GL=swiftshader node reels/maps/stick/check.mjs /maps/<film>/film.html [fps]'); process.exit(2); }
const R2D = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../howto/moneylook/render2d.mjs');
const tmp = path.join(os.tmpdir(), `probe_${process.pid}.json`);
const r = spawnSync('node', [R2D, page, 'probe', String(fps), tmp], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, SIZE: '1080x1920', GL: process.env.GL || 'swiftshader' }, maxBuffer: 1 << 26 });
const log = String(r.stdout); if (!fs.existsSync(tmp)) { console.log(log); process.exit(2); }
for (const l of log.split('\n')) if (l.includes('[pageerror]')) console.log(l);
const F = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp);
const W = 1080, H = 1920, ar = b => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
const inter = (a, b) => ar({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
const segHits = (p, q, b) => { for (let i = 0; i <= 20; i++) { const x = p[0] + (q[0] - p[0]) * i / 20, y = p[1] + (q[1] - p[1]) * i / 20; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; } return false; };
const faults = [];   // { t, shot, sev, kind, what }
const add = (f, sev, kind, what) => faults.push({ t: f.t, shot: f.shot, sev, kind, what });
for (const f of F) {
  const boxes = (f.boxes || []).filter(b => b.kind !== 'path'), paths = (f.boxes || []).filter(b => b.kind === 'path');
  const heads = (f.heads || []).filter(h => h.y1 - h.y0 > 50 && h.x1 > 0 && h.x0 < W && h.y1 > 0 && h.y0 < H);
  for (const b of boxes) {
    if (b.x0 < -4 || b.y0 < -4 || b.x1 > W + 4 || b.y1 > H + 4) add(f, 'error', 'OFF-FRAME', `${b.kind} "${b.text}"`);
    for (const h of heads) { const c = inter(b, h) / ar(h); const big = h.y1 - h.y0 > 260;
      if (b.kind !== 'caption' && c > 0.12) add(f, 'error', 'ON-FACE', `${b.kind} "${b.text}" covers ${Math.round(c * 100)}% of ${h.name}'s head`);
      if (b.kind === 'caption' && c > 0.2) add(f, big ? 'error' : 'warn', 'ON-FACE', `caption "${b.text}" covers ${Math.round(c * 100)}% of ${h.name}'s head`); } }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j], c = inter(a, b) / Math.min(ar(a), ar(b));
    if (c > 0.06) add(f, 'error', 'OVERLAP', `${a.kind} "${a.text}" and ${b.kind} "${b.text}" (${Math.round(c * 100)}%)`); }
  for (const p of paths) { if (p.tip && (p.tip[0] < 0 || p.tip[0] > W || p.tip[1] < 0 || p.tip[1] > H)) add(f, 'error', 'OFF-FRAME', `pointer of "${p.text}" points off the frame`);
    for (const h of heads) for (let i = 1; i < p.pts.length; i++) if (segHits(p.pts[i - 1], p.pts[i], h)) { add(f, 'warn', 'PATH-FACE', `${p.text === 'dash' ? 'dashed path' : `pointer of "${p.text}"`} across ${h.name}'s head`); break; } }
  for (const c of (f.clash || [])) add(f, 'error', 'CLASH', `scenery inside scenery: ${c}`);
  if (f.inside?.length) add(f, 'error', 'IN-SOLID', `camera inside ${f.inside.join(', ')}`);
  if (f.near?.frac > 0.25) add(f, 'error', 'IN-SOLID', `${Math.round(f.near.frac * 100)}% of the view within 0.9 m (${f.near.what.join(', ')})`);
  if (f.block?.frac > 0.3) add(f, 'warn', 'BLOCKED', `${Math.round(f.block.frac * 100)}% of the view is scenery within 2.5 m (${f.block.what.join(', ')})`);
  for (const h0 of (f.heads || [])) { const hh = h0.y1 - h0.y0; if (hh < 160) continue; const h = { ...h0, y0: h0.y0 + hh * 0.3 };   // the face: the top 30% (hat) may be cut
    const vis = inter(h, { x0: 0, y0: 0, x1: W, y1: H }) / ar(h);
    if (!f.whip && vis > 0.02 && vis < 0.92) add(f, vis < 0.8 ? 'error' : 'warn', 'HEAD-CUT', `${h.name}'s head cut by the frame (${Math.round(vis * 100)}% in frame)`); }
}
// merge into ranges: same shot, kind and text, within 1.5 samples of each other
const key = x => `${x.shot}|${x.sev}|${x.kind}|${x.what.replace(/\d+%/g, '')}`, groups = new Map();
for (const x of faults) { const k = key(x); const g = groups.get(k); if (g && x.t - g.t1 <= 1.5 / fps) { g.t1 = x.t; g.n++; } else { if (g) groups.set(k + '#' + g.t0, g); groups.set(k, { ...x, t0: x.t, t1: x.t, n: 1 }); } }
const list = [...groups.values()].sort((a, b) => a.t0 - b.t0);
// a face crossing the frame edge in one sample only (a fast move or a snap) is a warning: open its still and judge it
for (const x of list) if (x.kind === 'HEAD-CUT' && x.sev === 'error' && x.n === 1) { x.sev = 'warn'; x.what += ' (one sample: during a move)'; }
const err = list.filter(x => x.sev === 'error'), warn = list.filter(x => x.sev === 'warn');
for (const x of list) console.log(`${x.sev === 'error' ? 'ERROR' : 'warn '} shot ${String(x.shot + 1).padStart(2)}  ${x.t0.toFixed(2)}-${(x.t1 + 1 / fps).toFixed(2)} s  ${x.kind.padEnd(9)} ${x.what}`);
console.log(`\n${F.length} frames at ${fps} fps: ${err.length} errors, ${warn.length} warnings`);
process.exit(err.length ? 1 : 0);
