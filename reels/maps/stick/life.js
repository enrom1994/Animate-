// life.js: the things that make a set look alive. Wind in trees, reeds, flags and washing; birds overhead; ducks on the water;
// chimney smoke; boats, bikes and carts on their routes; extras with a job (walking, poling a boat, fishing, chatting, sweeping).
// Every piece is a function of the film's time only, so frames can be drawn in any order and in parallel parts.
//   const L = makeLife(world, { seed });  L.birds(...); L.mover(boat, path, ...); L.extra(rig, { job: 'pole', ... });
//   each frame: L.update(t)  (before the page settles feet: extras are moved here, settled with the rest of the cast)
// The gate (stick/check.mjs LIFELESS) wants 3+ things moving in every second of a scene shot; each piece here is one named actor.
import * as THREE from 'three';
import { walk } from './stickman.js';
import { act, G } from './acting.js';
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#141414';
const toon = col => new THREE.MeshStandardMaterial({ color: col, roughness: 0.85, metalness: 0 });

// a polyline [[x, z], ...] walked by arc length: position and heading at distance s (looping or back and forth)
export function route(pts, { loop = true } = {}) {
  const seg = []; let L = 0;
  const P = loop ? [...pts, pts[0]] : pts;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, l, s0: L }); L += l; }
  const at = s => { let back = false;
    if (loop) s = ((s % L) + L) % L; else { const m = ((s % (2 * L)) + 2 * L) % (2 * L); back = m > L; s = back ? 2 * L - m : m; }
    const g = seg.find(q => s <= q.s0 + q.l) || seg[seg.length - 1], k = g.l ? (s - g.s0) / g.l : 0;
    const x = g.a[0] + (g.b[0] - g.a[0]) * k, z = g.a[1] + (g.b[1] - g.a[1]) * k; let yaw = Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]); if (back) yaw += Math.PI;
    return { x, z, yaw }; };
  return { at, length: L };
}

