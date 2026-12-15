// fx.js: effects that run on the WORLD clock, so they can be frozen, slowed, rewound or set adrift (the time-freeze test).
// Everything here is a pure function of world time: blast.at(tw) puts every puff, rock, leaf and ring where it is at that instant,
// so a frozen world is simply the same tw held while the camera and the kid move on.
// Sizes in real metres. No markings on vehicles.
import * as THREE from 'three';
import { boom } from './boom.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r0, r1, h, m, n = 16) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m);
const shadows = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const col3 = (a, c) => a.push(c.r, c.g, c.b);
const sstep = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
function ringTexture() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 88, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.75, 'rgba(255,245,220,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
function glowTexture(inner = 'rgba(255,200,90,1)', outer = 'rgba(255,120,30,0)') { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

// Rubble: a lumpy, chipped chunk of radius ~1 (scale it to size). kind 'stone' (grey, broken flat faces), 'slab' (a chunk of road:
// dark tar top, grey broken sides, flat), 'clod' (brown earth, soft and round). Colour is per vertex: crevices darker, edges lighter,
// so it reads as a solid object under the painted filter instead of a die. Geometries are cached by (kind, seed).
const RUB = new Map(), RUBM = new Map();
export function rubbleGeometry(kind = 'stone', seed = 1) {
  const key = kind + seed; if (RUB.has(key)) return RUB.get(key);
  let g = new THREE.IcosahedronGeometry(1, kind === 'clod' ? 3 : 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const H = k => hash(seed * 17.3 + k * 3.71), ph = [...Array(8)].map((_, i) => H(i) * 6.283);
  const cuts = kind === 'clod' ? [] : [...Array(kind === 'slab' ? 3 : 4)].map((_, i) => { const a = H(20 + i) * 6.283, e = (H(30 + i) - 0.5) * 2.2;
    return [new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), 0.55 + 0.25 * H(40 + i)]; });
  if (kind === 'slab') cuts.push([new THREE.Vector3(0, 1, 0), 0.42], [new THREE.Vector3(0, -1, 0), 0.5]);   // a flat top and bottom: a piece of road
  const sc = kind === 'slab' ? [1.15, 1, 0.9] : kind === 'clod' ? [1, 0.82, 0.92] : [1, 0.68 + 0.25 * H(9), 0.86];
  const base = { stone: ['#77706a', '#8d857b', '#615a53'], slab: ['#3b3a39', '#474542', '#33312f'], clod: ['#6e4c31', '#7d5a3a', '#5c3f29'] }[kind][Math.floor(H(11) * 3)];
  const side = new THREE.Color(kind === 'slab' ? '#7a7066' : base), top = new THREE.Color(base), p = g.attributes.position, v = new THREE.Vector3(), col = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize();
    let d = 1 + 0.16 * Math.sin(3.1 * v.x + ph[0]) * Math.sin(2.7 * v.y + ph[1]) + 0.1 * Math.sin(5.3 * v.z + ph[2]) * Math.cos(4.1 * v.x + ph[3]) + 0.05 * Math.sin(9.7 * v.y + ph[4]) * Math.sin(8.3 * v.z + ph[5]);
    let cut = 0; for (const [n, k] of cuts) { const t = v.dot(n) * d; if (t > k) { d *= k / t; cut = 1; } }   // broken faces: flattened where a plane slices it
    const c = (kind === 'slab' && v.y > 0.3 ? top : side).clone(); const sh = 0.78 + 0.45 * (d - 0.85) + (cut ? 0.06 : 0) + (H(50 + (i % 7)) - 0.5) * 0.08;
    c.multiplyScalar(Math.max(0.45, sh)); col.push(c.r, c.g, c.b); p.setXYZ(i, v.x * d * sc[0], v.y * d * sc[1], v.z * d * sc[2]); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (kind !== 'clod') g = g.toNonIndexed();   // stone and road break into facets; earth stays soft
  g.computeVertexNormals(); g.computeBoundingSphere(); RUB.set(key, g); return g;
}
export function rubbleMaterial(kind = 'stone') { if (!RUBM.has(kind)) RUBM.set(kind, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'slab' ? 0.85 : 0.95 })); return RUBM.get(kind); }

