// border.js: Derby Line (Vermont) and Stanstead (Quebec) for maps ep. 3, life size, for the stick-figure look.
// One town set (Canusa Street with houses on both sides, the US driveways crossing the line, granite border markers, maples,
// the Canadian well house, and the granite library and opera house on the line) and one interior set (the library on the
// ground floor, the opera house above, two stairwells), built away from the town so interiors light on their own.
// The border is the line z = BZ, running east-west (x). Canada is north (z < BZ), the USA south (z > BZ).
// Everything is a pure function of time; no Math.random.
import * as THREE from 'three';
import { loadSet, rep, plankTex } from './village.js';

export const BZ = 4;                                    // the border
export const LIB = { x: -62, z: BZ, rot: 0.55 };        // the library sits across the line, turned so the line crosses it diagonally
export const IN = { x: 600, z: 0 };                     // the interior set, far from the town
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const sh = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
const texMat = (set, rx, ry, o = {}) => { const r = rep(set, rx, ry); return std({ map: r.d, normalMap: r.n, roughnessMap: r.r, ...o }); };
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

// a window: white frame, dark glass with a sky glint
const glassM = std({ color: '#2b3e52', roughness: 0.15, metalness: 0.3, envMapIntensity: 1.2 });
const trimM = std({ color: '#f4f1ea', roughness: 0.6 });
export function windowMesh(w = 1.0, h = 1.5, arch = false) {
  // layers stand at least 2 cm apart, so no two faces share a depth (they flicker as the camera moves): glass 2 cm out from the wall,
  // the mullions 6-7 cm, the frame 9 cm. The frame is four bars round the glass, never a slab behind it.
  const g = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.PlaneGeometry(w, h), glassM, 0, 0, 0.02);
  const bar = (bw, bh, d, x, y) => add(new THREE.BoxGeometry(bw, bh, d), trimM, x, y, d / 2 - 0.05);
  bar(w + 0.2, 0.1, 0.14, 0, -h / 2 - 0.05); if (!arch) bar(w + 0.2, 0.1, 0.14, 0, h / 2 + 0.05);
  for (const sx of [-1, 1]) bar(0.1, h, 0.14, sx * (w / 2 + 0.05), 0);   // between the top and bottom bars, never across them
  bar(0.06, h, 0.12, 0, 0); bar(w, 0.06, 0.11, 0, arch ? -h * 0.1 : 0);
  if (arch) { add(new THREE.CircleGeometry(w / 2, 20, 0, Math.PI), glassM, 0, h / 2, 0.02);
    const rim = add(new THREE.RingGeometry(w / 2, w / 2 + 0.1, 20, 1, 0, Math.PI), trimM, 0, h / 2, 0.09); rim.material = trimM;
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(w / 2 + 0.1, w / 2 + 0.1, 0.14, 20, 1, true, -Math.PI / 2, Math.PI), trimM); sh.rotation.x = Math.PI / 2; sh.position.set(0, h / 2, 0.02); g.add(sh); }
  return g;
}
// a maple in autumn: a trunk and clusters of leaves
const leafCols = ['#d9541e', '#e8892a', '#c23a22', '#f0b030', '#b8661e'];
function maple(seed, s = 1) {
  const g = new THREE.Group(); const bark = std({ color: '#4a3a2e', roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.3 * s, 3.4 * s, 9), bark); tr.position.y = 1.7 * s; g.add(tr);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.12 * s, 2 * s, 6), bark); b.position.set(0, 3.2 * s, 0); b.rotation.set(0.7, i * 2.1 + seed, 0); b.translateY(0.8 * s); g.add(b); }
  const col = leafCols[Math.floor(hash(seed) * leafCols.length)];
  for (let i = 0; i < 14; i++) { const r = (1.0 + hash(seed + i) * 0.9) * s; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), std({ color: i % 4 === 0 ? leafCols[(Math.floor(hash(seed) * 5) + 1) % 5] : col, roughness: 0.9, flatShading: true }));
    const a = hash(seed + i * 3) * Math.PI * 2, rr = hash(seed + i * 5) * 1.9 * s; m.position.set(Math.cos(a) * rr, (3.8 + hash(seed + i * 7) * 2.6) * s, Math.sin(a) * rr); g.add(m); }
  return sh(g);
}
// Maples where they fit: street trees in the front yards between houses, big ones in the back yards, a few at the row ends.
// Each is tried at full size, then smaller, and kept only if its box clears every solid (houses with their porches, the well house,
// the library) by 0.4 m; the trunk never stands on the street, the pavement or a driveway. check.mjs tests the same rule every frame.
function placeTrees(W, T, solids) {
  W.updateMatrixWorld(true); const boxes = solids.map(o => new THREE.Box3().setFromObject(o).expandByScalar(0.4)), tb = new THREE.Box3();
  const xs = h => h.map(o => o.position.x).sort((a, b) => a - b), mids = v => v.slice(1).map((x, i) => (x + v[i]) / 2);
  const ca = xs(T.caHouses), us = xs(T.usHouses), C = [];
  mids(us).forEach(x => C.push([x, BZ + 2.9, 0.75])); mids(ca).forEach(x => C.push([x, BZ - 11.6, 0.75]));
  us.forEach((x, i) => C.push([x + (i % 2 ? 2 : -2), BZ + 22, 1.15])); ca.forEach((x, i) => C.push([x + (i % 2 ? -2 : 2), BZ - 29, 1.15]));
  [[-34, BZ - 13], [74, BZ - 13], [-30, BZ + 9], [80, BZ + 10]].forEach(([x, z]) => C.push([x, z, 1.0]));
  const onHard = (x, z) => (z > BZ - 10.2 && z < BZ + 0.6) || T.drives.some(d => Math.abs(x - d[0]) < 2.2 && z > BZ - 0.2 && z < BZ + 9.6);
  C.forEach(([x, z, s0], i) => { if (onHard(x, z)) return;
    for (const s of [s0, s0 * 0.85, s0 * 0.72, s0 * 0.6]) { const t = maple(i * 13 + 2, s); t.position.set(x, 0, z); t.rotation.y = hash(i) * 6; t.updateMatrixWorld(true);
      tb.setFromObject(t); if (boxes.some(b => b.intersectsBox(tb))) continue; t.name = `maple ${T.trees.length}`; t.userData.solid = 'tree'; W.add(t); T.trees.push(t); return; } });
}
// a New England house: clapboard walls, a steep gable roof, a porch, white trim, a chimney
function house(siding, roofM, col, seed, { w = 8, d = 7, h = 5.2, porch = true } = {}) {
  const g = new THREE.Group(); const ct = clapTex(col, seed); ct.repeat.set(w / 3, h / 2.6); const wallM = std({ map: ct, normalMap: rep(siding, w / 3, h / 3).n, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.8 });
  const walls = box(w, h, d, wallM); walls.position.y = h / 2; g.add(walls);
  const found = box(w + 0.2, 0.5, d + 0.2, std({ color: '#7d7770' })); found.position.y = 0.2; g.add(found);
  const pitch = 0.72, rl = (d / 2) / Math.cos(pitch) + 0.5;
  for (const s of [1, -1]) { const r = box(w + 0.7, 0.16, rl, roofM); r.position.set(0, h + Math.tan(pitch) * d / 4 + 0.05, s * d / 4); r.rotation.x = s * pitch; g.add(r); }
  const gab = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, Math.tan(pitch) * d / 2)]);
  for (const s of [1, -1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gab), wallM); gm.rotation.y = Math.PI / 2 * s; gm.position.set(s * w / 2 * 0.999, h, 0); g.add(gm); }
  const ch = box(0.7, 2.4, 0.7, std({ color: '#8a4a3a' })); ch.position.set(w * 0.3, h + 1.6, -d * 0.15); g.add(ch);
  // front (+z): door, windows, porch
  const door = box(1.0, 2.1, 0.12, std({ color: ['#2f4f6f', '#7a2a2a', '#2f5a3a', '#3a3a3a'][seed % 4] })); door.position.set(-w * 0.18, 1.55, d / 2 + 0.04); g.add(door);
  for (const [x, y] of [[w * 0.22, 1.9], [-w * 0.32, 4.0], [w * 0.22, 4.0], [-w * 0.05, 4.0]]) { const wi = windowMesh(1.0, 1.4); wi.position.set(x, y, d / 2 + 0.04); g.add(wi); }
  for (const s of [1, -1]) for (const x of [-w * 0.25, w * 0.2]) { const wi = windowMesh(1.0, 1.4); wi.position.set(s * (w / 2 + 0.04), 2.2, x * 0.6); wi.rotation.y = s * Math.PI / 2; g.add(wi); }
  if (porch) { const deck = box(w * 0.7, 0.3, 2.2, std({ map: plankTex('#9a8a78', seed + 4) })); deck.position.set(-w * 0.05, 0.55, d / 2 + 1.1); g.add(deck);
    const pr = box(w * 0.75, 0.14, 2.6, roofM); pr.position.set(-w * 0.05, 3.0, d / 2 + 1.2); pr.rotation.x = 0.2; g.add(pr);
    for (const x of [-w * 0.38, w * 0.28]) { const p = box(0.16, 2.6, 0.16, trimM); p.position.set(x, 1.85, d / 2 + 2.15); g.add(p); }
    const st = box(1.2, 0.3, 0.7, std({ color: '#8a8278' })); st.position.set(-w * 0.18, 0.25, d / 2 + 2.5); g.add(st); }
  return sh(g);
}
// painted clapboard: horizontal boards in the house colour, a shadow line under each
function clapTex(col, seed) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const n = 12;
  for (let i = 0; i < n; i++) { const y = i * h / n; const gr = g.createLinearGradient(0, y, 0, y + h / n); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.85, 'rgba(0,0,0,0.04)'); gr.addColorStop(1, 'rgba(0,0,0,0.30)'); g.fillStyle = gr; g.fillRect(0, y, w, h / n); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + hash(i + seed) * 0.04})`; g.fillRect(hash(i * 3 + seed) * w, Math.floor(hash(i * 5 + seed) * n) * h / n + 2, 20 + hash(i + 7) * 60, h / n - 4); } }, [1, 1]); }
// rough-faced granite ashlar: grey speckled blocks, pale mortar
function graniteTex(seed = 1) { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b4b0a8'; g.fillRect(0, 0, w, h); const rows = 7;
  for (let r = 0; r < rows; r++) { let x = -hash(r + seed) * 80; const y = r * h / rows, rh = h / rows; while (x < w) { const bw = 80 + hash(x + r * 31 + seed) * 90; const l = 92 + hash(x * 7 + r + seed) * 30;
    g.fillStyle = `rgb(${l},${l - 2},${l - 6})`; g.beginPath(); g.roundRect(x + 4, y + 4, bw - 8, rh - 8, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x + 6, y + 6, bw - 12, 5); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 6, y + rh - 11, bw - 12, 5); x += bw; } }
  for (let i = 0; i < 14000; i++) { const v = hash(i * 1.7 + seed); g.fillStyle = v > 0.62 ? 'rgba(30,30,34,0.55)' : v > 0.3 ? 'rgba(235,232,226,0.45)' : 'rgba(150,120,105,0.45)'; g.fillRect(hash(i * 3.1) * w, hash(i * 5.3) * h, 1.2 + v * 2.2, 1.2 + v * 2.2); } }, [1, 1]); }
// a granite boundary marker: a small obelisk
function marker(m) { const g = new THREE.Group(); const b = box(0.32, 1.1, 0.32, m); b.position.y = 0.55; g.add(b); const c = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.32, 4), m); c.rotation.y = Math.PI / 4; c.position.y = 1.26; g.add(c); return sh(g); }

export async function buildTown(world) {
  const T = { group: new THREE.Group(), houses: [] }; world.add(T.group); const W = T.group;
  const E = '/maps/assets/env/';
  const [asph, grass, conc, siding, slate, granite] = await Promise.all(['asphalt_02', 'grass_ground', 'concrete_pavement', 'weathered_plank_siding', 'roof_slates_02', 'granite_wall'].map(n => loadSet(E + n)));
  T.sets = { granite, slate };
  // ground: lawns
  T.trees = []; const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), texMat(grass, 70, 52, { color: '#b8c890' })); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; W.add(lawn);
  // Canusa Street, along the line, entirely on the Canadian side
  // Canusa Street is drawn over the side street where they meet (polygon offset), so the junction never flickers
  // Canusa Street runs x -42..95: it ends at the side street, short of the library (it used to run on under the building)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(137, 7.6), texMat(asph, 27, 1.6, { color: '#9a9a9a' })); road.name = 'Canusa Street'; Object.assign(road.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); road.userData.hard = true; road.rotation.x = -Math.PI / 2; road.position.set(26.5, 0.03, BZ - 3.8); road.receiveShadow = true; W.add(road);
  const kerbM = std({ color: '#b9b4aa' });
  for (const z of [BZ - 7.6, BZ]) { const k = box(137, 0.16, 0.22, kerbM); k.name = 'kerb'; k.userData.hard = true; k.position.set(26.5, 0.08, z); W.add(sh(k)); }
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(137, 2.2), texMat(conc, 36, 0.6, { color: '#d8d4cc' })); walk.name = 'pavement'; walk.userData.hard = true; walk.rotation.x = -Math.PI / 2; walk.position.set(26.5, 0.06, BZ - 9.0); walk.receiveShadow = true; W.add(walk);
  // houses: Canadian side faces south (+z), US side faces north (-z); US driveways cross the line onto the street
  const roofM = texMat(slate, 3, 2, { color: '#7a7f88' });
  const cols = ['#f2efe6', '#efe3b8', '#c9d9e6', '#d8e0c8', '#f0d8c8', '#e6e6e6'];
  const drive = texMat(conc, 1.2, 4, { color: '#cfcac0' });
  T.usHouses = []; T.caHouses = []; T.drives = [];
  for (let i = 0; i < 6; i++) { const x = -18 + i * 13;
    const ca = house(siding, roofM, cols[(i + 2) % 6], i * 7 + 1); ca.position.set(x + hash(i) * 2, 0, BZ - 18); ca.name = `house CA ${i}`; ca.userData.solid = true; W.add(ca); T.caHouses.push(ca);
    const us = house(siding, roofM, cols[i], i * 7 + 3, { porch: i % 2 === 0 }); us.position.set(x + 4 + hash(i + 9) * 2, 0, BZ + 11.5); us.rotation.y = Math.PI; us.name = `house US ${i}`; us.userData.solid = true; W.add(us); T.usHouses.push(us);
    T.drives.push([x + 10.2 + hash(i + 9) * 2, BZ + 4.6]); const dw = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9.2), drive); dw.name = 'driveway'; dw.userData.hard = true; dw.rotation.x = -Math.PI / 2; dw.position.set(x + 10.2 + hash(i + 9) * 2, 0.045, BZ + 4.6 - 0.05); dw.receiveShadow = true; W.add(dw); }
  T.drive0 = [-18 + 10.2 + hash(9) * 2, BZ + 4.6];
  // granite markers along the line (outside the library they are blocks and boulders)
  const grT = graniteTex(5); const grM = std({ map: grT, roughness: 0.9 });
  T.markers = []; for (let x = -40; x <= 90; x += 26) { const m = marker(grM); m.position.set(x, 0, BZ + 0.35); W.add(m); T.markers.push(m); }
  // maples, lamps, a fence, mailboxes
  // (the maples are placed at the end, clear of every house, porch and building: placeTrees)
  const lampM = std({ color: '#2a2c30', metalness: 0.5, roughness: 0.5 });
  for (let x = -30; x < 90; x += 22) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 4.5, 8), lampM); p.position.set(x, 2.25, BZ - 8.0); W.add(sh(p)); const hd = box(0.5, 0.25, 0.3, lampM); hd.position.set(x, 4.5, BZ - 7.7); W.add(sh(hd)); }
  // the well house on the Canadian side, and the water main to the US (an x-ray line, shown when asked)
  { const g = new THREE.Group(); const wt = clapTex('#e8e0d0', 77); const b = box(3.4, 2.6, 3.0, std({ map: wt })); b.position.y = 1.3; g.add(b);
    const r = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.5, 4), roofM); r.rotation.y = Math.PI / 4; r.position.y = 3.35; g.add(r);
    const d = box(0.9, 1.8, 0.1, std({ color: '#3a5a7a' })); d.position.set(0, 0.95, 1.52); g.add(d);
    g.position.set(32, 0, BZ - 26); g.name = 'well house'; g.userData.solid = true; W.add(sh(g)); T.well = g; }
  const pipeM = new THREE.MeshBasicMaterial({ color: '#3fa9ff', transparent: true, opacity: 0.0, depthTest: false, fog: false });
  const flowT = canvasTex(256, 16, (g, w, h) => { g.fillStyle = '#2a8de0'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = '#bfe6ff'; g.fillRect(x, 4, 26, h - 8); } }, [12, 1]);
  const flowM = new THREE.MeshBasicMaterial({ map: flowT, transparent: true, opacity: 0, depthTest: false, fog: false, toneMapped: false });
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(32, -0.6, BZ - 25), new THREE.Vector3(30, -1.2, BZ - 14), new THREE.Vector3(26, -1.2, BZ), new THREE.Vector3(24, -1.2, BZ + 8), new THREE.Vector3(22, -0.6, BZ + 11)]);
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.32, 10), pipeM); pipe.renderOrder = 5; W.add(pipe);
  const flow = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.2, 10), flowM); flow.renderOrder = 6; W.add(flow);
  T.xray = k => { pipeM.opacity = 0.45 * k; flowM.opacity = 0.95 * k; pipe.visible = flow.visible = k > 0; };
  T.xray(0);
  // ---- the library and opera house: granite, three storeys, a hipped slate roof, a round corner tower, the front door on the US side ----
  const L = new THREE.Group(); L.position.set(LIB.x, 0, LIB.z); L.rotation.y = LIB.rot; W.add(L); T.lib = L;
  const LW = 22, LD = 15, LH = 13.5;
  const gT = graniteTex(3); gT.repeat.set(LW / 5, LH / 5); const gw = std({ map: gT, roughness: 0.92 });
  const body = box(LW, LH, LD, gw); body.position.y = LH / 2; L.add(body);
  const band = box(LW + 0.3, 0.35, LD + 0.3, std({ color: '#a8a39a' })); band.position.y = 5.0; L.add(band); const band2 = band.clone(); band2.position.y = LH; L.add(band2);
  const hip = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1), texMat(slate, 6, 3, { color: '#5d6068' })); hip.rotation.y = Math.PI / 4; hip.scale.set(LW * 0.74, 6.0, LD * 0.74); hip.position.y = LH + 3.0; L.add(hip);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, LH + 3, 24), gw); tw.position.set(LW / 2 - 0.6, (LH + 3) / 2, LD / 2 - 0.6); L.add(tw);
  const tc = new THREE.Mesh(new THREE.ConeGeometry(3.1, 5.2, 24), texMat(slate, 4, 2, { color: '#5d6068' })); tc.position.set(LW / 2 - 0.6, LH + 3 + 2.6, LD / 2 - 0.6); L.add(tc);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), std({ color: '#b08a3a', metalness: 0.7, roughness: 0.3 })); fin.position.set(LW / 2 - 0.6, LH + 3 + 5.3, LD / 2 - 0.6); L.add(fin);
  // windows on the long faces: tall arched ones upstairs (the opera house), plain below (the library)
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const x = -LW / 2 + 2.6 + i * 3.9; if (s > 0 && i === 2) continue;
    const a = windowMesh(1.3, 3.2, true); a.position.set(x, 8.6, s * (LD / 2 + 0.05)); if (s < 0) a.rotation.y = Math.PI; L.add(a);
    if (s < 0 && i === 1) continue;   // the Canadian door's place
    const b = windowMesh(1.4, 2.0); b.position.set(x, 2.6, s * (LD / 2 + 0.05)); if (s < 0) b.rotation.y = Math.PI; L.add(b); }
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const z = -LD / 2 + 3 + i * 4.5; const a = windowMesh(1.3, 3.2, true); a.position.set(s * (LW / 2 + 0.05), 8.6, z); a.rotation.y = s * Math.PI / 2; L.add(a); const b = windowMesh(1.4, 2.0); b.position.set(s * (LW / 2 + 0.05), 2.6, z); b.rotation.y = s * Math.PI / 2; L.add(b); }
  // the front entrance faces +z (south, the US): a porch, steps, double doors
  const ent = new THREE.Group(); ent.position.set(0, 0, LD / 2); L.add(ent);
  const steps = []; for (let i = 0; i < 4; i++) { const st = box(5.2 - i * 0.3, 0.22, 2.6 - i * 0.5, grM); st.position.set(0, 0.11 + i * 0.22, 1.3 - i * 0.25); ent.add(st); steps.push(st); }
  const doorM = std({ color: '#5a3520', roughness: 0.6 }); const dark = box(2.4, 3.2, 0.1, std({ color: '#140e0a' })); dark.position.set(0, 2.5, -0.02); ent.add(dark);
  const leaves = [1, -1].map(s => { const hg = new THREE.Group(); hg.position.set(s * 1.2, 0, 0.1); const lf = box(1.2, 3.2, 0.12, doorM); lf.position.set(-s * 0.6, 2.5, 0); hg.add(lf); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), std({ color: '#c8a040', metalness: 0.7 })); kn.position.set(-s * 1.05, 2.4, 0.1); hg.add(kn); ent.add(hg); return [hg, s]; });
  T.frontDoor = k => leaves.forEach(([hg, s]) => hg.rotation.y = s * k * 1.4);
  const back = new THREE.Group(); back.position.set(-LW / 2 + 2.6 + 3.9, 0, -LD / 2); back.rotation.y = Math.PI; L.add(back);
  { const st = box(3.0, 0.44, 1.6, grM); st.position.set(0, 0.22, 0.8); back.add(st); const bd = box(1.8, 2.8, 0.14, std({ color: '#5a3520', roughness: 0.6 })); bd.position.set(0, 1.85, 0.0); back.add(bd);
    for (const [w, h, x, y] of [[2.2, 0.2, 0, 3.35], [0.2, 2.8, -1.0, 1.85], [0.2, 2.8, 1.0, 1.85]]) { const f = box(w, h, 0.24, grM); f.position.set(x, y, 0.0); back.add(f); }
    const can = box(2.8, 0.14, 1.4, texMat(slate, 1, 1, { color: '#5d6068' })); can.position.set(0, 3.5, 0.6); can.rotation.x = -0.15; back.add(can); }
  T.caDoor = on => back.visible = on; T.caDoorPos = () => { const v = new THREE.Vector3(-LW / 2 + 2.6 + 3.9, 0, -LD / 2 - 2.0); L.localToWorld(v); return v; };
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 8, 24, Math.PI), grM); arch.position.set(0, 4.1, 0.25); ent.add(arch);
  for (const x of [-1.6, 1.6]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 4.1, 12), grM); c.position.set(x, 2.05, 0.3); ent.add(c); }
  sh(L); T.libDoor = () => { const v = new THREE.Vector3(0, 0, LD / 2 + 2.2); L.localToWorld(v); return v; };
  T.libPoint = (x, y, z) => { const v = new THREE.Vector3(x, y, z); L.localToWorld(v); return v; };
  // granite blocks along the line by the library
  for (let i = -3; i <= 3; i++) { if (Math.abs(i) < 1) continue; const b = box(0.9, 0.7, 0.9, grM); b.position.set(LIB.x + i * 9 * Math.sign(i) * 0.5 + i * 2.5, 0.35, BZ + 0.2); b.rotation.y = hash(i + 30); W.add(sh(b)); }
  // the side street the library stands on, through the town
  const side = new THREE.Mesh(new THREE.PlaneGeometry(9, 70), texMat(asph, 2, 14, { color: '#9a9a9a' })); side.name = 'side street'; side.userData.hard = true; side.rotation.x = -Math.PI / 2; side.position.set(LIB.x + 22, 0.02, BZ + 5); side.receiveShadow = true; W.add(side);
  T.tick = t => { flowT.offset.x = -t * 0.8; };
  // eras: 'old' = open land before the town; 'now' = today. The library can rise from the ground (k 0..1)
  L.name = 'library'; L.userData.solid = true; placeTrees(W, T, [...T.caHouses, ...T.usHouses, T.well, L]);
  const keep = new Set([lawn, ...T.trees, L]); T.modern = new THREE.Group(); [...W.children].forEach(c => { if (!keep.has(c)) T.modern.add(c); }); W.add(T.modern);
  T.era = (e, lib = 1) => { T.modern.visible = e !== 'old'; L.visible = lib > 0.001; L.scale.set(1, Math.max(0.001, lib), 1); };
  T.era('now'); T.frontDoor(0); T.caDoor(false);
  return T;
}

// books on a shelf, as a texture: spines in leather colours, some gilt bands
function spinesTex(seed) { return canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3a2416'; g.fillRect(0, 0, w, h); const C = ['#7a2a22', '#2a4a6a', '#2f5a3a', '#8a6a2a', '#5a2a4a', '#3a3a3a', '#a85a2a', '#c8b48a'];
  for (let row = 0; row < 2; row++) { let x = 4; const y0 = row * h / 2 + 8, hh = h / 2 - 16; while (x < w - 4) { const bw = 10 + hash(x + row * 99 + seed) * 16, bh = hh * (0.72 + hash(x * 3 + seed) * 0.28);
    g.fillStyle = C[Math.floor(hash(x * 7 + row + seed) * C.length)]; g.fillRect(x, y0 + hh - bh, bw - 1.5, bh); g.fillStyle = 'rgba(230,200,120,0.7)'; if (hash(x + 5 + seed) > 0.4) { g.fillRect(x, y0 + hh - bh + 10, bw - 1.5, 3); g.fillRect(x, y0 + hh - 14, bw - 1.5, 3); }
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, y0 + hh - bh, 2, bh); x += bw; } g.fillStyle = '#5a3a22'; g.fillRect(0, row * h / 2 + h / 2 - 8, w, 8); } }); }
// the painted drop curtain: a Venice scene (our own painting: a canal, domes, a campanile, gondolas)
function veniceTex() { return canvasTex(1024, 640, (g, w, h) => {
  const sk = g.createLinearGradient(0, 0, 0, h * 0.6); sk.addColorStop(0, '#8fb6d8'); sk.addColorStop(1, '#f2dcb0'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
  const bld = (x, y, bw, bh, c) => { g.fillStyle = c; g.fillRect(x, y - bh, bw, bh); g.fillStyle = 'rgba(60,40,30,0.5)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.fillRect(x + 8 + i * bw / 4, y - bh + 14 + j * bh / 3.5, bw / 10, bh / 7); };
  bld(40, 400, 160, 170, '#d8a878'); bld(190, 400, 130, 210, '#e8c89a'); bld(700, 400, 150, 190, '#d89a78'); bld(840, 400, 160, 150, '#e8c8a8');
  g.fillStyle = '#e8d8c0'; g.beginPath(); g.arc(470, 300, 90, Math.PI, 0); g.fill(); g.fillRect(380, 300, 180, 100); g.beginPath(); g.arc(600, 330, 55, Math.PI, 0); g.fill(); g.fillRect(545, 330, 110, 70);
  g.fillStyle = '#c86a4a'; g.fillRect(640, 120, 46, 280); g.beginPath(); g.moveTo(632, 120); g.lineTo(663, 60); g.lineTo(694, 120); g.fill();
  const wa = g.createLinearGradient(0, 400, 0, h); wa.addColorStop(0, '#5a9ab8'); wa.addColorStop(1, '#2a5a78'); g.fillStyle = wa; g.fillRect(0, 400, w, h - 400);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = hash(i) * w, y = 420 + hash(i + 1) * 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y); g.stroke(); }
  for (const [x, y] of [[300, 520], [760, 560]]) { g.fillStyle = '#121218'; g.beginPath(); g.moveTo(x - 90, y); g.quadraticCurveTo(x, y + 26, x + 90, y - 18); g.lineTo(x + 70, y); g.quadraticCurveTo(x, y + 14, x - 90, y); g.fill(); g.fillRect(x + 40, y - 60, 4, 50); }
  g.fillStyle = 'rgba(120,20,20,0.9)'; g.fillRect(0, 0, w, 30); for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, 30, 32, 0, Math.PI); g.fill(); }
}); }

export async function buildInside(world) {
  const I = { group: new THREE.Group() }; world.add(I.group); const G = I.group; G.position.set(IN.x, 0, IN.z);
  const E = '/maps/assets/env/';
  const [wood, parq, plaster, granite] = await Promise.all(['wood_floor', 'rectangular_parquet', 'white_plaster_02', 'granite_wall'].map(n => loadSet(E + n)));
  const LW = 22, LD = 15, F1 = 5.0, F2H = 8.5;     // footprint, ground-floor height, opera hall height
  I.dims = { LW, LD, F1, F2H };
  // ground floor: the library. x runs along the building, z across; the border crosses diagonally.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(LW, LD), texMat(wood, 5, 3.4, { color: '#c89a6a' })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; G.add(floor);
  // the black line: from one long wall to the other, at an angle (the town's border meets the turned building)
  I.lineA = new THREE.Vector3(-4.5, 0, -LD / 2), I.lineB = new THREE.Vector3(3.8, 0, LD / 2);
  { const d = I.lineB.clone().sub(I.lineA), len = d.length(); const ln = box(0.12, 0.012, len, std({ color: '#0c0c0e', roughness: 0.5 })); ln.position.copy(I.lineA).add(I.lineB).multiplyScalar(0.5); ln.position.y = 0.008; ln.rotation.y = Math.atan2(d.x, d.z); G.add(ln); I.line = ln; }
  const wallM = texMat(plaster, 4, 1.4, { color: '#efe2c8' }); const woodM = std({ color: '#6a3e22', roughness: 0.55 }); const panelM = std({ color: '#7a4a28', roughness: 0.5 });
  I.walls = {};
  const wall = (name, w, h, x, y, z, ry) => { const m = box(w, h, 0.3, wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; G.add(m); I.walls[name] = (I.walls[name] || []).concat(m); return m; };
  wall('n', LW, F1, 0, F1 / 2, -LD / 2, 0); wall('s', LW, F1, 0, F1 / 2, LD / 2, 0); wall('w', LD, F1, -LW / 2, F1 / 2, 0, Math.PI / 2);
  // a wall along z at x, with a door (centre dz, width dw, from base b0 up to b0 + dh): two side pieces, a lintel and a sill
  const doorWallZ = (mk, x, h, dz, dw, dh, b0 = 0) => { const z0 = -LD / 2, z1 = LD / 2, a0 = dz - dw / 2, a1 = dz + dw / 2;
    mk(a0 - z0, h, x, h / 2, (z0 + a0) / 2); mk(z1 - a1, h, x, h / 2, (a1 + z1) / 2); mk(dw, h - b0 - dh, x, (b0 + dh + h) / 2, dz); if (b0 > 0) mk(dw, b0, x, b0 / 2, dz); };
  doorWallZ((w, h, x, y, z) => wall('e', w, h, x, y, z, Math.PI / 2), LW / 2, F1, -2.6, 1.6, 2.6);
  // wainscot
  for (const [x, z, ry, w] of [[0, -LD / 2 + 0.17, 0, LW], [-LW / 2 + 0.17, 0, Math.PI / 2, LD], [LW / 2 - 0.17, (-LD / 2 - 3.4) / 2, Math.PI / 2, LD / 2 - 3.4], [LW / 2 - 0.17, (LD / 2 - 1.8) / 2, Math.PI / 2, LD / 2 + 1.8]]) { const p = box(w, 1.0, 0.05, panelM); p.position.set(x, 0.5, z); p.rotation.y = ry; G.add(p); }
  const ceil = box(LW, 0.3, LD, std({ color: '#e8dcc4' })); ceil.position.y = F1 + 0.15; G.add(ceil); I.ceil = ceil;
  // bookshelves along the north and west walls, and freestanding stacks on the Canadian side
  const shelf = (w, h, seed) => { const g = new THREE.Group(); const c = box(w, h, 0.45, woodM); c.position.y = h / 2; g.add(c); const front = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.16, h - 0.25), std({ map: spinesTex(seed), roughness: 0.8 })); front.position.set(0, h / 2, 0.235); g.add(front); return sh(g); };
  for (let i = 0; i < 5; i++) { const s = shelf(3.6, 2.6, i * 5 + 1); s.position.set(-LW / 2 + 2.3 + i * 4.0, 0, -LD / 2 + 0.4); G.add(s); }
  for (let i = 0; i < 3; i++) { const s = shelf(4.2, 2.6, i * 5 + 40); s.position.set(-LW / 2 + 0.4, 0, -LD / 2 + 3.2 + i * 4.3); s.rotation.y = Math.PI / 2; G.add(s); }
  for (let i = 0; i < 2; i++) { const s = shelf(3.4, 2.0, i * 9 + 70); s.position.set(-6.5 + i * 0.1, 0, -1.6 + i * 2.6); G.add(s); const s2 = shelf(3.4, 2.0, i * 9 + 80); s2.position.set(-6.5 + i * 0.1, 0, -1.6 + i * 2.6 - 0.46); s2.rotation.y = Math.PI; G.add(s2); }
  // reading tables with green lamps, chairs
  const lampG = std({ color: '#2f6a3a', emissive: '#f6d890', emissiveIntensity: 0.0, roughness: 0.3, metalness: 0.2 });
  I.tables = [];
  for (const [x, z] of [[1.5, -2.5], [5.5, 1.5], [0.5, 3.6]]) { const g = new THREE.Group(); const top = box(2.6, 0.08, 1.3, woodM); top.position.y = 0.78; g.add(top); for (const [a, b] of [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.55], [1.2, 0.55]]) { const l = box(0.08, 0.78, 0.08, woodM); l.position.set(a, 0.39, b); g.add(l); }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.18, 14, 1, true), lampG); lamp.position.set(0, 1.18, 0); g.add(lamp); const ls = box(0.03, 0.36, 0.03, std({ color: '#b08a3a', metalness: 0.7 })); ls.position.y = 0.98; g.add(ls);
    for (const s of [1, -1]) { const ch = new THREE.Group(); const seat = box(0.46, 0.06, 0.46, woodM); seat.position.y = 0.46; ch.add(seat); const back = box(0.46, 0.55, 0.06, woodM); back.position.set(0, 0.77, -0.21); ch.add(back); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const l = box(0.08, 0.46, 0.08, woodM); l.position.set(a, 0.23, b); ch.add(l); } ch.position.set(0.4 * s, 0, s * 1.05); ch.rotation.y = s > 0 ? Math.PI : 0; g.add(ch); }
    g.position.set(x, 0, z); g.rotation.y = 0.1; G.add(sh(g)); I.tables.push(g); }
  // the front door, in the south wall on the US side (east of the line), and a window band
  const fdoor = box(2.0, 2.9, 0.2, std({ color: '#5a3520', roughness: 0.55 })); fdoor.position.set(6.5, 1.45, LD / 2 - 0.2); G.add(fdoor); I.frontDoor = new THREE.Vector3(IN.x + 6.5, 0, IN.z + LD / 2 - 0.8);
  const skyM = new THREE.MeshBasicMaterial({ color: '#cfe6f6', toneMapped: false });
  const inWin = (px, pz, nx, nz) => { const g = new THREE.Group(); g.position.set(px + nx * 0.15, 2.6, pz + nz * 0.15); g.rotation.y = Math.atan2(nx, nz);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0), skyM); p.position.z = 0.02; g.add(p);
    for (const [w, h, x, y, d] of [[1.6, 0.1, 0, 1.05, 0.1], [1.6, 0.1, 0, -1.05, 0.1], [0.1, 2.0, -0.75, 0, 0.1], [0.1, 2.0, 0.75, 0, 0.1], [0.06, 2.0, 0, 0, 0.08], [1.4, 0.06, 0, 0.2, 0.06]]) { const b = box(w, h, d, trimM); b.position.set(x, y, d / 2); g.add(b); }
    G.add(g); };
  inWin(-6, LD / 2, 0, -1); inWin(-1, LD / 2, 0, -1); inWin(LW / 2, 0.4, -1, 0); inWin(-LW / 2, 5.8, 1, 0);
  // lights: warm lamps and window light
  for (const [x, y, z, i] of [[-4, 4.2, -3, 30], [4, 4.2, 0, 30], [0, 4.2, 4, 26], [8, 4.2, -4, 20]]) { const l = new THREE.PointLight('#ffd9a0', i, 16, 1.6); l.position.set(x, y, z); G.add(l); }
  // ---- upstairs: the opera house. Floor at F1 + 0.3; the stage at the west (Canadian) end ----
  // its parquet lies 2 cm above the slab under it (they shared a height and flickered); the door inside stands 5 cm proud of the wall
  const U = new THREE.Group(); U.position.y = F1 + 0.3; G.add(U); I.up = U;
  const uf = new THREE.Mesh(new THREE.PlaneGeometry(LW, LD), texMat(parq, 6, 4, { color: '#a87a4a' })); uf.rotation.x = -Math.PI / 2; uf.position.y = 0.02; uf.receiveShadow = true; U.add(uf);
  const uwM = std({ color: '#b89a78', roughness: 0.85 });
  I.upWalls = {};
  const uwall = (name, w, x, z, ry) => { const m = box(w, F2H, 0.3, uwM); m.position.set(x, F2H / 2, z); m.rotation.y = ry; U.add(m); I.upWalls[name] = m; };
  uwall('n', LW, 0, -LD / 2, 0); uwall('s', LW, 0, LD / 2, 0);
  const upPiece = (w, h, x, y, z) => { const m = box(w, h, 0.3, uwM); m.position.set(x, y, z); m.rotation.y = Math.PI / 2; U.add(m); };
  doorWallZ(upPiece, -LW / 2, F2H, 2.9, 1.6, 2.6, 1.0); doorWallZ(upPiece, LW / 2, F2H, 2.9, 1.6, 2.6);
  const stage = box(5.5, 1.0, LD - 1, std({ map: plankTex('#8a6a4a', 91) })); stage.position.set(-LW / 2 + 2.75, 0.5, 0); U.add(sh(stage));
  // steps down from the stage's front corner (the route the Canadians took through the hall)
  const ssG = new THREE.Group(); for (let k = 0; k < 3; k++) { const top = 0.75 - 0.25 * k, st = box(0.35, top, 1.4, std({ map: plankTex('#8a6a4a', 93) })); st.position.set(-LW / 2 + 5.5 + 0.175 + 0.35 * k, top / 2, 6.6); ssG.add(st); } U.add(sh(ssG)); I.stageSteps = ssG;
  const pros = new THREE.Group(); const gold = std({ color: '#c8a040', metalness: 0.6, roughness: 0.35 });
  const pl = box(0.6, 6.5, 1.2, gold); pl.position.set(-LW / 2 + 5.4, 3.25, -LD / 2 + 1.8); pros.add(pl); const pr2 = pl.clone(); pr2.position.z = LD / 2 - 1.8; pros.add(pr2); const top = box(0.6, 1.0, LD - 2.4, gold); top.position.set(-LW / 2 + 5.4, 6.8, 0); pros.add(top); U.add(sh(pros));
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(LD - 4.2, 5.4), std({ map: veniceTex(), roughness: 0.9 })); curtain.rotation.y = Math.PI / 2; curtain.position.set(-LW / 2 + 4.6, 3.7, 0); U.add(curtain); I.curtain = curtain;
  const redM = std({ color: '#8a1f24', roughness: 0.8 });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { if (c === 4) continue; const s = new THREE.Group(); const seat = box(0.5, 0.12, 0.5, redM); seat.position.y = 0.45; s.add(seat); const bk = box(0.5, 0.6, 0.08, redM); bk.position.set(0, 0.8, 0.24); s.add(bk);
    s.position.set(-LW / 2 + 7.2 + r * 1.3, 0, -LD / 2 + 2.6 + c * 1.25); s.rotation.y = -Math.PI / 2; U.add(s); }
  const bal = box(4.0, 0.3, LD - 1, std({ color: '#7a4a28' })); bal.position.set(LW / 2 - 2.0, 3.6, 0); U.add(sh(bal)); const rail = box(0.2, 1.0, LD - 1, gold); rail.position.set(LW / 2 - 4.0, 4.2, 0); U.add(rail);
  for (const [x, y, z, i] of [[-6, 7, 0, 22], [2, 7, -4, 14], [2, 7, 4, 14], [8, 7, 0, 10]]) { const l = new THREE.PointLight('#ffd9a0', i, 18, 1.5); l.position.set(x, y, z); U.add(l); }
  // ---- two stairwells at the ends, three flights each: the Canadian emergency stair (west) and the main stair (east) ----
  const stairM = std({ map: plankTex('#7a5a3a', 55) });
  I.stairs = {};
  const stairwell = (name, x, dir, top) => { const g = new THREE.Group(); g.position.set(x, 0, 0); const rise = top / 3; const pts = [];
    const slab = box(3.6, 0.1, 7.6, stairM); slab.position.set(0, -0.05, 0); slab.userData.hard = true; g.add(slab);
    for (let f = 0; f < 3; f++) { const sz = f % 2 ? -1 : 1; for (let k = 0; k < 9; k++) { const st = box(1.4, 0.2, 0.5, stairM); st.position.set(dir * (f % 2 ? 0.8 : -0.8), f * rise + (k + 1) * rise / 9 - 0.1, sz * (-2.2 + k * 0.5)); g.add(st); }
      const land = box(f === 2 ? 3.6 : 3.2, 0.2, 1.4, stairM); land.position.set(f === 2 ? dir * 0.2 : 0, (f + 1) * rise - 0.1, sz * 2.9); g.add(land);
      pts.push([dir * (f % 2 ? 0.8 : -0.8), f * rise, sz * -2.6], [dir * (f % 2 ? 0.8 : -0.8), (f + 1) * rise, sz * 2.4]); }
    G.add(sh(g)); I.stairs[name] = { g, top, pts: pts.map(([a, b, c]) => new THREE.Vector3(IN.x + x + a, b, IN.z + c)) }; };
  stairwell('ca', -LW / 2 - 2.0, 1, F1 + 1.3); stairwell('us', LW / 2 + 2.0, -1, F1 + 0.3);   // the Canadian stair comes up at stage level
  I.stairY = (() => { const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3();   // the tread under a point (null off the stairs)
    return (x, y, z) => { o.set(x, y + 0.45, z); rc.set(o, dn); rc.far = 0.9; const h = rc.intersectObjects([I.stairs.ca.g, I.stairs.us.g, I.stageSteps], true)[0]; return h ? h.point.y : null; }; })();
  // the stair towers' outer shells (hidden in the cutaway)
  // the new Canadian door, on the north (Canada) wall west of the line
  const cdoor = box(1.8, 2.7, 0.2, std({ color: '#5a3520', roughness: 0.6 })); cdoor.position.set(-7.5, 1.35, -LD / 2 + 0.05); G.add(cdoor); I.caDoor = cdoor; cdoor.visible = false;
  I.cutaway = on => { ['s'].forEach(n => I.walls[n].forEach(m => m.visible = !on)); I.upWalls.s.visible = !on; I.ceil.visible = true; };
  return I;
}

// a figure from a century ago: a long skirt and a wide hat (for Martha Haskell), or a tricorn (for the surveyor), fitted to a stickman rig
export function dress(rig, kind, col = '#3a2a4a') {
  const tm = c => new THREE.MeshToonMaterial({ color: c });
  if (kind === 'skirt') { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 0.62, 20, 1, true), tm(col)); sk.material.side = THREE.DoubleSide; sk.position.y = -0.33; rig.hips.add(sk);
    const hat = new THREE.Group(); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 24), tm('#2a2030')); hat.add(brim); const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.16, 18), tm('#2a2030')); crown.position.y = 0.09; hat.add(crown);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), tm('#d86a8a')); fl.position.set(0.17, 0.12, 0.08); hat.add(fl); hat.position.y = 0.24; hat.rotation.x = -0.1; rig.head.add(hat);
    [sk, brim, crown, fl].forEach(m => { m.layers.set(1); m.layers.enable(0); m.castShadow = true; }); }
  if (kind === 'tricorn') {   // a round crown, and the brim turned up into three walls (the point at the front)
    const h = new THREE.Group(), m = tm('#1e1a18'), trim = tm('#c9a23a'); h.position.y = 0.2; rig.head.add(h);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); crown.scale.set(1, 0.75, 1); crown.position.y = 0.04; h.add(crown);
    for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + Math.PI, wall = new THREE.Group(); wall.rotation.y = a; h.add(wall);
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.035), m); w.position.set(0, 0.07, 0.25); w.rotation.x = -0.35; wall.add(w);
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.045), trim); tr.position.set(0, 0.145, 0.225); tr.rotation.x = -0.35; wall.add(tr); }
    h.traverse(o => { if (o.isMesh) { o.layers.set(1); o.layers.enable(0); o.castShadow = true; } }); }
}
// more hats and dress (ep. 4): flat cap, peaked band cap, bonnet, bowler, straw hat, baker's cap, a bride's veil. Returns the hat group.
export function hatOn(rig, kind, col = '#3a3a3a', col2 = '#c9a23a') {
  const tm = c => new THREE.MeshToonMaterial({ color: c }), h = new THREE.Group(); h.position.y = 0.2; rig.head.add(h); const add = (geo, c, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, tm(c)); m.position.set(x, y, z); m.rotation.x = rx; h.add(m); return m; };
  if (kind === 'cap') { const c = add(new THREE.SphereGeometry(0.27, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), col, 0, 0, 0); c.scale.set(1, 0.42, 1.05); add(new THREE.BoxGeometry(0.34, 0.025, 0.16), col, 0, 0.0, 0.3, 0.15); }
  if (kind === 'band') { add(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 20), col, 0, 0.06, 0); add(new THREE.CylinderGeometry(0.255, 0.255, 0.04, 20), col2, 0, 0.03, 0); add(new THREE.BoxGeometry(0.3, 0.025, 0.14), '#141414', 0, -0.01, 0.28, 0.25); }
  if (kind === 'bowler') { const c = add(new THREE.SphereGeometry(0.23, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), col, 0, 0.02, 0); c.scale.y = 0.85; add(new THREE.CylinderGeometry(0.34, 0.34, 0.025, 24), col, 0, 0.02, 0); }
  if (kind === 'straw') { add(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 20), '#e0c070', 0, 0.08, 0); add(new THREE.CylinderGeometry(0.46, 0.46, 0.025, 24), '#e0c070', 0, 0.02, 0); add(new THREE.CylinderGeometry(0.205, 0.205, 0.04, 20), col, 0, 0.05, 0); }
  if (kind === 'baker') { add(new THREE.CylinderGeometry(0.26, 0.22, 0.22, 20), '#f6f4ee', 0, 0.1, 0); const p = add(new THREE.SphereGeometry(0.28, 16, 10), '#f6f4ee', 0, 0.24, 0); p.scale.y = 0.45; }
  if (kind === 'bonnet') { const c = add(new THREE.SphereGeometry(0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), col, 0, -0.08, -0.03); c.rotation.x = -0.35; }
  if (kind === 'veil') { add(new THREE.TorusGeometry(0.2, 0.03, 6, 20), '#f6c0d0', 0, 0.03, 0, Math.PI / 2); const v = add(new THREE.CylinderGeometry(0.22, 0.42, 0.8, 20, 1, true), '#ffffff', 0, -0.35, -0.08); v.material.side = THREE.DoubleSide; v.material.transparent = true; v.material.opacity = 0.75; }
  h.traverse(o => { if (o.isMesh) { o.layers.set(1); o.layers.enable(0); o.castShadow = true; } }); rig.hat = h; return h;
}
// a fundraising jar with coins
export function jar() { const g = new THREE.Group(); const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.75, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide })); glass.position.y = 0.375; g.add(glass);
  const coins = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 1, 24), new THREE.MeshStandardMaterial({ color: '#d8b040', metalness: 0.8, roughness: 0.35 })); coins.position.y = 0.01; g.add(coins);
  const lid = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.03, 8, 24), new THREE.MeshStandardMaterial({ color: '#888', metalness: 0.7 })); lid.rotation.x = Math.PI / 2; lid.position.y = 0.75; g.add(lid);
  g.fill = k => { const h = Math.max(0.01, 0.72 * k); coins.scale.y = h; coins.position.y = h / 2; };
  g.fill(0); return g; }

// A dashed line painted on the ground (the border, the 45th parallel), drawn with the cast: crisp, and hidden by people and buildings in front of it.
//   const L = groundLine(ST.cast, { x0: -300, x1: 300 });  L.set({ z, k, width, dash, col, on })
// It sits on the kerb top (y 0.17) where Canusa Street's kerb runs (x -42..95) and just above the grass elsewhere.
export function groundLine(parent, { x0 = -300, x1 = 300, n = 400 } = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#121218'; g.beginPath(); g.roundRect(4, 2, 160, 60, 26); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(16, 14, 136, 36, 16); g.fill();
  const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const pos = new Float32Array((n + 1) * 6), uv = new Float32Array((n + 1) * 4), idx = [];
  for (let i = 1; i <= n; i++) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: '#ffd21f', alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'groundLine'; mesh.renderOrder = 1; mesh.visible = false; mesh.frustumCulled = false; parent.add(mesh);
  const yAt = x => x > -42 && x < 95 ? 0.2 : 0.08;   // the kerb top along Canusa Street, else just above the grass
  // the line runs from x = from for a share k of the way to x1, at z; dashes are fixed in the world (dash metres per dash)
  const set = ({ z = BZ, k = 1, width = 0.35, dash = 1.6, col = '#ffd21f', on = true, from = x0 } = {}) => {
    mesh.visible = on && k > 0; if (!mesh.visible) return; const to = from + Math.min(1, k) * (x1 - from);
    for (let i = 0; i <= n; i++) { const x = from + (to - from) * i / n, y = yAt(x); pos.set([x, y, z - width / 2, x, y, z + width / 2], i * 6); uv.set([x / dash, 0, x / dash, 1], i * 4); }
    geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; geo.computeBoundingSphere(); mat.color.set(col); };
  return { mesh, set };
}
