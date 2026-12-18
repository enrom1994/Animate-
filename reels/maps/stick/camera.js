// camera.js: the camera grammar of the stick-figure look. The reference cuts or re-frames every 0.7-1.5 s and the camera is
// never still: punch-ins on key words, orbits round the speaker, low hero angles, overheads, tilted horizons, tilt-up reveals,
// whip pans with motion blur between set-ups, a shake on every impact, and a small handheld drift under everything.
// A camera is { pos: [x,y,z], look: [x,y,z], fov, roll, focus, aperture }.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const EASE = {
  io: k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,     // a smooth move
  out: k => 1 - Math.pow(1 - k, 3),                                          // fast start, gentle landing
  snap: k => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },   // punch-in, a little overshoot
  lin: k => k,
};
const L = (a, b, k) => a + (b - a) * k, L3 = (a, b, k) => a.map((v, i) => L(v, b[i], k));
export function mix(a, b, k) {
  return { pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: L(a.fov ?? 45, b.fov ?? a.fov ?? 45, k), roll: L(a.roll ?? 0, b.roll ?? 0, k),
    focus: b.focus ?? a.focus, aperture: b.aperture ?? a.aperture };
}
// move(t, base, [at, dur, cam, ease], ...): start on `base`; each beat blends to its camera from `at` over `dur` seconds.
export function move(t, base, ...beats) {
  let c = base;
  for (const [at, dur, cam, e = 'io'] of beats) { if (t <= at) break; c = mix(c, cam, EASE[e](clamp((t - at) / Math.max(dur, 1e-3)))); }
  return c;
}
// a camera on a sphere round a target: az 0 looks from +z towards -z; a character turned to yaw y is seen from the front at az = y
export const orbit = (tg, dist, az, el = 0, fov = 45, roll = 0) => ({
  pos: [tg[0] + Math.sin(az) * Math.cos(el) * dist, tg[1] + Math.sin(el) * dist, tg[2] + Math.cos(az) * Math.cos(el) * dist], look: [...tg], fov, roll });
// straight down from above (a hair off vertical so lookAt keeps an up vector); spin turns the frame
export const overhead = (tg, h, spin = 0, fov = 45) => ({ pos: [tg[0] + Math.sin(spin) * 0.002 * h, tg[1] + h, tg[2] + Math.cos(spin) * 0.002 * h], look: [...tg], fov, roll: 0 });
// handheld drift: a few slow sines, scaled to the distance to the subject
export function handheld(c, t, amt = 1, seed = 0) {
  const d = Math.hypot(...c.pos.map((v, i) => v - c.look[i])) * 0.006 * amt; const n = (f, p) => Math.sin(t * f + p + seed) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7 + seed) * 0.4;
  return { ...c, pos: [c.pos[0] + n(0.9, 0) * d, c.pos[1] + n(0.7, 2) * d, c.pos[2] + n(0.8, 4) * d], look: [c.look[0] + n(1.1, 1) * d, c.look[1] + n(0.6, 3) * d, c.look[2] + n(1.0, 5) * d], roll: (c.roll ?? 0) + n(0.5, 6) * 0.006 * amt };
}
// a slow push in by narrowing the lens: dt seconds into the shot the fov is `rate` per second tighter (capped at `max`), so even a
// held framing keeps moving and no shot freezes on screen (SCROLL_STOP.md: NO-STILL). It never moves the camera, so it cannot push
// the lens into scenery; a shot that must hold still returns hold: true and the film skips it.
export function creep(c, dt, rate = 0.04, max = 0.12) { return c.fov ? { ...c, fov: c.fov * (1 - Math.min(max, rate * Math.max(0, dt))) } : c; }
// an impact: a sharp decaying shake starting at t0
export function shake(c, t, t0, amt = 1, len = 0.45) {
  if (t < t0 || t > t0 + len) return c; const k = 1 - (t - t0) / len, d = Math.hypot(...c.pos.map((v, i) => v - c.look[i])) * 0.02 * amt * k * k;
  const n = p => Math.sin((t - t0) * 70 + p) * 0.7 + Math.sin((t - t0) * 113 + p * 2) * 0.3;
  return { ...c, look: [c.look[0] + n(0) * d, c.look[1] + n(1.3) * d, c.look[2] + n(2.6) * d], roll: (c.roll ?? 0) + n(4) * 0.03 * amt * k };
}
// a whip pan: swing the look round the camera by `ang` radians (yaw), used on both sides of a cut
export function swing(c, ang, tilt = 0) {
  const p = new THREE.Vector3(...c.pos), d = new THREE.Vector3(...c.look).sub(p); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
  const side = new THREE.Vector3(0, 1, 0).cross(d).normalize(); d.applyAxisAngle(side, tilt); return { ...c, look: p.add(d).toArray() };
}

