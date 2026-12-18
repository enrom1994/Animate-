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
  window.__probeCtx = { ST, cast }; window.__V = THREE.Vector3; window.__THREE = THREE;   // for the self-test (check.mjs --selftest)
  // Z-FIGHT: the world drawn twice into a small target as flat ID colours, once in each draw order. Where two surfaces sit at the same depth
  // (a door on a window, a decal on a wall) the winner depends on the order, and on screen it flickers as the camera moves.
  const ZW = 270, ZH = 480, zrt = new THREE.WebGLRenderTarget(ZW, ZH), zb = [new Uint8Array(ZW * ZH * 4), new Uint8Array(ZW * ZH * 4)], idM = new Map();
  const zfight = () => {
    const { R, S, world } = ST; if (!R || !world) return null; const ms = [];
    world.traverse(o => { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (o.isMesh && !o.isSprite && shown(o) && m && !m.transparent && m.depthWrite !== false && m.colorWrite !== false && m.side !== THREE.BackSide) ms.push(o); });
    const hid = []; for (const c of S.children) if (c !== world && c.visible) { c.visible = false; hid.push(c); }
    const keep = ms.map(o => [o.material, o.renderOrder]);
    ms.forEach((o, i) => { const id = i + 1, m0 = Array.isArray(o.material) ? o.material[0] : o.material; let m = idM.get(o.uuid);
      if (!m) { m = new THREE.MeshBasicMaterial({ fog: false, toneMapped: false }); idM.set(o.uuid, m); }
      m.color.setRGB((id & 255) / 255, ((id >> 8) & 255) / 255, ((id >> 16) & 255) / 255, THREE.LinearSRGBColorSpace); m.side = m0.side;
      m.polygonOffset = m0.polygonOffset; m.polygonOffsetFactor = m0.polygonOffsetFactor; m.polygonOffsetUnits = m0.polygonOffsetUnits; o.material = m; });
    const fog = S.fog, ov = S.overrideMaterial, bg = S.background, tm = R.toneMapping, ac = R.autoClear, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), rt = R.getRenderTarget();
    S.fog = null; S.overrideMaterial = null; S.background = null; R.toneMapping = THREE.NoToneMapping; R.autoClear = true; R.setClearColor(0x000000, 1); R.setRenderTarget(zrt);
    for (let p = 0; p < 2; p++) { ms.forEach((o, i) => o.renderOrder = p ? ms.length - i : i); R.render(S, cam); R.readRenderTargetPixels(zrt, 0, 0, ZW, ZH, zb[p]); }
    R.setRenderTarget(rt); R.setClearColor(cc, ca); R.autoClear = ac; R.toneMapping = tm; S.fog = fog; S.overrideMaterial = ov; S.background = bg;
    ms.forEach((o, i) => { o.material = keep[i][0]; o.renderOrder = keep[i][1]; }); hid.forEach(c => c.visible = true);
    const pairs = new Map(); let n = 0;
    const idAt = (b, k) => b[k] | (b[k + 1] << 8) | (b[k + 2] << 16);
    for (let k = 0; k < zb[0].length; k += 4) { const a = idAt(zb[0], k), c = idAt(zb[1], k); if (a === c) continue; n++;
      const key = [a, c].sort((x, y) => x - y).join(':'); const e = pairs.get(key) || { n: 0, x: 0, y: 0, a, c }; e.n++; const q = k / 4; e.x += q % ZW; e.y += Math.floor(q / ZW); pairs.set(key, e); }
    const nm = id => { const o = ms[id - 1]; if (!o) return id ? `#${id}` : 'sky'; const q = o.getWorldPosition(new THREE.Vector3()); return `${label(o)} (${o.geometry.type.replace('Geometry', '')} ${q.x.toFixed(1)},${q.y.toFixed(1)},${q.z.toFixed(1)})`; };
    return { px: n, pairs: [...pairs.values()].sort((p, q) => q.n - p.n).slice(0, 3).map(e => ({ n: e.n, what: `${nm(e.a)} / ${nm(e.c)}`, x: Math.round(e.x / e.n * W / ZW), y: Math.round(H - e.y / e.n * H / ZH) })) };
  };
  // LIFE: what moves in the world between this probed frame and the one before (the camera's own motion does not count). Every
  // visible mesh or sprite at least 12 px on screen is grouped into an actor: its character, or its nearest named ancestor, or itself.
  // An actor moved if any of its parts moved over 1.5 cm or turned over 0.03 rad. PROPS: the set dressing on screen (meshes under an
  // ancestor tagged userData.prop), each with its distance from the camera, so the gate can see the depth layers.
  const prevSig = new Map(); const _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Vector3();
  const castOf = o => { for (let p = o; p; p = p.parent) for (const r of cast) if (p === r.root) return r; return null; };
  const actorOf = o => { const r = castOf(o); if (r) return [r.root.uuid, r.root.name || 'stick', true];
    for (let p = o; p && p !== ST.world && p !== ST.cast; p = p.parent) if (p.name || p.userData.prop || p.userData.actor) return [p.uuid, p.userData.prop || p.userData.actor || p.name, false];
    return [o.uuid, label(o), false]; };
  const propOf = o => { for (let p = o; p && p !== ST.world; p = p.parent) if (p.userData.prop) return p; return null; };
  const life = () => { const moved = new Map(), props = new Map(), sig = new Map(), first = prevSig.size === 0;
    const visit = o => { if (!(o.isMesh || o.isSprite) || o === ST.dome || !shown(o)) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere;
      o.matrixWorld.decompose(_c, _q, _s); const c = bs.center.clone().applyMatrix4(o.matrixWorld), r = bs.radius * Math.max(_s.x, _s.y, _s.z);
      const d = c.distanceTo(cam.position); if (d < 0.05) return; v.copy(c).project(cam); if (v.z > 1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05) return;
      const px = r / (d * Math.tan(cam.fov * Math.PI / 360)) * H / 2; if (px < 6) return;
      const s0 = [c.x, c.y, c.z, _q.x, _q.y, _q.z, _q.w]; sig.set(o.uuid, s0); const p0 = prevSig.get(o.uuid);
      if (p0 && (Math.hypot(s0[0] - p0[0], s0[1] - p0[1], s0[2] - p0[2]) > 0.015 || 2 * Math.acos(Math.min(1, Math.abs(s0[3] * p0[3] + s0[4] * p0[4] + s0[5] * p0[5] + s0[6] * p0[6]))) > 0.03)) {
        const [k, name, isCast] = actorOf(o); moved.set(k, { name, cast: isCast }); }
      // a prop's size on screen is the whole prop's, not the first of its parts met (a drying yard of 1,000 turfs read as one 20 cm turf)
      const pr = propOf(o); if (pr && !props.has(pr.uuid)) { const pb = new THREE.Box3().setFromObject(pr), ps = pb.getBoundingSphere(new THREE.Sphere()), pd = Math.max(0.05, ps.center.distanceTo(cam.position));
        props.set(pr.uuid, { name: pr.userData.prop, d: +pd.toFixed(1), px: Math.round(Math.max(px, ps.radius / (pd * Math.tan(cam.fov * Math.PI / 360)) * H / 2)) }); } };
    ST.world.traverse(visit); ST.cast.traverse(visit);
    prevSig.clear(); for (const [k, x] of sig) prevSig.set(k, x);
    // the subject: the biggest head on screen, its distance from the camera
    let subj = null; for (const r of cast) { if (!shown(r.root)) continue; const hb = screenBox(r.head); if (!hb || hb.x1 < 0 || hb.x0 > W || hb.y1 < 0 || hb.y0 > H) continue;
      const hh = hb.y1 - hb.y0; if (!subj || hh > subj.hh) subj = { name: r.root.name, hh: Math.round(hh), d: +r.head.getWorldPosition(new THREE.Vector3()).distanceTo(cam.position).toFixed(1) }; }
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    return { first, moved: [...moved.values()], props: [...props.values()], subj, cam: { pos: cam.position.toArray().map(x => +x.toFixed(2)), pitch: +Math.asin(dir.y).toFixed(3), yaw: +Math.atan2(dir.x, dir.z).toFixed(3), fov: cam.fov } }; };
  window.__probe = () => {
    cam.updateMatrixWorld(); const heads = [], bodies = [];
    for (const r of cast) { if (!shown(r.root)) continue; const h = screenBox(r.head), b = screenBox(r.root); if (h) heads.push({ name: r.root.name || r.name, crowd: !!r.root.userData.crowd, ...h }); if (b) bodies.push({ name: r.root.name || r.name, ...b }); }
    // the camera inside a solid
    const inside = []; const cp = cam.position;
    ST.world.traverseVisible(o => { if (!o.isMesh || o.isSprite || o === ST.dome || o.material?.side === THREE.BackSide || o.material?.colorWrite === false) return;
      const gm = o.geometry; if (!gm.boundingBox) gm.computeBoundingBox(); const bb = gm.boundingBox; if (bb.max.x - bb.min.x < 0.02 || bb.max.y - bb.min.y < 0.02 || bb.max.z - bb.min.z < 0.02) return;
      inv.copy(o.matrixWorld).invert(); loc.copy(cp).applyMatrix4(inv); if (o.userData.contains ? o.userData.contains(loc) : bb.containsPoint(loc)) inside.push(label(o)); });   // a shape can answer exactly (a sheet's box is mostly air)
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
    const VESSEL = new Set(['boat', 'canoe', 'peat boat']), VEHICLE = o => o.userData.vehicle || o.userData.movable || ['bike', 'car', 'bus'].includes(o.userData.solid);   // vehicles and kit (a camera on its legs) may stand on a road
    const clash = []; for (let i = 0; i < sol.length; i++) for (let j = i + 1; j < sol.length; j++) { const [a, A] = sol[i], [b, B] = sol[j];
      if (a.userData.solid === 'tree' && b.userData.solid === 'tree') continue;
      // a boat passing under a bridge is no clash
      if ((a.userData.span && VESSEL.has(b.userData.solid)) || (b.userData.span && VESSEL.has(a.userData.solid))) continue; if (A.intersectsBox(B)) clash.push(`${a.name} / ${b.name}`); }
    // ---- scenery checks (every frame) ----
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const worldMeshes = []; ST.world.traverseVisible(o => { if (o.isMesh && !o.isSprite && o !== ST.dome && o.material?.colorWrite !== false && o.material?.side !== THREE.BackSide && !o.userData.noFloor) worldMeshes.push(o); });
    const under = (x, y, z, skip) => { rc.set(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0)); rc.far = 60;
      const hs = rc.intersectObjects(worldMeshes, false); for (const h of hs) { if (skip && skip(h.object)) continue; return h; } return null; };
    const within = (o, root) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
    const hardOf = o => { for (let p = o; p; p = p.parent) if (p.userData.hard) return p.name || 'hard surface'; return null; };
    const airUp = o => { for (let p = o; p && p !== ST.world && p !== ST.cast; p = p.parent) if (p.userData.air) return true; return false; };   // meant to be in the air (or a group the film lifts)
    // people: feet on what is under them (not floating, not sunk), and no body inside a wall, a step or a trunk
    const feet = [], personIn = [];
    // each mesh tested in its own frame (a rotated building's world box is far bigger than the building)
    // every visible piece of the set, not only tagged solids (seats, a stage, a wall, a curtain's frame); not ground or terrain over 40 m
    const nameOf = m => { for (let p = m; p && p !== ST.world; p = p.parent) if (p.name) return p.name; return null; };
    const solMesh = []; for (const m of worldMeshes) { if (airUp(m)) continue; { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const lb = m.geometry.boundingBox.clone(), sc = m.getWorldScale(new THREE.Vector3()), ls = lb.getSize(new THREE.Vector3()), sh = new THREE.Vector3(Math.min(0.05 / sc.x, ls.x * 0.25), Math.min(0.05 / sc.y, ls.y * 0.25), Math.min(0.05 / sc.z, ls.z * 0.25)); lb.min.add(sh); lb.max.sub(sh);   // shave 5 cm, or a quarter of a thin part (a pole)
      const wb = new THREE.Box3().setFromObject(m), ws = wb.getSize(new THREE.Vector3()); if (!lb.isEmpty() && Math.max(ws.x, ws.z) < 40 && !m.userData.ground) solMesh.push([m, lb, m, wb]); } }
    const inMesh = (m, lb, wb, core) => { if (!wb.intersectsBox(core)) return false; inv.copy(m.matrixWorld).invert(); const q = new THREE.Box3();
      for (let i = 0; i < 8; i++) q.expandByPoint(v.set(i & 1 ? core.max.x : core.min.x, i & 2 ? core.max.y : core.min.y, i & 4 ? core.max.z : core.min.z).applyMatrix4(inv)); return lb.intersectsBox(q); };
    for (const r of cast) { if (!shown(r.root) || airUp(r.root)) continue; const seated = r.root.userData.seated;   // seated on a bench: feet on the floor, the body may touch the seat
      const soles = []; r.root.traverseVisible(m => { if (m.userData.sole) soles.push(m); }); if (!soles.length) continue;
      const sb = soles.map(m => new THREE.Box3().setFromObject(m)); const low = sb.reduce((a, b) => (b.min.y < a.min.y ? b : a));
      const fc = low.getCenter(new THREE.Vector3()), nm = r.root.name || r.name, bb = new THREE.Box3().setFromObject(r.root), c = bb.getCenter(new THREE.Vector3());
      if (!fr.intersectsBox(bb)) continue;   // off screen: nobody sees it
      if (fr.containsPoint(fc)) {   // only feet on screen. Standing: at least one sole on its surface, no sole inside its surface
        const notFloor = m => m.userData.water || m.name === 'water';
        const gs = sb.map(b => { const h = under((b.min.x + b.max.x) / 2, b.min.y + (seated ? 0.25 : 0.6), (b.min.z + b.max.z) / 2, notFloor); return h ? { gap: b.min.y - h.point.y, on: label(h.object) } : { gap: 9, on: 'nothing' }; });
        const sunk = gs.reduce((a, b) => (b.gap < a.gap ? b : a)), best = gs.reduce((a, b) => (Math.abs(b.gap) < Math.abs(a.gap) ? b : a));
        if (sunk.gap < -0.08) feet.push({ name: nm, gap: +sunk.gap.toFixed(2), on: sunk.on }); else if (best.gap > (seated ? 0.2 : 0.1)) feet.push({ name: nm, gap: +best.gap.toFixed(2), on: best.on }); }
      const core = new THREE.Box3(new THREE.Vector3(c.x - 0.1, low.min.y + 0.2, c.z - 0.1), new THREE.Vector3(c.x + 0.1, bb.max.y - 0.05, c.z + 0.1));
      if (!seated) for (const [m, mb, o, wb] of solMesh) if (inMesh(m, mb, wb, core)) { personIn.push(`${nm} in ${nameOf(m) || label(m)}`); break; } }
    // scenery: no piece floating above the ground, no tree on a road, pavement or driveway
    const floating = [], treeHard = [];
    const props = new Set(ST.world.children.filter(o => o.visible && !o.userData.air)); for (const [o] of sol) props.add(o);
    for (const o of props) { if (o === ST.dome || o.isLight || o.isSprite || airUp(o)) continue; const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty()) continue;
      const sz = bb.getSize(new THREE.Vector3()); if (Math.max(sz.x, sz.z) > 30 || bb.min.y > 6) continue; if (!fr.intersectsBox(bb)) continue;
      const c = bb.getCenter(new THREE.Vector3());
      if (o.userData.span) {   // a bridge spans water: each end must rest on the bank (the ends of its long axis), not its middle
        const lx = sz.x >= sz.z, ends = lx ? [[bb.min.x + 0.3, c.z], [bb.max.x - 0.3, c.z]] : [[c.x, bb.min.z + 0.3], [c.x, bb.max.z - 0.3]];
        for (const [x, z] of ends) { const h = under(x, bb.max.y + 1, z, m => within(m, o)), lo = (() => { rc.set(new THREE.Vector3(x, bb.max.y + 1, z), new THREE.Vector3(0, -1, 0)); rc.far = 60; const hs = rc.intersectObject(o, true); return hs.length ? hs[hs.length - 1].point.y : null; })();
          const gap = h && lo != null ? lo - h.point.y : 9; if (gap > 0.15) floating.push(`${o.name || label(o)} end ${gap.toFixed(2)} m above the bank`); }
        continue; }
      const h = under(c.x, bb.min.y + 0.3, c.z, m => within(m, o));
      const gap = h ? bb.min.y - h.point.y : bb.min.y; if (gap > 0.15) floating.push(`${o.name || label(o)} ${gap.toFixed(2)} m up`); }
    // (a bridge, userData.span, is skipped: it lands on a path by design)
    // a building on a road: rays from above across its footprint; where the building is the first thing hit, nothing hard may lie under it
    const hards = []; ST.world.traverseVisible(o => { if (o.isMesh && hardOf(o)) hards.push(o); });
    const onRoad = [];
    if (hards.length) for (const [o, bx] of sol) if (o.userData.solid !== 'tree' && !o.userData.prop && !o.userData.span && !VEHICLE(o) && fr.intersectsBox(bx)) { let n = 0; const what = new Set();
      const NX = Math.max(4, Math.ceil((bx.max.x - bx.min.x) / 1.2)), NZ = Math.max(4, Math.ceil((bx.max.z - bx.min.z) / 1.2));   // a point every 1.2 m or closer
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = bx.min.x + (bx.max.x - bx.min.x) * (i + 0.5) / NX, z = bx.min.z + (bx.max.z - bx.min.z) * (j + 0.5) / NZ;
        rc.set(new THREE.Vector3(x, bx.max.y + 5, z), new THREE.Vector3(0, -1, 0)); rc.far = bx.max.y + 20; const hs = rc.intersectObjects([o, ...hards], true);
        if (hs.length && within(hs[0].object, o)) { const hd = hs.find(h => !within(h.object, o) && h.point.y < bx.min.y + 0.5); if (hd) { n++; what.add(hardOf(hd.object)); } } }
      if (n) onRoad.push(`${o.name || 'a building'} stands on the ${[...what].join(', ')} (${n} footprint points)`); }
    for (const [o] of sol) if (o.userData.solid === 'tree') { const p = o.getWorldPosition(new THREE.Vector3()); const h = under(p.x, p.y + 0.4, p.z, m => within(m, o)); const hd = h && hardOf(h.object); if (hd) treeHard.push(`${o.name} on the ${hd}`); }
    // held and nearby things inside bodies, limbs inside things, creatures inside scenery (the tooth film's review, Dec 2026: a hen's head
    // in the kid's chest, his mitt inside the hen, a dog in his legs, a clothesline pole up the fairy's skirt, a mouse growing out of a shoe).
    // A thing meant to sit inside another (a tooth in a shoe, a coin under a pillow) sets userData.loose.
    const tagged = o => { for (let p = o; p && p !== ST.world && p !== ST.cast; p = p.parent) if (p.userData.prop || p.userData.actor) return p; return null; };
    const things = []; for (const o of ST.world.children) { if (!shown(o) || o === ST.dome || o.isLight || o.isSprite || o.userData.loose || o.userData.ground) continue;
      if (!(o.userData.prop || o.userData.actor || o.userData.air)) continue; const bb = new THREE.Box3().setFromObject(o); if (bb.isEmpty() || !fr.intersectsBox(bb)) continue;
      const sz = bb.getSize(new THREE.Vector3()); if (Math.max(sz.x, sz.y, sz.z) > 3 || Math.max(sz.x, sz.y, sz.z) < 0.04) continue; things.push([o, bb]); }
    const shrunk = (m, k = 0.3) => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone(), c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5 * (1 - k)); return new THREE.Box3(c.clone().sub(h), c.clone().add(h)); };
    const inLocal = (m, b, p) => { inv.copy(m.matrixWorld).invert(); return b.containsPoint(v.copy(p).applyMatrix4(inv)); };
    const verts = (o, n = 40) => { const out = []; o.traverseVisible(m => { if (!m.isMesh || !m.geometry?.attributes?.position || m.material?.side === THREE.BackSide) return; const pa = m.geometry.attributes.position, st = Math.max(1, Math.floor(pa.count / n));
      for (let i = 0; i < pa.count; i += st) out.push(new THREE.Vector3().fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld)); }); return out; };
    const propIn = [], limbIn = [], inScen = [];
    for (const r of cast) { if (!shown(r.root) || !r.inside) continue; const nm = r.root.name || 'stick', rb = new THREE.Box3().setFromObject(r.root).expandByScalar(0.3);
      const held = new Set(); (r.arms || []).forEach(a => a.wrist.children.forEach(c => { if (!c.isMesh || c.userData.held === false) held.add(c); }));
      for (const [o, bb] of things) { if (!bb.intersectsBox(rb)) continue; const nmO = tagged(o)?.userData.prop || tagged(o)?.userData.actor || o.name || label(o);
        const deep = Math.max(0, ...verts(o).map(p => r.inside(p))); if (deep > 0.04) propIn.push(`${nmO} ${Math.round(deep * 100)} cm inside ${nm}'s head or coat`);
        const meshes = []; o.traverseVisible(m => { if (m.isMesh && m.material?.side !== THREE.BackSide) meshes.push([m, shrunk(m)]); });
        const limbs = [...(r.arms || []).map((a, i) => [`${i ? 'right' : 'left'} mitt`, [a.wrist.localToWorld(new THREE.Vector3(0, -0.03, 0)), a.elbow.localToWorld(new THREE.Vector3(0, -0.12, 0))]]),
          ...(r.root.userData.seated ? [] : (r.legs || []).map((l, i) => [`${i ? 'right' : 'left'} leg`, [l.knee.localToWorld(new THREE.Vector3(0, 0.12, 0)), l.knee.localToWorld(new THREE.Vector3(0, -0.15, 0))]]))];
        for (const [ln, pts] of limbs) if (pts.some(p => meshes.some(([m, b]) => inLocal(m, b, p)))) limbIn.push(`${nm}'s ${ln} inside ${nmO}`); } }
    for (const [o, bb] of things) { if (!airUp(o)) continue; const nmO = o.userData.prop || o.userData.actor || o.name || label(o);
      o.traverseVisible(m => { if (!m.isMesh || inScen.some(x => x.startsWith(nmO + ' '))) return; const wb = new THREE.Box3().setFromObject(m), c = wb.getCenter(new THREE.Vector3()), h = wb.getSize(new THREE.Vector3()).multiplyScalar(0.35);
        const core = new THREE.Box3(c.clone().sub(h), c.clone().add(h)); for (const [sm, lb, , swb] of solMesh) if (!within(sm, o) && inMesh(sm, lb, swb, core)) { inScen.push(`${nmO} inside ${nameOf(sm) || label(sm)}`); break; } }); }
    const zf = zfight();
    // an arm still inside its own head or coat after the rig's resolver (stickman.js rig.pose): the resolver could not clear it
    const armIn = []; for (const r of cast) { if (!shown(r.root)) continue; (r.arms || []).forEach((a, i) => { if ((a.pen ?? 0) > 0.01) armIn.push(`${r.root.name || 'stick'} ${i ? 'right' : 'left'} arm ${Math.round(a.pen * 100)} cm in`); }); }
    const lf = life();
    return { life: lf, armIn, propIn: [...new Set(propIn)], limbIn: [...new Set(limbIn)], inScen: [...new Set(inScen)], mpx: globalThis.__mpx ?? null, smear: globalThis.__smear ?? null, zf, feet, personIn: [...new Set(personIn)], floating, treeHard, onRoad, clash, solids: sol.length, heads, bodies, inside: [...new Set(inside)].slice(0, 6), near: { frac: hit / n, what: [...near].slice(0, 6) }, block: { frac: blk / n, what: [...bw].slice(0, 4) }, boxes: (globalThis.__ovBoxes || []).map(b => ({ ...b })) };
  };
}
