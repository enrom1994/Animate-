// check.mjs: the layout gate for the stick-figure Shorts. Run before every full render:
//   GL=swiftshader node reels/maps/stick/check.mjs /maps/<film>/film.html [fps=4]
// It draws the film at <fps>, asks the page what it drew (stick/probe.js + the overlay boxes from overlay.js) and reports:
//   OFF-FRAME   a label, stamp, flag or caption cut by the frame edge, or a pointer line that points off the frame
//   ON-FACE     a label, stamp or flag over a character's head; a caption over a big head
//   OVERLAP     two overlay boxes on top of each other
//   CLASH       two pieces of scenery inside each other (a tree in a house or on its porch), from the solids a set tags (userData.solid)
//   IN-SOLID    the camera inside a mesh (a tree crown, a wall), or pressed against one (over 25% of the view within 0.9 m)
//   HEAD-CUT    a big face (head over 160 px; the hat may be cut) cut by the frame edge: under 80% in frame is an error, under 92% a warning.
//               A crowd extra (userData.crowd: one of many in a crowd, never the subject) cut by the edge is a warning: look at it.
//               Not during a whip pan (the page's window.WHIPS), where faces are meant to swing out.
//   PERSON-IN   a character's body inside a piece of scenery (a wall, a step, a tree trunk)
//   ARM-IN-BODY a forearm or mitt inside the character's own head or coat that the rig's resolver (stickman.js) could not clear
//   PROP-IN-BODY a prop or creature (a hen, a tooth, a dog) sinks more than 4 cm into a character's head or coat
//   LIMB-IN-PROP a character's mitt, forearm or leg passes through a prop or creature (a mitt inside the hen, a dog in the legs)
//   ACTOR-IN-SET a creature or loose prop sits inside scenery (a pole up the fairy's skirt, a mouse growing out of a shoe); userData.loose opts out
//   FLOAT/SUNK  a character's lowest foot above or below the surface under it (ground, floor, step, porch) by over 0.1 / 0.08 m
//   FLOATING    a piece of scenery (a top-level object of the set, or a solid) hanging over 0.15 m above what is under it
//   TREE-ROAD   a tree standing on a road, pavement or driveway (meshes a set tags userData.hard)
//   ON-ROAD     a building standing on a road, pavement or driveway (ep. 3's library stood on the end of Canusa Street)
//   Z-FIGHT     two surfaces at the same depth (a door on a window, a sign on a wall): which one shows depends on draw order, so it
//               flickers as the camera moves. Found by drawing the world twice in opposite orders; over 40 px of 270x480 is an error.
//   STROBE      the picture moves over 60 px in a frame (the page sets window.__mpx, from motionPx in camera.js) but is smeared by
//               less than a quarter of that, or under 360 px for a swing (window.__smear): bricks and bookshelves jump frame to frame and read as flashing
//   LIFELESS    (pipeline) under 3 things moving in the world in a second of a shot (the camera's motion does not count)
//   BARE-SET    (pipeline) under 3 props (userData.prop) on screen, or all in one depth layer round the subject (a head 120 px or taller);
//               a close-up (head 600 px or more) needs 2 props behind the face; a straight-down shot needs 3, no layers
//   SAME-SHOT   (pipeline) two shots in a row with the same size, angle and direction: a jump cut
//               These three are errors for a film with SHOTLIST.md (made through reels/maps/PIPELINE.md), warnings for older ones.
//   (a character or prop that is meant to be in the air sets userData.air = true: a swimmer, a jumper, a bird, a cloud)
//   BLOCKED     (warning) scenery within 2.5 m filling over 30% of the view (a tree crown in front of the lens)
//   PATH-FACE   (warning) a dashed path or pointer line drawn across a face
// Faults are merged into time ranges per shot. Exit code 1 if any error.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [page, fpsArg] = process.argv.slice(2); const fps = Number(fpsArg || 4);
if (!page) { console.log('usage: GL=swiftshader node reels/maps/stick/check.mjs /maps/<film>/film.html [fps]'); process.exit(2); }
const R2D = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../howto/moneylook/render2d.mjs');
// the frames are probed in JOBS parallel parts (default 4); the film's length comes from its timing.json
const { spawn } = await import('node:child_process'); const JOBS = Number(process.env.JOBS || 4);
const tj = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', path.dirname(page.replace(/^\/maps\//, '')), 'timing.json');
const total = fs.existsSync(tj) ? Math.ceil(JSON.parse(fs.readFileSync(tj, 'utf8')).duration * fps) + 1 : 0;
// SPAN=a:b (seconds) checks only that stretch, for quick re-checks while fixing; it never writes the pass stamp
const SPAN = process.env.SPAN ? process.env.SPAN.split(':').map(x => Math.round(Number(x) * fps)) : null;
const [f0, f1] = SPAN || [0, total];
const parts = total && JOBS > 1 ? [...Array(JOBS)].map((_, i) => [f0 + Math.floor((f1 - f0) * i / JOBS), f0 + Math.floor((f1 - f0) * (i + 1) / JOBS)]) : [null];
const runs = parts.map((rg, i) => new Promise(res => { const tmp = path.join(os.tmpdir(), `probe_${process.pid}_${i}.json`); let log = '';
  const p = spawn('node', [R2D, page, 'probe', String(fps), tmp], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, SIZE: '1080x1920', GL: process.env.GL || 'swiftshader', ...(rg ? { RANGE: rg.join(':') } : {}) } });
  p.stdout.on('data', d => log += d); p.on('close', () => res({ tmp, log })); }));
