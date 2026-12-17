// yard.js: the Tooth Yard, the one set of the teeth episode (new channel ep. 1). A small house at golden hour, open on its west end
// like a dollhouse so the bedroom shows; a tiled roof with a chimney; a front step; a yard with a kennel, a chicken coop, a washing
// line, an apple tree, a bench; a picket fence with a lane behind it; fields and hills beyond. Nothing on it names a country.
// Solids carry userData.solid, hard ground userData.hard; props go in by placeProps() with the clearance test.
import * as THREE from 'three';
import { loadSet, rep } from '/maps/stick/village.js';
import { windowMesh } from '/maps/stick/border.js';
import { P, placeProps } from '/maps/stick/props.js';

const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const sh = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (repeat) t.repeat.set(...repeat); t.anisotropy = 8; return t; }

// the house: x -7..1, z -6..0 (front wall at z 0), walls 3 m, a gable roof along x; the bedroom is x -7..-3.6, open on the west end
export const HOUSE = { x0: -7, x1: 1, z0: -6, z1: 0, h: 3, bed: { x0: -7, x1: -3.6 } };
// where things stand
export const MARK = { x: -1.1, z: 3.4 };                // Tam's mark on the path
export const DOOR = { x: -1.2, z: 0 };                  // the front door; the step is in front of it
export const STEP = { x: -1.2, z: 0.45, y: 0.18 };      // top of the step
export const FENCE_Z = 9.5, LANE = { z0: 10.4, z1: 13.6 };
export const SUN = [2.8, 14];                           // stage sun: low over the fence, a little to the east

function plasterTex(col, seed) { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hash(seed + i) > 0.5 ? '255,255,255' : '80,60,40'},${0.03 + hash(seed + i * 3) * 0.05})`; g.fillRect(hash(seed + i * 7) * w, hash(seed + i * 11) * h, 2 + hash(i) * 6, 2 + hash(i * 5) * 6); } }); }
function tileTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b5532f'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const x = c * 32 + (r % 2) * 16, y = r * 32; g.fillStyle = `rgba(${hash(r * 9 + c) > 0.5 ? '120,40,20' : '230,140,90'},${0.15 + hash(r + c * 13) * 0.2})`;
    g.fillRect(x, y, 30, 30); g.fillStyle = 'rgba(60,20,10,0.45)'; g.fillRect(x, y + 27, 32, 5); g.fillRect(x, y, 2, 30); } }); }
function floorTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b8895a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.05 + hash(i) * 0.08})`; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, i * 32, w, 2); } }); }
function rugTex() { return canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#c94f3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2d07a'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#2f5f8a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(40 + i * 44, h / 2, 12, 0, 7); g.fill(); } }); }

// an apple tree: a short trunk, a round green crown with red apples
export function appleTree(seed, s = 1) { const g = new THREE.Group(), bark = std({ color: '#5a4636', roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.2 * s, 1.9 * s, 9), bark); tr.position.y = 0.95 * s; g.add(tr);
  const crown = new THREE.Group(); crown.position.y = 2.6 * s; g.add(crown); g.userData.crown = crown;
  for (let i = 0; i < 11; i++) { const r = (0.75 + hash(seed + i) * 0.5) * s, m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), std({ color: i % 3 ? '#5f8f3a' : '#4d7a30', roughness: 0.9, flatShading: true }));
    const a = hash(seed + i * 3) * Math.PI * 2, rr = hash(seed + i * 5) * 1.0 * s; m.position.set(Math.cos(a) * rr, (hash(seed + i * 7) - 0.3) * 1.0 * s, Math.sin(a) * rr); crown.add(m); }
  const apM = std({ color: '#c8202a', roughness: 0.4 });
  for (let i = 0; i < 16; i++) { const a = hash(seed * 3 + i) * Math.PI * 2, e = (hash(seed * 5 + i) - 0.4) * 1.4, R = 1.45 * s;
    const ap = new THREE.Mesh(new THREE.SphereGeometry(0.07 * s, 8, 6), apM); ap.position.set(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R * 0.8, Math.sin(a) * Math.cos(e) * R); crown.add(ap); }
  return sh(g); }

