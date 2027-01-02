// ---------- tl.js: timeline, actors and camera ----------
// Write what happens and when; the timeline does the in-betweens:
//   const dez = actor({ name: 'dez', style: 'classic', s: 520, x: 200, y: FLOOR, cols: ['#4fa84a', '#4fa84a'] });
//   dez.pose(0, 'stand').move(.4, 1.6, 640).pose(.4, 'walk').pose(1.6, 'cheer', { blend: .2 }).face(1.6, 'happy');
//   ... in a shot: dez.draw(ctx, t);
// Walks and runs are phased by distance travelled, so feet never slide. Climbs by height climbed.
// Arms overshoot slightly into a new pose and the head follows a beat later (follow-through);
// stopping tips the body forward; blinks, breathing and talking mouths are automatic.

const EASES = {
  linear: t => t, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3), inout: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  back: t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  soft: t => { const c = .7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1,
  step: t => t < 1 ? 0 : 1, sine: t => .5 - Math.cos(t * Math.PI) / 2,
};
const ezf = e => typeof e === 'function' ? e : (EASES[e || 'inout'] || EASES.inout);
const mix = (a, b, w) => typeof a === 'number' ? lerp(a, b, w) : Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], w)) : Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k] ?? a[k], w)]));
// a keyframe track: keys [[t, value, ease-into-this-key]]; holds before the first and after the last
function track(keys) {
  const K = keys.slice().sort((a, b) => a[0] - b[0]);
  const at = t => {
    if (!K.length) return undefined;
    if (t <= K[0][0]) return K[0][1];
    for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i]; return mix(a[1], b[1], ezf(b[2])((t - a[0]) / (b[0] - a[0]))); }
    return K[K.length - 1][1];
  };
  return { keys: K, at, add(t, v, e) { K.push([t, v, e]); K.sort((a, b) => a[0] - b[0]); return this; } };
}
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

