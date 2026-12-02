// models.js — downloaded models (assets/models, CREDITS.md), brought to real size and a common frame: nose toward +x, wheels on
// y = 0, centred on x = z = 0. Sizes come from the real vehicle (REAL below), never from the file or from the eye.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader(), cache = new Map();
export const load = async name => { if (!cache.has(name)) cache.set(name, loader.loadAsync(`/why/assets/models/${name}.glb`)); return (await cache.get(name)).scene; };
// real lengths in metres (typical US examples of each kind)
export const REAL = { tractor: 6.2, compact: 4.0, coupe: 4.5, hatchback: 4.2, minivan: 5.1, offroad: 4.6, pickup: 5.6, sedan: 4.8, sport: 4.5, suv: 4.8, wagon: 4.8 };
// bring an object to the common frame: turn it by `turn` about y (so its nose points +x), scale its length (x) to `length`
export function normalise(obj, length, turn = 0) {
  const g = new THREE.Group(), inner = new THREE.Group(); inner.add(obj); inner.rotation.y = turn; g.add(inner); g.updateMatrixWorld(true);
  let b = new THREE.Box3().setFromObject(inner); const s = length / (b.max.x - b.min.x); inner.scale.setScalar(s); g.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(inner); const c = b.getCenter(new THREE.Vector3());
  inner.position.set(-c.x, -b.min.y, -c.z); g.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(g);
  g.userData.size = b.getSize(new THREE.Vector3()); return g;
}
const shadows = o => o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
// the cab-over tractor unit: its front tyres sit toward +z in the file
export async function tractor() { const o = (await load('semi_cabover')).clone(true); shadows(o); const g = normalise(o, REAL.tractor, Math.PI / 2);
  g.updateMatrixWorld(true); let roof = 0; g.traverse(m => { if (/main_body/i.test(m.name)) roof = Math.max(roof, new THREE.Box3().setFromObject(m).max.y); });
  g.userData.roof = roof; return g; }   // userData.roof: the top of the cab itself (not its horns, lights or stacks)
// the car pack: ten bodies laid out in a ring, each with four loose wheels. A car = its body + the four wheels nearest to it,
// turned so its nose points +x. The ring is radial; which end is the nose is found from the body (the bonnet is lower than the
// roofline at the far end), voted across all the cars, since the pack is laid out one way.
let PACK = null;
async function pack() {
  if (PACK) return PACK; const root = (await load('car_pack')).clone(true); root.updateMatrixWorld(true);
  let n = root; while (n.children.length === 1) n = n.children[0];
  const parts = n.children.map(c => ({ c, box: new THREE.Box3().setFromObject(c) })).map(p => ({ ...p, ctr: p.box.getCenter(new THREE.Vector3()) }));
  const bodies = parts.filter(p => /body/i.test(p.c.name)), wheels = parts.filter(p => /^wheel/i.test(p.c.name));
  const cars = bodies.map(b => { const near = wheels.map(w => ({ w, d: w.ctr.distanceTo(b.ctr) })).sort((a, z) => a.d - z.d).slice(0, 4).map(x => x.w);
    const ang = Math.atan2(b.ctr.z, b.ctr.x), ax = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang));   // the radial axis, outward
    // heights at the outer and inner ends of the body
    const pos = [], v = new THREE.Vector3(); b.c.traverse(m => { if (m.isMesh) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); pos.push([v.clone().sub(b.ctr).dot(ax), v.y]); } } });
    const len = Math.max(...pos.map(p => Math.abs(p[0]))), end = sgn => Math.max(...pos.filter(p => p[0] * sgn > len * .7).map(p => p[1]));
    return { name: b.c.name.replace(/_?body/i, '').toLowerCase(), body: b.c, wheels: near.map(w => w.c), ang, outerLower: end(1) < end(-1) }; });
  const votes = cars.filter(c => c.outerLower).length; PACK = { cars, noseOut: votes >= cars.length / 2 }; return PACK;
}
export async function carNames() { return (await pack()).cars.map(c => c.name); }
export async function car(name) {
  const P = await pack(), C = P.cars.find(c => c.name === name); if (!C) throw new Error('no car ' + name);
  const grp = new THREE.Group(); for (const o of [C.body, ...C.wheels]) { const k = o.clone(true); k.applyMatrix4(o.parent.matrixWorld); grp.add(k); }
  // centre on the body, then turn the radial axis (nose out or in) onto +x
  const ctr = new THREE.Box3().setFromObject(C.body).getCenter(new THREE.Vector3()); grp.children.forEach(k => k.position.sub(new THREE.Vector3(ctr.x, 0, ctr.z)));
  const nose = P.noseOut ? C.ang : C.ang + Math.PI; shadows(grp); return normalise(grp, REAL[name] || 4.5, nose);
}