// A shell burst at point P (on the ground). at(a, { grav }) with a = world seconds since the burst (a < 0: nothing yet).
// grav (1 = normal, 0 = off, < 0 = falling up) bends the rocks and leaves; the fireball and rings follow a alone.
// With { ST } the fire and smoke are boom.js's soft painted billows (drawn in the stage's fx pass); without it, the old faceted puffs.
export function blast(parent, P, { seed = 1, scale = 1, ST = null } = {}) {
  const X = ST ? boom(ST, P, { seed, scale }) : null;
  const G = new THREE.Group(); G.name = 'blast'; G.userData.air = true; G.userData.fx = true; parent.add(G); G.position.set(...P);
  const fireM = [ '#fff1a0', '#ffd24a', '#ffa02a', '#ff7a1c', '#e8541a' ].map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.85, roughness: 1, flatShading: true }));
  const smokeM = ['#5a544e', '#77706a', '#9a948c'].map(c => std({ color: c, roughness: 1, flatShading: true }));
  const puffs = [];
  for (let i = 0; i < 64; i++) { const h1 = hash(seed * 13 + i), h2 = hash(seed * 7 + i * 3.1), h3 = hash(seed + i * 5.7);
    const az = h1 * Math.PI * 2, el = 0.15 + h2 * 1.2, dir = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    if (X) break;
    const smoke = i >= 40, m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), smoke ? smokeM[i % 3] : fireM[i % 5]);
    m.userData = { dir, reach: (smoke ? 3.6 : 2.7) * (0.35 + h3 * 0.8) * scale, size: (smoke ? 0.62 : 0.55) * (0.6 + h2 * 0.7) * scale, smoke, spin: h1 * 6 }; m.castShadow = !smoke; G.add(m); puffs.push(m); }
  const KINDS = ['stone', 'slab', 'clod', 'stone', 'slab'];
  const rocks = []; for (let i = 0; i < 46; i++) { const h1 = hash(seed * 3 + i * 1.7), h2 = hash(seed * 11 + i * 2.3), h3 = hash(seed * 5 + i * 4.1);
    const az = h1 * Math.PI * 2, el = 0.35 + h2 * 1.05, sp = (6 + h3 * 9) * scale, kind = KINDS[i % 5], r = (0.07 + Math.pow(h3, 1.6) * 0.22) * scale;
    const m = new THREE.Mesh(rubbleGeometry(kind, i % 9 + 1), rubbleMaterial(kind)); m.scale.setScalar(r); m.castShadow = true; m.userData.kind = kind;
    // a rock flies, lands, skids a little and stops (it used to skate on along the road at full speed)
    const vx = Math.cos(az) * Math.cos(el) * sp, vy = Math.sin(el) * sp, vz = Math.sin(az) * Math.cos(el) * sp;
    m.userData = { kind, r, v: new THREE.Vector3(vx, vy, vz), spin: new THREE.Vector3((h1 - 0.5) * 16, (h2 - 0.5) * 16, (h3 - 0.5) * 16), rest: new THREE.Euler(h1 * 6, h2 * 6, h3 * 6) };
    G.add(m); rocks.push(m); }
  const leafM = ['#e8922a', '#f2b43a', '#c8561e', '#e9c04a'].map(c => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.9 }));
  const leaves = []; for (let i = 0; i < 70; i++) { const h1 = hash(seed * 17 + i * 1.3), h2 = hash(seed * 19 + i * 2.9), h3 = hash(seed * 23 + i * 3.7);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.11), leafM[i % 4]);
    m.userData = { p0: new THREE.Vector3((h1 - 0.5) * 9, 1.2 + h2 * 4.5, (h3 - 0.5) * 9).multiplyScalar(scale), v: new THREE.Vector3((h1 - 0.5) * 7, 2 + h2 * 5, (h3 - 0.5) * 7), ph: h1 * 6 }; G.add(m); leaves.push(m); }
  const rings = [0, 0.12, 0.26].map(d => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture(), transparent: true, depthWrite: false, opacity: 0 })); s.userData.d = d; G.add(s); return s; });
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })); G.add(flash);
  const light = new THREE.PointLight('#ffa040', 0, 30, 1.6); light.position.y = 1.5; G.add(light);
  if (X) { flash.visible = false; light.visible = false; }
  const B = { group: G, puffs, rocks, leaves, fx: X ? X.group : null, boom: X };
  B.at = (a, { grav = 1 } = {}) => {
    if (X) { X.at(a, { grav }); X.group.visible = true; }
    G.visible = a > 0; if (a <= 0) return;
    const ex = 1 - Math.exp(-a * 5.5);   // the burst races out, then all but stops
    for (const m of puffs) { const u = m.userData, r = u.reach * ex * (u.smoke ? 1 : 1), lift = u.smoke ? a * 0.6 : a * 0.25;
      m.position.copy(u.dir).multiplyScalar(r); m.position.y = Math.max(0.2, m.position.y + lift + (u.smoke ? 0.8 * ex : 0.4 * ex));
      const s = u.size * (0.35 + 0.9 * ex) * (u.smoke ? 1 + a * 0.15 : 1 - Math.max(0, a - 1.4) * 0.3); m.scale.setScalar(Math.max(0.01, s)); m.rotation.set(u.spin + a * 0.3, u.spin * 0.7, 0); }
    const g = 9.8 * grav;
    for (const m of rocks) { const u = m.userData, y0 = m.scale.x * 0.7;   // resting height: most of the chunk above the road
      const land = g > 0 ? (u.v.y + Math.sqrt(u.v.y * u.v.y + 2 * g * Math.max(0, 0.5 - y0))) / g : 1e9, tl = Math.min(a, land), sk = Math.max(0, a - land);
      const slide = 0.35 * (1 - Math.exp(-sk * 4));   // after landing: a short skid that dies away
      const p = u.v.clone().multiplyScalar(tl).addScaledVector(new THREE.Vector3(u.v.x, 0, u.v.z), slide * 0.25); p.y = 0.5 + u.v.y * tl - 0.5 * g * tl * tl; if (sk > 0) p.y = y0;
      m.position.copy(p); const ts = tl + slide * 0.6; m.rotation.set(u.rest.x + u.spin.x * ts, u.rest.y + u.spin.y * ts, u.rest.z + u.spin.z * ts); }
    for (const m of leaves) { const u = m.userData, k = 1 - Math.exp(-a * 3); const p = u.p0.clone().multiplyScalar(0.3 + 0.7 * k).addScaledVector(u.v, 0.15 * k);
      p.y += Math.sin(a * 2 + u.ph) * 0.15 - 0.4 * Math.max(0, a - 0.6) * grav; if (p.y < 0.03 && grav > 0) p.y = 0.03; m.position.copy(p); m.rotation.set(u.ph + a * 2.1, u.ph * 2 + a * 1.4, a * 3); }
    for (const s of rings) { const k = Math.max(0, a - s.userData.d), r = (2.2 + 16 * (1 - Math.exp(-k * 2.4))) * scale; s.scale.set(r, r, 1); s.position.y = 1.4; s.material.opacity = k > 0 ? 0.55 * Math.exp(-k * 1.1) : 0; }
    flash.scale.setScalar(7 * scale * (0.6 + ex)); flash.position.y = 1.4; flash.material.opacity = 0.9 * Math.exp(-a * 1.6);
    light.intensity = 40 * Math.exp(-a * 1.2);
  };
  return B;
}