function actor(o) {
  const A = { o: Object.assign({ style: 'classic', s: 500, flip: 1 }, o) };
  const seed = (o.name || 'a').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const X = track([[-1e9, o.x || 0, 'linear']]), Y = track([[-1e9, o.y || 0, 'linear']]);
  const poses = [{ t: -1e9, name: o.pose || 'stand', blend: .001 }], faces = [{ t: -1e9, mood: o.mood || 'calm', blend: .001 }];
  const flips = [[-1e9, o.flip || 1]], looks = track([[-1e9, o.look || [0, 0]]]), turns = track([[-1e9, o.turn ?? .35]]), alphas = track([[-1e9, o.alpha ?? 1]]);
  const says = [], grips = [], squashes = [], arcs = [], props = [];
  A.x = t => X.at(t); A.y = t => Y.at(t) - arcs.reduce((h, a) => h + (t > a[0] && t < a[1] ? a[2] * 4 * ((t - a[0]) / (a[1] - a[0])) * (1 - (t - a[0]) / (a[1] - a[0])) : 0), 0);
  A.flipAt = t => { let f = flips[0][1]; for (const [ft, v] of flips) if (t >= ft) f = v; return f; };
  // ---- authoring (all chainable)
  A.pos = (t, x, y, e = 'linear') => { X.add(t, x, e); if (y != null) Y.add(t, y, e); return A; };
  A.move = (t0, t1, x, y, e = 'inout') => { X.add(t0, X.at(t0), 'linear'); X.add(t1, x, e); if (y != null) { Y.add(t0, Y.at(t0), 'linear'); Y.add(t1, y, e); } return A; };
  A.pose = (t, name, opt = {}) => { poses.push(Object.assign({ t, name, blend: .28 }, opt)); poses.sort((a, b) => a.t - b.t); return A; };
  A.face = (t, mood, opt = {}) => { faces.push(Object.assign({ t, mood, blend: .14 }, opt)); faces.sort((a, b) => a.t - b.t); return A; };
  A.flip = (t, v) => { flips.push([t, v]); flips.sort((a, b) => a[0] - b[0]); return A; };
  A.look = (t, v, e) => { looks.add(t, v, e); return A; };
  A.turn = (t, v, e) => { turns.add(t, v, e); return A; };
  const emotes = [], shivers = [];
  A.emote = (t, kind, dur = 1.3) => { emotes.push([t, kind, dur]); return A; };   // a reaction symbol by the head (see drawEmote)
  A.alpha = (t, v, e) => { alphas.add(t, v, e); return A; };
  A.say = (t0, t1) => { says.push([t0, t1]); return A; };
  // shaking with cold: the whole body jitters in bursts, the head harder, the teeth chatter. amt 1 = badly cold
  A.shiver = (t0, t1, amt = 1, ramp = .5) => { shivers.push([t0, t1, amt, ramp]); return A; };
  A.shiverAt = t => { let k = 0; for (const [a, b, m, q] of shivers) if (t >= a && t <= b) k = Math.max(k, m * Math.min(1, (t - a) / q, (b - t) / Math.min(q, .2))); return k * (.62 + .38 * Math.pow(Math.abs(Math.sin(t * 2.6 + seed)), .6)); };
  A.grip = (t0, t1, k, fn, blend = .15) => { grips.push({ t0, t1, k, fn, blend }); return A; };
  A.squash = (t, amt = .82, dur = .28) => { squashes.push([t, amt, dur]); return A; };
  A.prop = (t0, t1, fn) => { props.push([t0, t1, fn]); return A; };
  // a jump with anticipation, air pose, landing squash; from x0 to x1 with height h px
  A.jump = (t0, t1, x1, h, opt = {}) => {
    A.pose(t0 - .2, 'jumpCrouch', { blend: .14 }).pose(t0, 'jumpAir', { blend: .12 }).pose(t1, 'crouch', { blend: .06 }).pose(t1 + .22, opt.land || 'stand', { blend: .25 });
    A.move(t0, t1, x1, opt.y1, 'linear'); arcs.push([t0, t1, h]); A.squash(t1, .8, .3); A.squash(t0 - .02, 1.12, .2); return A;
  };
  // ---- evaluation
  const vel = t => (X.at(t + .02) - X.at(t - .02)) / .04;
  function keyPose(k, t) {
    let base;
    if (typeof k.name === 'object') base = k.name;
    else if (POSES[k.name]) base = POSES[k.name];
    else if (CYCLES[k.name]) {
      const r = k.rate ?? CYCLE_RATE[k.name], S = A.o.s, fl = A.flipAt(t);
      let ph;
      if (r === 'dist') ph = X.at(t) * fl / (strideOf(k.name, A.o.style) * S * (k.stride || 1));
      else if (r === 'climb') ph = -Y.at(t) / (STRIDE.climb * S);
      else ph = (t - k.t) * r;
      base = CYCLES[k.name](ph + (k.ph || 0), t);
      if (k.stride) { const f = base.feet, h = k.stride, z = q => [q[0] * h, q[1] + (.96 - q[1]) * (1 - h) * .6]; base = Object.assign({}, base, { feet: { L: z(f.L), R: z(f.R) } }); }
    } else base = POSES.stand;
    if (k.hands || k.feet || k.root || k.hand || k.lean != null || k.head != null || k.rot != null) {
      base = Object.assign({}, base, { hands: Object.assign({}, base.hands, k.hands || {}), feet: Object.assign({}, base.feet, k.feet || {}), hs: Object.assign({}, base.hs || {}, k.hand || {}) });
      for (const q of ['root', 'lean', 'head', 'rot']) if (k[q] != null) base[q] = k[q];
    }
    return base;
  }
  A.poseAt = t => {
    let i = 0; while (i + 1 < poses.length && poses[i + 1].t <= t) i++;
    const k = poses[i], cur = keyPose(k, t);
    if (i === 0) return cur;
    const prev = keyPose(poses[i - 1], t), u = (t - k.t) / Math.max(k.blend, 1e-3);
    const w = EASES.inout(clamp(u)), wh = u >= 1 ? 1 : EASES[k.arms || 'soft'](clamp(u));
    const p = blendPose(prev, cur, w, wh);
    const uh = clamp((t - k.t - .06) / Math.max(k.blend, 1e-3));   // the head arrives a beat late
    p.head = lerp(prev.head, cur.head, EASES.inout(uh));
    return p;
  };
  A.faceAt = t => {
    let i = 0; while (i + 1 < faces.length && faces[i + 1].t <= t) i++;
    const k = faces[i]; if (!MOODS[k.mood] && !MOODS['_' + k.mood]) { MOODS['_' + k.mood] = 1; console.error('unknown face "' + k.mood + '": it would draw as calm'); }
    const m = Object.assign({}, MOODS[k.mood] || MOODS.calm, k.set || {});
    if (i === 0) return m;
    const pk = faces[i - 1], pm = Object.assign({}, MOODS[pk.mood] || MOODS.calm, pk.set || {});
    return blendFace(pm, m, EASES.inout(clamp((t - k.t) / Math.max(k.blend, 1e-3))));
  };
  A.blinkAt = t => {   // seeded blinks every 2.2-4.2 s, 0.14 s each
    let bt = hash(seed) * 2; let i = 0;
    while (bt < t + .2 && i < 400) { const d = t - bt; if (d > -.07 && d < .07) return 1 - Math.abs(d) / .07; bt += 2.2 + 2 * hash(seed + ++i); }
    return 0;
  };
  A.state = (t, extra = {}) => {
    const p = Object.assign({}, A.poseAt(t)), fl = A.flipAt(t);
    // stopping tips the body forward, starting leans back
    const dv = (vel(t - .1) - vel(t)) * fl / A.o.s;
    p.lean += clamp(dv * .09, -.16, .16);
    let sq = 1; for (const [st, amt, dur] of squashes) { const d = t - st; if (d >= 0 && d < dur) sq *= lerp(amt, 1, EASES.elastic(d / dur)); }
    let talk = 0; for (const [a, b] of says) if (t >= a && t <= b) talk = .3 + .7 * Math.abs(Math.sin((t - a) * 17 + seed));
    const grip = {};
    for (const g of grips) if (t >= g.t0 - g.blend && t <= g.t1 + g.blend) {
      const w = t < g.t0 ? EASES.inout(1 - (g.t0 - t) / g.blend) : t > g.t1 ? EASES.inout(1 - (t - g.t1) / g.blend) : 1;
      grip[g.k] = { pt: g.fn(t), w };
    }
    const face = A.faceAt(t);
    let ki = 0; while (ki + 1 < poses.length && poses[ki + 1].t <= t) ki++;
    const offGround = poses.length && ['climb', 'swim', 'tread'].includes(poses[ki].name);
    // moving across the frame turns the face to a side view, and back to three-quarter on stopping (autoTurn: false keeps the typed turn)
    let turn = turns.at(t);
    if (A.o.autoTurn !== false) { const sp = Math.abs(X.at(t + .12) - X.at(t - .12)) / .24 / A.o.s, w = EASES.inout(clamp((sp - .25) / .55)); turn = lerp(turn, turn < 0 ? -1 : 1, w); }
    const sv = A.shiverAt(t), J = (n, hz) => Math.sin(t * TAU * hz + n * 2.1 + seed) * sv;
    if (sv > 0) { p.head += J(1, 9.3) * .085; p.lean += J(2, 7.7) * .022; const h2 = {}; for (const k of ['L', 'R']) h2[k] = [p.hands[k][0] + J(k === 'L' ? 3 : 4, 9.7) * .035, p.hands[k][1] + J(k === 'L' ? 5 : 6, 8.3) * .035]; p.hands = h2; }
    const f = Object.assign({}, A.o, { x: A.x(t) + J(7, 8.9) * .0075 * A.o.s, chatter: sv > .3 ? sv : 0, y: A.y(t), ground: Y.at(t), flip: fl, pose: p, face, look: looks.at(t), turn, alpha: alphas.at(t), vx: vel(t), vy: (A.y(t + .02) - A.y(t - .02)) / .04,
      blink: face.eye > .15 ? A.blinkAt(t) : 0, talk, squash: sq, seed }, offGround ? { shadow: false } : {}, extra);
    // a grip pulls the hand target toward a world point, blended in and out
    if (Object.keys(grip).length) {
      const free = drawFigureTargets(f);
      f.grip = {}; for (const k in grip) f.grip[k] = lerp2(free[k], grip[k].pt, grip[k].w);
    }
    for (const [a, b, fn] of props) if (t >= a && t <= b) { const prev = f.prop; f.prop = (ctx, hands, fl2) => { prev && prev(ctx, hands, fl2); fn(ctx, hands, fl2, t); }; }
    return f;
  };
  // fast moves leave a smear: two faint copies a beat behind (off with smear: false on the actor)
  A.draw = (ctx, t, extra = {}) => {
    const f = A.state(t, extra); if (f.alpha <= .001) return null;
    if (A.o.smear !== false && f.name !== '_ghost' && !f.dry) {
      const a = drawFigure(ctx, Object.assign({}, f, { dry: true })), b = drawFigure(ctx, Object.assign({}, A.state(t - 1 / 30, extra), { dry: true }));
      // limb speed relative to the body, so travelling alone does not smear
      const mx = a.hip[0] - b.hip[0], my = a.hip[1] - b.hip[1];
      const v = Math.max(...['L', 'R'].map(k => Math.hypot(a.hands[k][0] - b.hands[k][0] - mx, a.hands[k][1] - b.hands[k][1] - my))) / A.o.s;
      if (v > .07) { const k = Math.min(1, (v - .07) / .1); for (const [dt, al] of [[2 / 60, .16], [1 / 60, .3]]) drawFigure(ctx, Object.assign({}, A.state(t - dt, extra), { name: '_ghost', limbsOnly: true, shadow: false, alpha: (f.alpha ?? 1) * al * k })); }
    }
    const out = drawFigure(ctx, f);
    if (out && f.name !== '_ghost') for (const [t0, kind, dur] of emotes) drawEmote(ctx, kind, out.head[0], out.head[1], out.head[2], t - t0, dur, f.flip || 1, f.curl || f.hat === 'tophat' || f.hat === 'crown' || f.hat === 'beret' || f.hat === 'bun' ? .75 : 0);
    return out;
  };
  return A;
}
// where the hands would be without grips (world space), for blending a grip in
function drawFigureTargets(f) {
  const st = f.build ? Object.assign({}, STYLES[f.style || 'classic'], f.build) : STYLES[f.style || 'classic'], s = f.s, fl = f.flip || 1, p = f.pose;
  const legL = st.leg[0] + st.leg[1], armL = st.arm[0] + st.arm[1];
  const hipX = f.x + p.root[0] * legL * s * fl, hipY = f.y - (st.hip - p.root[1] * legL) * s;
  const nx = hipX + Math.sin(p.lean) * fl * st.torso * s, ny = hipY - Math.cos(p.lean) * st.torso * s;
  const o = {}; for (const k of ['L', 'R']) { const sh = shoulderAt(st, s, fl, hipX, hipY, nx, ny, k); o[k] = [sh[0] + p.hands[k][0] * armL * s * fl, sh[1] + p.hands[k][1] * armL * s]; } return o;
}

