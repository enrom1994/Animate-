// fx.js: effects that run on the WORLD clock, so they can be frozen, slowed, rewound or set adrift (the time-freeze test).
// Everything here is a pure function of world time: blast.at(tw) puts every puff, rock, leaf and ring where it is at that instant,
// so a frozen world is simply the same tw held while the camera and the kid move on.
// Sizes in real metres. No markings on vehicles.
import * as THREE from 'three';
import { boom } from './boom.js';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r0, r1, h, m, n = 16) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m);
const shadows = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const sstep = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
function ringTexture() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 88, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.75, 'rgba(255,245,220,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
function glowTexture(inner = 'rgba(255,200,90,1)', outer = 'rgba(255,120,30,0)') { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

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
  const rockM = [std({ color: '#6b6258', flatShading: true }), std({ color: '#8a7f70', flatShading: true }), std({ color: '#4e4840', flatShading: true })];
  const rocks = []; for (let i = 0; i < 46; i++) { const h1 = hash(seed * 3 + i * 1.7), h2 = hash(seed * 11 + i * 2.3), h3 = hash(seed * 5 + i * 4.1);
    const az = h1 * Math.PI * 2, el = 0.35 + h2 * 1.05, sp = (6 + h3 * 9) * scale;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry((0.09 + h3 * 0.22) * scale, 0), rockM[i % 3]); m.castShadow = true;
    m.userData = { v: new THREE.Vector3(Math.cos(az) * Math.cos(el) * sp, Math.sin(el) * sp, Math.sin(az) * Math.cos(el) * sp), spin: new THREE.Vector3(h1 * 9, h2 * 9, h3 * 9) }; G.add(m); rocks.push(m); }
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
    for (const m of rocks) { const u = m.userData; const p = u.v.clone().multiplyScalar(a); p.y -= 0.5 * g * a * a; if (p.y < 0.05 && grav > 0) p.y = 0.05; m.position.copy(p); m.rotation.set(u.spin.x * a, u.spin.y * a, u.spin.z * a); }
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

// A breaking wave far out at sea (the "anywhere" jump): a curled wall of water, a foam lip, a sea to the horizon and spray that
// hangs in the air while the world clock is stopped. The kid stands on the ridge at W.top.
export function wave(parent, at = [900, 0, 0]) {
  const G = new THREE.Group(); G.name = 'wave set'; parent.add(G); G.position.set(...at);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), std({ color: '#1f7fa8', roughness: 0.25, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; sea.userData.ground = true; G.add(sea);
  // the cross-section of the wave (y up, z forward): a long back slope up to a crest at 5.5 m that curls forward and down
  const pr = [[-16, 0], [-10, 0.6], [-5, 2.2], [-2, 4.0], [0, 5.3], [1.4, 5.6], [2.6, 5.0], [3.2, 3.9], [3.0, 3.0], [2.2, 2.6]].map(([z, y]) => new THREE.Vector2(z, y));
  const inner = [[1.6, 2.9], [1.9, 3.8], [1.2, 4.5], [0, 4.4], [-1.4, 3.2], [-3, 1.6], [-6, 0.2], [-16, -0.2]].map(([z, y]) => new THREE.Vector2(z, y));
  const sh = new THREE.Shape([...pr, ...inner]);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 60, bevelEnabled: false, curveSegments: 12 }); geo.translate(0, 0, -30);   // the profile's forward is local +x; the wave runs along local z
  const wm = new THREE.MeshStandardMaterial({ color: '#2a9fc0', roughness: 0.2, metalness: 0.05, transparent: true, opacity: 0.94, flatShading: false });
  const w = new THREE.Mesh(geo, wm); w.castShadow = true; w.receiveShadow = true; w.userData.ground = true; w.name = 'wave'; G.add(w);
  const foamM = std({ color: '#f4fbff', roughness: 0.6 });
  const lip = new THREE.Group(); G.add(lip); for (let i = 0; i < 260; i++) { const h = hash(i * 3.3); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12 + h * 0.18, 1), foamM); f.position.set(1.5 + hash(i) * 1.3, 5.1 + h * 0.55 - hash(i * 1.7) * 0.6, -29 + i * 0.225 + h * 0.2); lip.add(f); }
  const spray = []; for (let i = 0; i < 120; i++) { const h1 = hash(i * 1.9), h2 = hash(i * 2.7), h3 = hash(i * 4.3);
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.04 + h3 * 0.07, 6, 4), foamM); d.userData = { p: new THREE.Vector3(1.0 + h3 * 3.5, 5.2 + h2 * 2.6, -12 + h1 * 24), v: (h1 - 0.5) }; G.add(d); spray.push(d); }
  const W = { group: G, top: new THREE.Vector3(at[0] + 0.7, at[1] + 5.55, at[2]) };   // the wave breaks toward +x
  W.at = tw => { for (const d of spray) { const u = d.userData; d.position.set(u.p.x + (tw * 0.6) % 1.5, u.p.y + Math.sin(tw * 1.3 + u.v * 5) * 0.4, u.p.z + Math.sin(tw * 0.7 + u.v * 9) * 0.3); } lip.position.x = Math.sin(tw * 0.8) * 0.15; };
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
