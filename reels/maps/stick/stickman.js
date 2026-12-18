// stickman.js: the channel's cast. Big white round heads with ink faces, stick arms and legs, a coloured coat, chunky boots,
// thick ink outlines. Our own design (no one else's mascot). Sizes in metres: about 1.7 m to the top of the head.
//   const p = stickman({ coat: '#d8473b', hat: 'beanie', hatCol: '#2f5fa8' });  stage.cast.add(p.root)
//   p.pose({ ... joint angles ... });  p.face({ eyes: 'happy', mouth: 'grin', brow: 'up' })
import * as THREE from 'three';
import { CAST_LAYER } from './stage.js';

const INK = '#17181f';
const gradMap = (() => { const t = new THREE.DataTexture(new Uint8Array([150, 205, 240, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const outlineMat = th => { const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${th.toFixed(4)};`); }; m.customProgramCacheKey = () => 'ol' + th; return m; };
const OL = {}; const ol = th => OL[th] ??= outlineMat(th);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mesh(geo, mat, th = 0.012) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (th > 0) { const o = new THREE.Mesh(geo, ol(th)); m.add(o); } return m; }
const toon = (col, map) => new THREE.MeshToonMaterial({ color: col, map: map || null, gradientMap: gradMap });

// fabric: a hand-drawn texture (seams, stitches, a little hatching in the folds)
function coatTex(col) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = (i * 37) % w, y = (i * 59) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 16); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5, h); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, 0, w, 18);
  });
}
function knitTex(a, b) {
  // knit: columns of small V stitches, a darker gap between columns, a band in the second colour
  return canvasTex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h);
    for (let y = 40; y < h; y += 64) { g.fillStyle = b; g.fillRect(0, y, w, 14); }
    for (let x = 0; x < w; x += 10) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, 0, 1.5, h);
      for (let y = 0; y < h; y += 8) { g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 5, y + 6); g.lineTo(x + 8, y); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.moveTo(x + 2.5, y + 1); g.lineTo(x + 5, y + 4.5); g.stroke(); } } });
}
// ---------- the face, drawn in ink on the front of the head ----------
// SphereGeometry puts u = 0.25 on +z (the front); the canvas is 1024 x 512 so a pixel covers the same angle both ways near the eyes.
function drawFace(g, o) {
  const W = 1024, H = 512; g.clearRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  const cx = 256 + (o.lx ?? 0) * 30, cy = 250 + (o.ly ?? 0) * 18; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.fillStyle = INK;
  const eye = (x, s) => {
    const e = o.eyes || 'normal';
    if (e === 'happy') { g.lineWidth = 11; g.beginPath(); g.arc(x, cy + 6, 20, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    if (e === 'closed') { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 20, cy); g.quadraticCurveTo(x, cy + 10, x + 20, cy); g.stroke(); return; }
    const rx = e === 'wide' ? 22 : 15, ry = e === 'wide' ? 28 : 22;
    if (e === 'wide') { g.fillStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.ellipse(x, cy, rx + 8, ry + 8, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; }
    g.beginPath(); g.ellipse(x + (o.px ?? 0) * 6, cy + (o.py ?? 0) * 6, rx * 0.8, ry * 0.8, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (o.px ?? 0) * 6 + 5, cy + (o.py ?? 0) * 6 - 7, 5, 0, 7); g.fill(); g.fillStyle = INK;
    if (e === 'half') { g.fillStyle = '#ffffff'; g.fillRect(x - 30, cy - 40, 60, 38); g.fillStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 24, cy - 3); g.lineTo(x + 24, cy - 3); g.stroke(); }
  };
  eye(cx - 44, -1); eye(cx + 44, 1);
  // brows
  const b = o.brow || 'none'; g.lineWidth = 10;
  if (b !== 'none') { const d = { up: [-14, -14], angry: [10, -10], sad: [-10, 10], flat: [0, 0] }[b] || [0, 0];
    g.beginPath(); g.moveTo(cx - 68, cy - 46 + d[1]); g.lineTo(cx - 24, cy - 46 + d[0]); g.stroke(); g.beginPath(); g.moveTo(cx + 24, cy - 46 + d[0]); g.lineTo(cx + 68, cy - 46 + d[1]); g.stroke(); }
  // mouth
  const m = o.mouth || 'smile', my = cy + 78; g.lineWidth = 10;
  if (m === 'smile') { g.beginPath(); g.arc(cx, my - 26, 30, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (m === 'flat') { g.beginPath(); g.moveTo(cx - 22, my); g.lineTo(cx + 22, my); g.stroke(); }
  else if (m === 'o') { g.beginPath(); g.ellipse(cx, my, 13, 17, 0, 0, 7); g.stroke(); }
  else if (m === 'sad') { g.beginPath(); g.arc(cx, my + 24, 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  else { // open, grin, talk: a filled mouth with a tongue
    const hh = m === 'grin' ? 26 : m === 'talk' ? 22 : 34, ww = m === 'grin' ? 50 : 38;
    g.beginPath(); g.moveTo(cx - ww, my - 10); g.quadraticCurveTo(cx, my - 4, cx + ww, my - 10); g.quadraticCurveTo(cx + ww * 0.6, my + hh * 1.6, cx, my + hh * 1.5); g.quadraticCurveTo(cx - ww * 0.6, my + hh * 1.6, cx - ww, my - 10); g.closePath();
    g.fillStyle = '#5a1f24'; g.fill(); g.lineWidth = 8; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#e46a72'; g.beginPath(); g.ellipse(cx, my + hh * 1.45, ww * 0.55, hh * 0.6, 0, 0, 7); g.fill();
    if (m === 'grin' && o.gap == null) { g.fillStyle = '#fff'; g.fillRect(cx - ww, my - 12, ww * 2, 12); }
    else if ((m === 'grin' || m === 'open') && o.gap != null) {   // a row of 8 front teeth; o.gap of them missing, from the middle out (a child losing baby teeth)
      const miss = [3, 4, 2, 5, 1, 6, 0, 7].slice(0, Math.min(8, o.gap)), tw = ww * 2 / 8;
      for (let i = 0; i < 8; i++) if (!miss.includes(i)) { g.fillStyle = '#fff'; g.fillRect(cx - ww + i * tw + 1.5, my - 13, tw - 3, m === 'grin' ? 16 : 14); } }
    g.restore(); g.fillStyle = INK;
  }
  if (o.blush) { g.fillStyle = 'rgba(240,110,110,0.35)'; g.beginPath(); g.ellipse(cx - 78, cy + 40, 22, 12, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 78, cy + 40, 22, 12, 0, 0, 7); g.fill(); }
  if (o.sweat) { g.fillStyle = '#7cc8f0'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 110, cy - 60); g.quadraticCurveTo(cx + 128, cy - 28, cx + 110, cy - 20); g.quadraticCurveTo(cx + 92, cy - 28, cx + 110, cy - 60); g.fill(); g.stroke(); }
}

// ---------- hats ----------
function beanie(col, col2) {
  const g = new THREE.Group(); const mat = toon('#ffffff', knitTex(col, col2));
  const cap = mesh(new THREE.SphereGeometry(0.285, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), mat, 0.012); cap.position.y = 0.04; g.add(cap);
  const cuff = mesh(new THREE.TorusGeometry(0.27, 0.05, 10, 28), toon(col2), 0.01); cuff.rotation.x = Math.PI / 2; cuff.position.y = 0.06; g.add(cuff);
  const pom = mesh(new THREE.SphereGeometry(0.07, 12, 8), toon(col2), 0.01); pom.position.y = 0.33; g.add(pom);
  g.rotation.x = -0.12; return g;
}
function hood(col, fur = '#efe3cc') {
  const g = new THREE.Group();
  const back = mesh(new THREE.SphereGeometry(0.33, 24, 14, Math.PI * 0.62, Math.PI * 1.76, 0, Math.PI * 0.8), toon(col), 0.012); back.rotation.y = 0; g.add(back);
  const ring = mesh(new THREE.TorusGeometry(0.28, 0.075, 10, 30), toon(fur, canvasTex(64, 64, (c, w, h) => { c.fillStyle = fur; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,100,70,0.5)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(i * 3 % w, 0); c.lineTo((i * 3 + 6) % w, h); c.stroke(); } })), 0.01);
  ring.position.z = 0.17; ring.scale.set(1, 1.12, 1); g.add(ring); return g;
}

export function stickman(o = {}) {
  const root = new THREE.Group(); root.name = o.name || 'stick';
  const coatM = toon('#ffffff', coatTex(o.coat || '#d8473b')), blackM = toon(INK), bootM = toon(o.boot || '#4a3426');
  const hips = new THREE.Group(); hips.position.y = 0.66; root.add(hips);
  const STICK = 0.026;
  const limb = (len, r = STICK) => { const g = new THREE.CylinderGeometry(r, r, len, 8); g.translate(0, -len / 2, 0); return new THREE.Mesh(g, blackM); };
  // legs: hip -> knee -> ankle, with a boot
  const legs = [];
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(0.085 * s, 0, 0); hips.add(hip);
    const th = limb(0.33); th.castShadow = true; hip.add(th);
    const knee = new THREE.Group(); knee.position.y = -0.33; hip.add(knee);
    const sh = limb(0.3); sh.castShadow = true; knee.add(sh);
    const ank = new THREE.Group(); ank.position.y = -0.3; knee.add(ank);
    const bg = new THREE.CapsuleGeometry(0.055, 0.12, 4, 10); bg.rotateX(Math.PI / 2); bg.scale(1, 0.85, 1); bg.translate(0, -0.02, 0.04);
    const boot = mesh(bg, bootM, 0.01); ank.add(boot);
    const cuffB = mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.07, 10), bootM, 0.008); cuffB.position.y = 0.03; ank.add(cuffB);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.215).translate(0, -0.06, 0.035), blackM); sole.userData.sole = true; ank.add(sole);
    legs.push({ hip, knee, ank });
  }
  // torso: a coat, wider at the hem
  const torso = new THREE.Group(); hips.add(torso);
  // the coat: a lathe profile (flared hem, fuller chest, narrow shoulders), a hem band and two pockets
  const prof = [[0.001, 0], [0.215, 0], [0.225, 0.04], [0.205, 0.14], [0.19, 0.3], [0.185, 0.4], [0.16, 0.47], [0.1, 0.52], [0.001, 0.53]].map(([r, y]) => new THREE.Vector2(r, y));
  const cg = new THREE.LatheGeometry(prof, 28); cg.scale(1, 1, 0.74);
  const coat = mesh(cg, coatM, 0.012); coat.position.y = -0.05; torso.add(coat);
  const hem = mesh(new THREE.TorusGeometry(0.218, 0.022, 6, 28), toon(o.trim || '#f3ead8'), 0.006); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.74, 1); hem.position.y = -0.03; torso.add(hem);
  for (const s of [1, -1]) { const pk = mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), toon(o.coat || '#d8473b'), 0.006); pk.position.set(0.1 * s, 0.07, 0.158); pk.rotation.y = 0.35 * s; torso.add(pk); }
  const sh = mesh(new THREE.SphereGeometry(0.165, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), coatM, 0.012); sh.scale.set(1, 0.45, 0.72); sh.position.y = 0.46; torso.add(sh);
  if (o.scarf) { const sc = mesh(new THREE.TorusGeometry(0.12, 0.045, 8, 20), toon('#ffffff', knitTex(o.scarf, o.scarf2 || '#f3e7c8')), 0.008); sc.rotation.x = Math.PI / 2; sc.position.y = 0.5; torso.add(sc);
    const tail = mesh(new THREE.BoxGeometry(0.08, 0.3, 0.03).translate(0, -0.15, 0), toon('#ffffff', knitTex(o.scarf, o.scarf2 || '#f3e7c8')), 0.008); tail.position.set(0.06, 0.5, 0.11); tail.rotation.z = 0.1; torso.add(tail); }
  // arms: shoulder -> elbow -> wrist, a short sleeve over the top
  const arms = [];
  for (const s of [1, -1]) {
    const shoulder = new THREE.Group(); shoulder.position.set(0.155 * s, 0.42, 0); torso.add(shoulder);
    const slv = mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 10).translate(0, -0.06, 0), coatM, 0.008); shoulder.add(slv);
    const up = limb(0.26, STICK * 0.95); shoulder.add(up);
    const elbow = new THREE.Group(); elbow.position.y = -0.26; shoulder.add(elbow);
    const lo = limb(0.24, STICK * 0.95); elbow.add(lo);
    const wrist = new THREE.Group(); wrist.position.y = -0.24; elbow.add(wrist);
    const mitt = mesh(new THREE.SphereGeometry(0.058, 12, 8), toon(o.mitt || '#5a3a26'), 0.009); mitt.scale.set(1, 1.15, 0.9); mitt.position.y = -0.03; wrist.add(mitt);
    const thumb = mesh(new THREE.SphereGeometry(0.026, 8, 6), toon(o.mitt || '#5a3a26'), 0.007); thumb.position.set(-0.035 * s, -0.01, 0.02); wrist.add(thumb);
    arms.push({ shoulder, elbow, wrist });
  }
  // head
  const neck = new THREE.Group(); neck.position.y = 0.5; torso.add(neck);
  const nk = limb(0.07); nk.rotation.x = Math.PI; nk.position.y = 0; neck.add(nk);
  const head = new THREE.Group(); head.position.y = 0.3; neck.add(head);
  const fc = document.createElement('canvas'); fc.width = 1024; fc.height = 512; const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const hm = mesh(new THREE.SphereGeometry(0.28, 40, 28), toon('#ffffff', ftex), 0.014); hm.scale.set(1, 0.97, 0.95); head.add(hm);
  let hat = null;
  if (o.hat === 'beanie') { hat = beanie(o.hatCol || '#2f5fa8', o.hatCol2 || '#f3e7c8'); hat.position.y = 0.1; head.add(hat); }
  if (o.hat === 'hood') { hat = hood(o.hoodCol || o.coat || '#d8473b', o.fur); hat.position.set(0, 0.02, -0.02); head.add(hat); }
  root.traverse(m => { if (m.isMesh) m.layers.set(CAST_LAYER); });
  root.traverse(m => m.layers.enable(0));   // the cast group is drawn in its own pass; layers kept simple
  const rig = { root, hips, torso, head, neck, arms, legs, hm, hat };
  let lastFace = '';
  rig.face = (f = {}) => { const k = JSON.stringify(f); if (k === lastFace) return; lastFace = k; drawFace(fc.getContext('2d'), f); ftex.needsUpdate = true; };
  // how far an arm's forearm and mitt sit inside the head or the coat (metres, summed over sample points; 0 = clear). Works in the
  // torso's own frame, so it holds whatever the lean, twist or the root's placement. Touching is fine (a hand on the head, a sip).
  const prA = prof.map(v => [v.y - 0.05, v.x]);
  const coatR = y => { for (let i = 1; i < prA.length; i++) if (y <= prA[i][0]) { const [y0, r0] = prA[i - 1], [y1, r1] = prA[i]; return r0 + (r1 - r0) * (y - y0) / Math.max(1e-6, y1 - y0); } return 0; };
  const HC = new THREE.Vector3(0, 0.8, 0), _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _w = new THREE.Matrix4();
  // points along the forearm (elbow frame) and in the mitt and anything held (wrist frame), each with the distance it must keep
  // from the head's centre: the stick 0.30 (head 0.28 + the stick), the mitt and a held prop 0.34 (they may touch, never sink in)
  const FORE = [-0.06, -0.12, -0.18].map(y => [y, 0.30]);
  const heldPts = a => { const r = [[new THREE.Vector3(0, -0.03, 0), 0.34]];
    for (const c of a.wrist.children) if (c.isMesh && c.userData.held !== false && c.position.y < -0.05) r.push([c.position.clone(), 0.35]);
    return r; };
  const inCoat = p => { if (p.y <= prA[0][0] || p.y >= 0.4) return 0; const r = coatR(p.y) - 0.03; if (r <= 0) return 0;
    const d = Math.hypot(p.x / r, p.z / (0.74 * r)); return d < 1 ? (1 - d) * r : 0; };
  const armInBody = a => { a.shoulder.updateMatrix(); a.elbow.updateMatrix(); a.wrist.updateMatrix(); _m.multiplyMatrices(a.shoulder.matrix, a.elbow.matrix); _w.multiplyMatrices(_m, a.wrist.matrix);
    let pen = 0;
    for (const [y, c] of FORE) { _p.set(0, y, 0).applyMatrix4(_m); pen += Math.max(0, c - _p.distanceTo(HC)) + inCoat(_p); }
    for (const [q, c] of heldPts(a)) { _p.copy(q).applyMatrix4(_w); pen += Math.max(0, c - _p.distanceTo(HC)) + inCoat(_p); }
    return pen; };
  // a point in the wrist frame (default: the mitt), in the torso's frame, for the angles now set
  const wristPoint = (a, q = new THREE.Vector3(0, -0.03, 0)) => { a.shoulder.updateMatrix(); a.elbow.updateMatrix(); a.wrist.updateMatrix();
    _m.multiplyMatrices(a.shoulder.matrix, a.elbow.matrix).multiply(a.wrist.matrix); return q.clone().applyMatrix4(_m); };
  // pose: angles in radians. arms: [sx, sz, ex] per side (shoulder forward/out, elbow bend); legs: [hx, kx] (hip forward, knee bend)
  // how deep a world point sits inside this figure's head or coat (metres; 0 or less = outside). For the gate's PROP-IN-BODY check:
  // a hen, a tooth or a coin may touch a body, never sink into it.
  const _iw = new THREE.Matrix4(), _q = new THREE.Vector3();
  rig.inside = wp => { torso.updateWorldMatrix(true, false); _iw.copy(torso.matrixWorld).invert(); _q.copy(wp).applyMatrix4(_iw);
    return Math.max(0.28 * 0.95 - _q.distanceTo(HC), inCoat(_q)); };
  rig.pose = (p = {}) => {
    const A = [p.aL || [0, 0.18, -0.2], p.aR || [0, 0.18, -0.2]];
    arms.forEach((a, i) => { const s = i ? -1 : 1; let [sx, sz, ex] = A[i];
      // no arm through its own head or coat: if the forearm or mitt is inside, nudge the shoulder and elbow to the nearest pose
      // that clears (a few small steps), so every gesture in every film is safe by rule, not by typed angles
      const set = (x, z, e) => { a.shoulder.rotation.set(-x, 0, z * s); a.elbow.rotation.set(e, 0, 0); return armInBody(a); };
      let pen = set(sx, sz, ex); a.pen0 = pen;
      for (let it = 0; it < 12 && pen > 0; it++) { let best = null;
        for (const [dx, dz, de] of [[0, 0.1, 0], [0.1, 0, 0], [-0.1, 0, 0], [0, 0, 0.12], [0, 0, -0.12], [0.07, 0.07, 0], [-0.07, 0.07, 0]]) {
          const q = set(sx + dx, sz + dz, ex + de); if (!best || q < best[0]) best = [q, sx + dx, sz + dz, ex + de]; }
        [pen, sx, sz, ex] = best; set(sx, sz, ex); }
      a.pen = pen; });
    const L = [p.lL || [0, 0], p.lR || [0, 0]];
    legs.forEach((l, i) => { const [hx, kx] = L[i]; l.hip.rotation.set(-hx, 0, (p.spread ?? 0.03) * (i ? -1 : 1)); l.knee.rotation.set(kx, 0, 0); l.ank.rotation.set(hx - kx, 0, 0); });
    torso.rotation.set(p.lean ?? 0, p.twist ?? 0, p.tilt ?? 0); head.rotation.set(p.nod ?? 0, p.turn ?? 0, p.cock ?? 0);
    hips.position.y = 0.66 + (p.drop ?? 0);
  };
  // cheat the face to the camera, as cartoons do: the face is drawn only on the front, so a figure turned 3/4 away shows a blank
  // white ball. When the camera is 25-130 degrees off the figure's front, turn the head (and a little of the chest) toward it.
  // A true back view (over ~150 degrees) is left alone, fading out between, so nothing snaps. Call after posing, with the camera's
  // world position; a figure lying down is left alone. Returns the turn applied (radians).
  rig.faceCam = (cp, k = 1) => {
    root.updateMatrixWorld(true); const q = root.getWorldQuaternion(new THREE.Quaternion()), f = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
    if (Math.abs(f.y) > 0.5 || !cp) return 0; const rp = root.getWorldPosition(new THREE.Vector3());
    let d = Math.atan2(cp[0] - rp.x, cp[2] - rp.z) - Math.atan2(f.x, f.z); d = Math.atan2(Math.sin(d), Math.cos(d));
    const a = Math.abs(d); if (a < 0.45) return 0; const fade = a < 2.3 ? 1 : Math.max(0, (2.8 - a) / 0.5);
    const amt = Math.sign(d) * Math.min(a - 0.35, 1.25) * fade * k; head.rotation.y += amt * 0.78; torso.rotation.y += amt * 0.22; return amt; };
  // the arm angles [sx, sz, ex] that bring a point held in hand i (wrist frame) to `target` (torso frame), never through the head
  // or coat: a small search from the current pose. Use it for a hand at the mouth, on a hip, on a rail, instead of typed angles.
  rig.reach = (i, target, q) => { const a = arms[i], s = i ? -1 : 1;
    let v = [-a.shoulder.rotation.x, a.shoulder.rotation.z * s, a.elbow.rotation.x];
    const cost = w => { a.shoulder.rotation.set(-w[0], 0, w[1] * s); a.elbow.rotation.set(Math.min(0, w[2]), 0, 0); return wristPoint(a, q).distanceTo(target) + 6 * armInBody(a); };
    let c = cost(v);
    for (const st of [0.3, 0.15, 0.08, 0.04, 0.02, 0.01]) for (let it = 0; it < 12; it++) { let moved = false;
      for (let k = 0; k < 3; k++) for (const d of [st, -st]) { const w = v.slice(); w[k] += d; const cw = cost(w); if (cw < c - 1e-5) { v = w; c = cw; moved = true; } }
      if (!moved) break; }
    cost(v); v[2] = Math.min(0, v[2]); return v; };
  // where the mouth is, in the torso's frame, for the head's current nod and turn
  rig.mouth = (out = 0.0) => { neck.updateMatrix(); head.updateMatrix(); return new THREE.Vector3(0, -0.07, 0.27 + out).applyMatrix4(neck.matrix.clone().multiply(head.matrix)); };
  rig.pose(); rig.face({});
  return rig;
}
// a walk cycle by distance travelled (metres), so feet don't skate
export function walk(d, amp = 0.45) { const ph = d / 0.62 * Math.PI; const s = Math.sin(ph), c = Math.cos(ph);
  return { lL: [s * amp, Math.max(0, -c) * 0.7], lR: [-s * amp, Math.max(0, c) * 0.7], aL: [-s * amp * 0.8, 0.15, -0.4], aR: [s * amp * 0.8, 0.15, -0.4], drop: -Math.abs(c) * 0.025 }; }