// ---- camera: keys [[t, {x, y, z, r} | {follow: actor, dx, dy, z}, ease]]; (x, y) is the world point at the frame centre.
//   .hit(t, amp, dur)    shake on an impact          .punch(t, amt, dur)   a quick zoom-in that settles back
//   .apply(ctx, t, depth) depth < 1 for far layers (they move less: parallax), > 1 for near ones
//   .frame(actor, t, {z, head})  a key value that frames an actor (head room above, feet in shot)
function camera(keys, opt = {}) {
  const res = (v, t) => { if (!v.follow) return Object.assign({ r: 0 }, v); const a = v.follow; return { x: a.x(t) + (v.dx || 0), y: a.y(t) - (v.dy ?? a.o.s * .5), z: v.z || 1, r: v.r || 0 }; };
  const K = keys.slice().sort((a, b) => a[0] - b[0]);
  const base = t => {
    if (t <= K[0][0]) return res(K[0][1], t);
    for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = res(K[i - 1][1], t), b = res(K[i][1], t); return mix(a, b, ezf(K[i][2])((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); }
    return res(K[K.length - 1][1], t);
  };
  const hits = [], punches = [];
  const C = {
    hit(t, amp = 18, dur = .35) { hits.push([t, amp, dur]); return C; },
    punch(t, amt = .12, dur = .35) { punches.push([t, amt, dur]); return C; },
    shakeAt(t) { let x = 0, y = 0, r = 0; for (const [ht, a, d] of hits) { const u = t - ht; if (u >= 0 && u < d) { const k = a * Math.pow(1 - u / d, 2); x += Math.sin(u * 61 + ht) * k; y += Math.cos(u * 53 + ht * 2) * k * .8; r += Math.sin(u * 47) * k * .0009; } } return { x, y, r }; },
    at(t) {
      const c = base(t), sh = C.shakeAt(t), dr = opt.drift ?? 1;
      let z = c.z; for (const [pt, amt, d] of punches) { const u = t - pt; if (u >= 0 && u < d) z *= 1 + amt * (u < .06 ? u / .06 : Math.pow(1 - (u - .06) / (d - .06), 2)); }
      const hx = (Math.sin(t * 1.3) * 5 + Math.sin(t * 3.1) * 1.6) * dr, hy = Math.cos(t * 1.1) * 4 * dr;
      return { x: c.x + sh.x + hx, y: c.y + sh.y + hy, z, r: c.r + sh.r + Math.sin(t * .9) * .003 * dr };
    },
    apply(ctx, t, depth = 1) {
      const c = C.at(t), ax = opt.anchor ? opt.anchor[0] : W / 2, ay = opt.anchor ? opt.anchor[1] : H / 2;
      const z = 1 + (c.z - 1) * depth, x = ax + (c.x - ax) * depth, y = ay + (c.y - ay) * depth;
      ctx.translate(W / 2, H / 2); ctx.rotate(c.r * depth); ctx.scale(z, z); ctx.translate(-x, -y); return c;
    },
    frame(a, t, o = {}) { const s = a.o.s; return { x: a.x(t) + (o.dx || 0), y: a.y(t) - s * (o.head ?? .55), z: o.z || (H * .42) / s }; },
  };
  return C;
}
// parallax layers: layers = [{ depth, blur, draw(ctx) }] drawn far to near through one camera
function layers(ctx, cam, t, L) {
  for (const l of L) { ctx.save(); cam.apply(ctx, t, l.depth ?? 1); if (l.blur) ctx.filter = `blur(${l.blur}px)`; l.draw(ctx); ctx.restore(); }
}
// sound cues the film wants (read by the shared sound tool): cue(t, 'splash')
window.CUES = window.CUES || [];
function cue(t, name, gain = 1) { window.CUES.push({ t, name, gain }); return t; }
