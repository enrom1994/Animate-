// ravine.js — the mountainside above Narvik, 20 May 1999: a steep snow slope down to a frozen stream below a frozen waterfall,
// bare birches, snowy peaks and the fjord far off, a low evening sun. Units: metres.
// The stream runs along x (downhill toward +x); the ski slope rises on its south side (z < 0), a gentler bank on the north.
//   const RV = await buildRavine(S);  RV.ground(x, z) the snow's height; RV.iceY(x) the ice surface; RV.FALL the place Anna
//   went through; RV.setHole(u) 0 = the small hole she fell into, 1 = the hole the rescuers cut; RV.waterfallX
import * as THREE from 'three';
const ENV = '/story/assets/env/', TL = new THREE.TextureLoader();
const tex = (n, rep, srgb) => { const t = TL.load(ENV + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const pbr = (name, o = {}) => new THREE.MeshStandardMaterial({ map: tex(`${name}_diffuse_1k.jpg`, [1, 1], true), normalMap: tex(`${name}_nor_gl_1k.jpg`, [1, 1]), roughnessMap: tex(`${name}_rough_1k.jpg`, [1, 1]), ...o });
const H = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = H(xi, zi), b = H(xi + 1, zi), c = H(xi, zi + 1), d = H(xi + 1, zi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, z) => noise(x, z) * .5 + noise(x * 2.1, z * 2.1) * .25 + noise(x * 4.3, z * 4.3) * .125;
export const WATERFALL_X = -24, FALL = new THREE.Vector3(6, 0, .3);
const CH = 2.3;   // the stream's half-width
// the stream bed falls gently downstream; at the waterfall it steps down 7 m
const bedY = x => -.06 * x + (x < WATERFALL_X ? 7 + .02 * (WATERFALL_X - x) : 0) - (x < WATERFALL_X + 1.2 && x >= WATERFALL_X ? 7 * (1 - (x - WATERFALL_X) / 1.2) * 0 : 0);
export const iceY = x => bedY(x);
export function ground(x, z) {
  const b = bedY(x), a = Math.abs(z), n = fbm(x * .06, z * .06);
  if (a < CH) return b - .25;   // under the ice sheet
  const d = a - CH, bank = Math.min(1, d / 1.2) * .5;   // a low snow bank along the ice
  const sd = Math.min(d, 38), sn = Math.min(d, 30);   // the slopes level off into plateaus, so the peaks and the sky show above them
  if (z < 0) return b + bank + sd * .58 + Math.max(0, d - 38) * .08 + (n - .5) * 2.2 * Math.min(1, d / 6);
  return b + bank + sn * .32 + Math.max(0, d - 30) * .06 + (n - .5) * 1.8 * Math.min(1, d / 6);
}
function grid(fn, x0, x1, z0, z1, nx, nz, uvScale) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; pos.push(x, fn(x, z), z); uv.push(x / uvScale, z / uvScale); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// a bare birch: a white trunk with dark marks (a drawn bark texture), a few thin branches, no leaves (May, north of the circle)
const barkTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#ece8e0'; x.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(30,28,26,${.5 + H(i, 1) * .4})`; x.fillRect(H(i, 2) * 50, H(i, 3) * 256, 8 + H(i, 4) * 20, 2 + H(i, 5) * 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
function birch(S, x, z, h, seed) {
  const g = new THREE.Group(), y = ground(x, z), bark = new THREE.MeshStandardMaterial({ map: barkTex, roughness: .9 }), twig = new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 1 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.06 * h / 7, .12 * h / 7, h, 7), bark); tr.position.y = h / 2; tr.rotation.z = (H(seed, 1) - .5) * .12; g.add(tr);
  for (let k = 0; k < 9; k++) { const len = h * (.18 + H(seed, k + 2) * .22), b = new THREE.Mesh(new THREE.CylinderGeometry(.008, .025, len, 4), twig);
    const yy = h * (.45 + k * .06), a = H(seed, k + 9) * Math.PI * 2; b.position.set(Math.cos(a) * len * .4, yy, Math.sin(a) * len * .4); b.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); g.add(b); }
  g.position.set(x, y - .2, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); S.add(g);
}
export async function buildRavine(S) {
  const snow = pbr('snow_02', { color: '#f6f8fc', roughness: .9, normalScale: new THREE.Vector2(.45, .45) });
  const land = new THREE.Mesh(grid(ground, -140, 160, -140, 90, 220, 170, 22), snow); land.receiveShadow = true; S.add(land);
  // the ice: a sheet along the stream, a frozen bluish white with snow dust; the waterfall a frozen cascade of icicles
  const iceM = new THREE.MeshStandardMaterial({ color: '#a9c6d4', roughness: .32, metalness: 0, envMapIntensity: .8 });
  const ice = new THREE.Mesh(grid((x, z) => iceY(x) + .01 + (fbm(x * .8, z * .8) - .5) * .04, WATERFALL_X + .6, 160, -CH - .3, CH + .3, 260, 8, 3), iceM); ice.receiveShadow = true; S.add(ice);
  const upper = new THREE.Mesh(grid((x, z) => iceY(x) + .01, -140, WATERFALL_X - .4, -CH - .3, CH + .3, 60, 6, 3), iceM); upper.receiveShadow = true; S.add(upper);
  const fallIce = new THREE.MeshStandardMaterial({ color: '#d7ecf4', roughness: .2, transparent: true, opacity: .96 });
  const wallM = new THREE.MeshStandardMaterial({ color: '#6d727a', roughness: 1, flatShading: true, envMapIntensity: .5 }), top = iceY(WATERFALL_X - .5), foot = iceY(WATERFALL_X + .6);
  // the frozen fall: a bulging sheet of ice from the lip to the stream, then icicles hanging in front of it
  { const g = new THREE.CylinderGeometry(CH + .6, CH + 1.4, top - foot, 24, 6, true, Math.PI * .5, Math.PI); const m = new THREE.Mesh(g, fallIce);
    m.rotation.y = Math.PI; m.scale.set(.55, 1, 1); m.position.set(WATERFALL_X + .3, (top + foot) / 2, 0); m.castShadow = m.receiveShadow = true; S.add(m); }
  for (let k = 0; k < 60; k++) { const z = -CH + H(k, 1) * CH * 2, h = 1.2 + H(k, 2) * 4.5, r = .08 + H(k, 3) * .2, c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), fallIce);
    c.position.set(WATERFALL_X + .55 + H(k, 4) * .9 * (1 - Math.abs(z) / (CH * 1.4)), top - h / 2 - H(k, 5) * 1.2, z); c.rotation.x = Math.PI; c.castShadow = true; S.add(c); }
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const r = 2.2 + H(k, 30 + sd) * 1.6, m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), wallM);   // rock walls either side of the fall
    m.position.set(WATERFALL_X - .5 + H(k, 40 + sd) * 1.5, foot + .4 + k * 1.5, sd * (CH + 2.2 + H(k, 50 + sd))); m.scale.set(.8, .7, .8); m.rotation.set(H(k, 60), H(k, 61) * 3, 0); m.castShadow = m.receiveShadow = true; S.add(m); }
  for (let k = 0; k < 22; k++) { const x = -60 + H(k, 11) * 140, z = (H(k, 12) > .5 ? -1 : 1) * (6 + H(k, 13) * 30), r = 1 + H(k, 14) * 2.5, m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), wallM);   // rock outcrops through the snow
    m.position.set(x, ground(x, z) - r * .55, z); m.rotation.set(H(k, 15) * 3, H(k, 16) * 3, 0); m.scale.y = .45; m.castShadow = m.receiveShadow = true; S.add(m); }
  // the hole: a dark opening in the ice where she went through; widened when the rescuers cut through
  const holeM = new THREE.MeshStandardMaterial({ color: '#0b1a22', roughness: .1 }), hole = new THREE.Mesh(new THREE.CircleGeometry(1, 20), holeM);
  hole.rotation.x = -Math.PI / 2; hole.position.set(FALL.x, iceY(FALL.x) + .02, FALL.z); S.add(hole);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 24), new THREE.MeshStandardMaterial({ color: '#e8f2f6', roughness: .4 })); rim.rotation.x = -Math.PI / 2; rim.position.copy(hole.position); S.add(rim);
  const setHole = u => { const r = .55 + .65 * u; hole.scale.set(r, r * .7, 1); rim.scale.set(r, r * .7, 1); };
  setHole(0);
  // birches on both banks, thinner near the stream; the slope above is open snow (her route)
  for (let k = 0; k < 160; k++) { const x = -120 + H(k, 21) * 270, z = (H(k, 22) > .45 ? 1 : -1) * (5 + H(k, 23) * 80);
    if (Math.abs(x - FALL.x) < 14 && z < 0 && z > -60) continue; birch(S, x, z, 5 + H(k, 24) * 6, k); }
  // far off: snowy peaks round a fjord, in haze
  const peak = new THREE.MeshStandardMaterial({ color: '#eef2f7', roughness: .9, flatShading: true }), rockP = new THREE.MeshStandardMaterial({ color: '#6c7584', roughness: 1, flatShading: true });
  [[-500, 900, 420, 520], [200, 1100, 520, 620], [800, 700, 380, 460], [1100, -200, 450, 560], [-900, 300, 380, 480], [500, -900, 400, 500], [-400, -1000, 460, 560]].forEach(([x, z, r, h], i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10, 4), i % 2 ? peak : rockP); m.position.set(x, h / 2 - 220, z); m.rotation.y = i; S.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * .45, h * .45, 10, 1), peak); cap.position.set(x, h - h * .225 - 220, z); cap.rotation.y = i; S.add(cap); });
  const fjord = new THREE.Mesh(new THREE.PlaneGeometry(2600, 700), new THREE.MeshStandardMaterial({ color: '#3c5a72', roughness: .15, metalness: .2 }));
  fjord.rotation.x = -Math.PI / 2; fjord.position.set(1500, -140, 0); fjord.scale.set(.5, 1, 1); S.add(fjord);   // downstream, where the valley opens
  S.fog = new THREE.Fog('#dfe8f2', 350, 2600);
  return { ground, iceY, FALL, setHole, waterfallX: WATERFALL_X };
}