// code hidden by a comment: a '//' in the middle of a line turns the rest of it off (twice in Dec 2026 it hid the camera aim and a street)
{ const dirs = [path.resolve(path.dirname(new URL(import.meta.url).pathname)), path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', path.dirname(page.replace(/^\/maps\//, '')))];
  let bad = 0; for (const d of dirs) for (const fn of fs.readdirSync(d).filter(n => /\.(js|mjs|html)$/.test(n))) fs.readFileSync(path.join(d, fn), 'utf8').split('\n').forEach((l, i) => {
    const m = l.match(/^(.*?[;{}])\s*\/\/(?!\/)(.*)$/); if (!m || /['"`]/.test(m[1].slice(-1)) || /https?:$/.test(m[1])) return;
    if (/;\s*[\w$.\[\]]+\s*(=[^=]|\+=|\()|\b(const|let|for|if|return)\b[^;]*;|\b[\w$]+(\.[\w$]+)+\s*(=[^=>]|\+=|-=)[^;]*;|\b[\w$]+(\.[\w$]+)+\([^)]*\);/.test(m[2])) { bad++; console.log(`COMMENTED-OUT  ${fn}:${i + 1}  code after '//': ${m[2].trim().slice(0, 90)}`); } });
  if (bad) { console.log(`gate FAILED: ${bad} line(s) with code after a mid-line comment`); process.exit(1); } }
const F = [];
for (const { tmp, log } of await Promise.all(runs)) { for (const l of log.split('\n')) if (l.includes('[pageerror]')) console.log(l);
  if (!fs.existsSync(tmp)) { console.log(log); process.exit(2); } F.push(...JSON.parse(fs.readFileSync(tmp, 'utf8'))); fs.unlinkSync(tmp); }
F.sort((a, b) => a.t - b.t); for (let i = F.length - 1; i >= 0; i--) if (F[i].shot < 0) F.splice(i, 1);   // past the last shot: not in the film
const W = 1080, H = 1920, ar = b => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);
const inter = (a, b) => ar({ x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) });
const segHits = (p, q, b) => { for (let i = 0; i <= 20; i++) { const x = p[0] + (q[0] - p[0]) * i / 20, y = p[1] + (q[1] - p[1]) * i / 20; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; } return false; };
const faults = [];   // { t, shot, sev, kind, what }
const add = (f, sev, kind, what) => faults.push({ t: f.t, shot: f.shot, sev, kind, what });
for (const f of F) {
  if (f.mpx > 60 && (f.smear ?? 0) < Math.min(0.25 * f.mpx, 360)) add(f, 'error', 'STROBE', `the picture moves ${Math.round(f.mpx)} px this frame, smeared ${Math.round(f.smear ?? 0)} px: it will flash`);
  if (f.zf && f.zf.px > 12) for (const p of f.zf.pairs) if (p.n > 6) add(f, f.zf.px > 40 && p.n > 20 ? 'error' : 'warn', 'Z-FIGHT', `${p.what}: ${p.n} px at ${p.x},${p.y}`);
  const boxes = (f.boxes || []).filter(b => b.kind !== 'path'), paths = (f.boxes || []).filter(b => b.kind === 'path');
  const heads = (f.heads || []).filter(h => h.y1 - h.y0 > 50 && h.x1 > 0 && h.x0 < W && h.y1 > 0 && h.y0 < H);
  for (const b of boxes) {
    if (b.x0 < -4 || b.y0 < -4 || b.x1 > W + 4 || b.y1 > H + 4) add(f, 'error', 'OFF-FRAME', `${b.kind} "${b.text}"`);
    for (const h of heads) { const c = inter(b, h) / ar(h); const big = h.y1 - h.y0 > 260;
      if (b.kind !== 'caption' && c > 0.12) add(f, 'error', 'ON-FACE', `${b.kind} "${b.text}" covers ${Math.round(c * 100)}% of ${h.name}'s head`);
      if (b.kind === 'caption' && c > 0.2) add(f, big && !h.crowd ? 'error' : 'warn', 'ON-FACE', `caption "${b.text}" covers ${Math.round(c * 100)}% of ${h.name}'s head`); } }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j], c = inter(a, b) / Math.min(ar(a), ar(b));
    if (c > 0.06) add(f, 'error', 'OVERLAP', `${a.kind} "${a.text}" and ${b.kind} "${b.text}" (${Math.round(c * 100)}%)`); }
  for (const p of paths) { if (p.tip && (p.tip[0] < 0 || p.tip[0] > W || p.tip[1] < 0 || p.tip[1] > H)) add(f, 'error', 'OFF-FRAME', `pointer of "${p.text}" points off the frame`);
    for (const h of heads) for (let i = 1; i < p.pts.length; i++) if (segHits(p.pts[i - 1], p.pts[i], h)) { add(f, 'warn', 'PATH-FACE', `${p.text === 'dash' ? 'dashed path' : `pointer of "${p.text}"`} across ${h.name}'s head`); break; } }
  for (const c of (f.clash || [])) add(f, 'error', 'CLASH', `scenery inside scenery: ${c}`);
  for (const c of (f.personIn || [])) add(f, 'error', 'PERSON-IN', `person inside scenery: ${c}`);
  for (const c of (f.armIn || [])) add(f, 'error', 'ARM-IN-BODY', `an arm passes through its own head or body: ${c}`);
  for (const c of (f.propIn || [])) add(f, 'error', 'PROP-IN-BODY', `a thing sinks into a body: ${c}`);
  for (const c of (f.limbIn || [])) add(f, 'error', 'LIMB-IN-PROP', `a limb passes through a thing: ${c}`);
  for (const c of (f.inScen || [])) add(f, 'error', 'ACTOR-IN-SET', `a creature or held thing is inside the scenery: ${c}`);
  for (const c of (f.feet || [])) add(f, 'error', c.gap > 0 ? 'FLOAT' : 'SUNK', `${c.name}'s feet ${c.gap > 0 ? 'above' : 'below'} the ${c.on} by ${Math.abs(c.gap)} m`);
  for (const c of (f.floating || [])) add(f, 'error', 'FLOATING', `scenery in the air: ${c}`);
  for (const c of (f.treeHard || [])) add(f, 'error', 'TREE-ROAD', `tree on a hard surface: ${c}`);
  for (const c of (f.onRoad || [])) add(f, 'error', 'ON-ROAD', c);
  if (f.inside?.length) add(f, 'error', 'IN-SOLID', `camera inside ${f.inside.join(', ')}`);
  if (f.near?.frac > 0.25) add(f, 'error', 'IN-SOLID', `${Math.round(f.near.frac * 100)}% of the view within 0.9 m (${f.near.what.join(', ')})`);
  if (f.block?.frac > 0.3) add(f, 'warn', 'BLOCKED', `${Math.round(f.block.frac * 100)}% of the view is scenery within 2.5 m (${f.block.what.join(', ')})`);
  for (const h0 of (f.heads || [])) { const hh = h0.y1 - h0.y0; if (hh < 160) continue; const h = { ...h0, y0: h0.y0 + hh * 0.3 };   // the face: the top 30% (hat) may be cut
    const vis = inter(h, { x0: 0, y0: 0, x1: W, y1: H }) / ar(h);
    if (!f.whip && vis > 0.02 && vis < 0.92) add(f, vis < 0.8 && !h.crowd ? 'error' : 'warn', 'HEAD-CUT', `${h.name}'s head cut by the frame (${Math.round(vis * 100)}% in frame)${h.crowd ? ' (a crowd extra)' : ''}`); }
}
// THE PIPELINE CHECKS (reels/maps/PIPELINE.md). Errors for a film made through the pipeline (its folder has SHOTLIST.md), warnings
// for older films. The page may say what each shot is in window.SHOTMETA[i].kind: 'map', 'card' or 'aerial' shots are not set-dressed.
const filmDir0 = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', path.dirname(page.replace(/^\/maps\//, '')));
const PIPE = fs.existsSync(path.join(filmDir0, 'SHOTLIST.md')), psev = PIPE ? 'error' : 'warn';
const meta = F.find(f => f.meta)?.meta || [];
const byShot = new Map(); for (const f of F) { if (!byShot.has(f.shot)) byShot.set(f.shot, []); byShot.get(f.shot).push(f); }
for (const [shot, fs0] of byShot) { const kind = meta[shot]?.kind || 'scene';
  // LIFELESS: in every second of a shot at least 3 things move in the world (the speaker, and 2 more: an extra, a car, a flag, a bird,
  // smoke, a listener's reaction). The camera's own motion does not count. A shot of under a second needs 2.
  const ok = fs0.filter((f, i) => f.life && !f.life.first && i > 0);
  const need = fs0.length >= 4 ? 3 : 2, win = Math.min(4, ok.length);
  if (kind === 'scene' && win > 0) for (let i = 0; i + win <= ok.length; i++) { const names = new Set(); for (let j = i; j < i + win; j++) for (const m of ok[j].life.moved) names.add(m.name);
    if (names.size < need) add(ok[i], psev, 'LIFELESS', `only ${names.size} thing${names.size === 1 ? '' : 's'} move${names.size === 1 ? 's' : ''} in this second${names.size ? ` (${[...names].join(', ')})` : ''}: add life (extras, wind, traffic, birds, reactions)`); }
  // BARE-SET: every frame of a scene shows at least 3 pieces of set dressing (userData.prop) in at least 2 depth layers around the subject
  if (kind === 'scene') for (const f of fs0) { if (!f.life || f.whip) continue; const pr = f.life.props.filter(p => p.px >= 20), hh = f.life.subj?.hh ?? 0, close = hh >= 600, top = (f.life.cam?.pitch ?? 0) < -1.2;
    // depth layers round a subject you can see (a head 120 px or taller; a speck in a wide is no subject). A close-up (head 600 px or more) shows
    // the set only behind the face: 2 props there are enough. Straight down (pitch under -69 deg) everything lies at one depth: 3 props, no layers.
    const d = hh >= 120 && !close && !top ? f.life.subj.d : null, need = close ? 2 : 3;
    const layers = new Set(pr.map(p => !d ? 'any' : p.d < 0.8 * d ? 'front' : p.d > 1.6 * d ? 'back' : 'middle'));
    if (pr.length < need || (d && layers.size < 2)) add(f, psev, 'BARE-SET', `${pr.length} prop${pr.length === 1 ? '' : 's'} on screen${d ? ` in ${layers.size} depth layer${layers.size === 1 ? '' : 's'}` : ''}: dress the set in front of and behind the subject`); }
}
// SAME-SHOT: two shots in a row with the same size (close / medium / wide), the same angle (high / eye / low) and nearly the same
// direction read as a jump cut. Measured at each shot's middle sample.
{ const mid = [...byShot.entries()].sort((a, b) => a[0] - b[0]).map(([shot, fs0]) => ({ shot, f: fs0[Math.floor(fs0.length / 2)] })).filter(x => x.f?.life);
  const cls = f => { const hh = f.life.subj?.hh || 0, p = f.life.cam.pitch; return { size: hh > 0.18 * H ? 'close' : hh > 0.06 * H ? 'medium' : 'wide', ang: p < -0.35 ? 'high' : p > 0.12 ? 'low' : 'eye', yaw: f.life.cam.yaw }; };
  for (let i = 1; i < mid.length; i++) { if (mid[i].shot !== mid[i - 1].shot + 1) continue; const a = cls(mid[i - 1].f), b = cls(mid[i].f);
    const dy = Math.abs(Math.atan2(Math.sin(a.yaw - b.yaw), Math.cos(a.yaw - b.yaw)));
    if (a.size === b.size && a.ang === b.ang && dy < 0.45) add(mid[i].f, psev, 'SAME-SHOT', `shot ${mid[i].shot + 1} repeats shot ${mid[i].shot}: both ${a.size}, ${a.ang} angle, ${Math.round(dy * 57)} deg apart. Change the size, the angle or the side`); } }
