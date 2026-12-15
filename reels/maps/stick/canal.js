// canal.js: Giethoorn for maps ep. 4, life size, in the stick-figure look. A canal (the Dorpsgracht) running east-west (x), the
// cycle and footpath along its north bank (the only land link through the old village: NL Wikipedia), and on the south side farms
// on islands, each reached by a high wooden footbridge (houses on islands reached only by bridges; the bridges are high so a punter,
// poled standing up, passes under: NL Wikipedia). Farms are the hump-back kind, the barn higher than the house, under thick thatch.
// Water level WL; banks at y 0. Islands are split by side ditches. Everything is a pure function of time; no Math.random.
//   const C = await buildCanal(world);  C.farms, C.bridges, C.trees, C.solids, C.chimneys, C.reedSpots, C.laneZ, C.tick(t)
import * as THREE from 'three';
import { loadSet, rep } from './village.js';
import { windowMesh } from './border.js';
import { P } from './props.js';

export const WL = -0.45;                 // the water surface
export const CZ = 4;                     // the canal runs between z -CZ and +CZ (8 m wide)
export const PATH = { z0: -4.3, z1: -6.5 };   // the cycle and footpath on the north bank
export const ISL = 26, DITCH = 3;        // islands every 26 m on the south side, split by 3 m ditches
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const sh = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (repeat) t.repeat.set(...repeat); return t; }

// thatch: long reed strokes running down the roof, grey-brown, darker towards the eaves
function thatchTex(seed = 1) { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#86754f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const x = hash(i * 1.3 + seed) * w, y = hash(i * 2.7 + seed) * h, l = 30 + hash(i * 3.1) * 70, v = hash(i * 4.9 + seed);
    g.strokeStyle = v > 0.6 ? 'rgba(180,160,110,0.35)' : v > 0.25 ? 'rgba(70,58,38,0.35)' : 'rgba(120,104,72,0.4)'; g.lineWidth = 1 + v * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (v - 0.5) * 6, y + l); g.stroke(); }
  for (let y = 0; y < h; y += 64) { g.fillStyle = 'rgba(40,32,20,0.10)'; g.fillRect(0, y, w, 6); } }); }
// rippled water: a soft normal map built from sines, scrolled by tick(t). Matte (Lambert): a shiny sheet mirrors the sky and goes white at low angles
function rippleTex() { return canvasTex(256, 256, (g, w, h) => { const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = x / w * Math.PI * 2, b = y / h * Math.PI * 2;
    const dx = Math.cos(a * 3 + Math.sin(b * 2) * 1.5) * 0.5 + Math.cos(a * 7 + b * 2) * 0.25, dy = Math.cos(b * 4 + Math.sin(a * 2)) * 0.5 + Math.cos(b * 9 - a * 3) * 0.2, k = (y * w + x) * 4;
    im.data[k] = 128 + dx * 60; im.data[k + 1] = 128 + dy * 60; im.data[k + 2] = 255; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); }); }

// a prism roof of thatch: ridge along z, width w at the eaves (y 0), ridge height rh, length l, with a hipped end (+z) at hip > 0
function thatchRoof(w, rh, l, mat, capM, { hip = 0 } = {}) { const g = new THREE.Group(), T = 0.45;   // the thatch is 45 cm thick
  // the thatch overhangs each gable by 30 cm
  const sh2 = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, -0.2), new THREE.Vector2(w / 2 + 0.3, -0.2), new THREE.Vector2(0, rh)]);
  const hole = new THREE.Path([new THREE.Vector2(-w / 2 - 0.3 + T * 1.6, -0.2), new THREE.Vector2(0, rh - T * 1.3), new THREE.Vector2(w / 2 + 0.3 - T * 1.6, -0.2)]); sh2.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh2, { depth: l + 0.6, bevelEnabled: false }); geo.translate(0, 0, -l / 2 - 0.3); const r = new THREE.Mesh(geo, mat); g.add(r);
  const cap = box(0.5, 0.35, l + 0.1, capM); cap.position.y = rh - 0.12; g.add(cap);   // the ridge cap (sod), on top of the thatch
  if (hip) { const hp = new THREE.Mesh(new THREE.ConeGeometry(w / 2 + 0.3, hip, 4, 1, false, Math.PI / 4), mat); hp.scale.set(1, 1, 0.5); hp.rotation.x = -Math.PI / 2 + 0.95; hp.position.set(0, rh - hip * 0.42, l / 2 - 0.05); g.add(hp); }
  return g; }

