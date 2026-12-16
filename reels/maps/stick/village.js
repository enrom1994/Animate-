// village.js: Little Diomede's shore, life size, for the stick-figure look. The village sits on a boulder beach at the foot of
// a steep slope; across the strait, Big Diomede's wall. Real proportions: the islands are about 3.8 km apart and about 500 m high,
// so Big Diomede is placed 1.5 km out at 200 m high and the same width-to-height, which keeps the angle it fills in the frame.
// Everything is a pure function of time; no Math.random.
import * as THREE from 'three';

const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function noise2(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const s = t => t * t * (3 - 2 * t);
  const h = (a, b) => hash(a * 57.3 + b * 131.9); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); }
// ground height (world coords): the shore at z = 8 drops into the sea; the slope climbs behind z = -52
export function groundY(x, z) { let y = fbm(x * 0.35, z * 0.35) * 0.5 - 0.1; if (z > 8) y -= (z - 8) * 0.18; if (z < -52) y += Math.pow(-52 - z, 1.55) * 0.55 + fbm(x * 0.05, z * 0.05) * 14 * Math.min(1, (-52 - z) / 20); return y; }
const fbm = (x, y, o = 4) => { let v = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { v += a * noise2(x * f, y * f); a *= 0.5; f *= 2.03; } return v; };
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };

export async function loadSet(base) {
  const L = new THREE.TextureLoader(); const get = u => new Promise(r => L.load(u, r, undefined, () => r(null)));
  const [d, n, r] = await Promise.all([get(base + '_diffuse_1k.jpg'), get(base + '_nor_gl_1k.jpg'), get(base + '_rough_1k.jpg')]);
  [d, n, r].forEach(t => { if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } }); if (d) d.colorSpace = THREE.SRGBColorSpace; return { d, n, r };
}
export const rep = (set, x, y) => { const o = {}; for (const k of ['d', 'n', 'r']) if (set[k]) { o[k] = set[k].clone(); o[k].repeat.set(x, y); o[k].needsUpdate = true; } return o; };