// merge into ranges: same shot, kind and text, within 1.5 samples of each other
const key = x => `${x.shot}|${x.sev}|${x.kind}|${x.what.replace(/\d+%/g, '')}`, groups = new Map();
for (const x of faults) { const k = key(x); const g = groups.get(k); if (g && x.t - g.t1 <= 1.5 / fps) { g.t1 = x.t; g.n++; } else { if (g) groups.set(k + '#' + g.t0, g); groups.set(k, { ...x, t0: x.t, t1: x.t, n: 1 }); } }
const list = [...groups.values()].sort((a, b) => a.t0 - b.t0);
// a face crossing the frame edge in one sample only (a fast move or a snap) is a warning: open its still and judge it
for (const x of list) if (x.kind === 'HEAD-CUT' && x.sev === 'error' && x.n === 1) { x.sev = 'warn'; x.what += ' (one sample: during a move)'; }
const err = list.filter(x => x.sev === 'error'), warn = list.filter(x => x.sev === 'warn');
for (const x of list) console.log(`${x.sev === 'error' ? 'ERROR' : 'warn '} shot ${String(x.shot + 1).padStart(2)}  ${x.t0.toFixed(2)}-${(x.t1 + 1 / fps).toFixed(2)} s  ${x.kind.padEnd(9)} ${x.what}`);
console.log(`\n${F.length} frames at ${fps} fps: ${err.length} errors, ${warn.length} warnings`);
// the pass stamp: render2d.mjs refuses a video of this film unless the stamp's fingerprint matches the files as they are now
const filmDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', path.dirname(page.replace(/^\/maps\//, ''))), stamp = path.join(filmDir, 'gate_pass.json');
if (err.length) { if (fs.existsSync(stamp)) fs.unlinkSync(stamp); console.log('gate FAILED: no video can be rendered until it reports 0 errors'); }
else if (SPAN) console.log('partial check (SPAN): 0 errors in this stretch; run the whole film for the pass stamp');
else { const { filmHash } = await import('./gatehash.mjs'); fs.writeFileSync(stamp, JSON.stringify({ hash: filmHash(filmDir), when: new Date().toISOString(), fps, frames: F.length, warnings: warn.length }, null, 1) + '\n'); console.log(`gate passed: ${path.relative(process.cwd(), stamp)} written`); }
process.exit(err.length ? 1 : 0);