// a Giethoorn hump-back farm (bultrugboerderij): brick walls, a low house in front (+z, the gable to the water) and a higher barn behind
function farm(seed, M) {
  const g = new THREE.Group(), wH = 6.4, wB = 7.6, dH = 6, dB = 9, eH = 2.4, eB = 2.0;
  const wallH = box(wH, eH, dH, M.brick(wH, eH)); wallH.position.set(0, eH / 2, dB / 2 + dH / 2 - 0.3); g.add(wallH);
  const wallB = box(wB, eB, dB, M.brick(wB, eB)); wallB.position.set(0, eB / 2, 0); g.add(wallB);
  const roofH = thatchRoof(wH, 5.2, dH, M.thatch, M.cap, { hip: 1.6 }); roofH.position.set(0, eH, dB / 2 + dH / 2 - 0.3); g.add(roofH);
  const roofB = thatchRoof(wB, 6.6, dB, M.thatch, M.cap); roofB.position.set(0, eB, 0); g.add(roofB);
  // the front gable: painted boards under the hip, a white window; the gable wall's triangle closes the house under its thatch
  const fz = dB / 2 + dH - 0.3, gab = new THREE.Shape([new THREE.Vector2(-wH / 2, 0), new THREE.Vector2(wH / 2, 0), new THREE.Vector2(0, 5.2 - 0.45 * 1.3 + 0.05)]);   // up into the thatch: no gap under the roof
  const gm = new THREE.Mesh(new THREE.ShapeGeometry(gab), M.board); gm.position.set(0, eH, fz + 0.03); g.add(gm);
  const gw = windowMesh(0.8, 1.0); gw.position.set(0, eH + 1.1, fz + 0.03); g.add(gw);
  for (const x of [-1.6, 1.6]) { const wi = windowMesh(1.0, 1.3); wi.position.set(x, 1.3, fz); g.add(wi); }
  // the back gable of the barn, the house's side windows, a green and white door on the side
  const bg = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-wB / 2, 0), new THREE.Vector2(wB / 2, 0), new THREE.Vector2(0, 6.6 - 0.45 * 1.3 + 0.05)])), M.board); bg.rotation.y = Math.PI; bg.position.set(0, eB, -dB / 2 - 0.03); g.add(bg);
  for (const s of [1, -1]) { const wi = windowMesh(0.9, 1.1); wi.rotation.y = s * Math.PI / 2; wi.position.set(s * (wH / 2 + 0.02), 1.3, fz - 2.2); g.add(wi); }
  const door = box(0.12, 2.0, 1.0, M.door); door.position.set(wH / 2 + 0.06, 1.0, fz - 4.4); g.add(door);
  const ch = box(0.6, 2.2, 0.6, M.brick(0.6, 2.2)); ch.position.set(0, eH + 5.3, fz - 2.6); g.add(ch);
  const ground = box(Math.max(wH, wB) + 0.6, 0.3, dB + dH + 0.4, std({ color: '#6e6a62' })); ground.position.set(0, 0.1, (dH - 0.3) / 2); g.add(ground);
  g.userData.chimney = new THREE.Vector3(0, eH + 6.45, fz - 2.6);
  return sh(g);
}

// a pollard willow (knotwilg): a short thick trunk with a knob, a spray of thin shoots and a silvery crown
function willow(seed, s = 1) { const g = new THREE.Group(), bark = std({ color: '#5a4c3c', roughness: 0.95 }), leaf = std({ color: hash(seed) > 0.5 ? '#9fb36e' : '#8aa863', roughness: 0.9, flatShading: true });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.42 * s, 2.3 * s, 9), bark); tr.position.y = 1.15 * s; g.add(tr);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.5 * s, 10, 8), bark); kn.scale.set(1, 0.6, 1); kn.position.y = 2.35 * s; g.add(kn);
  for (let i = 0; i < 9; i++) { const sht = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.05 * s, 2.4 * s, 5), bark); sht.position.y = 2.4 * s; sht.rotation.set(0.25 + hash(seed + i) * 0.45, i * 0.7 + seed, 0); sht.translateY(1.1 * s); g.add(sht); }
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry((0.55 + hash(seed + i * 3) * 0.45) * s, 1), leaf); const a = hash(seed + i * 5) * 6.28, r = hash(seed + i * 7) * 1.5 * s;
    m.position.set(Math.cos(a) * r, (3.2 + hash(seed + i * 9) * 1.5) * s, Math.sin(a) * r); g.add(m); }
  return sh(g); }

