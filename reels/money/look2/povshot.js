// povshot.js — the two point-of-view shots of the money films, shared (they were written into ep. 2 and ep. 3 at first):
// maxPov: Max at the QUICK STOP counter, the shop out of focus behind his phone; theoPov: Theo outside his house at night.
// screen() draws the glass (phonepov.js screens); tap and over as in drawPovPhone. t0..t1 is the shot, for its slow push.
import { drawStore, STORE } from './store.js';
import { drawWide } from './wide.js';
import { AUDIT, frame, g, reset } from './toon.js';
import { ss, pr, lmix, camOf, blurPan } from './edit.js';
import { drawPovPhone } from './phonepov.js';
import { TSKIN, TSKIN_S } from './cast.js';
import { THEO_X } from './street.js';
const subject = (at, k) => AUDIT.subject('phone', [at[0] - 36 * k / 1000, at[1] - 75 * k / 1000, at[0] + 36 * k / 1000, at[1] + 75 * k / 1000], 200);
export function maxPov(t, screen, { tap = null, over = null, F0 = 2650, F1 = 2850, t0 = 0, t1 = 4, glass } = {}) {
  const u = ss(pr(t, t0, t1)), sway = [Math.sin(t * 1.7) * .003, Math.sin(t * 2.3 + 1) * .002];
  const eye = [STORE.counterX, 1.62, STORE.maxZ], look = [eye[0] + sway[0], eye[1] - .2 + sway[1], eye[2] + .32];
  const L = Math.hypot(eye[1] - look[1], eye[2] - look[2]), down = Math.atan2(eye[1] - look[1], look[2] - eye[2]);
  const cam = { ...camOf({ look, L, down, F: lmix(F0, F1, u) }), yaw: Math.PI };
  frame(t); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#141b30'; g.fillRect(0, 0, 1080, 1920);
  const n0 = AUDIT.log.length; drawStore(t, cam, { pov: true }); AUDIT.log.length = n0;   // the shop behind, out of focus (not checked)
  blurPan(10); reset();
  const at = [540 + Math.sin(t * 1.3) * 6, 850 + Math.sin(t * 1.9) * 5];
  drawPovPhone({ at, k: cam.P, rot: Math.sin(t * 1.1) * .02, screen, tap, over, glass }); subject(at, cam.P);
}
export function theoPov(t, screen, { t0 = 0, t1 = 4, over = null, glass } = {}) {
  const u = ss(pr(t, t0, t1)), k = lmix(6900, 7600, u);
  const n0 = AUDIT.log.length; drawWide(t, { ...camOf({ look: [THEO_X + .6, 1.4, -11], L: 5, down: .05, F: 2300 }), extras: [] }, { tilt: false }); AUDIT.log.length = n0;
  blurPan(10); reset();   // the town leaves its own transform set: the phone starts from the screen's
  const at = [540 + Math.sin(t * 1.3) * 6, 850 + Math.sin(t * 1.9) * 5];
  drawPovPhone({ at, k, rot: Math.sin(t * 1.1) * .02, screen, over, glass, hands: { skin: TSKIN, skinS: TSKIN_S, watch: false } }); subject(at, k);
}
