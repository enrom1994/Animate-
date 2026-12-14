// acting.js: the cast never stands still. A character is driven by beats (a named gesture from a word time), blended in fast
// with a little overshoot, on top of a life layer that never stops: breathing, a weight shift, blinks, small head moves, and,
// when the character is the one speaking, a mouth that moves on every word of the voice and a nod on each stressed word.
//   act(rig, t, { beats: [[Wd('why'), 'shrug'], ...], face: { brow: 'up' }, talk: true, words, base: walk(d) })
// Gestures are partial poses (see stickman.js): arms [shoulder forward, shoulder out, elbow bend], plus lean/twist/tilt/nod/turn/cock/drop.

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const L = (a, b, k) => a + (b - a) * k;
const outBack = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const REST = [0.06, 0.2, -0.3];
export const G = {
  rest:     {},
  present:  { aL: [0.85, 0.7, -0.55], aR: [0.85, 0.7, -0.55], lean: -0.03, cock: 0.06 },          // open hands: "these are..."
  point:    { aR: [1.5, 0.3, -0.05], aL: [0.15, 0.25, -0.5], twist: -0.12, lean: -0.04 },          // point ahead with the right arm
  pointL:   { aL: [1.5, 0.3, -0.05], aR: [0.15, 0.25, -0.5], twist: 0.12, lean: -0.04 },
  pointOut: { aR: [1.05, 1.2, -0.05], aL: [0.15, 0.2, -0.5], twist: -0.08, turn: -0.35 },         // point out to his side
  pointUp:  { aR: [2.75, 0.3, -0.1], aL: [0.2, 0.25, -0.6], lean: -0.05, nod: -0.12 },
  thumb:    { aR: [0.9, 0.85, -2.3], turn: -0.25, cock: 0.1 },                                       // thumb back over the shoulder
  shrug:    { aL: [0.45, 0.95, -1.55], aR: [0.45, 0.95, -1.55], drop: 0.015, cock: 0.18, nod: -0.05 },
  shock:    { aL: [2.35, 0.85, -0.35], aR: [2.35, 0.85, -0.35], lean: -0.09, nod: -0.12, drop: -0.01 },
  headGrab: { aL: [2.15, 0.62, -2.15], aR: [2.15, 0.62, -2.15], lean: 0.04, nod: 0.06 },
  emph:     { aR: [1.15, 0.3, -1.6], aL: [0.3, 0.25, -0.9], lean: 0.05, nod: 0.12 },               // a fist on the stressed word
  count:    { aR: [1.3, 0.35, -1.25], aL: [0.75, 0.4, -1.1], cock: -0.08 },
  think:    { aR: [1.0, 0.05, -2.35], aL: [0.55, 0.05, -1.75], cock: 0.16, nod: 0.05, turn: 0.2 },
  cheer:    { aL: [2.8, 0.55, -0.15], aR: [2.8, 0.55, -0.15], lean: -0.06, nod: -0.1, drop: 0.02 },
  wave:     { aR: [2.55, 0.4, -0.55], aL: [0.1, 0.22, -0.4], cock: 0.12 },
  balance:  { aL: [0.25, 1.35, -0.15], aR: [0.25, 1.35, -0.15] },
  reach:    { aR: [1.45, 0.25, -0.1], aL: [1.3, 0.3, -0.2], lean: 0.12 },
  stop:     { aR: [1.5, 0.2, -0.1], aL: [0.0, 0.15, -0.2], lean: -0.03, nod: -0.05 },             // palm out: "no"
  cross:    { aL: [0.95, -0.35, -2.1], aR: [0.95, -0.35, -2.1], nod: -0.04 },                       // arms folded
  sad:      { aL: [0.0, 0.08, -0.15], aR: [0.0, 0.08, -0.15], lean: 0.12, nod: 0.3, drop: -0.02 },
  hug:      { aL: [1.25, 0.7, -1.6], aR: [1.25, 0.7, -1.6], lean: 0.12, nod: 0.1 },
  cold:     { aL: [0.85, -0.25, -2.0], aR: [0.85, -0.25, -2.0], lean: 0.06, nod: 0.12, drop: -0.02 },
};
const KEYS = ['lean', 'twist', 'tilt', 'nod', 'turn', 'cock', 'drop'];
function blendPose(a, b, k) {
  const o = {}; for (const s of ['aL', 'aR']) { const x = a[s] || REST, y = b[s] || REST; o[s] = x.map((v, i) => L(v, y[i], k)); }
  for (const s of KEYS) o[s] = L(a[s] ?? 0, b[s] ?? 0, k); return o;
}
const wobble = (t, f, p) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.17 + p * 1.9) * 0.4;

