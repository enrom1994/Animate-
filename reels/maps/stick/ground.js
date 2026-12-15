// ground.js: put a character's feet on what is really under them, never on a typed height.
//   settle(r, scope)  after a character is posed: raise or lower it so no sole is inside the surface below it and at least one
//                     sole stands on it (a kerb, a step, a tread, a porch, a floor). scope: the group(s) to stand on.
// The gate (check.mjs) tests the same thing on every frame (FLOAT / SUNK).
import * as THREE from 'three';
const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), bb = new THREE.Box3();
const shown = m => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; };
export function settle(r, scope, reach = 0.6) {
  r.root.updateMatrixWorld(true); const soles = []; r.root.traverse(m => { if (m.userData.sole) soles.push(m); }); if (!soles.length) return r;
  const targets = Array.isArray(scope) ? scope : [scope]; let shift = -Infinity;
  for (const s of soles) { bb.setFromObject(s); o.set((bb.min.x + bb.max.x) / 2, bb.min.y + reach, (bb.min.z + bb.max.z) / 2); rc.set(o, dn); rc.far = reach + 1.5;
    // never stand on yourself, on what you hold, on a swimming duck (noFloor) or on anything flying (air): a duck under
    // the punt lifted the boatman 0.23 m in ep. 4
    const mine = m => { for (let p = m; p && !targets.includes(p); p = p.parent) { if (p === r.root || p.userData.held || p.userData.noFloor || p.userData.air) return true; } return false; };
    const h = rc.intersectObjects(targets, true).find(h => shown(h.object) && !h.object.isSprite && h.object.material?.colorWrite !== false && !mine(h.object));
    if (h) shift = Math.max(shift, h.point.y - bb.min.y); }
  if (shift > -Infinity) { r.root.position.y += shift; r.root.updateMatrixWorld(true); } return r;
}

// aimPole: a punting pole held in r's hand runs from a point in the water beside the boat (foot, world) up through the middle of
// both hands and `over` metres past them, so it never swings through the head (ep. 4's pole came out of the boatman's chin when it
// was fixed to one wrist). Call after act() each frame. The pole stays the wrist's child; its local transform is solved from the world one.
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _up = new THREE.Vector3(0, 1, 0), _one = new THREE.Vector3(1, 1, 1);
export function aimPole(r, pole, foot, { len = 4.2, over = 0.6 } = {}) {
  r.root.updateMatrixWorld(true); r.arms[0].wrist.getWorldPosition(_a); r.arms[1].wrist.getWorldPosition(_b); const hand = _a.add(_b).multiplyScalar(0.5);
  const dir = hand.clone().sub(foot).normalize(), mid = hand.clone().addScaledVector(dir, over - len / 2); _q.setFromUnitVectors(_up, dir);
  _m.compose(mid, _q, _one).premultiply(pole.parent.matrixWorld.clone().invert()); _m.decompose(pole.position, pole.quaternion, pole.scale); pole.updateMatrixWorld(true);
}
// the pole's foot for a punter standing at boat-local z `at`: outside the hull on the far side from `away` (a world point, e.g. the
// camera), a little under the water, `back` metres behind him (the stroke moves it)
export function poleFoot(boat, at, back, away, wl) {
  boat.updateMatrixWorld(true); const f = s => new THREE.Vector3(s * 0.95, 0, at - back).applyMatrix4(boat.matrixWorld);
  const p = [f(1), f(-1)].sort((u, v) => (away ? v.distanceTo(away) - u.distanceTo(away) : 0))[0]; p.y = wl - 0.6; return p;
}

// placeHeld: put a held thing (a wrist's child) at a world position and rotation, solved into the wrist's frame (for instruments at
// the lips, a cup at the mouth: the hand follows the thing, not the thing the hand)
export function placeHeld(o, pos, quat) { o.parent.updateMatrixWorld(true); _m.compose(pos, quat, _one).premultiply(o.parent.matrixWorld.clone().invert()); _m.decompose(o.position, o.quaternion, o.scale); o.updateMatrixWorld(true); }
