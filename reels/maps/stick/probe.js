// probe.js: what the layout check (check.mjs) needs to know about the frame just drawn.
//   installProbe(ST, cast)  ->  window.__probe() = { heads, bodies, inside, near, boxes }
// heads / bodies: each visible character's head (hat included) and whole body as a screen box (canvas px).
// inside: meshes whose bounding box holds the camera (the camera is inside a tree, a wall, a table).
// near: the share of a 9 x 16 grid of view rays that hit something within NEAR metres (the camera is pressed against it).
// clash: pairs of scenery objects (userData.solid) whose boxes overlap: a tree in a house, a house in the library.
// block: the share that hit scenery (not a character) within BLOCK metres (a tree crown or wall filling the foreground).
import * as THREE from 'three';
const NEAR = 0.9, BLOCK = 2.5;   // pressed against: within 0.9 m; blocked: scenery (not people) within 2.5 m
export function installProbe(ST, cast) {
  const { W, H, cam } = ST, box = new THREE.Box3(), v = new THREE.Vector3(), rc = new THREE.Raycaster(), loc = new THREE.Vector3(), inv = new THREE.Matrix4();
  const screenBox = obj => { box.setFromObject(obj); if (box.isEmpty()) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, behind = 0;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(cam); if (v.z > 1) behind++;
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return behind ? null : { x0, y0, x1, y1 }; };
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const label = o => { for (let p = o; p; p = p.parent) if (p.name) return p.name; const q = o.getWorldPosition(new THREE.Vector3()); return `${o.geometry?.type || o.type}@${q.x.toFixed(1)},${q.y.toFixed(1)},${q.z.toFixed(1)}`; };
  window.__probe = () => {
    cam.updateMatrixWorld(); const heads = [], bodies = [];
    for (const r of cast) { if (!shown(r.root)) continue; const h = screenBox(r.head), b = screenBox(r.root); if (h) heads.push({ name: r.root.name || r.name, ...h }); if (b) bodies.push({ name: r.root.name || r.name, ...b }); }
    // the camera inside a solid
    const inside = []; const cp = cam.position;
    ST.world.traverseVisible(o => { if (!o.isMesh || o.isSprite || o === ST.dome || o.material?.side === THREE.BackSide || o.material?.colorWrite === false) return;
      const gm = o.geometry; if (!gm.boundingBox) gm.computeBoundingBox(); const bb = gm.boundingBox; if (bb.max.x - bb.min.x < 0.02 || bb.max.y - bb.min.y < 0.02 || bb.max.z - bb.min.z < 0.02) return;
      inv.copy(o.matrixWorld).invert(); loc.copy(cp).applyMatrix4(inv); if (bb.containsPoint(loc)) inside.push(label(o)); });
    // the camera against a surface
    // floors and ground (faces pointing up) do not count: a low shot along the floor is allowed
    rc.far = BLOCK; let hit = 0, blk = 0, n = 0; const near = new Set(), bw = new Set(), nm = new THREE.Vector3();
    for (let i = 0; i < 9; i++) for (let j = 0; j < 16; j++) { n++; rc.setFromCamera({ x: -1 + (i + 0.5) / 9 * 2, y: -1 + (j + 0.5) / 16 * 2 }, cam);
      const hs = rc.intersectObjects([ST.world, ST.cast], true).filter(x => shown(x.object) && x.object !== ST.dome && !x.object.isSprite && x.object.name !== 'groundLine'); if (!hs.length) continue;
      const h0 = hs[0]; if (h0.face) { nm.copy(h0.face.normal).transformDirection(h0.object.matrixWorld); if (nm.y > 0.8) continue; }
      if (h0.distance < NEAR) { hit++; near.add(label(h0.object)); }
      if (!cast.some(r => { for (let p = h0.object; p; p = p.parent) if (p === r.root) return true; return false; })) { blk++; bw.add(label(h0.object)); } }
    // scenery inside scenery: any two visible solids (houses, trees, the library...) whose boxes overlap; trees may touch each other
    const sol = []; ST.world.traverseVisible(o => { if (o.userData.solid) sol.push([o, new THREE.Box3().setFromObject(o).expandByScalar(-0.2)]); });
    const clash = []; for (let i = 0; i < sol.length; i++) for (let j = i + 1; j < sol.length; j++) { const [a, A] = sol[i], [b, B] = sol[j];
      if (a.userData.solid === 'tree' && b.userData.solid === 'tree') continue; if (A.intersectsBox(B)) clash.push(`${a.name} / ${b.name}`); }
    return { clash, solids: sol.length, heads, bodies, inside: [...new Set(inside)].slice(0, 6), near: { frac: hit / n, what: [...near].slice(0, 6) }, block: { frac: blk / n, what: [...bw].slice(0, 4) }, boxes: (globalThis.__ovBoxes || []).map(b => ({ ...b })) };
  };
}
