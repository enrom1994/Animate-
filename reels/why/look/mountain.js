// mountain.js — a mountain interstate at its real grade, with a runaway truck ramp (Road Reasons ep. 2).
// The road runs along x, downhill toward +x at G = 7% (I-70 above Silverthorne: 5.5 miles of 7%), two lanes heading +x
// (z = -1.9 left, +1.9 right), a yellow left edge, a white right edge, a dashed white line between. The ramp leaves on the
// right at the gore (x = 0), swings out over 45 m, runs beside the road, then climbs at 16% in deep gravel for ~170 m.
// The uphill side (z < 0) is a rock wall; the downhill side falls away; pines, snowy peaks in haze. Units: metres.
//   const M = await buildMountain(S);  M.roadY(x)  M.ramp.at(s) -> { p: Vector3, yaw, pitch }  M.ramp.len  M.signs
import * as THREE from 'three';
const ENV = '/why/assets/env/', TL = new THREE.TextureLoader();
const tex = (n, rep, srgb) => { const t = TL.load(ENV + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const pbr = (name, rep, o = {}) => new THREE.MeshStandardMaterial({ map: tex(`${name}_diffuse_1k.jpg`, rep, true), normalMap: tex(`${name}_nor_gl_1k.jpg`, rep), roughnessMap: tex(`${name}_rough_1k.jpg`, rep), ...o });
export const G = .07, X0 = -900, X1 = 420;
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, z) => noise(x, z) * .5 + noise(x * 2.1, z * 2.1) * .25 + noise(x * 4.3, z * 4.3) * .125;
export const roadY = x => -G * x;
// the ramp's centreline by distance s from the gore: out to the right, then straight; level with the road at first, then a 16% climb
const RAMP = { len: 215, out: 9.5, climbAt: 42, grade: .16 };
const rampXZ = s => [s, 1.9 + RAMP.out * Math.min(1, s / 45) ** 2 * (3 - 2 * Math.min(1, s / 45)) / 1 + .0 * s];
const rampY = s => { const d = Math.max(0, s - RAMP.climbAt), k = 14; return -G * s + (G + RAMP.grade) * (d - k * (1 - Math.exp(-d / k))); };
export function rampAt(s) { const e = .5, [x, z] = rampXZ(s), [x2, z2] = rampXZ(s + e), y = rampY(s), y2 = rampY(s + e);
  return { p: new THREE.Vector3(x, y, z), yaw: -Math.atan2(z2 - z, x2 - x), pitch: Math.atan2(y2 - y, Math.hypot(x2 - x, z2 - z)) }; }
// the ground's height: the road's grade, a rock wall rising on the uphill side, the land falling away on the downhill side
const ground = (x, z) => { const base = roadY(x), n = fbm(x * .035, z * .035);
  if (z < -5.5) { const d = -z - 5.5; return base + Math.min(60, d * 1.15) + n * 6 * Math.min(1, d / 8); }
  if (z > 5.5) { const d = z - 5.5; let y = base - Math.min(22, d * .38) + n * 5 * Math.min(1, d / 10) - .3;
    // the hill the ramp climbs through: the land rises to just under the ramp and falls away from its edges
    if (x > -15 && x < RAMP.len + 40) { const sx = Math.max(0, Math.min(RAMP.len, x)), rz = rampXZ(sx)[1], off = Math.max(0, Math.abs(z - rz) - 5.6);
      y = Math.max(y, rampY(sx) - .45 - off * .42 + n * 2 * Math.min(1, off / 6)); }
    return y; }
  return base - .25; };
function strip(fn, n, mat, { width, uvLen = 10 } = {}) {   // a ribbon along a path fn(t) -> [x, y, z, yaw] for t 0..1
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { const [x, y, z, yaw] = fn(i / n), nx = Math.sin(yaw), nz = Math.cos(yaw);
    for (const s of [-1, 1]) { pos.push(x + s * nx * width / 2, y, z + s * nz * width / 2); uv.push(s < 0 ? 0 : 1, i * (1 / n) * uvLen); } }
  for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; }
function signFace(lines, { w = 1024, h = 640, fill = '#f5c400' } = {}) {   // a US warning sign face: black on yellow, rounded border
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#151515'; x.fillRect(0, 0, w, h); x.fillStyle = fill; x.beginPath(); x.roundRect(14, 14, w - 28, h - 28, 40); x.fill();
  x.strokeStyle = '#151515'; x.lineWidth = 14; x.beginPath(); x.roundRect(38, 38, w - 76, h - 76, 30); x.stroke();
  x.fillStyle = '#151515'; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach(([t, px], i) => { x.font = `800 ${px}px Cap`; x.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.12); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function sign(S, x, z, lines, { w = 3.6, h = 2.25, up = 2.4, yaw = -.12 } = {}) {
  const g = new THREE.Group(), y = ground(x, z) + .25; g.position.set(x, y, z); g.rotation.y = yaw;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signFace(lines), roughness: .5 }));
  face.position.y = up + h / 2; face.castShadow = true; g.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: '#8c9096', metalness: .7, roughness: .4 })); back.rotation.y = Math.PI; back.position.copy(face.position).add(new THREE.Vector3(0, 0, -.02)); g.add(back);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, up + h * .8, 10), new THREE.MeshStandardMaterial({ color: '#8c9096', metalness: .8, roughness: .35 })); p.position.set(s * w * .3, (up + h * .8) / 2 - .3, -.05); p.castShadow = true; g.add(p); }
  S.add(g); return g; }