// A generic tank: hull on two tracks with road wheels, a turret and a long barrel. Olive drab, no markings.
export function tank({ col = '#5d6340' } = {}) {
  const g = new THREE.Group(); g.name = 'tank'; g.userData.prop = 'tank'; g.userData.solid = 'tank'; g.userData.vehicle = true;
  const M = std({ color: col, roughness: 0.75 }), D = std({ color: '#2b2b28', roughness: 0.9 }), Mt = std({ color: '#3a3d2a', roughness: 0.85 });
  const hull = box(3.3, 1.0, 6.6, M); hull.position.y = 1.15; g.add(hull);
  const glacis = box(3.24, 0.8, 1.4, M); glacis.position.set(0, 1.25, 3.4); glacis.rotation.x = -0.55; g.add(glacis);   // narrower than the hull: their sides were flush and flickered
  for (const s of [-1, 1]) { const tr = box(0.75, 0.95, 7.0, D); tr.position.set(s * 1.72, 0.5, 0); g.add(tr);
    for (let i = 0; i < 6; i++) { const w = cyl(0.36, 0.36, 0.2, Mt, 14); w.rotation.z = Math.PI / 2; w.position.set(s * 2.12, 0.46, -2.6 + i * 1.04); g.add(w); }
    const fender = box(0.85, 0.08, 7.1, M); fender.position.set(s * 1.72, 1.02, 0); g.add(fender); }
  const tur = new THREE.Group(); tur.position.set(0, 1.65, -0.3); g.add(tur); g.userData.turret = tur;
  const tb = box(2.4, 0.85, 2.9, M); tb.position.y = 0.42; tur.add(tb);
  const tf = box(2.0, 0.7, 0.8, M); tf.position.set(0, 0.4, 1.6); tf.rotation.x = -0.35; tur.add(tf);
  const hatch = cyl(0.42, 0.42, 0.14, Mt, 14); hatch.position.set(0.55, 0.92, -0.4); tur.add(hatch);
  const mant = box(0.7, 0.55, 0.5, Mt); mant.position.set(0, 0.42, 2.05); tur.add(mant);
  const barrel = cyl(0.11, 0.13, 4.4, Mt, 12); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.42, 4.4); tur.add(barrel);
  const brake = cyl(0.2, 0.2, 0.5, D, 12); brake.rotation.x = Math.PI / 2; brake.position.set(0, 0.42, 6.6); tur.add(brake);
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.42, 6.9); tur.add(muzzle); g.userData.muzzle = muzzle;
  const cans = box(0.5, 0.4, 0.9, Mt); cans.position.set(-1.1, 1.85, -2.6); g.add(cans);
  return shadows(g);
}

