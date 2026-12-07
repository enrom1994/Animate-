// rig.js — a tractor and a 48 ft flatbed with a lift axle, at real size, nose toward +x.
//   const T = await flatbedRig();  T.group (add to the scene); T.setLift(u) 0 = down on the road, 1 = raised;
//   T.setLoad(u) 0 = empty deck, 1 = the coils set down on it; T.axles: x of the lift axle and the tandem pair (rig frame).
// Measurements (US): trailer 48 ft (14.63 m) long, 102 in (2.59 m) wide, deck top 60 in (1.52 m); tandem pair 49 in (1.245 m)
// apart; the lift axle 10 ft (3.05 m) ahead of the rearmost axle, so the three make a group 10 ft long (the bridge-formula
// figure in SOURCES.md). The trailer's wheels are the tractor model's own dual-wheel sets, so they match it exactly.
import * as THREE from 'three';
import { tractor } from './models.js';
const TL = new THREE.TextureLoader(), ENV = '/why/assets/env/';
const tex = (n, rep, srgb) => { const t = TL.load(ENV + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const M = {
  steel: new THREE.MeshStandardMaterial({ color: '#2b2d31', metalness: .7, roughness: .45 }),
  rail: new THREE.MeshStandardMaterial({ color: '#c8cdd3', metalness: .9, roughness: .3 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#151516', roughness: .85 }),
  red: new THREE.MeshStandardMaterial({ color: '#c42a24', emissive: '#5a0e0b', roughness: .4 }),
  amber: new THREE.MeshStandardMaterial({ color: '#f0a030', emissive: '#6a3a00', roughness: .4 }),
  coil: new THREE.MeshStandardMaterial({ color: '#b9bec5', metalness: .95, roughness: .28 }),
  coilEye: new THREE.MeshStandardMaterial({ color: '#5d6168', metalness: .9, roughness: .5, side: THREE.DoubleSide }),
  wood: new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: .8 }),
  strap: new THREE.MeshStandardMaterial({ color: '#e0b21b', roughness: .6 }),
};
const deckMat = () => new THREE.MeshStandardMaterial({ map: tex('weathered_planks_diffuse_1k.jpg', [1, 9], true), normalMap: tex('weathered_planks_nor_gl_1k.jpg', [1, 9]), roughnessMap: tex('weathered_planks_rough_1k.jpg', [1, 9]) });
const box = (parent, mat, x0, y0, z0, x1, y1, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const cylX = (parent, mat, r, x0, x1, y, z, seg = 32) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, x1 - x0, seg), mat); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const cylZ = (parent, mat, r, z0, z1, x, y, seg = 32) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1 - z0, seg), mat); m.rotation.x = Math.PI / 2; m.position.set(x, y, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
export async function flatbedRig() {
  const g = new THREE.Group(), T = await tractor(); g.add(T); g.updateMatrixWorld(true);
  // the tractor's rear dual-wheel sets: where they are (the fifth wheel sits over them) and copies for the trailer
  const sets = {}; T.traverse(o => { const k = /rear_wheel_set_(\d)_([LR])/i.exec(o.name || ''); if (k && !sets[k[0]]) sets[k[0]] = o; });
  const centre = o => new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
  const rearX = Object.values(sets).map(o => centre(o).x), fifth = rearX.reduce((a, b) => a + b, 0) / rearX.length;
  const wheelPair = (x) => { const pair = new THREE.Group();
    for (const o of Object.values(sets).filter(o => /set_1_/i.test(o.name))) { const holder = new THREE.Group(); holder.applyMatrix4(o.parent.matrixWorld); holder.add(o.clone(true)); holder.position.x += x - centre(o).x; pair.add(holder); }
    pair.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); return pair; };
  const WR = centre(Object.values(sets)[0]).y;   // wheel centre height = tyre radius
  // the trailer, in its own group: front just ahead of the fifth wheel
  const TR = new THREE.Group(); g.add(TR);
  const front = fifth + 1.0, LEN = 14.63, rear = front - LEN, HW = 1.295, DECK = 1.52;
  box(TR, deckMat(), rear, DECK - .06, -HW + .05, front, DECK, HW - .05);                                    // the wooden deck
  for (const s of [1, -1]) { box(TR, M.rail, rear, DECK - .2, s * HW - .06, front, DECK + .01, s * HW);       // side rails
    for (let x = rear + .4; x < front - .2; x += .61) box(TR, M.steel, x - .05, DECK - .22, s * HW - .09, x + .05, DECK - .19, s * HW + .005); }   // stake pockets
  for (const s of [1, -1]) box(TR, M.steel, rear, DECK - .62, s * .48 - .07, front - .3, DECK - .06, s * .48 + .07);   // main beams
  for (let x = rear + .3; x < front; x += .9) box(TR, M.steel, x - .04, DECK - .2, -HW + .06, x + .04, DECK - .06, HW - .06);   // cross members
  for (const s of [1, -1]) { box(TR, M.steel, front - 3.0, .32, s * .7 - .06, front - 2.88, DECK - .6, s * .7 + .06); box(TR, M.steel, front - 3.1, .0, s * .7 - .15, front - 2.78, .06, s * .7 + .15); }   // landing gear
  box(TR, M.steel, rear - .05, .55, -1.1, rear + .05, .7, 1.1); for (const s of [1, -1]) box(TR, M.steel, rear + .02, .7, s * .7 - .05, rear + .12, DECK - .2, s * .7 + .05);   // rear guard
  for (const s of [1, -1]) { box(TR, M.red, rear - .02, DECK - .17, s * 1.05 - .08, rear + .01, DECK - .07, s * 1.05 + .08); box(TR, M.amber, front - .3, DECK - .15, s * HW - .01, front - .2, DECK - .09, s * HW + .02); }
  // axles: the tandem pair at the back, the lift axle 10 ft ahead of the rearmost axle
  const a1 = rear + 1.15, a2 = a1 + 1.245, aL = a1 + 3.05;
  for (const x of [a1, a2]) { TR.add(wheelPair(x)); cylZ(TR, M.steel, .065, -.95, .95, x, WR); for (const s of [1, -1]) { box(TR, M.steel, x - .5, WR - .05, s * .48 - .05, x + .5, WR + .05, s * .48 + .05); cylZ(TR, M.rubber, .13, s * .48 - .13, s * .48 + .13, x - .45, WR + .25); } }
  const LIFT = new THREE.Group(); TR.add(LIFT); LIFT.add(wheelPair(aL)); cylZ(LIFT, M.steel, .065, -.95, .95, aL, WR);
  const bags = [1, -1].map(s => { const b = cylZ(TR, M.rubber, .15, s * .48 - .15, s * .48 + .15, aL, 0); b.rotation.x = 0; return b; });   // air springs, upright between axle and frame
  const setLift = u => { u = Math.max(0, Math.min(1, u)); LIFT.position.y = .3 * u;
    const bottom = WR + .07 + .3 * u, top = DECK - .62, h = Math.max(.05, (top - bottom) * (1 - .55 * u));   // full bags hold the axle down; empty ones fold
    bags.forEach(b => { b.scale.set(1 - .25 * u, h / .3, 1 - .25 * u); b.position.y = bottom + h / 2; }); };
  bags.forEach(b => { b.geometry = new THREE.CylinderGeometry(.15, .15, .3, 24); });
  // the load: three steel coils on wooden cradles, strapped; setLoad drops them onto the deck
  const LOAD = new THREE.Group(); TR.add(LOAD);
  const coilAt = [aL + .4, a2 + 2.3, front - 3.2];
  for (const x of coilAt) { const c = new THREE.Group(); LOAD.add(c);
    box(c, M.wood, x - .9, DECK, -.75, x - .6, DECK + .25, .75); box(c, M.wood, x + .6, DECK, -.75, x + .9, DECK + .25, .75);
    const R = .85, Wd = 1.25, y = DECK + .25 + R - .32;
    // the coil's outside is an open tube: its ends are the rings below (closed caps fought with them)
    { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Wd, 64, 1, true), M.coil); m.rotation.x = Math.PI / 2; m.position.set(x, y, 0); m.castShadow = m.receiveShadow = true; c.add(m); }
    for (const s of [1, -1]) { const eye = new THREE.Mesh(new THREE.CircleGeometry(.3, 32), M.coilEye); eye.position.set(x, y, s * (Wd / 2 - .25)); eye.visible = false; eye.rotation.y = s > 0 ? 0 : Math.PI; c.add(eye);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.3, R, 64, 1), new THREE.MeshStandardMaterial({ color: '#c7ccd2', metalness: .9, roughness: .22, side: THREE.DoubleSide })); ring.position.copy(eye.position); ring.rotation.y = eye.rotation.y; ring.castShadow = true; c.add(ring);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, Wd, 32, 1, true), M.coilEye); bore.rotation.x = Math.PI / 2; bore.position.set(x, y, 0); c.add(bore); }
    for (const dz of [-.35, .35]) { const strap = new THREE.Mesh(new THREE.TorusGeometry(R + .02, .025, 8, 48, Math.PI), M.strap); strap.position.set(x, y, dz); c.add(strap);
      for (const s of [1, -1]) box(c, M.strap, x + s * (R + .02) - .025, DECK, dz - .03, x + s * (R + .02) + .025, y, dz + .03); }
    c.userData.rest = 0; }
  const setLoad = u => { u = Math.max(0, Math.min(1, u)); LOAD.visible = u > 0; LOAD.children.forEach((c, i) => { const k = Math.max(0, Math.min(1, u * 3 - i)); c.position.y = (1 - k * k * (3 - 2 * k)) * 3; c.visible = k > 0; }); };
  // wheels turn: each wheel set hangs from a pivot at its own centre (the rig is at the origin while this runs). The lift axle's
  // wheels turn only while they are down (setRoll's second distance), and stop once raised, as real ones do.
  const spin = [], spinLift = [];
  const wrap = (o, container, list) => { const c = centre(o); const P = new THREE.Group(); P.position.copy(c); container.add(P);
    const H = new THREE.Group(); H.applyMatrix4(o.parent.matrixWorld); H.position.sub(c); P.add(H); H.add(o); list.push(P); };
  g.updateMatrixWorld(true);
  const tw = []; T.traverse(o => { if (/^(front_(left|right)_tire|rear_wheel_set_\d_[LR])$/i.test(o.name || '')) tw.push(o); });
  tw.forEach(o => wrap(o, g, spin));
  TR.children.filter(c => c.isGroup && c !== LIFT && c !== LOAD).forEach(pair => [...pair.children].forEach(h => wrap(h, TR, spin)));
  LIFT.children.filter(c => c.isGroup).forEach(pair => [...pair.children].forEach(h => wrap(h, LIFT, spinLift)));
  const setRoll = (dist, liftDist = dist) => { spin.forEach(P => { P.rotation.z = -dist / WR; }); spinLift.forEach(P => { P.rotation.z = -liftDist / WR; }); };
  // brake drums inside the wheels, glowing as they heat (setHeat 0..1), and the hubs' places (rig frame) for smoke to rise from
  const hubs = [], drumMat = new THREE.MeshStandardMaterial({ color: '#3a2a22', emissive: '#ff4a10', emissiveIntensity: 0, roughness: .6 });
  for (const x of [a1, a2, ...rearX]) for (const s of [1, -1]) { const d = cylZ(x < front ? TR : g, drumMat, .28, s * .6 - .06, s * .6 + .06, x, WR, 24); d.castShadow = false; hubs.push([x, WR, s * .95]); }
  const setHeat = h => { drumMat.emissiveIntensity = 2.2 * Math.max(0, Math.min(1, h)) ** 1.5; drumMat.color.set(h > .3 ? '#5a2a18' : '#3a2a22'); };
  setLift(1); setLoad(0);
  return { group: g, tractor: T, trailer: TR, setLift, setLoad, setRoll, setHeat, hubs, axles: { lift: aL, a2, a1 }, deck: DECK, front, rear, wheelR: WR, wheels: spin.length + spinLift.length };
}