// Motion blur on the final picture: the screen shift of the subject point between the start and end of the shutter, smeared
// with n stacked copies of the 3D canvas drawn into a 2D canvas laid over it (the captions and labels stay sharp above it).
export function makeBlur(stage, W, H) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; Object.assign(cv.style, { position: 'absolute', left: 0, top: 0, width: stage.canvas.style.width || '720px', height: stage.canvas.style.height || '1280px' });
  stage.canvas.parentNode.appendChild(cv); const g = cv.getContext('2d');
  // Two passes, so a long smear is a smooth streak and never a row of separate copies: pass 1 draws n samples over 1/n of the
  // move into a spare canvas, pass 2 draws that n times across the whole move. n*n samples, at most ~1.5 px apart.
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tg = tmp.getContext('2d');
  const smear = (ctx, src, n, span, mo, over = 1) => { ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const f = (n > 1 ? i / (n - 1) - 0.5 : 0) * span, k = 1 + f * mo.zoom; ctx.globalAlpha = 1 / (i + 1);
      ctx.setTransform(1, 0, 0, 1, W / 2 + f * mo.tx, H / 2 + f * mo.ty); ctx.rotate(f * mo.rot); ctx.scale(k * over, k * over); ctx.drawImage(src, -W / 2, -H / 2, W, H); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; };
  const blur = (vx, vy) => {
    const mo = typeof vx === 'object' ? vx : { tx: vx, ty: vy, zoom: 0, rot: 0, len: Math.hypot(vx, vy) };
    g.clearRect(0, 0, W, H); if (mo.len < 2) return 0;
    const n = Math.min(24, Math.max(2, Math.ceil(Math.sqrt(mo.len / 1.5))));   // up to 576 samples: a smear of ~860 px stays a smooth streak
    smear(tg, stage.canvas, n, 1 / n, mo); smear(g, tmp, n, 1 - 1 / n, mo, 1.01); return mo.len;
  };
  return blur;
}
// how far the picture moves between cameras a and b, in pixels on an H-tall frame: the turn of the view, the camera's travel over its
// distance to the subject, the roll and the zoom. A move much over 60 px a frame (outside a whip) strobes on a brick wall or a
// bookshelf: each frame jumps instead of gliding. Averaging extra views only turns the jump into ghost copies; slow the move.
export function motionPx(a, b, H) {
  const d = c => { const v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], n = Math.hypot(...v) || 1; return [v.map(x => x / n), n]; };
  const [da, na] = d(a), [db] = d(b), ang = Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2]));
  const tr = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) / na, fa = a.fov ?? 40, fb = b.fov ?? 40;
  return (ang + tr) * (H / 2) / Math.tan(fa * Math.PI / 360) + Math.abs((b.roll || 0) - (a.roll || 0)) * H / 2 + Math.abs(fb - fa) / fa * H / 2;
}
// the smear a real camera records on the frame at t: the picture's motion (shift, zoom and turn) while the shutter is open, three
// quarters of a frame at 30 fps (a 270-degree shutter) ending at t, so a frame carries the motion that brought it there. Both ends come from the shot
// this frame belongs to, so a whip is smeared by its own speed on every frame, and a hard cut never borrows the other shot's camera.
// (A shutter centred on t, or a 180-degree one, under-smears the frame where a fast move or a whip stops: it moved 65-136 px but
// only the stop was exposed, and the gate's STROBE check fails it.)
// camAt(t, idx) must return { c, idx } and may pose the world: call this before posing the frame that is drawn.
export function shutterFlow(ST, camAt, t, { fps = 30, shutter = 0.75 } = {}) {
  const idx = camAt(t).idx;
  return imageFlow(ST, camAt(Math.max(0, t - shutter / fps), idx).c, camAt(t, idx).c);
}
// eased progress of a beat: 0 before `at`, 1 after `at + dur`
export const prog = (t, at, dur, e = 'io') => EASE[e](clamp((t - at) / Math.max(dur, 1e-3)));

// the picture's average motion from camera a to camera b, in pixels [x, y]: five points across the frame at the subject's distance,
// seen by a and then by b. Unlike the look point alone, it moves in an orbit round the subject too.
export function imageFlow(ST, a, b) {
  // fits the picture's change from a to b as a move, a zoom and a turn about the frame's centre (a punch-in moves the edges a long way
  // while the centre stays put, so an average shift alone misses it). len is how far the frame's corners travel, in pixels.
  const W = ST.W, H = ST.H, cx = W / 2, cy = H / 2, d = Math.hypot(a.look[0] - a.pos[0], a.look[1] - a.pos[1], a.look[2] - a.pos[2]) || 1, P = [], Q = [];
  ST.aim(a); ST.cam.updateMatrixWorld(); const pts = [];
  for (const x of [-0.6, 0, 0.6]) for (const y of [-0.6, 0, 0.6]) { const v = new THREE.Vector3(x, y, 0.5).unproject(ST.cam).sub(ST.cam.position).normalize().multiplyScalar(d).add(ST.cam.position); pts.push(v); P.push(ST.project(v)); }
  ST.aim(b); ST.cam.updateMatrixWorld(); for (const v of pts) Q.push(ST.project(v));
  let mpx = 0, mpy = 0, mqx = 0, mqy = 0; for (let i = 0; i < P.length; i++) { mpx += P[i][0]; mpy += P[i][1]; mqx += Q[i][0]; mqy += Q[i][1]; }
  mpx /= P.length; mpy /= P.length; mqx /= P.length; mqy /= P.length; let sa = 0, sb = 0, sp = 0;
  for (let i = 0; i < P.length; i++) { const px = P[i][0] - mpx, py = P[i][1] - mpy, qx = Q[i][0] - mqx, qy = Q[i][1] - mqy; sa += px * qx + py * qy; sb += px * qy - py * qx; sp += px * px + py * py; }
  const A = sa / (sp || 1), B = sb / (sp || 1), zoom = Math.hypot(A, B) - 1, rot = Math.atan2(B, A);
  const tx = mqx - cx - (A * (mpx - cx) - B * (mpy - cy)), ty = mqy - cy - (B * (mpx - cx) + A * (mpy - cy));
  let len = 0; for (const [x, y] of [[-cx, -cy], [cx, -cy], [-cx, cy], [cx, cy], [0, 0]]) len = Math.max(len, Math.hypot(A * x - B * y + tx - x, B * x + A * y + ty - y));
  return { tx, ty, zoom, rot, len };
}