export function makeLife(world, { seed = 1 } = {}) {
  const group = new THREE.Group(); group.name = 'life'; world.add(group);
  const jobs = []; let nid = 0; const name = k => `${k} ${++nid}`;
  const L = { group, update: t => { for (const j of jobs) j(t); } };

  // wind: an object sways about its own origin (put the origin at the base: a tree's trunk foot, a reed clump, a flagpole foot)
  L.sway = (obj, { amp = 0.035, freq = 0.55, seed: s = nid++ } = {}) => { const r0 = obj.rotation.clone(), ph = hash(s) * 6.28;
    jobs.push(t => { const g = Math.sin(t * freq * 6.28 + ph) * 0.7 + Math.sin(t * freq * 2.3 * 6.28 + ph * 1.7) * 0.3;
      obj.rotation.set(r0.x + g * amp, r0.y, r0.z + g * amp * 0.6); }); return obj; };

  // a flag or a sheet on a line: a cloth that waves, fixed along one edge (on a pole when pole > 0)
  L.flag = (pos, { w = 1.2, h = 0.8, tex = null, col = '#d8473b', pole = 4, yaw = 0, amp = 0.12 } = {}) => {
    const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = yaw; g.name = name('flag'); g.userData.actor = g.name; group.add(g);
    if (pole) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, pole, 8), toon('#e8e4dc')); p.position.y = pole / 2; p.castShadow = true; g.add(p); }
    const geo = new THREE.PlaneGeometry(w, h, 16, 6); geo.translate(w / 2, 0, 0); const base = geo.attributes.position.array.slice();
    const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tex ? '#ffffff' : col, map: tex, side: THREE.DoubleSide, roughness: 0.9 }));
    cloth.position.set(0.05, (pole || h) - h / 2 - 0.05, 0); cloth.castShadow = true; g.add(cloth); const ph = hash(nid) * 6;
    jobs.push(t => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = base[i], k = x / w;
      a[i + 2] = Math.sin(x * 4.2 - t * 6.5 + ph) * amp * k + Math.sin(x * 9 - t * 11 + ph) * amp * 0.25 * k; a[i + 1] = base[i + 1] - k * k * amp * 0.4; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); });
    return g; };

  // birds: dark V-shaped gulls or crows wheeling over a spot, wings flapping then gliding
  // spread: how far above y they scatter (6 m suits birds; butterflies and moths want well under 1 m); bob: their up-and-down sway
  L.birds = (n, { center = [0, 0], r = 18, y = 14, col = INK, size = 0.5, spread = 6, bob = 1.2, wide = 1 } = {}) => {   // returns the birds made, so a film can hide one that strays too near the lens
    const made = [];
    for (let i = 0; i < n; i++) { const s = seed * 31 + i * 7.3, b = new THREE.Group(); b.name = name('bird'); b.userData.actor = b.name; b.userData.air = true; group.add(b); made.push(b);
      const m = toon(col), body = new THREE.Mesh(new THREE.CapsuleGeometry(0.05 * size / 0.5, 0.18 * size / 0.5, 3, 6), m); body.rotation.x = Math.PI / 2; b.add(body);
      const wings = [1, -1].map(sd => { const pv = new THREE.Group(); pv.position.x = 0.03 * sd; b.add(pv);
        const wg = new THREE.Mesh(wide > 1 ? new THREE.CylinderGeometry(0.5, 0.5, 0.015, 14).scale(0.42 * size / 0.5, 1, 0.12 * wide * size / 0.5).translate(0.21 * sd * size / 0.5, 0, 0)   // broad wings are ovals (butterflies, moths)
          : new THREE.BoxGeometry(0.42 * size / 0.5, 0.015, 0.12 * size / 0.5).translate(0.21 * sd * size / 0.5, 0, 0), m); pv.add(wg); return [pv, sd]; });
      const rr = r * (0.6 + hash(s) * 0.6), w = (0.18 + hash(s + 1) * 0.12) * (hash(s + 2) > 0.5 ? 1 : -1), ph = hash(s + 3) * 6.28, yy = y + hash(s + 4) * spread;
      jobs.push(t => { const a = ph + t * w; b.position.set(center[0] + Math.cos(a) * rr, yy + Math.sin(t * 0.7 + ph) * bob, center[1] + Math.sin(a) * rr);
        b.rotation.set(0, -a + (w > 0 ? 0 : Math.PI), w > 0 ? -0.25 : 0.25);
        const glide = wide <= 1 && Math.sin(t * 0.9 + ph) > 0.4, f = glide ? 0.15 : wide > 1 ? 0.35 + Math.sin(t * 19 + ph) * 0.9 : Math.sin(t * 11 + ph) * 0.7; for (const [pv, sd] of wings) pv.rotation.z = f * sd; }); }   // broad wings never glide flat: a flat oval reads as a disc
    return made;
  };

  // ducks: paddling slow loops on the water at height y, bobbing, now and then dipping the head
  L.ducks = (n, { center = [0, 0], r = 3, y = 0, seed: s0 = 1 } = {}) => {
    for (let i = 0; i < n; i++) { const s = seed * 17 + s0 * 5 + i * 3.1, d = new THREE.Group(); d.name = name('duck'); d.userData.actor = d.name; d.userData.air = true; group.add(d);
      const drake = hash(s) > 0.5, bodyM = toon(drake ? '#a8a49a' : '#a8814f'), headM = toon(drake ? '#2f8a52' : '#8f6b44');
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), bodyM); body.scale.set(0.8, 0.6, 1.25); body.position.y = 0.05; d.add(body); body.userData.noFloor = true;   // nobody stands on a duck
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 6), bodyM); tail.rotation.x = -2.2; tail.position.set(0, 0.12, -0.2); d.add(tail);
      const nk = new THREE.Group(); nk.position.set(0, 0.12, 0.14); d.add(nk);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.12, 8), drake ? headM : bodyM); neck.position.set(0, 0.04, 0); nk.add(neck);   // a neck, so the head reads apart from the body
      if (drake) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), toon('#f4f1ea')); ring.rotation.x = Math.PI / 2; ring.position.set(0, -0.01, 0); nk.add(ring); }
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), headM); head.position.set(0, 0.12, 0.03); nk.add(head);
      for (const sx of [-1, 1]) { const ey = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), toon('#111111')); ey.position.set(sx * 0.07, 0.14, 0.07); nk.add(ey); }
      const bill = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.11), toon('#f0a020')); bill.position.set(0, 0.105, 0.13); nk.add(bill);
      d.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noFloor = true; } });
      const rr = r * (0.4 + hash(s + 1) * 0.6), w = (0.08 + hash(s + 2) * 0.08) * (hash(s + 3) > 0.5 ? 1 : -1), ph = hash(s + 4) * 6.28;
      jobs.push(t => { const a = ph + t * w; d.position.set(center[0] + Math.cos(a) * rr, y + Math.sin(t * 2.3 + ph) * 0.015, center[1] + Math.sin(a) * rr * 0.7);
        d.rotation.y = Math.atan2(-Math.sin(a) * w, Math.cos(a) * w * 0.7); const dip = Math.max(0, Math.sin(t * 0.8 + ph) - 0.85) / 0.15; nk.rotation.x = dip * 1.6 + Math.sin(t * 3 + ph) * 0.08; }); }
  };

  // smoke from a chimney: soft puffs that rise, drift with the wind, swell and fade
  L.smoke = (pos, { n = 7, rise = 3.2, period = 5, drift = [0.8, 0.3], col = '#d9d6d0', size = 0.35 } = {}) => {
    const g = new THREE.Group(); g.name = name('smoke'); g.userData.actor = g.name; g.userData.air = true; group.add(g);
    const puffs = [...Array(n)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, depthWrite: false })); g.add(m); return [m, i / n]; });
    jobs.push(t => { for (const [m, o] of puffs) { const k = ((t / period + o) % 1); m.position.set(pos[0] + drift[0] * k * rise * 0.5 + Math.sin(t + o * 9) * 0.1, pos[1] + k * rise, pos[2] + drift[1] * k * rise * 0.5);
      m.scale.setScalar(0.5 + k * 1.6); m.material.opacity = Math.min(1, k * 6) * (1 - k) * 0.75; m.rotation.set(t * 0.2 + o, o * 3, 0); } });
    return g; };

  // anything that travels a route: a boat, a bike, a cart, a car. speed in m/s, offset in metres along the route
  L.mover = (obj, pts, { speed = 1.2, offset = 0, loop = true, y = 0, bob = 0, yawOff = 0, label = 'mover' } = {}) => {
    const R = route(pts, { loop }); if (!obj.name) obj.name = name(label); obj.userData.actor = obj.userData.actor || obj.name; if (!obj.parent) group.add(obj); const ph = hash(nid) * 6;
    const at = t => R.at(offset + t * speed);
    jobs.push(t => { const p = at(t); obj.position.set(p.x, y + Math.sin(t * 1.7 + ph) * bob, p.z); obj.rotation.y = p.yaw + yawOff; if (bob) obj.rotation.z = Math.sin(t * 1.3 + ph) * bob * 0.6; });
    return { obj, at }; };

  // an extra with a job. rig: a stickman (the page adds it to its cast, so the gate checks its feet and body).
  //   walk:  walks a route (route, speed)          pole:  stands and poles (on a boat: ride = the mover it stands on)
  //   fish:  sits or stands with a rod, a bite now and then        chat: talks with gestures (faces `toward`)
  //   sweep: sweeps a broom side to side           wave:  waves now and then        sit: sits and turns the head (a bench)
  L.extra = (rig, { job = 'walk', route: pts = null, speed = 1.1, offset = 0, at = [0, 0, 0], yaw = 0, ride = null, rideAt = [0, 0, 0], toward = null, seed: s0 = nid, face = { eyes: 'normal', mouth: 'smile' } } = {}) => {
    rig.root.userData.actor = rig.root.name; const R = pts ? route(pts) : null, S = s0 * 3.7 + seed;
    if (job === 'sit' && ride) rig.root.userData.seated = true;   // on a boat's bench: placed by rideAt (hips on the seat), not settled; the gate skips its feet
    const gest = ['present', 'emph', 'count', 'shrug', 'point', 'think', 'rest'];
    const beats = []; for (let k = 0, tt = hash(S) * 2; tt < 200; k++) { beats.push([tt, gest[Math.floor(hash(S + k) * gest.length)]]); tt += 1.4 + hash(S + k + 9) * 1.8; }
    const place = (x, y, z, yw) => { rig.root.visible = true; rig.root.position.set(x, y, z); rig.root.rotation.set(0, yw, 0); };
    jobs.push(t => {
      if (job === 'walk' && R) { const d = offset + t * speed, p = R.at(d); place(p.x, at[1], p.z, p.yaw); act(rig, t, { base: { ...walk(d), mix: 0.7 }, seed: S, face, energy: 0.8 }); return; }
      if (ride) { const b = ride.obj; b.updateMatrixWorld(); const v = new THREE.Vector3(...rideAt).applyMatrix4(b.matrixWorld); place(v.x, v.y, v.z, b.rotation.y + yaw); }
      else place(at[0], at[1], at[2], toward ? Math.atan2(toward[0] - at[0], toward[1] - at[2]) : yaw);
      if (job === 'pole') { const k = (t * 0.55 + hash(S)) % 1, push = Math.sin(k * Math.PI * 2);
        act(rig, t, { base: { aL: [1.2 + push * 0.5, 0.35, -0.9 - push * 0.4], aR: [1.5 + push * 0.5, 0.3, -0.7 - push * 0.4], lean: 0.1 + push * 0.12, mix: 0.92 }, seed: S, face, energy: 0.5 }); return; }
      if (job === 'fish') { const bite = Math.max(0, Math.sin(t * 0.6 + hash(S) * 6) - 0.8) / 0.2;
        act(rig, t, { base: { aL: [1.0 + bite * 0.5, 0.2, -0.6], aR: [1.0 + bite * 0.5, 0.25, -0.6], lean: 0.05 - bite * 0.1, mix: 0.9 }, seed: S, face: bite > 0.3 ? { eyes: 'wide', mouth: 'o' } : face, energy: 0.6 }); return; }
      if (job === 'sweep') { const sw = Math.sin(t * 2.4 + hash(S) * 6);
        act(rig, t, { base: { aL: [0.7, 0.2 + sw * 0.25, -0.5], aR: [0.5, 0.15 - sw * 0.2, -0.9], twist: sw * 0.25, lean: 0.15, mix: 0.9 }, seed: S, face, energy: 0.6 }); return; }
      if (job === 'wave') { act(rig, t, { beats: beats.map(([bt], k) => [bt, k % 3 === 0 ? 'wave' : 'rest']), seed: S, face, energy: 0.9 }); return; }
      if (job === 'sit') { act(rig, t, { base: { lL: [1.45, 1.45], lR: [1.45, 1.45], drop: -0.22, aL: [0.3, 0.2, -0.9], aR: [0.3, 0.2, -0.9], mix: 0.8, turn: Math.sin(t * 0.4 + hash(S) * 6) * 0.5 }, seed: S, face, energy: 0.7 }); return; }
      act(rig, t, { beats, seed: S, face, talk: true, words: beats.map(([bt]) => ({ s: bt, e: bt + 0.8 })), energy: 1 });   // chat
    });
    return rig; };

  // reeds or tall grass: clumps of thin blades that bend in the wind (one actor per clump)
  L.reeds = (spots, { h = 1.4, n = 9, col = '#7d8a3c' } = {}) => {
    const m = toon(col); spots.forEach(([x, y, z], i) => { const c = new THREE.Group(); c.position.set(x, y, z); c.name = name('reeds'); c.userData.actor = c.name; group.add(c);
      for (let k = 0; k < n; k++) { const s = i * 13 + k, bl = new THREE.Mesh(new THREE.ConeGeometry(0.025, h * (0.6 + hash(s) * 0.6), 4), m);
        const pv = new THREE.Group(); pv.position.set((hash(s + 1) - 0.5) * 0.5, 0, (hash(s + 2) - 0.5) * 0.5); bl.position.y = bl.geometry.parameters.height / 2; pv.add(bl); pv.rotation.z = (hash(s + 3) - 0.5) * 0.3; c.add(pv); }
      L.sway(c, { amp: 0.09, freq: 0.45 + hash(i) * 0.2, seed: i }); }); };

  return L;
}