export async function buildCanal(world, { islands = [-3, -2, -1, 0, 1, 2, 3], seed = 1 } = {}) {
  const C = { group: new THREE.Group(), farms: [], bridges: [], trees: [], solids: [], chimneys: [], reedSpots: [], jetties: [] }; world.add(C.group); const W = C.group;
  const E = '/maps/assets/env/';
  const [grass, brick, plank] = await Promise.all(['grass_ground', 'red_brick_03', 'weathered_plank_siding'].map(n => loadSet(E + n)));
  const tm = (set, rx, ry, o = {}) => { const r = rep(set, rx, ry); return std({ map: r.d, normalMap: r.n, roughnessMap: r.r, ...o }); };
  const M = { brick: (w, h) => tm(brick, w / 2.2, h / 2.2, { color: '#b07a62' }), thatch: std({ map: thatchTex(seed), roughness: 0.95, side: THREE.DoubleSide }), cap: std({ color: '#4c4a36', roughness: 1 }),
    board: std({ color: '#2f4a3c', roughness: 0.8, side: THREE.DoubleSide }), door: std({ color: '#2f5a3a' }) };
  // water: one sheet under the whole set, rippled
  const rip = rippleTex(); rip.repeat.set(60, 45);
  C.water = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshLambertMaterial({ color: '#4d7f7c', normalMap: rip, normalScale: new THREE.Vector2(0.3, 0.3) }));
  C.water.rotation.x = -Math.PI / 2; C.water.position.y = WL; C.water.name = 'water'; C.water.userData.ground = true; C.water.receiveShadow = true; W.add(C.water);
  // banks: grass on top, the planked bank (beschoeiing) on the sides; a bank block is ground, never a solid
  const bankM = (w, d) => [tm(plank, d / 3, 0.5, { color: '#7a6a58' }), tm(plank, d / 3, 0.5, { color: '#7a6a58' }), tm(grass, w / 6, d / 6, { color: '#a8bc78' }), std({ color: '#3a3028' }), tm(plank, w / 3, 0.5, { color: '#7a6a58' }), tm(plank, w / 3, 0.5, { color: '#7a6a58' })];
  const bank = (x, z, w, d, nm) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), bankM(w, d)); b.position.set(x, -0.7, z); b.name = nm; b.userData.ground = true; b.receiveShadow = true; W.add(b); return b; };
  bank(0, -CZ - 50, 400, 100, 'north bank');
  const path = new THREE.Mesh(new THREE.BoxGeometry(400, 0.06, PATH.z0 - PATH.z1), tm(brick, 400 / 1.2, 2.2 / 1.2, { color: '#9a6a58' })); path.position.set(0, 0.03, (PATH.z0 + PATH.z1) / 2);
  path.name = 'cycle path'; path.userData.hard = true; path.userData.ground = true; path.receiveShadow = true; W.add(path);
  const isl = []; for (let i = -7; i <= 7; i++) { const x = i * ISL; isl.push(x); bank(x, CZ + 40, ISL - DITCH, 80, `island ${i}`); }
  // farms on the islands, each with a footbridge from the path, a jetty and willows on the bank
  for (const i of islands) { const x = i * ISL + (hash(i + seed) - 0.5) * 6, f = farm(i * 7 + seed, M); f.rotation.y = Math.PI; f.position.set(x, 0, CZ + 18); f.name = `farm ${i}`; f.userData.solid = 'farm'; W.add(f); C.farms.push(f);
    f.updateMatrixWorld(true); C.chimneys.push(f.userData.chimney.clone().applyMatrix4(f.matrixWorld));
    const bx = x + (hash(i * 3 + seed) > 0.5 ? 6.5 : -6.5), br = P.footbridge(10.4, 1.85, i + 2); br.rotation.y = Math.PI / 2; br.position.set(bx, 0, 0); br.name = `bridge ${i}`; W.add(br); C.bridges.push(br);   // 10.4 m: the feet land on the inner metre of the path, the rest stays clear for walkers and bikes
    const j = P.jetty(1.6, 3.4, i + 5); j.rotation.y = Math.PI / 2; j.position.set(x - (bx - x) * 0.55, WL - 0.44 + 0.45, CZ - 0.6); j.name = `jetty ${i}`; W.add(j); C.jetties.push(j); }
  // reeds where the banks meet the water, between bridges and jetties
  for (let k = 0; k < 60; k++) { const x = -150 + k * 5 + hash(k + seed) * 3, s = k % 2 ? 1 : -1, z = s * (CZ - 0.25);
    if (C.bridges.some(b => Math.abs(b.position.x - x) < 2.2) || C.jetties.some(j => Math.abs(j.position.x - x) < 2.6)) continue; C.reedSpots.push([x, WL, z]); }
  // willows: on the island banks between farm and water, and behind the path; kept where they clear every solid by 0.4 m
  W.updateMatrixWorld(true); const solidBox = () => [...C.farms, ...C.bridges, ...C.jetties, ...C.trees].map(o => new THREE.Box3().setFromObject(o).expandByScalar(0.4));
  const tb = new THREE.Box3(), cand = [];
  for (const x of isl) { cand.push([x - 8, CZ + 3.2], [x + 7, CZ + 3.4], [x + 10, CZ + 30]); }
  for (let k = 0; k < 40; k++) cand.push([-180 + k * 9 + hash(k * 5) * 4, PATH.z1 - 2.6 - hash(k) * 2.5]);
  cand.forEach(([x, z], k) => { const bxs = solidBox(); for (const s of [1, 0.85, 0.72]) { const t = willow(k * 11 + seed, s); t.position.set(x, 0, z); t.rotation.y = hash(k) * 6; t.updateMatrixWorld(true);
    tb.setFromObject(t); if (bxs.some(b => b.intersectsBox(tb))) continue; t.name = `willow ${C.trees.length}`; t.userData.solid = 'tree'; W.add(t); C.trees.push(t); return; } });
  C.solids = [...C.farms, ...C.bridges, ...C.jetties, ...C.trees];
  C.tick = t => { rip.offset.set(t * 0.012, t * 0.02); };
  return C;
}

