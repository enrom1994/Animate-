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