// A level-crossing style barrier: two posts and a red and white striped boom (raise with .userData.boom.rotation.z).
export function barrier(len = 7) {
  const g = new THREE.Group(); g.name = 'barrier'; g.userData.prop = 'barrier'; g.userData.solid = 'barrier';
  const c = document.createElement('canvas'); c.width = 256; c.height = 16; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f4f1ea' : '#c8202a'; x.fillRect(i * 32, 0, 32, 16); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const post = box(0.35, 1.1, 0.35, std({ color: '#d8d4cc' })); post.position.y = 0.55; g.add(post);
  const cw = box(0.3, 0.3, 0.5, std({ color: '#2a2a2a' })); cw.position.set(-0.45, 1.05, 0); g.add(cw);
  const pivot = new THREE.Group(); pivot.position.set(0, 1.05, 0); g.add(pivot); g.userData.boom = pivot;
  const boom = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.12), std({ map: tex })); boom.position.x = len / 2; pivot.add(boom);
  const rest = box(0.2, 1.0, 0.2, std({ color: '#d8d4cc' })); rest.position.set(len - 0.1, 0.5, 0); g.add(rest);
  return shadows(g);
}

// A shell (for the rewind: it flies backwards from the burst into the barrel).
export function shell() { const g = new THREE.Group(); g.name = 'shell'; g.userData.air = true;
  const b = cyl(0.11, 0.11, 0.5, std({ color: '#9a8a3a', metalness: 0.5, roughness: 0.4 })); b.rotation.x = Math.PI / 2; g.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 12), std({ color: '#7a7a7a', metalness: 0.6 })); n.rotation.x = Math.PI / 2; n.position.z = 0.38; g.add(n);
  return shadows(g); }