// ---- the past (ep. 4 scene 4): the village lifted away, the bog, peat trenches being dug, the trenches flooding into lakes ----
// C.lift(k): farms, bridges, jetties and willows rise out of the frame one after another (k 0..1), the bog covers the land (k > 0.6)
// P.trench(i).dig(p): trench i dug to fraction p;  P.flood(k): the lakes spread over the trenches;  P.room: a farm kitchen with a peat fire
export function buildPast(world, C, { seed = 3 } = {}) {
  const P = { group: new THREE.Group(), trenches: [] }; world.add(P.group); const G = P.group;
  const bogTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#6f6a3e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { const v = hash(i * 1.7 + seed); g.fillStyle = v > 0.66 ? 'rgba(120,110,60,0.5)' : v > 0.33 ? 'rgba(70,58,34,0.45)' : 'rgba(140,130,80,0.35)'; g.fillRect(hash(i * 3.3) * w, hash(i * 5.9) * h, 2 + v * 6, 1 + v * 2); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(60,70,50,0.35)'; g.beginPath(); g.ellipse(hash(i * 7) * w, hash(i * 11) * h, 10 + hash(i) * 30, 5 + hash(i + 1) * 12, 0, 0, 6.3); g.fill(); } }, [400, 400]);
  // the bog: one sheet over everything (the canal, the path, the islands) 8 cm up, faded in as the village lifts away
  const bogM = std({ map: bogTex, roughness: 1, transparent: true, opacity: 0 });
  P.bog = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), bogM); P.bog.rotation.x = -Math.PI / 2; P.bog.position.y = 0.08; P.bog.name = 'bog'; P.bog.userData.ground = true; P.bog.receiveShadow = true; P.bog.visible = false; G.add(P.bog);   // to the horizon: its edge never shows from the aerials
  const lifted = [...C.farms, ...C.bridges, ...C.jetties, ...C.trees].map(o => [o, o.position.y, hash(o.position.x * 0.37 + o.position.z) * 0.5]);
  C.lift = k => { for (const [o, y0, d] of lifted) { const q = Math.min(1, Math.max(0, (k - d) / 0.5)); o.position.y = y0 + q * q * 70; o.visible = q < 1; }
    const b = Math.min(1, Math.max(0, (k - 0.55) / 0.35)); P.bog.visible = b > 0; bogM.opacity = b; bogM.transparent = b < 1; bogM.depthWrite = b >= 1; };
  // trenches: dark water cut into the bog with low ridges of spoil on both sides; trench 0 runs where the canal is today
  const wM = new THREE.MeshStandardMaterial({ color: '#2c3c3e', roughness: 0.45, metalness: 0.1 }),   // dark water with a soft sheen: not a black slab, and not a white mirror at low angles
    spoilM = std({ color: '#3a2a1e', roughness: 1 });
  const TR = [[0, 2.6, -90, 90], [-14, 2.2, -80, 70], [12, 2.2, -70, 85], [-26, 2.0, -60, 60], [24, 2.0, -85, 50], [-38, 1.8, -70, 80], [36, 1.8, -50, 75], [-50, 1.8, -80, 40], [48, 1.8, -60, 60]];
  TR.forEach(([z, w, x0, x1], i) => { const t = new THREE.Group(); t.name = `trench ${i}`; G.add(t);
    const wtr = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, w), wM); wtr.position.y = 0.1; t.add(wtr);
    const sp = [1, -1].map(s => { const r = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 0.5), spoilM); r.position.set(0, 0.16, s * (w / 2 + 0.3)); t.add(r); return r; });
    t.userData.noFloor = false; t.position.z = z; t.visible = false;
    const dig = p => { p = Math.min(1, Math.max(0, p)); t.visible = p > 0.001; const len = (x1 - x0) * p; for (const m of [wtr, ...sp]) { m.scale.x = Math.max(0.01, len); m.position.x = x0 + len / 2; } t.userData.end = x0 + len; };
    P.trenches.push({ group: t, z, w, x0, x1, dig }); });
  // lakes: water spreading from the trenches until it joins into one sheet (y 0.14, above the trenches and the bog)
  const lakeM = new THREE.MeshStandardMaterial({ color: '#40706e', roughness: 0.1, metalness: 0.25, transparent: true, opacity: 0 });
  P.lake = new THREE.Mesh(new THREE.CircleGeometry(1, 64), lakeM); P.lake.rotation.x = -Math.PI / 2; P.lake.position.set(0, 0.14, 0); P.lake.name = 'lake'; P.lake.userData.ground = true; P.lake.visible = false; G.add(P.lake);
  // the water rises as it spreads (0.14 -> 0.5 m), over the trench banks: what it reaches is drowned (P.drowned tells the page what to sink)
  P.flood = k => { P.lake.visible = k > 0; const r = 4 + k * k * 95; P.lake.scale.set(r * 1.25, r, 1); P.lake.position.y = 0.14 + Math.min(1, k * 1.6) * 0.36; lakeM.opacity = Math.min(1, k * 3); lakeM.depthWrite = k > 0.34; P.lakeR = k > 0 ? r : 0; };
  P.drowned = (x, z, pad = 0) => P.lakeR > 0 && Math.hypot((x - P.lake.position.x) / (P.lakeR * 1.25), (z - P.lake.position.z) / P.lakeR) < 1 - pad / P.lakeR;
  P.show = on => { G.visible = on; };
  // the farm kitchen (shot 22), built far from the village so its light is its own: brick walls, a beamed ceiling, the hearth
  const R0 = new THREE.Group(); R0.position.set(900, 0, 0); R0.name = 'kitchen'; G.add(R0); P.room = R0; P.roomAt = [900, 0, 0];
  const brickM = std({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a4a36'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { g.fillStyle = `rgb(${120 + hash(r * 9 + c) * 40},${70 + hash(r + c * 3) * 20},${50 + hash(r * c) * 15})`; g.fillRect(c * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } }, [4, 3]) });
  const floorM = std({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6a5038'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * 32, w, 2); } }, [3, 3]) });
  const fl = box(6, 0.1, 5, floorM); fl.position.y = -0.05; fl.name = 'kitchen floor'; R0.add(fl);
  const wl = (w, h, d, x, y, z) => { const m = box(w, h, d, brickM); m.position.set(x, y, z); m.userData.solid = 'wall'; m.name = 'kitchen wall'; R0.add(m); return m; };
  wl(6, 3, 0.2, 0, 1.5, -2.6); wl(0.2, 3, 5, -3.1, 1.5, 0); wl(0.2, 3, 5, 3.1, 1.5, 0);
  const ceil = box(6.4, 0.1, 5.4, std({ color: '#4a3626' })); ceil.position.y = 3.05; R0.add(ceil); for (let i = 0; i < 4; i++) { const bm = box(0.18, 0.22, 5.2, std({ color: '#3a2a1e' })); bm.position.set(-2.2 + i * 1.5, 2.88, 0); R0.add(bm); }
  // the hearth: a brick surround and mantel, a fire of peat blocks that glows and flickers (P.fire(t))
  const hs = new THREE.Group(); hs.position.set(0, 0, -2.45); R0.add(hs); hs.name = 'hearth';
  for (const s of [1, -1]) { const j = box(0.4, 1.2, 0.5, brickM); j.position.set(s * 0.9, 0.6, 0.1); hs.add(j); } const mt = box(2.4, 0.18, 0.6, std({ color: '#5a3e28' })); mt.position.set(0, 1.3, 0.12); hs.add(mt);
  const back = box(1.4, 1.1, 0.06, std({ color: '#1e1612' })); back.position.set(0, 0.55, -0.1); hs.add(back);
  const embers = [], glowM = std({ color: '#3a1a0e', emissive: '#ff6a20', emissiveIntensity: 1.2, roughness: 1 });
  for (let i = 0; i < 9; i++) { const b = box(0.25, 0.12, 0.12, i % 3 ? glowM : std({ color: '#2a1a12', roughness: 1 })); b.position.set(-0.4 + (i % 3) * 0.32, 0.08 + Math.floor(i / 3) * 0.12, 0.1 + (hash(i) - 0.5) * 0.1); b.rotation.y = (hash(i + 4) - 0.5) * 0.6; hs.add(b); embers.push(b); }
  const flames = [...Array(5)].map((_, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb030' : '#ff7a20', transparent: true, opacity: 0.85, depthWrite: false })); f.position.set(-0.3 + i * 0.15, 0.55, 0.12); f.userData.air = true; hs.add(f); return f; });
  const fireL = new THREE.PointLight('#ff9a50', 6, 9, 1.6); fireL.position.set(0, 0.8, -1.6); R0.add(fireL);
  const lampL = new THREE.PointLight('#ffe0b0', 3, 10, 1.5); lampL.position.set(1.5, 2.5, 1); R0.add(lampL);
  P.fire = t => { flames.forEach((f, i) => { const n = Math.sin(t * 9 + i * 2.1) * 0.5 + Math.sin(t * 13.7 + i) * 0.3; f.scale.set(1, 0.8 + n * 0.35, 1); f.position.y = 0.45 + n * 0.04; });
    glowM.emissiveIntensity = 1.1 + Math.sin(t * 7) * 0.2 + Math.sin(t * 17) * 0.1; fireL.intensity = 6 + Math.sin(t * 8) * 1.2 + Math.sin(t * 19) * 0.6; };
  // a table, a bench, a kettle hanging over the fire
  const tb = box(1.6, 0.06, 0.8, std({ color: '#7a5a3a' })); tb.position.set(1.6, 0.75, 0.6); R0.add(tb); for (const [x, z] of [[0.95, 0.3], [2.25, 0.3], [0.95, 0.9], [2.25, 0.9]]) { const l = box(0.06, 0.72, 0.06, std({ color: '#5a3e28' })); l.position.set(x, 0.36, z); R0.add(l); }
  const ket = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), std({ color: '#2a2a2a', metalness: 0.5, roughness: 0.4 })); ket.scale.y = 0.8; ket.position.set(0, 0.95, -2.3); R0.add(ket); P.kettle = [900, 1.1, -2.3];
  const win = windowMesh(0.9, 1.1); win.position.set(-3.0, 1.6, 0.5); win.rotation.y = Math.PI / 2; R0.add(win);
  sh(R0);
  return P;
}