export async function buildYard(world) {
  const Y = { group: new THREE.Group(), solids: [], trees: [] }; world.add(Y.group); const W = Y.group;
  const E = '/maps/assets/env/'; const [grass, asph] = await Promise.all(['grass_ground', 'asphalt_02'].map(n => loadSet(E + n)));
  const texMat = (set, rx, ry, o = {}) => { const r = rep(set, rx, ry); return std({ map: r.d, normalMap: r.n, roughnessMap: r.r, ...o }); };
  // ground: lawn; a gravel path from the step to the gate; the lane behind the fence; fields beyond
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(240, 160), texMat(grass, 50, 34, { color: '#c4cf86' })); lawn.rotation.x = -Math.PI / 2; lawn.name = 'lawn'; lawn.receiveShadow = true; W.add(lawn);
  const gravM = std({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#cdbb98'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${hash(i) > 0.5 ? '255,250,240' : '90,70,50'},${0.2 + hash(i * 3) * 0.3})`; g.fillRect(hash(i * 7) * w, hash(i * 11) * h, 2, 2); } }, [1, 6]), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, FENCE_Z - 0.8), gravM); path.rotation.x = -Math.PI / 2; path.position.set(MARK.x, 0.02, (0.8 + FENCE_Z) / 2); path.name = 'path'; path.userData.hard = true; path.receiveShadow = true; W.add(path);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(240, LANE.z1 - LANE.z0), texMat(asph, 48, 0.7, { color: '#a09a90', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.02, (LANE.z0 + LANE.z1) / 2); lane.name = 'lane'; lane.userData.hard = true; lane.receiveShadow = true; W.add(lane);
  // the house
  const H = HOUSE, wallM = std({ map: plasterTex('#efe3c8', 3) }), inM = std({ map: plasterTex('#f4ead2', 7) }), trimM = std({ color: '#f6f2ea' }), roofM = std({ map: tileTex() }); roofM.map.repeat.set((H.x1 - H.x0) / 1.2, 3);
  const hw = H.x1 - H.x0, hd = H.z1 - H.z0, cx = (H.x0 + H.x1) / 2, cz = (H.z0 + H.z1) / 2, house = new THREE.Group(); house.name = 'house'; W.add(house);
  const wall = (w, h, d, x, y, z, m = wallM) => { const o = box(w, h, d, m); o.position.set(x, y, z); o.userData.hard = true; house.add(o); return o; };
  const T = 0.2;
  // the front wall (z 0) has the door and two windows; built in pieces round the openings
  const fz = H.z1 - T / 2;
  wall(DOOR.x - 0.5 - H.x0 - 1.7, H.h, T, (H.x0 + 1.7 + DOOR.x - 0.5) / 2, H.h / 2, fz);   // between the bedroom window and the door
  wall(1.7 - 0.0, H.h - 2.0, T - 0.02, H.x0 + 0.85, H.h - 0.5, fz); wall(1.7, 0.9, T - 0.02, H.x0 + 0.85, 0.45, fz);   // round the bedroom window (x -7..-5.3)
  wall(1.0, H.h - 2.15, T - 0.02, DOOR.x, H.h - (H.h - 2.15) / 2, fz);   // over the door
  wall(H.x1 - (DOOR.x + 0.5), H.h, T, (H.x1 + DOOR.x + 0.5) / 2, H.h / 2, fz);
  wall(T, H.h, hd - 2 * T, H.x1 - T / 2, H.h / 2, cz);                // east wall, its ends inside the front and back walls (no shared faces)
  wall(hw, H.h, T, cx, H.h / 2, H.z0 + T / 2);                        // back wall
  wall(T, H.h, hd - 1.2, H.bed.x1, H.h / 2, cz - 0.6, inM);          // the bedroom's inner wall, with a doorway at the front
  // the bedroom window: an opening at x -6.7..-5.5, y 0.9..2.0, in the front wall (the fairy flies in through it)
  const bw = windowMesh(1.1, 1.0); bw.position.set(H.x0 + 0.85, 1.45, H.z1 + 0.02); house.add(bw); bw.children[0].visible = false;   // open window: no glass
  Y.bedWindow = new THREE.Vector3(H.x0 + 0.85, 1.45, H.z1);
  const fw = windowMesh(1.0, 1.2); fw.position.set(-0.2, 1.6, H.z1 + 0.02); house.add(fw);
  const door = box(0.95, 2.1, 0.08, std({ color: '#3f6f5a' })); door.position.set(DOOR.x, 1.05 + 0.02, H.z1 - 0.06); house.add(door); Y.door = door;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), std({ color: '#d8b04a', metalness: 0.6 })); knob.position.set(DOOR.x + 0.35, 1.0, H.z1 + 0.0); house.add(knob);
  // the step
  const step = box(1.4, STEP.y, 0.8, std({ color: '#b9b2a6' })); step.position.set(STEP.x, STEP.y / 2, H.z1 + 0.4); step.name = 'step'; step.userData.hard = true; W.add(step); Y.step = step;
  // inside the bedroom: floor, rug, a warm lamp
  const floor = box(H.bed.x1 - H.x0, 0.1, hd - T, std({ map: floorTex() })); floor.position.set((H.x0 + H.bed.x1) / 2, 0.05, cz); floor.name = 'bedroom floor'; floor.userData.hard = true; house.add(floor);
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), std({ map: rugTex(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-5.4, 0.105, -1.4); house.add(rug);
  const lampL = new THREE.PointLight('#ffc98a', 1.4, 7, 1.6); lampL.position.set(-4.4, 1.9, -3.8); house.add(lampL);
  // the roof: two tiled slopes along x, a ridge, gable ends (the west gable open above the bedroom so the camera sees in), a chimney
  const pitch = 0.6, rl = (hd / 2) / Math.cos(pitch) + 0.45, rise = Math.tan(pitch) * hd / 2;
  Y.roof = []; for (const s of [1, -1]) { const r = box(hw + 0.6, 0.14, rl, roofM); r.position.set(cx, H.h + rise / 2 + 0.05, cz + s * hd / 4); r.rotation.x = s * pitch; r.name = 'roof'; r.userData.hard = true; house.add(r); Y.roof.push(r); }
  const gab = new THREE.Shape([new THREE.Vector2(-hd / 2, 0), new THREE.Vector2(hd / 2, 0), new THREE.Vector2(0, rise)]);
  const ge = new THREE.Mesh(new THREE.ShapeGeometry(gab), wallM); ge.rotation.y = Math.PI / 2; ge.position.set(H.x1 + 0.001, H.h, cz); house.add(ge);
  const ch = box(0.6, 1.6, 0.6, std({ color: '#9a5a44' })); ch.position.set(-1.0, H.h + rise * 0.55 + 0.6, cz - 1.2); house.add(ch); Y.chimney = new THREE.Vector3(-1.0, H.h + rise * 0.55 + 1.45, cz - 1.2);
  // the cut edge of the open end: a dark trim so it reads as a cutaway, not a missing wall
  const cut = std({ color: '#3a2e26' }); for (const [w, h, d, x, y, z] of [[0.06, H.h, hd, H.x0, H.h / 2, cz], [0.06, 0.1, hd, H.x0, 0.05, cz]]) { const o = box(w, h, d, cut); o.position.set(x, y, z); o.visible = false; house.add(o); }
  // where the ridge is, for the magpie and the thrown tooth: a point on the south slope near the front
  Y.roofSpot = new THREE.Vector3(-0.6, H.h + rise * 0.35 + 0.1, H.z1 - hd * 0.18);
  Y.roofY = (x, z) => H.h + rise * (1 - Math.abs(z - cz) / (hd / 2)) + 0.1;
  // on the roof: a TV aerial on the chimney and a lost ball on the tiles (dressing for the roof shots)
  { const am = std({ color: '#b8bcc2', metalness: 0.6, roughness: 0.4 }), ae = new THREE.Group(); ae.name = 'aerial'; ae.userData.prop = 'aerial';
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), am); pole.position.y = 0.55; ae.add(pole);
    for (let i = 0; i < 4; i++) { const b = box(0.7 - i * 0.12, 0.02, 0.02, am); b.position.set(0, 0.7 + i * 0.12, 0); ae.add(b); }
    ae.position.set(-1.0, H.h + rise * 0.55 + 1.4, cz - 1.2); W.add(sh(ae)); }
  { const vm = std({ color: '#2a2a2e', metalness: 0.5, roughness: 0.5 }), wv = new THREE.Group(); wv.name = 'weathervane'; wv.userData.prop = 'weathervane';
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), vm); p.position.y = 0.35; wv.add(p); const ar = box(0.5, 0.02, 0.02, vm); ar.position.y = 0.6; wv.add(ar);
    const ck = box(0.22, 0.18, 0.02, vm); ck.position.set(0.05, 0.72, 0); wv.add(ck); wv.position.set(0.5, H.h + rise + 0.05, cz); W.add(sh(wv)); Y.vane = wv; }
  { const rb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), std({ color: '#e0b020' })); rb.name = 'roof ball'; rb.userData.prop = 'ball';
    const bx = 0.3, bz = H.z1 - hd * 0.3; rb.position.set(bx, Y.roofY(bx, bz) + 0.06, bz); W.add(sh(rb)); }
  house.userData.solid = 'house'; Y.house = house; Y.solids.push(house); sh(house);
  // the bed, inside, against the back wall: head to the back
  const bed = P.bed('#3f7fc8'); bed.position.set(-5.2, 0.1, -4.6); W.add(bed); Y.bed = bed; bed.userData.solid = false; delete bed.userData.solid;
  const tbl = box(0.45, 0.55, 0.4, std({ color: '#8a5a32' })); tbl.position.set(-4.2, 0.375, -5.35); W.add(sh(tbl));
  const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.22, 12, 1, true), std({ color: '#f5e3b0', emissive: '#ffcf80', emissiveIntensity: 0.5, side: THREE.DoubleSide })); bl.position.set(-4.2, 0.85, -5.35); W.add(bl);
  // the bedroom's dressing: a shelf of books and toys, a framed picture, a toy box, a ball, a chair, curtains at the window
  const bx0 = H.x0, bz0 = H.z0; const shelf = box(1.2, 0.05, 0.25, std({ color: '#8a5a32' })); shelf.position.set(-5.0, 1.75, bz0 + 0.33); W.add(shelf);
  for (let i = 0; i < 9; i++) { const bk = box(0.06 + hash(i) * 0.03, 0.2 + hash(i * 3) * 0.08, 0.17, std({ color: ['#c8402e', '#2f6fb0', '#e0b020', '#3f9a5a', '#7a4a8c'][i % 5] })); bk.position.set(-5.5 + i * 0.09, 1.88, bz0 + 0.33); W.add(bk); }
  const pic = box(0.7, 0.5, 0.03, std({ map: canvasTex(140, 100, (g, w, h) => { g.fillStyle = '#8a5a32'; g.fillRect(0, 0, w, h); g.fillStyle = '#bfe0f0'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#6fae4a'; g.fillRect(8, 60, w - 16, 32); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(100, 34, 12, 0, 7); g.fill(); }) }));
  pic.position.set(H.bed.x1 - 0.12, 1.7, -2.6); pic.rotation.y = -Math.PI / 2; W.add(pic);
  const toy = box(0.6, 0.4, 0.4, std({ color: '#e0b020' })); toy.position.set(-4.0, 0.3, -1.0); W.add(sh(toy)); const lid = box(0.62, 0.05, 0.42, std({ color: '#c8402e' })); lid.position.set(-4.0, 0.52, -1.0); W.add(sh(lid));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), std({ color: '#2f6fb0' })); ball.position.set(-4.6, 0.21, -1.8); W.add(sh(ball));
  const chair = new THREE.Group(); const cm = std({ color: '#3f9a5a' }); const seat = box(0.4, 0.04, 0.4, cm); seat.position.y = 0.45; chair.add(seat); const back = box(0.4, 0.4, 0.04, cm); back.position.set(0, 0.68, -0.18); chair.add(back);
  for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) { const l = box(0.04, 0.45, 0.04, cm); l.position.set(x, 0.225, z); chair.add(l); }
  chair.position.set(-6.45, 0.1, -5.15); chair.rotation.y = 0.5; W.add(sh(chair));
  [[shelf, 'shelf'], [pic, 'picture'], [toy, 'toy box'], [ball, 'ball'], [chair, 'chair'], [tbl, 'bedside table']].forEach(([o, n]) => { o.name = n; o.userData.prop = n; });
  // a mobile over the bed (it turns in the draught: life in the bedroom shots), and on the roof an aerial and a lost ball in the gutter
  const mob = new THREE.Group(); mob.name = 'mobile'; mob.userData.prop = 'mobile'; mob.position.set(-5.2, 2.35, -4.4); W.add(mob); Y.mobile = mob; const mm = std({ color: '#f4f1ea' });
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.6, 4), mm); str.position.y = 0.3; mob.add(str); const bar = box(0.7, 0.012, 0.012, mm); mob.add(bar);
  [['#e0b020', -0.33], ['#c8402e', 0.33]].forEach(([c, x]) => { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), std({ color: c })); st.position.set(x, -0.18, 0); mob.add(st); const sg = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 4), mm); sg.position.set(x, -0.09, 0); mob.add(sg); });
  const moon = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 12, Math.PI * 1.2), std({ color: '#2f6fb0' })); moon.position.set(0, -0.12, 0); mob.add(moon);
  const curM = std({ color: '#f2c6c0', side: THREE.DoubleSide }); Y.curtains = [];
  for (const sx of [-1, 1]) { const cp = new THREE.Group(); cp.position.set(H.x0 + 0.85 + sx * 0.62, 2.05, H.z1 - 0.16); W.add(cp); const c = box(0.3, 1.1, 0.02, curM); c.position.y = -0.55; cp.add(c); Y.curtains.push(cp); }
  // the yard: kennel, coop, washing line, apple tree, bench, fence
  const kennel = P.kennel(); kennel.position.set(-4.6, 0, 4.4); kennel.rotation.y = Math.PI / 2 - 0.2; W.add(kennel); Y.kennel = kennel; Y.solids.push(kennel);
  const coop = P.coop(); coop.position.set(4.2, 0, 3.0); coop.rotation.y = -Math.PI / 2 + 0.25; W.add(coop); Y.coop = coop; Y.solids.push(coop);
  const laundry = P.laundry(); laundry.position.set(3.6, 0, -2.6); laundry.rotation.y = 0.15; W.add(laundry); Y.laundry = laundry; Y.solids.push(laundry);
  const fM = std({ color: '#f4f1ea' }); const fence = new THREE.Group(); fence.name = 'fence'; W.add(fence);
  for (let x = -14; x <= 14; x += 0.18) { if (Math.abs(x - MARK.x) < 0.7) continue; const p = box(0.08, 1.0, 0.03, fM); p.position.set(x, 0.5, FENCE_Z); fence.add(p);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.057, 0.1, 4), fM); tip.rotation.y = Math.PI / 4; tip.position.set(x, 1.05, FENCE_Z); fence.add(tip); }
  for (const y of [0.3, 0.75]) for (const [a, b] of [[-14, MARK.x - 0.7], [MARK.x + 0.7, 14]]) { const r = box(b - a, 0.06, 0.04, fM); r.position.set((a + b) / 2, y, FENCE_Z - 0.035); fence.add(r); }
  sh(fence); fence.userData.solid = 'fence'; Y.fence = fence;
  // trees placed by rule: each tried at full size, then smaller, kept only if it clears every solid by 0.4 m and stands off the path and lane
  W.updateMatrixWorld(true); const boxes = Y.solids.map(o => new THREE.Box3().setFromObject(o).expandByScalar(0.4)), tb = new THREE.Box3();
  const onHard = (x, z) => (z > FENCE_Z - 0.6 && z < LANE.z1 + 0.6) || (Math.abs(x - MARK.x) < 1.4 && z > 0 && z < FENCE_Z)
    || (x < HOUSE.x0 + 1 && x > HOUSE.x0 - 14 && z > HOUSE.z0 - 3 && z < HOUSE.z1 + 3);   // the view into the open bedroom stays clear
  [[6.8, 6.6, 1.0, 1], [-8.4, 6.8, 1.1, 2], [8.5, -3.5, 1.2, 3], [-9.5, -2.5, 1.0, 4], [-3, 17, 1.4, 5], [7, 18, 1.3, 6], [16, 16, 1.5, 7], [-14, 16, 1.4, 8]].forEach(([x, z, s0, sd]) => {
    if (onHard(x, z)) return;
    for (const s of [s0, s0 * 0.85, s0 * 0.7]) { const t = appleTree(sd * 7, s); t.position.set(x, 0, z); t.rotation.y = hash(sd) * 6; t.updateMatrixWorld(true); tb.setFromObject(t);
      if (boxes.some(b => b.intersectsBox(tb))) continue; t.name = `apple tree ${Y.trees.length}`; t.userData.solid = 'tree'; W.add(t); Y.trees.push(t); boxes.push(tb.clone().expandByScalar(0.4)); return; } });
  // hills far off, behind the lane
  const hillM = std({ color: '#8fa86a', roughness: 1, flatShading: true });
  for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(30 + hash(i) * 20, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), hillM); h.scale.set(1.6, 0.25 + hash(i * 3) * 0.15, 1); h.position.set(-120 + i * 40, -2, 70 + hash(i * 5) * 30); W.add(h); }
  // props by rule, in three layers: by the step, round the yard, along the house
  Y.props = placeProps(W, [
    { kind: 'bench', near: [2.4, 6.2], r: 1.5, yaw: [MARK.x, MARK.z] },
    { kind: 'wateringcan', near: [-0.4, 0.9], r: 0.8, ok: (x, z) => z > 0.5 && Math.abs(x - DOOR.x) > 1.0 },
    { kind: 'planter', near: [0.2, 0.7], r: 0.6, yaw: 0, ok: (x, z) => z > 0.4 && Math.abs(x - DOOR.x) > 1.0 },
    { kind: 'crate', near: [6.2, 1.0], r: 1.5 },
    { kind: 'barrel', near: [1.8, -0.6], r: 0.8, ok: (x, z) => x > 1.5 },
    { kind: 'bike', near: [-2.8, 2.0], r: 1.2, yaw: 0.2, ok: (x, z) => z > 0.8 && Math.abs(x - DOOR.x) > 1.2 },
  ], Y.solids, { seed: 21 });
  return Y;
}
