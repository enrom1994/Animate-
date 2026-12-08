// rooms.js — One Bad Day film 1's smaller sets, each built once at its own place in the one world (so a shot changes set by
// moving the camera): under the ice, the police desk, the operating room, the intensive-care room, the hospital corridor.
// Each returns { at: Vector3 (the set's origin), ... handles }. Units: metres. Interiors are cut away on the camera's side (+z).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const box = (p, mat, x0, y0, z0, x1, y1, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const H = (k, s) => { const v = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const loader = new GLTFLoader();
// a downloaded model, scaled so its largest horizontal size is `size` metres, standing on y = 0, centred
async function model(name, size) { const g = (await loader.loadAsync(`/story/assets/models/${name}.glb`)).scene; const holder = new THREE.Group(); holder.add(g); holder.updateMatrixWorld(true);
  let b = new THREE.Box3().setFromObject(holder); const s = size / Math.max(b.max.x - b.min.x, b.max.z - b.min.z); g.scale.multiplyScalar(s); holder.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(holder); const c = b.getCenter(new THREE.Vector3()); g.position.sub(new THREE.Vector3(c.x, b.min.y, c.z));
  holder.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return holder; }
// a room: floor, back wall and the two side walls, ceiling; open toward +z (the camera's side)
function room(S, at, { w = 7, d = 6, h = 3, wall = '#dfe4e2', floor = '#9aa5a8' } = {}) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g); const wm = M(wall, { roughness: .9 }), fm = M(floor, { roughness: .6 });
  box(g, fm, -w / 2, -.05, -d / 2, w / 2, 0, d / 2); box(g, wm, -w / 2, 0, -d / 2 - .1, w / 2, h, -d / 2);
  box(g, wm, -w / 2 - .1, 0, -d / 2, -w / 2, h, d / 2); box(g, wm, w / 2, 0, -d / 2, w / 2 + .1, h, d / 2); box(g, M('#f2f2ee'), -w / 2, h, -d / 2, w / 2, h + .05, d / 2);
  return g; }