// A breaking wave you can stand on. It breaks toward local +x and runs along z; the crest (WV.top) is where the kid stands.
// Built as one sheet swept along z: a long back slope up to the crest, a lip thrown forward and down, a hollow concave face under
// it running out into the sea. The size of the curl changes along its length (tallest in the middle, broken into whitewater at
// the shoulders), so it reads as a wave and not as a ramp. Colour per vertex: deep teal at the foot, glassy turquoise where light
// comes through near the lip, foam on the lip, streaks down the face. Foam clumps, frozen spray and mist are marked air.
export function wave(parent, at = [900, 0, 0]) {
  const G = new THREE.Group(); G.name = 'wave set'; parent.add(G); G.position.set(...at);
  const C = c => new THREE.Color(c), lerpC = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
  const noise = (x, y) => 0.5 + 0.25 * Math.sin(x * 1.7 + Math.sin(y * 0.9) * 2) * Math.cos(y * 1.3 - x * 0.4) + 0.25 * Math.sin(x * 4.1 + y * 2.3 + 1.7) * Math.sin(y * 3.7 - x * 1.1);
  // A plunging wave that peels toward +z: the barrel is tallest at z = 0 (7.7 m), it shrinks to a green shoulder toward +z, and toward
  // -z it has already broken into whitewater. It breaks toward +x. Seen from the trough ahead of it, the lip throws over a dark hollow.
  const Z = 34, size = z => z >= 0 ? 0.3 + 0.7 * Math.exp(-((z / 7.5) ** 2)) : 0.5 + 0.5 * Math.exp(-((z / 11) ** 2));   // the shoulder drops away fast, so the barrel's own section shows from down the line
  const wobble = z => 0.3 * Math.sin(z * 0.23) + 0.12 * Math.sin(z * 0.61 + 1);
  // the open sea: a far plane, and a rippled patch round the wave. Under the wave and just ahead of it the patch lies calm and a little
  // low, so the wave's sheet dives into it along a clean line instead of fighting it; foam lace is painted on it (an emissive map).
  const far = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), std({ color: '#17698c', roughness: 0.3 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.45; far.userData.ground = true; G.add(far);
  const PS = 160, pg = new THREE.PlaneGeometry(PS, PS, 200, 200); pg.rotateX(-Math.PI / 2); const pp = pg.attributes.position, pc = [];
  const deep = C('#135a7a'), mid = C('#1f86a8'), lite = C('#56bfd0'), toeC = C('#2fa6b8');
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), r = Math.hypot(x, z), fade = Math.max(0, 1 - r / 80);
    const calm = 1 - Math.exp(-(Math.max(0, x - 8) ** 2) / 30) * (Math.abs(z) < Z + 4 ? 1 : 0) * (x > -26 ? 1 : 0);   // flat under and just ahead of the wave
    const y = (0.12 * Math.sin(x * 0.55 + z * 0.18) + 0.07 * Math.sin(z * 0.9 - x * 0.3)) * fade * calm - 0.06 * (1 - calm);   // long swells only: short ripples on 0.8 m faces glint as hard white facets
    pp.setY(i, y);
    let c = lerpC(deep, mid, 0.5 + y * 3); c = lerpC(c, lite, Math.max(0, y * 5 - 0.3)); c = lerpC(c, toeC, (1 - calm) * (x > 0 ? 0.7 : 0.2) * (Math.abs(z) < Z ? 1 : 0));
    col3(pc, c); }
  pg.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3)); pg.computeVertexNormals();
  const lace = (() => { const S = 2048, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    const px = (wx, wz) => [(wx + PS / 2) / PS * S, (wz + PS / 2) / PS * S], m = S / PS; let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineCap = 'round';
    for (let i = 0; i < 3200; i++) { const wz = -Z - 4 + (2 * Z + 8) * rnd(), A = size(wz), d = Math.pow(rnd(), 2.2) * 11, wx = 5.6 * A + 0.3 + d, [u, v] = px(wx, wz);
      const r = (0.18 + rnd() * 0.55) * (1 + d / 9) * m; x.globalAlpha = (0.15 + 0.45 * rnd()) * Math.max(0, 1 - d / 11) * (wz < -8 ? 1.3 : 1); x.lineWidth = (0.05 + rnd() * 0.12) * m;
      x.beginPath(); x.ellipse(u, v, r, r * (1.4 + rnd()), 0, 0, Math.PI * 2); x.stroke(); }
    for (let i = 0; i < 900; i++) { const wz = -Z - 4 + (2 * Z + 8) * rnd(), A = size(wz), wx = 5.6 * A + 0.2 + rnd() * (wz < -6 ? 4.5 : 1.6), [u, v] = px(wx, wz);   // the thick foam where the lip lands
      x.globalAlpha = 0.35 + 0.5 * rnd(); x.beginPath(); x.ellipse(u, v, (0.15 + rnd() * 0.5) * m, (0.3 + rnd() * 0.9) * m, 0, 0, Math.PI * 2); x.fill(); }
    const sv = document.createElement('canvas'); sv.width = sv.height = S; const sx = sv.getContext('2d'); sx.filter = 'blur(3px)'; sx.drawImage(cv, 0, 0);   // soft, once: hard little shapes turn into square floes under the paint filter
    const t = new THREE.CanvasTexture(sv); t.anisotropy = 8; return t; })();
  const patch = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.0, emissive: '#e8f6fa', emissiveIntensity: 0.6, emissiveMap: lace }));
  patch.receiveShadow = true; patch.userData.ground = true; G.add(patch);
  // the profile (x forward, y up): long back slope, crest, the lip thrown forward and down, its underside, the hollow face, the toe
  // diving under the sea
  const prof = [[-26, -0.1], [-15, 0.8], [-9, 2.4], [-5, 4.3], [-2.2, 6.1], [0, 7.25], [1.8, 7.7], [3.6, 7.3], [5.0, 6.2], [5.8, 4.8], [5.95, 3.6], [5.5, 2.75],
    [5.05, 3.1], [4.95, 4.1], [4.35, 5.1], [3.25, 5.65], [2.05, 5.55], [0.95, 4.95], [0.15, 3.9], [-0.15, 2.6], [0.25, 1.45], [1.3, 0.6], [3.1, 0.12], [5.0, -0.12], [6.5, -0.4]].map(([x, y]) => new THREE.Vector2(x, y));
  const LIP = 11, CREST = 6;   // indices in prof
  const len = [0]; for (let i = 1; i < prof.length; i++) len.push(len[i - 1] + prof[i].distanceTo(prof[i - 1]));
  const shape = (p, z) => { const A = size(z), cu = p.x > -5 ? A : 1; return [p.x * cu + (p.x > -5 ? wobble(z) * A : 0), p.y * A]; };
  const M = 120, K = 161, sAt = s => { let i = 1; while (i < prof.length - 1 && len[i] < s) i++; const k = (s - len[i - 1]) / (len[i] - len[i - 1]); return [prof[i - 1].clone().lerp(prof[i], k), i - 1 + k]; };
  const pos = [], col = [], idx = [];
  const foam = C('#eef8fb'), cBack0 = C('#0f4c6a'), cBack1 = C('#1a7fa3'), cGlass = C('#4fd0cc'), cGlass2 = C('#a6f2df'), cHollow = C('#0a3348'), cFace1 = C('#1e95b0'), cToe = C('#2fa6b8');
  for (let k = 0; k < K; k++) { const z = -Z + 2 * Z * k / (K - 1), A = size(z), broken = z < 0 ? Math.min(1, Math.max(0, (-z - 7) / 9)) : 0;
    for (let j = 0; j < M; j++) { const [p, f] = sAt(len[len.length - 1] * j / (M - 1)), [x, y] = shape(p, z); pos.push(x, y, z);
      const h = y / 7.7, nz = noise(z * 0.35, f * 0.8);
      let c;
      if (f <= CREST) { c = lerpC(cBack0, cBack1, h * 1.5); }
      else if (f <= LIP) { const g = (f - CREST) / (LIP - CREST); c = lerpC(cBack1, cGlass, g * 1.3); c = lerpC(c, cGlass2, Math.max(0, g - 0.45) * 1.6); }   // thin lip: lit through, pale green
      else { const g = f - LIP; c = g < 2.5 ? lerpC(cGlass2, cGlass, g / 2.5) : g < 8 ? lerpC(cGlass, cHollow, Math.min(1, (g - 2.5) / 2.5)) : lerpC(cHollow, cFace1, Math.min(1, (g - 8) / 3)); if (g > 10) c = lerpC(c, cToe, (g - 10) / 3); }
      const lipFoam = Math.exp(-((f - LIP) ** 2) / 0.18) * (0.7 + 0.3 * nz) * Math.min(1, A * 1.4);
      const ss = (a, b, v) => { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
      const streak = (f > LIP + 9 && f < LIP + 12.5 ? ss(0.55, 0.8, nz) * 0.4 : 0) + (f < CREST - 0.5 && f > 2 ? ss(0.68, 0.88, noise(z * 0.9, f * 1.9)) * 0.25 : 0);   // soft foam lines up the face and over the back (hard edges paint as white slabs)
      const ww = broken * (f > 3 ? 1 : 0.35) * (0.55 + 0.45 * nz);   // the broken side: whitewater over the whole face
      c = lerpC(c, foam, Math.min(1, lipFoam + streak + ww));
      c.r = Math.round(c.r * 14) / 14 * 0.4 + c.r * 0.6; c.g = Math.round(c.g * 14) / 14 * 0.4 + c.g * 0.6; c.b = Math.round(c.b * 14) / 14 * 0.4 + c.b * 0.6;   // lightly banded: painted
      col.push(c.r, c.g, c.b); } }
  for (let k = 0; k < K - 1; k++) for (let j = 0; j < M - 1; j++) { const a = k * M + j, b = a + M; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const w = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.04, side: THREE.DoubleSide, emissive: '#0a3344', emissiveIntensity: 0.3 }));
  w.castShadow = true; w.receiveShadow = true; w.userData.ground = true; w.name = 'wave'; G.add(w);
  // the gate's camera-inside test: a sheet's bounding box takes in the open air in front of it, so the wave answers exactly
  // (point in the water = inside the profile at that z, which leaves out the hollow under the lip)
  w.userData.contains = q => { if (q.z < -Z || q.z > Z || q.y < 0) return false; const P2 = prof.map(p => shape(p, q.z)); let c = false;
    for (let i = 0, j = P2.length - 1; i < P2.length; j = i++) { const [xi, yi] = P2[i], [xj, yj] = P2[j]; if ((yi > q.y) !== (yj > q.y) && q.x < (xj - xi) * (q.y - yi) / (yj - yi) + xi) c = !c; }
    return c; };
  const lipAt = z => { const [x, y] = shape(prof[LIP], z); return [x, y, size(z)]; };
  const lumpGeo = s => { let g = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g); const p = g.attributes.position, v = new THREE.Vector3(), c = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const d = 1 + 0.18 * Math.sin(v.x * 4 + s) * Math.sin(v.y * 3.3 + s * 2) + 0.1 * Math.sin(v.z * 6 + s * 3); p.setXYZ(i, v.x * d, v.y * d * 0.8, v.z * d);
      col3(c, lerpC(C('#a9cbd8'), C('#ffffff'), 0.5 + v.y * 0.6)); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const lumps = [0, 1, 2, 3, 4].map(lumpGeo), foamM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const lip = new THREE.Group(); lip.userData.air = true; G.add(lip);
  // the broken side: an avalanche of whitewater tumbling down the face, heaped where it lands
  for (let i = 0; i < 160; i++) { const z = -Z + (Z - 6) * Math.pow(hash(i * 2.71 + 9), 0.8), A = size(z), h = hash(i * 4.4 + 3), up = hash(i * 8.8);
    const f = new THREE.Mesh(lumps[i % 5], foamM), s = (0.35 + h * 0.7) * A; f.scale.set(s * 1.3, s, s * 1.2);
    f.position.set((1.2 + up * 4.6) * A, (0.3 + (1 - up) * 5.2) * A * (0.6 + 0.4 * hash(i * 6.6)), z); f.userData.air = true; lip.add(f); }
  // frozen spray thrown off the lip, and soft mist over it (sprites: they stay out of the depth copy)
  const sprayM = new THREE.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.5, emissive: '#cfe8f0', emissiveIntensity: 0.25 });
  const spray = []; for (let i = 0; i < 200; i++) { const h1 = hash(i * 1.9), h2 = hash(i * 2.7), h3 = hash(i * 4.3), z = -12 + h1 * 26, [lx, ly, A] = lipAt(z);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.03 + h3 * 0.05, 10, 7), sprayM); d.userData = { p: new THREE.Vector3(lx - 0.6 + h3 * 2.4 * A, ly - 1.2 + h2 * 3.4 * A, z), v: h1 - 0.5, air: true }; G.add(d); spray.push(d); }
  const mistT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(240,250,255,0.4)'); gr.addColorStop(1, 'rgba(240,250,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const mist = []; for (let i = 0; i < 18; i++) { const z = -26 + 30 * hash(i * 3.9 + 1), [lx, ly, A] = lipAt(z), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistT, transparent: true, depthWrite: false, opacity: 0.12 + 0.12 * hash(i) }));
    const k = (1.8 + 2.4 * hash(i * 5.5)) * A; s.scale.set(k * 1.6, k, 1); s.raycast = () => {}; s.userData = { p: new THREE.Vector3(lx + 0.8, ly * (z < -6 ? 0.5 : 0.35) + hash(i * 2.9) * 1.4, z), air: true }; G.add(s); mist.push(s); }
  // where to stand: the crest at a given z (the highest point of the profile there). Default: on top of the barrel at z = 1.5, so the
  // curl runs on below and beside whoever stands there and a camera in the trough down the line sees the hollow and him on top.
  const crestAt = z => { let best = null; for (let j = 0; j <= LIP; j++) { const [x, y] = shape(prof[j], z); if (!best || y > best[1]) best = [x, y]; }
    return new THREE.Vector3(at[0] + best[0], at[1] + best[1], at[2] + z); };
  const W = { group: G, crestAt, top: crestAt(1.5), barrel: new THREE.Vector3(at[0] + 3.4, at[1] + 4.2, at[2]) };   // the wave breaks toward +x
  W.at = tw => { for (const d of spray) { const u = d.userData; d.position.set(u.p.x + (tw * 0.6) % 1.5, u.p.y + Math.sin(tw * 1.3 + u.v * 5) * 0.4, u.p.z + Math.sin(tw * 0.7 + u.v * 9) * 0.3); }
    for (const s of mist) s.position.copy(s.userData.p).add(new THREE.Vector3((tw * 0.3) % 0.8, Math.sin(tw * 0.5 + s.userData.p.z) * 0.15, 0)); lip.position.x = Math.sin(tw * 0.8) * 0.05; };
  return W;
}