// the voice's words in a time range: is a word being spoken at t, and how far into it
function speaking(words, t) { for (const w of words) { if (t < w.s) return null; if (t <= w.e) return w; } return null; }

export function act(rig, t, { beats = [], base = {}, face = {}, talk = false, words = [], energy = 1, seed = 0, blend = 0.22, hold = null } = {}) {
  // the gesture: the last beat that has started, blended from the one before with an overshoot
  let cur = G.rest, prev = G.rest, t0 = -9;
  for (const [at, name] of beats) { if (t < at) break; prev = cur; cur = typeof name === 'string' ? G[name] : name; t0 = at; }
  const k = clamp((t - t0) / blend); let p = blendPose(prev, cur, outBack(k));
  // the life layer
  const e = energy, sd = seed * 1.37;
  p.drop += Math.sin(t * 2.1 + sd) * 0.006 * e;                                  // breathing
  p.tilt += wobble(t, 0.9, sd) * 0.035 * e;                                       // weight shift
  p.twist += wobble(t, 0.7, sd + 2) * 0.05 * e;
  p.turn += wobble(t, 0.8, sd + 4) * 0.12 * e; p.cock += wobble(t, 0.6, sd + 6) * 0.06 * e;
  for (const s of ['aL', 'aR']) p[s] = p[s].map((v, i) => v + wobble(t, 1.3 + i * 0.4, sd + (s === 'aL' ? 1 : 3) + i) * 0.05 * e);
  const w = talk ? speaking(words, t) : null;
  if (w) { const into = t - w.s; p.nod += Math.sin(clamp(into / 0.18) * Math.PI) * 0.07 * e; p.cock += Math.sin(t * 7.1 + sd) * 0.02; }
  // a stressed word lands harder: a quick nod down at each beat
  if (t - t0 < 0.3) p.nod += Math.sin(clamp((t - t0) / 0.3) * Math.PI) * 0.06 * e;
  // base (a walk cycle or a shot's own pose) wins for whatever it sets; arms from the base are mixed with the gesture
  for (const s of ['lL', 'lR', 'spread']) if (base[s] !== undefined) p[s] = base[s];
  for (const s of ['aL', 'aR']) if (base[s]) p[s] = base[s].map((v, i) => L(v, p[s][i], base.mix ?? 0.5));
  for (const s of KEYS) if (base[s] !== undefined) p[s] += base[s];
  if (hold) Object.assign(p, hold);
  if (cur === G.wave || cur.wave) { p.aR = [p.aR[0], p.aR[1] + Math.sin(t * 13) * 0.35, p.aR[2] + Math.sin(t * 13 + 1) * 0.25]; }
  rig.pose(p);
  // the face: blinks, the mouth on the voice's words, the eyes glancing
  const f = { ...face };
  const bl = (t + seed * 0.71) % 3.1; if (bl < 0.09 && !face.eyes?.match?.(/closed|happy/)) f.eyes = 'closed';
  if (w) { const ph = Math.floor((t - w.s) * 11); f.mouth = ph % 2 ? 'talk' : (face.mouth === 'grin' ? 'grin' : 'open'); }
  else if (talk && face.mouthRest) f.mouth = face.mouthRest;
  delete f.mouthRest;
  rig.face(f);
}
