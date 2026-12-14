// post.js: the top of Big Diomede today, life size. A Russian border post (no insignia) and a weather station on the
// snowy plateau; the cliff edge drops 500 m to the strait, with Little Diomede across it.
import * as THREE from 'three';
import { loadSet, rep, plankTex, rustTex } from './village.js';

const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
// plateau height: gentle bumps; the edge at z = 30 falls away
export function plateauY(x, z) { const b = Math.sin(x * 0.21) * 0.25 + Math.sin(z * 0.17 + 1) * 0.3 + Math.sin((x + z) * 0.07) * 0.6; return z > 30 ? b - Math.pow(z - 30, 1.8) * 0.9 : b; }

export async function buildPost(world) {
  const P = { group: new THREE.Group() }; world.add(P.group); const G = P.group;
  const rock = await loadSet('/story/assets/env/dark_rock'), snow = await loadSet('/story/assets/env/snow_02');
  const gg = new THREE.PlaneGeometry(220, 160, 140, 100); gg.rotateX(-Math.PI / 2); { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, plateauY(p.getX(i), p.getZ(i))); gg.computeVertexNormals(); }
  const sn = rep(snow, 30, 22); const ground = new THREE.Mesh(gg, std({ map: sn.d, normalMap: sn.n, color: '#f4f6f8', roughness: 0.8 })); ground.receiveShadow = true; G.add(ground);
  // rock outcrops poking through
  const rk = rep(rock, 1.5, 1.5); const bg = new THREE.IcosahedronGeometry(1, 2); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.7 + hash(i * 3.1) * 0.5; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.6, p.getZ(i) * k); } bg.computeVertexNormals(); }
  const bm = std({ map: rk.d, normalMap: rk.n, color: new THREE.Color(2.4, 2.2, 2.0), envMapIntensity: 0.4 });
  for (let i = 0; i < 70; i++) { const x = (hash(i + 10) - 0.5) * 120, z = -60 + hash(i + 11) * 88; const s = 0.3 + Math.pow(hash(i + 12), 2.5) * 2.4; const b = sh(new THREE.Mesh(bg, bm)); b.position.set(x, plateauY(x, z) + s * 0.1, z); b.scale.setScalar(s); b.rotation.y = hash(i + 13) * 6; G.add(b); }
  // the hut
  const hut = new THREE.Group(); hut.position.set(-6, plateauY(-6, -8), -8); hut.rotation.y = 0.3; G.add(hut);
  { const w = sh(new THREE.Mesh(new THREE.BoxGeometry(7, 3, 5), std({ map: plankTex('#8d949a', 71) }))); w.position.y = 1.5; hut.add(w);
    const r = sh(new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.25, 5.6), std({ color: '#4a4f55', metalness: 0.4, roughness: 0.5 }))); r.position.y = 3.15; r.rotation.x = 0.06; hut.add(r);
    const d = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.1), std({ color: '#3a3f44' })); d.position.set(1.8, 1.05, 2.52); hut.add(d);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), std({ color: '#ffe3a0', emissive: '#ffcf70', emissiveIntensity: 0.4 })); win.position.set(-1.5, 1.8, 2.52); hut.add(win);
    const snowR = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.2, 5.4), std({ color: '#ffffff', roughness: 0.7 })); snowR.position.y = 3.35; snowR.rotation.x = 0.06; hut.add(snowR); }
  // antenna mast with a dish
  const mast = new THREE.Group(); mast.position.set(3, plateauY(3, -12), -12); G.add(mast);
  { const lat = std({ color: '#b8bec4', metalness: 0.6, roughness: 0.4 }); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const l = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 14, 5), lat)); l.position.set(Math.cos(a) * 0.35, 7, Math.sin(a) * 0.35); mast.add(l); }
    for (let k = 0; k < 14; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 4, 12), lat); r.rotation.x = Math.PI / 2; r.position.y = k + 0.5; mast.add(r); }
    const dish = sh(new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 8, 0, Math.PI * 2, 0, 1.0), std({ color: '#eef0f2', side: THREE.DoubleSide }))); dish.position.set(0.6, 11, 0.3); dish.rotation.set(1.3, 0, -0.4); mast.add(dish); }
  // weather station: a louvered white box on legs, an anemometer and a wind vane
  const ws = new THREE.Group(); ws.position.set(8, plateauY(8, -2), -2); G.add(ws); P.cups = new THREE.Group(); P.vane = new THREE.Group();
  { const wht = std({ color: '#f2f2ee' }); const box = sh(new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 0.8), wht)); box.position.y = 1.6; ws.add(box);
    for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.02), std({ color: '#c8c8c0' })); l.position.set(0, 1.25 + k * 0.16, 0.41); ws.add(l); }
    for (const [x, z] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) { const l = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 5), wht)); l.position.set(x, 0.6, z); ws.add(l); }
    const pole = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.5, 6), std({ color: '#a0a6ac', metalness: 0.5 }))); pole.position.set(1.6, 2.25, 0); ws.add(pole);
    P.cups.position.set(1.6, 4.6, 0); ws.add(P.cups); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 4), std({ color: '#444' })); arm.rotation.z = Math.PI / 2; arm.rotation.y = -a; arm.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22); P.cups.add(arm);
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#222', side: THREE.DoubleSide })); c.rotation.z = Math.PI / 2; c.position.set(Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45); P.cups.add(c); }
    P.vane.position.set(1.6, 4.25, 0); ws.add(P.vane); const tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.02), std({ color: '#c0392b' })); tail.position.x = -0.3; P.vane.add(tail); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), std({ color: '#222' })); nose.rotation.z = -Math.PI / 2; nose.position.x = 0.1; P.vane.add(nose); }
  // drums and a fence line
  const dm = ['#a33a2a', '#2f5f8a'].map(c => std({ map: rustTex(c), metalness: 0.35, roughness: 0.55 }));
  [[-11, -4], [-11.7, -4.4], [-11.2, -3.3]].forEach(([x, z], i) => { const d = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16), dm[i % 2])); d.position.set(x, plateauY(x, z) + 0.45, z); G.add(d); });
  for (let i = 0; i < 18; i++) { const x = -30 + i * 3.5, z = 18 + Math.sin(i) * 0.6; const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.3, 5), std({ color: '#6a5a48' }))); p.position.set(x, plateauY(x, z) + 0.6, z); p.rotation.z = (hash(i + 70) - 0.5) * 0.2; G.add(p); }
  // far below: the strait, and Little Diomede across it
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), std({ color: '#1c5e98', roughness: 0.35 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -505; G.add(sea);
  const lit = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.05, 1, 80, 1), std({ color: '#9a8d80', roughness: 0.95 })); lit.scale.set(1400, 494, 1250); lit.position.set(0, -505 + 247, 3800 + 1700 + 1250); G.add(lit);
  const litTop = new THREE.Mesh(new THREE.CircleGeometry(1, 60), std({ color: '#93a06e' })); litTop.rotation.x = -Math.PI / 2; litTop.scale.set(1400, 1250, 1); litTop.position.set(0, -505 + 494.5, 3800 + 1700 + 1250); G.add(litTop);
  P.tick = t => { P.cups.rotation.y = t * 7; P.vane.rotation.y = Math.sin(t * 0.7) * 0.25; };
  P.anchors = { hut: hut.position.clone(), mast: mast.position.clone(), ws: ws.position.clone() };
  return P;
}