// boards: vertical planks with faded paint and grain
export function plankTex(col, seed) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { const x = i * w / 9; const l = (hash(i + seed) - 0.5) * 0.18;
      g.fillStyle = `rgba(${l > 0 ? 255 : 0},${l > 0 ? 255 : 0},${l > 0 ? 255 : 0},${Math.abs(l)})`; g.fillRect(x, 0, w / 9, h);
      g.strokeStyle = 'rgba(30,20,10,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
      g.strokeStyle = 'rgba(60,40,20,0.15)'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const xx = x + 6 + hash(i * 9 + k + seed) * (w / 9 - 12); g.beginPath(); g.moveTo(xx, 0); g.bezierCurveTo(xx + 4, h * 0.3, xx - 4, h * 0.6, xx + 2, h); g.stroke(); } }
    // weathering: bare wood showing through
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(150,120,90,${0.15 + hash(i + seed + 50) * 0.3})`; g.beginPath(); g.ellipse(hash(i + seed + 1) * w, hash(i + seed + 2) * h, 3 + hash(i + seed + 3) * 18, 2 + hash(i + seed + 4) * 5, 0, 0, 7); g.fill(); }
  });
}
export function roofTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7d8288'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, 0, 6, h); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x + 10, 0, 4, h); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(150,80,40,${0.15 + hash(i + 7) * 0.25})`; g.beginPath(); g.ellipse(hash(i) * w, hash(i + 3) * h, 6 + hash(i + 5) * 20, 3 + hash(i + 6) * 10, 0, 0, 7); g.fill(); } }); }
export function rustTex(col) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${110 + hash(i) * 50},${50 + hash(i + 1) * 30},20,${0.2 + hash(i + 2) * 0.4})`; g.beginPath(); g.ellipse(hash(i + 3) * w, hash(i + 4) * h, 4 + hash(i + 5) * 16, 2 + hash(i + 6) * 12, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, h * 0.3, w, 6); g.fillRect(0, h * 0.68, w, 6); }); }

export async function buildVillage(world, { winter = false } = {}) {
  const rock = await loadSet('/story/assets/env/dark_rock');
  const snowS = await loadSet('/story/assets/env/snow_02');
  const V = { houses: [], drums: [], props: {} };
  // ---- the boulder beach ----
  const beachG = new THREE.PlaneGeometry(260, 140, 160, 90); beachG.rotateX(-Math.PI / 2);
  { const p = beachG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 40;
      // shore at z = 8 drops into the sea; behind z = -24 the slope climbs steeply
      p.setY(i, groundY(x, z)); } beachG.computeVertexNormals(); }
  const rk = rep(rock, 26, 14);
  const beach = V.beach = new THREE.Mesh(beachG, std({ map: rk.d, normalMap: rk.n, roughnessMap: rk.r, color: new THREE.Color(3.1, 2.75, 2.3), normalScale: new THREE.Vector2(1.1, 1.1), envMapIntensity: 0.3 })); beach.position.z = -40; beach.receiveShadow = true; beach.userData.ground = true; beach.userData.contains = p => p.y < groundY(p.x, p.z - 40) - 0.05; world.add(beach);   // only under the ground counts as inside it
  // snow patches on the slope (and everywhere in winter)
  const sp = rep(snowS, 4, 4);
  const snowMat = std({ map: sp.d, normalMap: sp.n, color: '#ffffff', roughness: 0.7 });
  for (let i = 0; i < (winter ? 60 : 24); i++) { const x = (hash(i + 20) - 0.5) * 150, z = -62 - hash(i + 21) * 50; const g = new THREE.CircleGeometry(3 + hash(i + 22) * 7, 14); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const r = 1 + (hash(k + i * 31) - 0.5) * 0.5; p.setX(k, p.getX(k) * r); p.setZ(k, p.getZ(k) * r * 0.7); }
    const m = new THREE.Mesh(g, snowMat); m.position.set(x, groundY(x, z) + 0.4, z); m.rotation.x = -0.75; world.add(m); }
  // boulders
  const bGeo = new THREE.IcosahedronGeometry(1, 3); { const p = bGeo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 0.75 + fbm(v.x * 1.8 + 3, v.y * 1.8 + v.z) * 0.55; p.setXYZ(i, v.x * k, v.y * k * 0.7, v.z * k); } bGeo.computeVertexNormals(); }
  const rk2 = rep(rock, 1.5, 1.5);
  const bMat = std({ map: rk2.d, normalMap: rk2.n, roughnessMap: rk2.r, color: new THREE.Color(2.6, 2.4, 2.15), envMapIntensity: 0.4 });
  const NB = 260; const boulders = new THREE.InstancedMesh(bGeo, bMat, NB); boulders.castShadow = boulders.receiveShadow = true;
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < NB; i++) { const x = (hash(i + 400) - 0.5) * 90, z = -26 + hash(i + 401) * 40; const s = 0.25 + Math.pow(hash(i + 402), 3) * 1.6;
    q.setFromEuler(e.set(hash(i + 403) * 3, hash(i + 404) * 6, hash(i + 405) * 3)); const y = groundY(x, z) + s * 0.2;
    mm.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); boulders.setMatrixAt(i, mm); }
  world.add(boulders); V.boulders = boulders; V.bMat = bMat;
  // ---- the sea, with drifting ice ----
  const waveN = canvasTex(512, 512, (g, w, h) => { const img = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = fbm(x / 40, y / 22, 4), b = fbm(x / 40 + 7, y / 22 + 3, 4); const i = (y * w + x) * 4; img.data[i] = 128 + (a - 0.5) * 120; img.data[i + 1] = 128 + (b - 0.5) * 120; img.data[i + 2] = 255; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }, [60, 60]);
  waveN.colorSpace = THREE.NoColorSpace;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshStandardMaterial({ color: winter ? '#dfe9f0' : '#1c5e98', roughness: winter ? 0.6 : 0.3, metalness: 0.0, normalMap: winter ? null : waveN, normalScale: new THREE.Vector2(0.55, 0.55) }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -1.1; sea.receiveShadow = true; world.add(sea); V.sea = sea; V.waveN = waveN;
  const floeG = new THREE.CylinderGeometry(1, 1.05, 0.35, 9); { const p = floeG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const k = 0.7 + hash(Math.round(Math.atan2(z, x) * 5) + 9) * 0.5; p.setX(i, x * k); p.setZ(i, z * k); } floeG.computeVertexNormals(); }
  const floes = new THREE.InstancedMesh(floeG, std({ color: '#f3f8fc', roughness: 0.5 }), 90); floes.receiveShadow = true; floes.castShadow = true;
  for (let i = 0; i < 90; i++) { const x = (hash(i + 700) - 0.5) * (60 + i * 6), z = 14 + Math.pow(hash(i + 701), 1.6) * 700; const s = 0.5 + hash(i + 702) * 2.2 * (1 + z / 120);
    mm.compose(new THREE.Vector3(x, -1.0, z), q.setFromEuler(e.set(0, hash(i + 703) * 6, 0)), new THREE.Vector3(s, 1, s * (0.6 + hash(i + 704) * 0.6))); floes.setMatrixAt(i, mm); }
  world.add(floes); V.floes = floes; floes.visible = !winter;
  // ---- Big Diomede, across the strait ----
  const bigG = new THREE.CylinderGeometry(1, 1, 1, 320, 60, false); const bcol = [];
  { const p = bigG.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i) + 0.5, z = p.getZ(i); const a = Math.atan2(z, x);
      const gully = fbm(a * 46, y * 3.5, 5), broad = fbm(a * 5, y * 2, 3);
      const prof = y < 0.86 ? 1 - Math.pow(y, 2.2) * 0.16 : 0.84 * (1 - (y - 0.86) * 1.6);
      const r = prof * (0.93 + broad * 0.1 + (gully - 0.5) * 0.07); const hv = 0.86 + fbm(a * 4 + 11, 0.5, 3) * 0.3; const yy = (y < 0.98 ? y : y + fbm(x * 3, z * 3) * 0.02) * hv;
      p.setXYZ(i, x * r, yy, z * r);
      // snow lies in the gullies and on the ledges near the top; the base is darker, wet rock
      const snow = Math.max(0, Math.min(1, (gully - 0.53) * 5)) * (y > 0.22 ? 1 : 0) + (y > 0.9 ? 0.7 : 0);
      const dark = y < 0.08 ? 0.55 : 0.8 + broad * 0.35; const c = new THREE.Color().setRGB(0.36 * dark, 0.31 * dark, 0.26 * dark).lerp(new THREE.Color(0.92, 0.95, 1.0), Math.min(1, snow * (winter ? 1.6 : 1.15)));
      bcol.push(c.r, c.g, c.b); } bigG.setAttribute('color', new THREE.Float32BufferAttribute(bcol, 3)); bigG.computeVertexNormals(); }
  const rk3 = rep(rock, 60, 6);
  const big = new THREE.Mesh(bigG, std({ normalMap: rk3.n, color: '#ffffff', vertexColors: true, normalScale: new THREE.Vector2(3, 3), roughness: 0.95 })); big.scale.set(1500, 210, 520); big.position.set(-250, -1.2, 1900); big.receiveShadow = true; big.castShadow = false; world.add(big);
  const bigTop = new THREE.Mesh(new THREE.CircleGeometry(1, 64), std({ color: winter ? '#f6f9fc' : '#b9bfa2', roughness: 0.9 })); bigTop.rotation.x = -Math.PI / 2; bigTop.scale.set(1500 * 0.78, 520 * 0.78, 1); bigTop.position.set(-250, 205 * 0.98, 1900); bigTop.visible = false; world.add(bigTop);
  V.big = big;
  // ---- houses on stilts ----
  const roofT = roofTex();
  const house = (x, z, ry, col, seed, w = 6, d = 5, hgt = 3.2) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), std({ map: plankTex(col, seed), roughness: 0.9 })); walls.position.y = 1.4 + hgt / 2; g.add(sh(walls));
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.12, d / 2 + 0.7), std({ map: roofT, metalness: 0.3, roughness: 0.6 })); r1.position.set(0, 1.4 + hgt + 0.55, d / 4 + 0.1); r1.rotation.x = 0.42; g.add(sh(r1));
    const r2 = r1.clone(); r2.position.z = -d / 4 - 0.1; r2.rotation.x = -0.42; g.add(sh(r2));
    const gable = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, 1.0)]);
    for (const s of [1, -1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(gable), std({ map: plankTex(col, seed + 3), side: THREE.DoubleSide })); gm.position.set(0, 1.4 + hgt, s * (d / 2 - 0.03)); g.add(gm); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.6, 8), std({ color: '#5b4a3a' })); p.position.set(sx * (w / 2 - 0.3), 0.3, sz * (d / 2 - 0.3)); g.add(sh(p)); }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.15, 1.6), std({ map: plankTex('#8a7660', seed + 9) })); deck.position.set(0, 1.42, d / 2 + 0.75); g.add(sh(deck));
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.0, 0.08), std({ color: '#4a3a2c' })); door.position.set(w * 0.22, 2.45, d / 2 + 0.03); g.add(door);
    for (const wx of [-w * 0.25]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 0.1), std({ color: '#efeae0' })); fr.position.set(wx, 3.0, d / 2 + 0.03); g.add(fr); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), std({ color: '#2b3a48', roughness: 0.1, metalness: 0.5 })); gl.position.set(wx, 3.0, d / 2 + 0.11); g.add(gl); }
    const steps = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 1.8), std({ color: '#6d5a46' })); steps.position.set(w * 0.22, 0.7, d / 2 + 2.0); steps.rotation.x = -0.6; g.add(sh(steps));
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), std({ color: '#3a3a3a', metalness: 0.6, roughness: 0.4 })); pipe.position.set(-w * 0.3, 1.4 + hgt + 1.2, -d * 0.1); g.add(sh(pipe));
    world.add(g); V.houses.push(g); return g;
  };
  [[-14, -30, 0.2, '#b5563f', 1], [-4, -34, 0.05, '#4f7fa8', 2], [7, -31, -0.15, '#d1a84a', 3], [18, -36, -0.3, '#6d9a62', 4], [-26, -37, 0.35, '#9aa3ab', 5], [30, -32, -0.4, '#c0703f', 6], [-6, -46, 0.1, '#b5563f', 7], [12, -48, -0.1, '#e3dccf', 8]].forEach(a => house(...a));
  // ---- drums, crates, a skiff, a drying rack, rope, buoys ----
  const drumMats = ['#a33a2a', '#2f5f8a', '#3c6b3c', '#c9a23a'].map(c => std({ map: rustTex(c), metalness: 0.35, roughness: 0.55 }));
  const drum = (x, z, i, lying = false) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), drumMats[i % 4]); d.position.set(x, groundY(x, z) + (lying ? 0.3 : 0.45), z); if (lying) { d.rotation.z = Math.PI / 2; d.rotation.y = hash(i) * 3; } world.add(sh(d)); V.drums.push(d); return d; };
  [[-9, -22, 0], [-8.3, -22.4, 1], [-8.8, -21.6, 2], [-7.6, -21.4, 3, true], [10, -23, 1], [10.6, -23.3, 0], [22, -24, 2], [-20, -25, 3]].forEach(([x, z, i, l]) => drum(x, z, i, l));
  const crateT = plankTex('#9a7a52', 40);
  [[-11, -20.5, 0.3], [-11.2, -20.2, 0.3, 0.6], [13, -21, -0.2], [3, -24, 0.1]].forEach(([x, z, r, y = 0]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), std({ map: crateT })); c.position.set(x, 0.3 + y, z); c.rotation.y = r; world.add(sh(c)); });
  // skiff pulled up, hull up
  { const g = new THREE.Group(); const hullG = new THREE.CylinderGeometry(0.9, 0.5, 5.2, 16, 1, true, 0, Math.PI); hullG.rotateZ(Math.PI / 2); hullG.scale(1, 1, 1);
    const hull = new THREE.Mesh(hullG, std({ color: '#d8d4cc', side: THREE.DoubleSide, roughness: 0.6 })); hull.rotation.x = Math.PI; g.add(sh(hull));
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.04, 6, 24, Math.PI), std({ color: '#b5563f' })); stripe.rotation.y = Math.PI / 2; stripe.rotation.z = Math.PI; stripe.position.x = 1.5; g.add(stripe);
    g.position.set(4, 0.55, -18); g.rotation.y = 0.5; world.add(g); V.props.skiff = g; }
  // drying rack with hanging strips
  { const g = new THREE.Group(); const wood = std({ color: '#6b5640' });
    for (const x of [-2.5, 0, 2.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), wood); p.position.set(x, 1.3, 0); g.add(sh(p)); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.4, 6), wood); bar.rotation.z = Math.PI / 2; bar.position.y = 2.45; g.add(sh(bar));
    for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7 + hash(i + 60) * 0.5, 0.03), std({ color: i % 3 ? '#5a2a22' : '#7a3a2a', roughness: 0.7 })); s.position.set(-2.4 + i * 0.32, 2.05 - hash(i + 60) * 0.25, 0); g.add(sh(s)); }
    g.position.set(-16, 0.2, -21); g.rotation.y = 0.3; world.add(g); V.props.rack = g; }
  // rope coil, buoys, a sled
  { const r = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 8, 30), std({ color: '#c8b07a' })); r.rotation.x = -Math.PI / 2; r.position.set(-6.5, 0.25, -19); world.add(sh(r));
    ['#e06a2a', '#e8d23a', '#e06a2a'].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), std({ color: c, roughness: 0.4 })); b.position.set(6 + i * 0.6, 0.28, -19.5 + i * 0.3); world.add(sh(b)); });
    const sled = new THREE.Group(); const wood = std({ color: '#a08460' }); for (const s of [1, -1]) { const run = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.6), wood); run.position.set(0.35 * s, 0.05, 0); sled.add(sh(run)); }
    for (let i = 0; i < 6; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.16), wood); sl.position.set(0, 0.3, -1.1 + i * 0.44); sled.add(sh(sl)); }
    sled.position.set(-3, 0.1, -21.5); sled.rotation.y = 1.2; world.add(sled); }
  // power poles with wires along the village
  { const wood = std({ color: '#5a4636' }); const tops = []; for (let i = 0; i < 6; i++) { const x = -40 + i * 16, z = -27 + hash(i + 90) * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 8, 8), wood); p.position.set(x, 4, z); world.add(sh(p)); const cb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), wood); cb.position.set(x, 7.6, z); world.add(cb); tops.push(new THREE.Vector3(x, 7.6, z)); }
    for (let i = 0; i + 1 < tops.length; i++) for (const off of [-0.7, 0.7]) { const a = tops[i].clone().add(new THREE.Vector3(0, 0, 0)), b = tops[i + 1].clone(); a.x += 0; const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * 0.9, a.z + (b.z - a.z) * u + off)); }
      world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.02, 4), std({ color: '#222' }))); } }
  // tundra tufts and fireweed near the camera paths
  { const tuftG = new THREE.ConeGeometry(0.08, 0.45, 4); tuftG.translate(0, 0.22, 0);
    const tufts = new THREE.InstancedMesh(tuftG, std({ color: '#7d8a4a', roughness: 1 }), 900); tufts.castShadow = true;
    for (let i = 0; i < 900; i++) { const x = (hash(i + 1000) - 0.5) * 70, z = -30 + hash(i + 1001) * 14; mm.compose(new THREE.Vector3(x, 0.05, z), q.setFromEuler(e.set((hash(i + 1002) - 0.5) * 0.6, 0, (hash(i + 1003) - 0.5) * 0.6)), new THREE.Vector3(1, 0.6 + hash(i + 1004), 1)); tufts.setMatrixAt(i, mm); }
    world.add(tufts); V.tufts = tufts;
    const flG = new THREE.SphereGeometry(0.06, 6, 4); const fl = new THREE.InstancedMesh(flG, std({ color: '#d0508a', roughness: 0.8, emissive: '#401028' }), 260);
    for (let i = 0; i < 260; i++) { const x = (hash(i + 1100) - 0.5) * 60, z = -29 + hash(i + 1101) * 10; mm.compose(new THREE.Vector3(x, 0.4 + hash(i + 1102) * 0.25, z), q.identity(), new THREE.Vector3(1, 1.6, 1)); fl.setMatrixAt(i, mm); }
    world.add(fl); V.fl = fl; }
  // the flag
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 9, 8), std({ color: '#d8d8d8', metalness: 0.5, roughness: 0.3 })); pole.position.set(20, 4.5, -26); world.add(sh(pole));
    const ft = canvasTex(600, 316, (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, w * 0.4, h * 7 / 13);
      g.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { const x = 20 + c * 38 + (r % 2 ? 19 : 0), y = 10 + r * 18.5; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 2.6 : 6.2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } });
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.37, 16, 4), std({ map: ft, side: THREE.DoubleSide, roughness: 0.8 })); cloth.position.set(20 + 1.32, 8.2, -26); world.add(cloth); V.flag = cloth; }
  V.fg = {};
  V.fg.drum = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), drumMats[0])); V.fg.drum2 = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), drumMats[1]));
  V.fg.crate = sh(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), std({ map: crateT }))); V.fg.crate2 = V.fg.crate.clone();
  V.fg.buoy = sh(new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), std({ color: '#e06a2a', roughness: 0.4 }))); V.fg.buoy2 = sh(new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), std({ color: '#e8d23a', roughness: 0.4 })));
  V.fg.rope = sh(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 8, 30), std({ color: '#8a6a3a' }))); V.fg.rope.rotation.x = -Math.PI / 2;
  Object.values(V.fg).forEach(m => { m.visible = false; world.add(m); });
  V.place = (name, x, z, ry = 0, lift = 0) => { const m = V.fg[name]; m.visible = true; const hh = m.geometry.parameters.height ?? (m.geometry.parameters.radius ?? 0.3) * 2;
    m.position.set(x, groundY(x, z) + (name.startsWith('rope') ? 0.06 : hh / 2) + lift, z); if (!name.startsWith('rope')) m.rotation.y = ry; };
  // ---- shoreline clutter (kept clear of the marks at x -2..2) ----
  { const dw = std({ color: '#9a8a74', roughness: 1 }); for (let i = 0; i < 26; i++) { let x = (hash(i + 1500) - 0.5) * 40; if (Math.abs(x) < 2.6) x += 5 * Math.sign(x || 1); const z = 1 + hash(i + 1501) * 7; const l = 1 + hash(i + 1502) * 3;
      const lg = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.08 + hash(i + 1503) * 0.1, 0.12, l, 6), dw)); lg.rotation.set(Math.PI / 2, 0, hash(i + 1504) * 3); lg.rotation.order = 'YXZ'; lg.rotation.y = hash(i + 1505) * 3; lg.position.set(x, groundY(x, z) + 0.1, z); world.add(lg); }
    const net = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6, 8, 6), std({ color: '#3d6a5a', roughness: 1, side: THREE.DoubleSide, map: canvasTex(128, 128, (g, w) => { g.fillStyle = '#3d6a5a'; g.fillRect(0, 0, w, w); g.strokeStyle = '#1e3a30'; g.lineWidth = 2; for (let k = 0; k < w; k += 10) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, w); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } }) }));
    net.rotation.x = -Math.PI / 2 + 0.05; net.position.set(4.2, groundY(4.2, 3) + 0.12, 3); world.add(net);
    [[3.4, 2.2, 0], [3.9, 2.6, 2], [-3.6, 3.1, 1], [-4.1, 2.5, 3], [5.5, 4.8, 1]].forEach(([x, z, i]) => drum(x, z, i, i === 2));
    [[-3.1, 1.6, 0.2], [-3.15, 1.65, 0.6, 0.6], [4.8, 1.2, -0.3]].forEach(([x, z, r, y = 0]) => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), std({ map: crateT })); c.position.set(x, groundY(x, z) + 0.3 + y, z); c.rotation.y = r; world.add(sh(c)); });
    ['#e06a2a', '#e8d23a', '#e06a2a', '#ffffff'].forEach((c, i) => { const b = sh(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), std({ color: c, roughness: 0.4 }))); const x = -5 - i * 0.5, z = 4 + (i % 2) * 0.4; b.position.set(x, groundY(x, z) + 0.2, z); world.add(b); }); }
  // ---- winter: the sea freezes, snow on the shore ----
  const snowBeach = std({ map: rep(snowS, 30, 16).d, normalMap: rep(snowS, 30, 16).n, color: '#ffffff', roughness: 0.75 }), beachSummer = V.beach.material;
  const iceT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#eaf3f9'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${190 + hash(i) * 50},${215 + hash(i + 1) * 30},240,${0.3 + hash(i + 2) * 0.4})`; g.beginPath(); g.ellipse(hash(i + 3) * w, hash(i + 4) * w, 20 + hash(i + 5) * 90, 10 + hash(i + 6) * 40, hash(i + 7) * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(110,140,170,0.6)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { let x = hash(i + 900) * w, y = hash(i + 901) * w; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (hash(i * 7 + k) - 0.5) * 160; y += (hash(i * 7 + k + 3) - 0.5) * 160; g.lineTo(x, y); } g.stroke(); } }, [120, 120]);
  const iceMat = std({ map: iceT, roughness: 0.45 }), seaSummer = V.sea.material;
  V.winter = false;
  V.setWinter = on => { V.winter = on; V.beach.material = on ? snowBeach : beachSummer; V.sea.material = on ? iceMat : seaSummer; V.sea.position.y = on ? -1.0 : -1.1; V.floes.visible = !on; V.tufts.visible = !on; V.fl.visible = !on; V.bMat.color.set(on ? new THREE.Color(3.4, 3.4, 3.5) : new THREE.Color(2.6, 2.4, 2.15)); };
  // standing height: on ice in winter, the beach otherwise
  V.standY = (x, z) => V.winter ? Math.max(groundY(x, z), -1.0) : groundY(x, z);
  // ---- the border gate (1948) and an unmarked grey boat ----
  V.gate = new THREE.Group(); { const st = std({ color: '#5a5f64' }); for (const s2 of [-1, 1]) { const p = sh(new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 0.25), st)); p.position.set(s2 * 3.3, 0.7, 0); V.gate.add(p); }
    const bt = canvasTex(256, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c0392b'; g.fillRect(i * w / 8, 0, w / 8, h); } });
    V.boom = new THREE.Group(); V.boom.position.set(-3.3, 1.25, 0); V.gate.add(V.boom); const bm2 = sh(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.14, 0.14), std({ map: bt }))); bm2.position.x = 3.3; V.boom.add(bm2); }
  V.gate.visible = false; world.add(V.gate);
  V.boat = new THREE.Group(); { const hullG = new THREE.BoxGeometry(9, 1.6, 3.2); const hp = hullG.attributes.position; for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i); if (x > 3) hp.setZ(i, hp.getZ(i) * (1 - (x - 3) / 4.5)); if (y < 0) hp.setZ(i, hp.getZ(i) * 0.75); } hullG.computeVertexNormals();
    const hull = sh(new THREE.Mesh(hullG, std({ color: '#5d6670', roughness: 0.6 }))); hull.position.y = 0.3; V.boat.add(hull); const cab = sh(new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 2.2), std({ color: '#7a828a' }))); cab.position.set(-2, 1.9, 0); V.boat.add(cab);
    const stack = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.4, 10), std({ color: '#2e3338' }))); stack.position.set(-2.4, 3.4, 0); V.boat.add(stack); }
  V.boat.visible = false; world.add(V.boat);
  V.backdrop = k => { V.big.scale.x = 1500 * k; };
  V.showFlag = on => { V.flag.visible = on; V.flag.parent.children.forEach(c => { if (c.geometry && c.geometry.type === 'CylinderGeometry' && c.position.x === 20 && c.position.z === -26) c.visible = on; }); };
  V.tick = t => { V.waveN.offset.set(t * 0.006, t * 0.011);
    const p = V.flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.3; p.setZ(i, Math.sin(x * 2.4 - t * 5) * 0.16 * x + Math.sin(x * 5 - t * 7) * 0.03 * x); } p.needsUpdate = true; V.flag.geometry.computeVertexNormals(); };
  return V;
}