export async function buildMountain(S) {
  await document.fonts.load('800 120px Cap');
  // ground: a grid over the whole descent, grass and dry earth; the rock wall gets its own textured face
  const NX = 220, NZ = 70, ZMIN = -90, ZMAX = 140, pos = [], uv = [], idx = [], rock = [], ruv = [], ridx = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) { const x = X0 + (X1 - X0) * i / NX, z = ZMIN + (ZMAX - ZMIN) * j / NZ; pos.push(x, ground(x, z) - (z < -6 ? 2.5 : 0), z); uv.push(x / 24, z / 24); }   // sunk under the rock wall, so it never pokes through   // an aerial texture: ~24 m a tile
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = i * (NZ + 1) + j, b = a + NZ + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
  // dry mountain grass, a warm green
  const grass = pbr('aerial_grass_rock', [1, 1], { color: '#f4ecd0' }); const land = new THREE.Mesh(gg, grass); land.receiveShadow = true; S.add(land);
  // the rock wall: the same surface on the uphill side, a finer grid, cliff texture
  const RN = 160, RZ = 30;
  for (let i = 0; i <= RN; i++) for (let j = 0; j <= RZ; j++) { const x = X0 + (X1 - X0) * i / RN, z = -5.6 - 60 * j / RZ; rock.push(x, ground(x, z) + .05, z); ruv.push(x / 3.2, (ground(x, z) - roadY(x)) / 3.2); }   // ~3 m a tile
  for (let i = 0; i < RN; i++) for (let j = 0; j < RZ; j++) { const a = i * (RZ + 1) + j, b = a + RZ + 1; ridx.push(a, b, a + 1, b, b + 1, a + 1); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rock, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2)); rg.setIndex(ridx); rg.computeVertexNormals();
  // grey granite
  const wall = new THREE.Mesh(rg, pbr('gray_rocks', [1, 1], { color: '#d8d2c8', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); wall.receiveShadow = wall.castShadow = true; S.add(wall);
  // the road and its paint
  const asphalt = pbr('asphalt_02', [1, 1]); const road = strip(t => { const x = X0 + (X1 - X0) * t; return [x, roadY(x), 0, 0]; }, 600, asphalt, { width: 9.4, uvLen: 300 }); S.add(road);
  const paint = c => new THREE.MeshStandardMaterial({ color: c, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const [z, c] of [[-3.95, '#e8c23a'], [3.95, '#efece2']]) { const l = strip(t => { const x = X0 + (X1 - X0) * t; return [x, roadY(x) + .01, z, 0]; }, 300, paint(c), { width: .15 }); S.add(l); }
  for (let x = X0; x < X1; x += 12) { const d = strip(t => { const xx = x + 3 * t; return [xx, roadY(xx) + .01, 0, 0]; }, 2, paint('#efece2'), { width: .13 }); S.add(d); }
  // the ramp: a gravel lane on a built-up bank, kerbs each side, mounds near the top, a sand-and-gravel end
  // light, loose, round: the brightest thing in the valley (a lightened grey copy of the gravel texture, see fetch_assets.py)
  const RW = 9, gravel = new THREE.MeshStandardMaterial({ map: tex('gravel_light_diffuse_1k.jpg', [1, 1], true), normalMap: tex('gravel_nor_gl_1k.jpg', [1, 1]), roughnessMap: tex('gravel_rough_1k.jpg', [1, 1]) });
  const rampFn = t => { const r = rampAt(t * RAMP.len); return [r.p.x, r.p.y + .02, r.p.z, r.yaw]; };
  S.add(strip(rampFn, 260, gravel, { width: RW, uvLen: 70 }));
  const bank = new THREE.MeshStandardMaterial({ color: '#7a6a45', roughness: 1 });   // earth banks (no texture coordinates on them: plain)
  for (const s of [-1, 1]) {   // the bank's sides down to the ground, and a concrete kerb along each edge
    const pos2 = [], idx2 = [], N = 200;
    for (let i = 0; i <= N; i++) { const r = rampAt(i / N * RAMP.len), nx = Math.sin(r.yaw), nz = Math.cos(r.yaw), x = r.p.x + s * nx * RW / 2, z = r.p.z + s * nz * RW / 2;
      pos2.push(x, r.p.y + .1, z, x + s * nx * 2.5, Math.min(r.p.y - .6, ground(x + s * nx * 2.5, z + s * nz * 2.5)) - .2, z + s * nz * 2.5); }
    for (let i = 0; i < N; i++) idx2.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pos2, 3)); g2.setIndex(idx2); g2.computeVertexNormals();
    const m2 = new THREE.Mesh(g2, bank); m2.material.side = THREE.DoubleSide; m2.receiveShadow = true; S.add(m2);
    const kerb = strip(t => { const r = rampAt(t * RAMP.len), nx = Math.sin(r.yaw), nz = Math.cos(r.yaw); return [r.p.x + s * nx * (RW / 2 + .15), r.p.y + .22, r.p.z + s * nz * (RW / 2 + .15), r.yaw]; }, 200, new THREE.MeshStandardMaterial({ color: '#cfccc4', roughness: .8 }), { width: .3 }); kerb.castShadow = true; S.add(kerb); }
  // gravel mounds across the upper bed (they help stop a truck that runs that far), and the end mound
  const moundMat = gravel.clone(); moundMat.map = gravel.map;
  for (let k = 0; k < 5; k++) { const r = rampAt(150 + k * 11), m = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, RW, 24, 1, false, 0, Math.PI), moundMat);
    m.position.copy(r.p).add(new THREE.Vector3(0, .02, 0)); m.rotation.set(0, r.yaw, Math.PI / 2, 'YXZ'); m.scale.set(1, 1, .6); m.receiveShadow = m.castShadow = true; S.add(m); }
  { const r = rampAt(RAMP.len - 2), m = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), moundMat); m.position.copy(r.p); m.scale.set(1.2, .55, 1); m.receiveShadow = m.castShadow = true; S.add(m); }
  // pines: a trunk and three cones each, scattered off the road and ramp, instanced
  const cone = new THREE.ConeGeometry(1, 1, 7), trunk = new THREE.CylinderGeometry(.12, .18, 1, 6);
  const needles = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95, flatShading: true, envMapIntensity: .25 }), bark = new THREE.MeshStandardMaterial({ color: '#4a3526', roughness: 1 });
  const trees = []; for (let k = 0; trees.length < 900 && k < 6000; k++) { const x = X0 + hash(k, 1) * (X1 - X0), z = -80 + hash(k, 2) * 210;
    // clear of the road, and of the cameras' side of the route before the gore (a chase camera flew through a pine)
    if (Math.abs(z) < 9 || (z > 0 && z < 42 && x > -700 && x < 60)) continue; const nearRamp = (() => { const s = x; if (s < -10 || s > RAMP.len + 15) return false; const r = rampAt(Math.max(0, Math.min(RAMP.len, s))); return Math.abs(z - r.p.z) < 12; })(); if (nearRamp) continue;
    if (z < -5.5 && z > -14) continue; trees.push([x, z, 7 + hash(k, 3) * 9]); }
  const IC = new THREE.InstancedMesh(cone, needles, trees.length * 3), IT = new THREE.InstancedMesh(trunk, bark, trees.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
  trees.forEach(([x, z, h], i) => { const y = ground(x, z); IT.setMatrixAt(i, M4.compose(new THREE.Vector3(x, y + h * .12, z), Q, new THREE.Vector3(1, h * .25, 1)));
    for (let k = 0; k < 3; k++) { const w = h * (.28 - k * .07), ch = h * (.42 - k * .06); IC.setMatrixAt(i * 3 + k, M4.compose(new THREE.Vector3(x, y + h * (.32 + k * .2) + ch / 2, z), Q, new THREE.Vector3(w, ch, w))); } });
  const shade = new THREE.Color(); for (let i = 0; i < trees.length * 3; i++) IC.setColorAt(i, shade.setHSL(.29 + hash(i, 7) * .06, .45 + hash(i, 8) * .2, .035 + hash(i, 9) * .03));   // linear colour: dark, as pines are   // each pine its own green
  IC.castShadow = IT.castShadow = true; IC.receiveShadow = true; S.add(IC, IT);
  // far peaks with snow, in haze
  const peakMat = new THREE.MeshStandardMaterial({ color: '#6f7d92', roughness: 1, flatShading: true }), snow = new THREE.MeshStandardMaterial({ color: '#f2f4f8', roughness: .8, flatShading: true });
  [[700, -900, 520, 330], [-200, -1100, 640, 420], [1400, -700, 500, 300], [-900, -800, 480, 280], [300, 1200, 600, 360], [-600, 1000, 520, 300]].forEach(([x, z, r, h], i) => {
    const p = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9, 3), peakMat); p.position.set(x, h / 2 - 160, z); p.rotation.y = i; S.add(p);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * .3, h * .3, 9, 1), snow); c.position.set(x, h - h * .15 - 160 + .5, z); c.rotation.y = i; S.add(c); });
  S.fog = new THREE.Fog('#e8b98a', 220, 1600);   // warm evening haze
  // signs: the grade warning up the hill, the ramp warnings before the gore
  const signs = {
    grade: sign(S, -520, 6.4, [['7%', 210], ['NEXT 5 MILES', 104]]),
    rampHalf: sign(S, -160, 6.4, [['RUNAWAY', 140], ['TRUCK RAMP', 140], ['1/2 MILE', 110]], { h: 2.6 }),
    ramp: sign(S, -25, 6.4, [['RUNAWAY', 150], ['TRUCK RAMP', 150]]) };
  return { roadY, ramp: { at: rampAt, len: RAMP.len }, signs, ground };
}