// The world-clock chip drawn at the top of the frame: state (RUNNING, STOPPED, REWIND, SLIPPING) and the world time.
export function clockChip(g, W, { state = 'RUNNING', tw = 0, y = 150, k = 1 } = {}) {
  if (k <= 0) return; const s = Math.min(1, k); g.save(); g.globalAlpha = s; g.font = '800 40px Cap'; const txt = `${state}  ${tw.toFixed(2)}s`;
  const w = g.measureText(txt).width + 120, h = 72, x = W / 2 - w / 2; const col = state === 'SLIPPING' ? '#ffd21f' : state === 'REWIND' ? '#8fd3ff' : '#ffffff';
  g.fillStyle = 'rgba(14,20,40,0.82)'; g.strokeStyle = 'rgba(255,210,31,0.9)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y - h / 2, w, h, h / 2); g.fill(); g.stroke();
  g.fillStyle = col; const ix = x + 44, iy = y;
  if (state === 'RUNNING') { g.beginPath(); g.moveTo(ix - 12, iy - 15); g.lineTo(ix + 14, iy); g.lineTo(ix - 12, iy + 15); g.fill(); }
  else if (state === 'REWIND') { for (const o of [0, 16]) { g.beginPath(); g.moveTo(ix + 8 - o, iy - 14); g.lineTo(ix - 10 - o, iy); g.lineTo(ix + 8 - o, iy + 14); g.fill(); } }
  else { g.fillRect(ix - 13, iy - 15, 9, 30); g.fillRect(ix + 4, iy - 15, 9, 30); }
  g.textBaseline = 'middle'; g.fillText(txt, x + 80, y + 2); g.restore();
  globalThis.__ovBoxes?.push({ kind: 'chip', text: txt, x0: x, y0: y - h / 2, x1: x + w, y1: y + h / 2 });
}