// ---- under the ice: dark moving water, the ice ceiling lit from above, an air pocket where she can breathe -------------------
export function underIce(S, at = new THREE.Vector3(0, -400, 0)) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g);
  const water = new THREE.Mesh(new THREE.BoxGeometry(40, 8, 20), new THREE.MeshBasicMaterial({ color: '#0d2a36', side: THREE.BackSide })); water.position.y = -3.5; g.add(water);
  const iceTex = canvasTex(1024, 512, (x, w, h) => { const gr = x.createRadialGradient(w * .45, h * .5, 20, w * .5, h * .5, w * .6); gr.addColorStop(0, '#d9f0f7'); gr.addColorStop(1, '#4f7f92'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; for (let k = 0; k < 40; k++) { x.beginPath(); let px = H(k, 1) * w, py = H(k, 2) * h; x.moveTo(px, py); for (let j = 0; j < 5; j++) { px += (H(k, j + 3) - .5) * 160; py += (H(k, j + 9) - .5) * 90; x.lineTo(px, py); } x.stroke(); } });
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: iceTex, side: THREE.DoubleSide })); ice.rotation.x = Math.PI / 2; ice.position.y = .2; g.add(ice);
  // the air pocket: a shallow dome up into the ice, brighter, with a line of water across it
  const pocket = new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#eaf8fc', side: THREE.BackSide })); pocket.scale.y = .35; pocket.position.set(0, .2, 0); g.add(pocket);
  // light from above in soft shafts
  const shaft = new THREE.MeshBasicMaterial({ color: '#bfe6f2', transparent: true, opacity: .12, depthWrite: false, side: THREE.DoubleSide });
  for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.ConeGeometry(.6 + H(k, 3), 6, 12, 1, true), shaft); s.position.set(-6 + k * 2 + H(k, 1), -2.8, -2 + H(k, 2) * 3); s.rotation.z = .2; g.add(s); }
  const bubbles = []; const bm = new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: .7 });
  for (let k = 0; k < 60; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.02 + H(k, 5) * .03, 8, 6), bm); g.add(b); bubbles.push([b, H(k, 6) * 1.6 - .8, H(k, 7) * 1 - .5, H(k, 8)]); }
  const setBubbles = (t, on = 1) => bubbles.forEach(([b, x, z, p]) => { const u = (t * .35 + p) % 1; b.visible = on > H(p * 100, 3); b.position.set(x + Math.sin(t * 2 + p * 9) * .05, -2.2 + u * 2.3, z); });
  return { group: g, at, setBubbles, pocket: new THREE.Vector3(0, .1, 0) };
}
// ---- the police desk: a small office, a window on the mountains, the phone ---------------------------------------------------
export function policeDesk(S, at = new THREE.Vector3(600, 0, 0)) {
  const g = room(S, at, { w: 5, d: 4, h: 2.7, wall: '#d8d2c2', floor: '#7d6a55' });
  const view = canvasTex(512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4d86c4'); gr.addColorStop(.7, '#c9dcec'); gr.addColorStop(1, '#e8eef4'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f4f7fb'; x.beginPath(); x.moveTo(0, h); [[60, 110], [140, 60], [220, 130], [320, 50], [420, 120], [512, 80], [512, h]].forEach(([a, b]) => x.lineTo(a, b)); x.fill();
    x.fillStyle = '#7d8a99'; x.beginPath(); x.moveTo(0, h); [[80, 170], [200, 150], [330, 180], [450, 160], [512, 175], [512, h]].forEach(([a, b]) => x.lineTo(a, b)); x.fill(); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1), new THREE.MeshBasicMaterial({ map: view })); win.position.set(-.6, 1.55, -1.99); g.add(win);
  box(g, M('#f2efe6'), -1.55, 1.0, -2.0, 0.35, 1.05, -1.93); box(g, M('#f2efe6'), -1.55, 2.05, -2.0, .35, 2.1, -1.93);
  const desk = M('#8a6a48'); box(g, desk, -1.2, .72, -1.2, 1.2, .78, -.3); for (const sx of [-1.1, 1.1]) box(g, desk, sx - .03, 0, -1.15, sx + .03, .72, -.35);
  box(g, M('#2a2d32'), .3, .78, -1.0, .62, .84, -.75); const handset = box(g, M('#2a2d32'), .32, .84, -1.0, .6, .9, -.93);   // the phone
  box(g, M('#3a3f47', { metalness: .3 }), -.9, .78, -1.0, -.45, 1.08, -.85);   // a radio set
  const map = canvasTex(512, 384, (x, w, h) => { x.fillStyle = '#e8e2cf'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7da0b8'; x.lineWidth = 10; x.beginPath(); x.moveTo(20, 300); x.bezierCurveTo(160, 220, 260, 260, 500, 120); x.stroke();
    x.strokeStyle = '#9a8f78'; x.lineWidth = 2; for (let k = 0; k < 14; k++) { x.beginPath(); x.arc(H(k, 1) * w, H(k, 2) * h, 20 + H(k, 3) * 50, 0, Math.PI * 2); x.stroke(); } });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .8), new THREE.MeshStandardMaterial({ map, roughness: .8 })); mp.position.set(1.3, 1.6, -1.99); g.add(mp);
  box(g, M('#2a2d32'), -.25, 0, -.1, .25, .45, .35); box(g, M('#2a2d32'), -.25, .45, .25, .25, 1.0, .32);   // the chair
  return { group: g, at, seat: new THREE.Vector3(0, .45, .05), handset };
}
// ---- the operating room: the table, the heart-lung machine, monitors, the big lights ----------------------------------------
export async function operatingRoom(S, at = new THREE.Vector3(1200, 0, 0)) {
  const g = room(S, at, { w: 9, d: 7, h: 3.2, wall: '#cfdcd6', floor: '#8fa3a0' });
  const table = await model('or_table', 2.6); table.position.set(0, 0, 0); g.add(table);
  const hl = await model('heartlung', 1.1); hl.position.set(-2.1, 0, -.6); hl.rotation.y = .5; g.add(hl);
  const mon = await model('monitor', 2.2); mon.position.set(2.6, 0, -1.6); mon.rotation.y = -.3; g.add(mon);
  const con = await model('console', 1.4); con.position.set(-3.8, 1.2, -3.35); g.add(con);
  const glow = new THREE.PointLight('#fff6e6', 18, 9, 1.6); glow.position.set(0, 2.8, .2); g.add(glow);
  return { group: g, at, table, heartlung: hl, patient: new THREE.Vector3(0, 1.0, 0) };
}
// ---- intensive care: a modern bed, the monitor on its stand, a window ---------------------------------------------------------
export async function icu(S, at = new THREE.Vector3(1800, 0, 0)) {
  const g = room(S, at, { w: 6, d: 5, h: 3, wall: '#e6e3dc', floor: '#a7aaa6' });
  const frame = M('#c8ccd2', { metalness: .6, roughness: .35 }), sheet = M('#f4f6f8', { roughness: .9 });
  box(g, frame, -1.05, .45, -.5, 1.05, .55, .5); for (const [x, z] of [[-1, -.45], [1, -.45], [-1, .45], [1, .45]]) box(g, frame, x - .03, 0, z - .03, x + .03, .45, z + .03);
  box(g, sheet, -1.0, .55, -.46, 1.0, .68, .46); box(g, M('#ffffff'), -1.0, .68, -.4, -.65, .78, .4);   // mattress, pillow
  box(g, frame, -1.1, .45, -.5, -1.05, 1.05, .5); box(g, frame, 1.05, .45, -.5, 1.1, .8, .5);   // head and foot boards
  const mon = await model('monitor', 1.8); mon.position.set(-1.7, 0, -1.4); mon.rotation.y = .5; g.add(mon);
  const view = canvasTex(256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fb3d9'); gr.addColorStop(1, '#e8eef4'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#dfe6ee'; x.fillRect(0, h * .7, w, h); });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: view })); win.position.set(1.4, 1.6, -2.49); g.add(win);
  return { group: g, at, bed: new THREE.Vector3(0, .7, 0) };
}
// ---- the hospital corridor: a long bright hall, doors, a window at the end --------------------------------------------------
export function corridor(S, at = new THREE.Vector3(2400, 0, 0)) {
  const g = room(S, at, { w: 3, d: 24, h: 2.8, wall: '#e9e6df', floor: '#b6bcbf' });
  for (let z = -10; z < 11; z += 4) for (const sx of [-1, 1]) { const door = box(g, M('#9cb6c4'), sx * 1.46, 0, z - .5, sx * 1.5, 2.1, z + .5); door.castShadow = false; }
  for (let z = -10; z < 11; z += 3) { const l = box(g, M('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1 }), -.4, 2.75, z - .6, .4, 2.79, z + .6); l.castShadow = false; }
  const end = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2), new THREE.MeshBasicMaterial({ color: '#dbe8f4' })); end.position.set(0, 1.3, -11.95); g.add(end);
  const lamp = new THREE.PointLight('#ffffff', 10, 14, 1.4); lamp.position.set(0, 2.5, 0); g.add(lamp);
  return { group: g, at };
}
