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
  return (vx, vy) => {
    const len = Math.hypot(vx, vy); g.clearRect(0, 0, W, H); if (len < 2) return 0;
    const n = Math.min(28, Math.max(3, Math.ceil(len / 3))); const s = 1 + Math.min(0.12, (Math.abs(vx) + Math.abs(vy)) / W);
    for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5; g.globalAlpha = 1 / (i + 1);
      g.drawImage(stage.canvas, W / 2 - W * s / 2 + f * vx, H / 2 - H * s / 2 + f * vy, W * s, H * s); }
    g.globalAlpha = 1; return len;
  };
}
// eased progress of a beat: 0 before `at`, 1 after `at + dur`
export const prog = (t, at, dur, e = 'io') => EASE[e](clamp((t - at) / Math.max(dur, 1e-3)));
