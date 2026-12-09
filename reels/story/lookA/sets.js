// sets.js: One Bad Day's smaller look A sets, each built at its own place in the one world (a shot changes set by moving the
// camera there): the police office at dusk, and the town's lights far down the valley.
//   const P = await policeA(ST.S, mk);  P.at (the set's origin), P.set(t)
//   townLights(ST.S)
import * as THREE from 'three';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const box = (p, mat, x0, y0, z0, x1, y1, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const glowTex = (() => { let t; return () => t || (t = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })()); })();

// The town far down the valley at dusk: warm window lights through the haze, a dark valley floor under them.
export function townLights(S, { at = new THREE.Vector3(420, -38, 40), n = 260 } = {}) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1400, 900), M('#1a2230', { roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(300, -.5, 0); g.add(floor);
  const mat = new THREE.SpriteMaterial({ map: glowTex(), color: '#ffc27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let k = 0; k < n; k++) { const sp = new THREE.Sprite(mat); const r = rnd(), a = (rnd() - .5) * 1.4; sp.position.set(Math.cos(a) * r * 260, .5 + rnd() * 2, Math.sin(a) * r * 260); const s = 1.2 + rnd() * 2.2; sp.scale.set(s, s, 1); g.add(sp); }
  return g;
}

// The police office in Narvik at dusk: the window on the mountains behind him, a desk lamp, the phone at his ear.
export async function policeA(S, mk, at = new THREE.Vector3(600, 0, 0)) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g);
  const wall = M('#5d5a52', { roughness: .95 }), W = 4.4, D = 3.6, H = 2.7, wx0 = -1.5, wx1 = .9, wy0 = .95, wy1 = 2.15;   // the window opening in the back wall
  box(g, M('#3b3027', { roughness: .7 }), -W / 2, -.05, -D / 2, W / 2, 0, D / 2);                                            // floor
  box(g, wall, -W / 2, 0, -D / 2 - .12, wx0, H, -D / 2); box(g, wall, wx1, 0, -D / 2 - .12, W / 2, H, -D / 2);                  // back wall around the window
  box(g, wall, wx0, 0, -D / 2 - .12, wx1, wy0, -D / 2); box(g, wall, wx0, wy1, -D / 2 - .12, wx1, H, -D / 2);
  box(g, wall, -W / 2 - .12, 0, -D / 2, -W / 2, H, D / 2); box(g, wall, W / 2, 0, -D / 2, W / 2 + .12, H, D / 2); box(g, M('#6b675e'), -W / 2, H, -D / 2, W / 2, H + .1, D / 2);
  const frame = M('#2a2724'); box(g, frame, wx0, wy0 - .06, -D / 2 - .14, wx1, wy0, -D / 2 + .04); box(g, frame, (wx0 + wx1) / 2 - .03, wy0, -D / 2 - .1, (wx0 + wx1) / 2 + .03, wy1, -D / 2 - .04);
  box(g, frame, wx0, (wy0 + wy1) / 2 - .02, -D / 2 - .1, wx1, (wy0 + wy1) / 2 + .02, -D / 2 - .04);
  // outside: the mountains across the fjord as dark ridges in the haze, a few lights at their foot
  const ridge = (dist, h, col, seed) => { const sh = new THREE.Shape(); sh.moveTo(-400, -60); for (let k = 0; k <= 40; k++) { const x = -400 + k * 20; sh.lineTo(x, h * (.55 + .45 * Math.sin(k * .7 + seed) * Math.cos(k * .23 + seed * 2))); } sh.lineTo(400, -60);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col })); m.position.set(-.3, -5, -dist); m.material.fog = false; g.add(m); };
  ridge(900, 160, '#2b3a4d', 1); ridge(500, 90, '#1d2836', 3);
  const lm = new THREE.SpriteMaterial({ map: glowTex(), color: '#ffc27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let k = 0; k < 40; k++) { const sp = new THREE.Sprite(lm); sp.position.set(-120 + rnd() * 240, -4 + rnd() * 6, -480 + rnd() * 30); sp.scale.setScalar(1.5 + rnd() * 2); g.add(sp); }
  // a wall clock beside the window: its hands are set from the time of evening (minutes past midnight)
  const face = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e9e4d6'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill();
    x.strokeStyle = '#222'; x.lineWidth = 8; x.stroke(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; x.lineWidth = k % 3 ? 4 : 9; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const clock = new THREE.Group(); clock.position.set(1.45, 1.95, -D / 2 + .03); g.add(clock);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.17, 40), new THREE.MeshStandardMaterial({ map: face, roughness: .6 })); clock.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.172, .012, 8, 40), M('#2a2724', { metalness: .4 })); clock.add(rim);
  const hand = (len, w) => { const h = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .006), new THREE.MeshBasicMaterial({ color: '#151515' })); m.position.y = len / 2 - .015; h.add(m); h.position.z = .01; clock.add(h); return h; };
  const hourH = hand(.09, .012), minH = hand(.135, .008);
  const setClock = mins => { minH.rotation.z = -(mins % 60) / 60 * Math.PI * 2; hourH.rotation.z = -((mins / 60) % 12) / 12 * Math.PI * 2; };
  // the desk, the lamp, the radio, papers
  const wood = M('#4a3626', { roughness: .6 }); box(g, wood, -1.0, .72, -1.25, .9, .77, -.45); for (const [x, z] of [[-.95, -1.2], [.85, -1.2], [-.95, -.5], [.85, -.5]]) box(g, wood, x - .03, 0, z - .03, x + .03, .72, z + .03);
  box(g, M('#2c3036', { metalness: .3, roughness: .5 }), -.85, .77, -1.15, -.4, 1.02, -.95);                   // radio set
  box(g, M('#d9d2bf'), .1, .77, -1.0, .42, .78, -.78); box(g, M('#cfc8b4'), .2, .78, -.95, .5, .785, -.72);     // papers
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.05, .12, .14, 20, 1, true), M('#6b5a3a', { side: THREE.DoubleSide, metalness: .4, roughness: .5 })); shade.position.set(.62, 1.18, -1.05); g.add(shade);
  box(g, M('#222'), .6, .77, -1.07, .64, 1.12, -1.03);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe2b0' })); bulb.position.set(.62, 1.12, -1.05); g.add(bulb);
  const lamp = new THREE.PointLight('#ffb36b', 5, 6, 1.4); lamp.position.set(.62, 1.1, -1.05); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); g.add(lamp);
  const chair = M('#1d1f22'); box(g, chair, -.25, .42, -.2, .25, .47, .25); box(g, chair, -.25, .47, .22, .25, .82, .27); box(g, chair, -.02, 0, -.02, .02, .42, .02);
  // the officer, seated, side on to the window, the handset to his ear
  const P = mk({ jacket: '#1f2733', trousers: '#15181d', hat: null }); g.add(P.group); P.group.position.set(0, 0, .05); P.group.rotation.y = Math.PI - .25;
  const phone = new THREE.Group(); g.add(phone); box(phone, M('#151515', { roughness: .4 }), -.025, -.1, -.02, .025, .1, .02);
  const POSE = (t) => ({ LeftUpLeg: [1.5, 0, .08], RightUpLeg: [1.5, 0, -.08], LeftLeg: [-1.45, 0, 0], RightLeg: [-1.45, 0, 0], Spine: [.12 + .02 * Math.sin(t * .9), 0, 0], Spine1: [.08, 0, 0],
    Neck: [.05, 0, 0], Head: [.18, -.15 + .05 * Math.sin(t * .4), .08] });
  const set = (t, mins = 18 * 60 + 27) => { setClock(mins); P.pose(POSE(t)); P.group.updateMatrixWorld(true);
    const head = P.bone('Head').getWorldPosition(new THREE.Vector3()), side = new THREE.Vector3(-1, 0, 0).applyQuaternion(P.group.quaternion);   // his right
    const ear = head.clone().addScaledVector(side, .1).add(new THREE.Vector3(0, -.02, 0)); P.reach('Right', ear, new THREE.Vector3(0, -1, 0).addScaledVector(side, .6));
    const pen = new THREE.Vector3(.25, .8, -.86).add(at); P.reach('Left', pen, new THREE.Vector3(0, -1, 0).addScaledVector(side, -.6));
    const hand = P.bone('RightHand').getWorldPosition(new THREE.Vector3()); phone.position.copy(hand).sub(at).addScaledVector(side, .02); phone.lookAt(head); };
  set(0);
  return { group: g, at, set, P, clock: new THREE.Vector3(1.45, 1.95, -D / 2 + .03).add(at), eye: new THREE.Vector3(0, 1.1, -.3).add(at) };
}

// The helicopter cabin in flight, at dusk: a stretcher down the left side, Anna on it, one crewman doing compressions from the aisle,
// one at her head squeezing the oxygen bag, the defibrillator on the floor with its trace on the screen. Windows glow with the low sun.
//   const C = await cabinA(ST.S, mk);  C.set(t, { cpr, bag, shock, flat })   C.screen, C.chest(), C.head(), C.at
export async function cabinA(S, mk, at = new THREE.Vector3(-600, 300, 0)) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g);
  const W = 2.0, L = 4.6, Hh = 1.75, wall = M('#3c413d', { roughness: .9 }), trim = M('#26292b', { roughness: .7 });
  box(g, M('#24272a', { roughness: .85 }), -W / 2, -.06, -L / 2, W / 2, 0, L / 2);                                                   // floor
  for (let k = 0; k < 14; k++) box(g, M('#1c1e20'), -W / 2, 0, -L / 2 + .15 + k * .32, W / 2, .006, -L / 2 + .17 + k * .32);           // floor ribs
  box(g, wall, -W / 2, Hh, -L / 2, W / 2, Hh + .06, L / 2); box(g, wall, -W / 2, 0, -L / 2 - .06, W / 2, Hh, -L / 2); box(g, trim, -W / 2, 0, L / 2, W / 2, Hh, L / 2 + .06);
  // side walls with three windows each: the opening shows a sky panel (the dusk outside, drawn without fog)
  const skyTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#5d7896'); gr.addColorStop(.55, '#c99a78'); gr.addColorStop(.7, '#f0b070'); gr.addColorStop(.74, '#3a4352'); gr.addColorStop(1, '#232a35'); x.fillStyle = gr; x.fillRect(0, 0, 8, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const winZ = [-1.3, 0, 1.3], wy0 = .95, wy1 = 1.45, ww = .26;
  [-1, 1].forEach(sd => { const x0 = sd * W / 2, x1 = x0 + sd * .06, lo = Math.min(x0, x1), hi = Math.max(x0, x1);
    let z = -L / 2; winZ.forEach(wz => { box(g, wall, lo, 0, z, hi, Hh, wz - ww); box(g, wall, lo, 0, wz - ww, hi, wy0, wz + ww); box(g, wall, lo, wy1, wz - ww, hi, Hh, wz + ww); z = wz + ww; }); box(g, wall, lo, 0, z, hi, Hh, L / 2);
    winZ.forEach(wz => { const p = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2, wy1 - wy0), new THREE.MeshBasicMaterial({ map: skyTex, fog: false })); p.position.set(x1 + sd * .01, (wy0 + wy1) / 2, wz); p.rotation.y = -sd * Math.PI / 2; g.add(p);
      const glow = new THREE.PointLight('#ffb070', 1.2, 2.2, 1.6); glow.position.set(x0 - sd * .25, (wy0 + wy1) / 2, wz); g.add(glow); }); });
  // a dim cold light overhead, cables and a grab rail along the roof
  const roofL = new THREE.PointLight('#a9bdd0', 1.0, 5, 1.2); roofL.position.set(.2, Hh - .15, .2); g.add(roofL);
  box(g, trim, -.05, Hh - .08, -L / 2, .05, Hh - .04, L / 2); box(g, M('#555a5e', { metalness: .6, roughness: .4 }), .55, Hh - .25, -1.6, .57, Hh - .23, 1.6);
  // the stretcher: a frame on short legs along the left side, a pad on it
  const SX = -.42; box(g, M('#9aa0a6', { metalness: .6, roughness: .4 }), SX - .3, .28, -1.05, SX + .3, .31, 1.05); box(g, M('#2b4a6a', { roughness: .7 }), SX - .27, .31, -1.0, SX + .27, .37, 1.0);
  for (const [x, z] of [[SX - .27, -1.0], [SX + .27, -1.0], [SX - .27, 1.0], [SX + .27, 1.0]]) box(g, M('#9aa0a6', { metalness: .6 }), x - .015, 0, z - .015, x + .015, .28, z + .015);
  // Anna on the stretcher, on her back, head forward (+z); her left side toward the wall
  const anna = mk({ jacket: '#4a2c2c', trousers: '#2a3a2e', hat: null }); g.add(anna.group);
  const AP = { LeftArm: [1.35, 0, .1], RightArm: [1.35, 0, -.1], LeftForeArm: [0, 0, .15], RightForeArm: [0, 0, -.15], Neck: [0, .08, 0], Head: [-.1, .2, 0], LeftFoot: [-.5, 0, 0], RightFoot: [-.5, 0, 0] };
  anna.group.rotation.set(-Math.PI / 2, Math.PI, 0, 'YXZ'); anna.group.position.set(0, 0, 0); anna.pose(AP); g.updateMatrixWorld(true);
  const lift = at.y - new THREE.Box3().setFromObject(anna.group, true).min.y + .02 + .37;   // her back on the pad (top at .37), the cloth puffed 2 cm
  // the crew: flight suits, white helmets
  const crew = [mk({ jacket: '#3d4636', trousers: '#353d30', hat: '#2f3336' }), mk({ jacket: '#3d4636', trousers: '#353d30', hat: '#2f3336' })]; crew.forEach(P => g.add(P.group));
  const KN = (lean, head) => ({ LeftUpLeg: [.25, 0, .06], RightUpLeg: [.25, 0, -.06], LeftLeg: [-1.65, 0, 0], RightLeg: [-1.65, 0, 0], LeftFoot: [.6, 0, 0], RightFoot: [.6, 0, 0],
    Spine: [.36 + lean, 0, 0], Spine1: [.14 + lean * .3, 0, 0], Spine2: [.06, 0, 0], Neck: [.05, 0, 0], Head: [head, 0, 0] });
  // the oxygen bag at her head, and the defibrillator on the floor in the aisle, its screen tilted up toward the crew
  const bag = new THREE.Group(); g.add(bag); const bagB = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), M('#3b6ea8', { roughness: .5 })); bagB.scale.set(1, 1, 1.9); bag.add(bagB);
  const mask = new THREE.Mesh(new THREE.ConeGeometry(.055, .07, 16, 1, true), M('#cfd6da', { roughness: .3, transparent: true, opacity: .8, side: THREE.DoubleSide })); mask.rotation.x = Math.PI / 2; mask.position.z = -.17; bag.add(mask);
  const defib = new THREE.Group(); defib.position.set(.12, 0, -.8); defib.rotation.y = .55; g.add(defib);   // in the aisle by her legs, the screen toward the front and the aisle
  box(defib, M('#8a7a2a', { roughness: .55 }), -.17, 0, -.12, .17, .2, .12); box(defib, M('#1a1a1a'), -.17, .2, -.12, .17, .23, .12);
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 160; const scx = sc.getContext('2d'), scT = new THREE.CanvasTexture(sc); scT.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.2, .125), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false })); screen.position.set(0, .2 + .065, .121); screen.rotation.x = -.35; defib.add(screen);
  // a monitor's green glow on the crew's hands and faces
  const scL = new THREE.PointLight('#5dff9a', .5, 1.4, 1.5); scL.position.set(0, .4, .3); defib.add(scL);
  // the trace: flat, with the small bumps compressions make; a white flash at the shock
  const drawTrace = (t, cpr, flash) => { scx.fillStyle = flash > 0 ? `rgba(230,255,240,${.9 * flash})` : '#04100a'; scx.fillRect(0, 0, 256, 160); if (flash > .5) { scT.needsUpdate = true; return; }
    scx.fillStyle = '#0d2a18'; for (let x = 16; x < 256; x += 32) for (let y = 16; y < 160; y += 32) scx.fillRect(x, y, 2, 2);   // a faint dot grid
    scx.shadowColor = '#59ff95'; scx.shadowBlur = 8;
    scx.strokeStyle = '#59ff95'; scx.lineWidth = 3; scx.beginPath(); for (let x = 0; x <= 236; x += 2) { const tt = t - (236 - x) / 236 * 3; const v = cpr ? 18 * Math.max(0, Math.sin(tt * 1.8 * Math.PI * 2)) ** 3 : 0;
      const y = 92 - v + 1.2 * Math.sin(x * .9 + t * 3); x ? scx.lineTo(x + 10, y) : scx.moveTo(x + 10, y); } scx.stroke(); scx.shadowBlur = 0; scT.needsUpdate = true; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Wp = (P, n) => P.bone(n).getWorldPosition(new THREE.Vector3());
  const set = (t, { cpr = 1, bagOn = 1, shock = -1 } = {}) => {
    const jolt = shock >= 0 && shock < .35 ? Math.sin(shock / .35 * Math.PI) : 0;
    anna.group.position.set(SX, lift, -.85); anna.pose({ ...AP, Spine: [-.15 * jolt, 0, 0] }); g.updateMatrixWorld(true); anna.restArms(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0));
    g.updateMatrixWorld(true); const chest = Wp(anna, 'Spine2'), head = Wp(anna, 'Head');
    const c = cpr && shock < 0 ? Math.max(0, Math.sin(t * 1.8 * Math.PI * 2)) : 0, P = crew[0];
    P.group.position.set(SX + .62, -.42 + .0, chest.z - at.z); P.group.rotation.set(0, -Math.PI / 2, 0); P.pose(KN(shock >= 0 ? .15 : .55 + .1 * c, .45)); g.updateMatrixWorld(true);
    if (shock >= 0) { P.reach('Left', V(chest.x + .7, at.y + .35, chest.z + .2), V(0, -1, 0)); P.reach('Right', V(chest.x + .72, at.y + .4, chest.z - .2), V(0, -1, 0)); }
    else { const top = chest.y + .14 - .045 * c; P.reach('Left', V(chest.x + .02, top, chest.z + .03), V(0, -.2, 1)); P.reach('Right', V(chest.x + .02, top + .02, chest.z - .03), V(0, -.2, -1)); }
    const Q = crew[1]; Q.group.position.set(SX + .1, -.42, head.z - at.z + .55); Q.group.rotation.set(0, Math.PI, 0); Q.pose(KN(.55, .55)); g.updateMatrixWorld(true);
    const sq = bagOn ? Math.max(0, Math.sin(t * .5 * Math.PI * 2)) : 0; bag.position.set(head.x - at.x, head.y - at.y + .16, head.z - at.z + .12); bag.rotation.set(-.5, 0, 0); bagB.scale.set(1 - .25 * sq, 1 - .25 * sq, 1.9);
    g.updateMatrixWorld(true); const bw = bag.getWorldPosition(new THREE.Vector3()); Q.reach('Right', bw.clone().add(V(-.05, .05, .02)), V(-1, -.3, 0)); Q.reach('Left', head.clone().add(V(.08, .05, -.02)), V(1, -.3, 0));
    drawTrace(t, !!c, shock >= 0 && shock < .25 ? 1 - shock / .25 : 0); scL.intensity = .5 + (shock >= 0 && shock < .25 ? 4 * (1 - shock / .25) : 0); };
  set(0);
  return { group: g, at, set, anna, crew, screen: () => screen.getWorldPosition(new THREE.Vector3()), screenN: () => new THREE.Vector3(0, Math.sin(.35), Math.cos(.35)).applyQuaternion(screen.parent.getWorldQuaternion(new THREE.Quaternion())), chest: () => Wp(anna, 'Spine2'), head: () => Wp(anna, 'Head') };
}

// a canvas-backed screen texture: draw(ctx, w, h) each frame, then .up()
const screenTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, x: c.getContext('2d'), t, up: () => { t.needsUpdate = true; } }; };
// an analogue wall clock facing +z; returns the group and set(mins after midnight)
const wallClock = (parent, pos, R = .17) => { const k = new THREE.Group(); k.position.copy(pos); parent.add(k);
  const f = screenTex(256, 256), x = f.x; x.fillStyle = '#e9e4d6'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 8; x.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.lineWidth = i % 3 ? 4 : 9; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); x.stroke(); } f.up();
  k.add(new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshStandardMaterial({ map: f.t, roughness: .6 }))); k.add(new THREE.Mesh(new THREE.TorusGeometry(R * 1.01, .012, 8, 40), M('#2a2724', { metalness: .4 })));
  const hand = (len, w) => { const h = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .006), new THREE.MeshBasicMaterial({ color: '#151515' })); m.position.y = len / 2 - .015; h.add(m); h.position.z = .01; k.add(h); return h; };
  const hh = hand(R * .53, .012), mh = hand(R * .8, .008);
  return { group: k, set: mins => { mh.rotation.z = -(mins % 60) / 60 * Math.PI * 2; hh.rotation.z = -((mins / 60) % 12) / 12 * Math.PI * 2; } }; };

// The University Hospital of North Norway, Tromsø (no names or marks on it): outside, the helicopter pad in front of a long lit block
// in the low evening sun; inside, the operating room, dark but for the lamp over the table, the door to the bright corridor behind.
//   const HS = await hospitalA(ST.S, mk);  HS.out (the pad's centre), HS.set(t, o)   o: { mins, temp, beatFrom, team, gilbert, flow }
export async function hospitalA(S, mk, at = new THREE.Vector3(1200, 0, 0)) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g);
  // ---- outside
  const snow = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), M('#c3ccd6', { roughness: 1 })); snow.rotation.x = -Math.PI / 2; snow.receiveShadow = true; g.add(snow);
  const winTex = (cols, rows, seed) => { const f = screenTex(cols * 16, rows * 24), x = f.x; let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#2a2f37'; x.fillRect(0, 0, cols * 16, rows * 24); for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const v = r(); x.fillStyle = v < .35 ? '#3a404a' : v < .8 ? '#ffd9a0' : '#d8ecff'; x.fillRect(i * 16 + 3, j * 24 + 5, 10, 13); }
    f.up(); return f.t; };
  const block = (w, h, d, x, z, seed) => { const t = winTex(Math.round(w / 2.2), Math.round(h / 3.4), seed), side = M('#4a505a', { roughness: .9 }), front = new THREE.MeshStandardMaterial({ color: '#ffffff', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .9, roughness: .6 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, M('#3a3f47'), side, front, side]); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; g.add(m); };
  block(80, 24, 18, 10, -70, 5); block(34, 40, 20, -42, -64, 9); block(40, 16, 16, 62, -58, 13);
  const PAD = new THREE.Vector3(0, 0, -24);
  const pad = new THREE.Mesh(new THREE.CircleGeometry(11, 48), M('#2a2d31', { roughness: .7 })); pad.rotation.x = -Math.PI / 2; pad.position.set(PAD.x, .03, PAD.z); pad.receiveShadow = true; g.add(pad);
  const white = new THREE.MeshBasicMaterial({ color: '#d9dde0' }), ring = new THREE.Mesh(new THREE.RingGeometry(8.6, 9.1, 64), white); ring.rotation.x = -Math.PI / 2; ring.position.set(PAD.x, .04, PAD.z); g.add(ring);
  [[-1.5, 0, .5, 5.5], [1.5, 0, .5, 5.5], [0, 0, 3, .5]].forEach(([x, z, w, d]) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, d), white); b.rotation.x = -Math.PI / 2; b.position.set(PAD.x + x, .045, PAD.z + z); g.add(b); });   // the H
  const lm = new THREE.SpriteMaterial({ map: glowTex(), color: '#9dffb0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, sp = new THREE.Sprite(lm); sp.position.set(PAD.x + Math.cos(a) * 11.3, .25, PAD.z + Math.sin(a) * 11.3); sp.scale.setScalar(.9); g.add(sp); }
  // ---- the operating room, 150 m in front of the block (far enough that the fog hides each from the other)
  const OR = new THREE.Group(); OR.position.set(0, 0, 150); g.add(OR); const ORw = new THREE.Vector3(0, 0, 150).add(at);
  const Wd = 7, Dp = 7, Hh = 3.1, wall = M('#3f4b50', { roughness: .9 }), dx0 = -2.6, dx1 = -1.0, dy1 = 2.25;   // the door in the back wall
  box(OR, M('#323b40', { roughness: .55 }), -Wd / 2, -.05, -Dp / 2, Wd / 2, 0, Dp / 2); box(OR, M('#2c3438'), -Wd / 2, Hh, -Dp / 2, Wd / 2, Hh + .1, Dp / 2);
  box(OR, wall, -Wd / 2, 0, -Dp / 2 - .12, dx0, Hh, -Dp / 2); box(OR, wall, dx1, 0, -Dp / 2 - .12, Wd / 2, Hh, -Dp / 2); box(OR, wall, dx0, dy1, -Dp / 2 - .12, dx1, Hh, -Dp / 2);
  box(OR, wall, -Wd / 2 - .12, 0, -Dp / 2, -Wd / 2, Hh, Dp / 2); box(OR, wall, Wd / 2, 0, -Dp / 2, Wd / 2 + .12, Hh, Dp / 2); box(OR, wall, -Wd / 2, 0, Dp / 2, Wd / 2, Hh, Dp / 2 + .12);
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(dx1 - dx0 + .4, dy1 + .2), new THREE.MeshBasicMaterial({ color: '#dfe9ec' })); hall.position.set((dx0 + dx1) / 2, dy1 / 2, -Dp / 2 - 1.2); OR.add(hall);
  box(OR, M('#d0d8da', { roughness: .8 }), dx0 - .2, 0, -Dp / 2 - 1.3, dx0, Hh, -Dp / 2 - .12); box(OR, M('#d0d8da', { roughness: .8 }), dx1, 0, -Dp / 2 - 1.3, dx1 + .2, Hh, -Dp / 2 - .12);
  const hallL = new THREE.PointLight('#e8f2f4', 6, 7, 1.2); hallL.position.set((dx0 + dx1) / 2, 2, -Dp / 2 - .7); OR.add(hallL);
  // the table, the lamp over it
  const TY = .9; box(OR, M('#5d666b', { metalness: .5, roughness: .4 }), -.12, 0, -.12, .12, TY - .08, .12); box(OR, M('#262b2e', { roughness: .6 }), -1.05, TY - .08, -.28, 1.05, TY, .28);
  const lampG = new THREE.Group(); lampG.position.set(0, 2.25, .05); OR.add(lampG); box(lampG, M('#9aa3a8', { metalness: .6, roughness: .35 }), -.02, .05, -.02, .02, .85, .02);
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, .12, 32), M('#b7c0c4', { metalness: .5, roughness: .3 })); lampG.add(dome);
  const face = new THREE.Mesh(new THREE.CircleGeometry(.33, 32), new THREE.MeshBasicMaterial({ color: '#fbfdff' })); face.rotation.x = Math.PI / 2; face.position.y = -.061; lampG.add(face);
  const spot = new THREE.SpotLight('#f4f8ff', 9, 6, .5, .6, 1.2); spot.position.set(0, 2.15, .05); spot.target.position.set(0, 0, 0); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); OR.add(spot, spot.target);
  // Anna on the table, on her back, head toward -x, a sheet over her from the chest down
  const anna = mk({ jacket: '#5d686d', trousers: '#5d686d', hat: null }); OR.add(anna.group);
  const AP = { LeftArm: [1.3, 0, .15], RightArm: [1.3, 0, -.15], LeftForeArm: [0, 0, .1], RightForeArm: [0, 0, -.1], Head: [-.1, 0, 0], LeftFoot: [-.5, 0, 0], RightFoot: [-.5, 0, 0] };
  anna.group.rotation.set(-Math.PI / 2, Math.PI / 2, 0, 'YXZ'); anna.group.position.set(0, 0, 0); anna.pose(AP); g.updateMatrixWorld(true);
  const lift = ORw.y - new THREE.Box3().setFromObject(anna.group, true).min.y + .02 + TY; anna.group.position.set(.88, lift, 0);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.5, .14, .66, 12, 1, 4), M('#7ea2ad', { roughness: .95 })); { const p = sheet.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (p.getY(i) > 0) p.setY(i, p.getY(i) - 6 * (Math.abs(z) - .2) ** 2 * (Math.abs(z) > .2)); } sheet.geometry.computeVertexNormals(); }
  sheet.position.set(.38, TY + .17, 0); sheet.castShadow = sheet.receiveShadow = true; OR.add(sheet);
  // the heart-lung machine at the foot of the table: a cart, four roller pumps turning, the reservoir, the heater's read-out, the lines to her
  const HLM = new THREE.Group(); HLM.position.set(1.65, 0, -1.05); HLM.rotation.y = -.5; OR.add(HLM);
  box(HLM, M('#c9cfd2', { roughness: .5 }), -.55, .12, -.32, .55, .78, .32); box(HLM, M('#2a2e31'), -.55, 0, -.3, .55, .12, .3);
  const rollers = [-.39, -.13, .13, .39].map(x => { const h = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .07, 28), M('#8b9398', { metalness: .6, roughness: .3 })); h.position.set(x, .815, .02); HLM.add(h);
    const r = new THREE.Group(); r.position.set(x, .86, .02); HLM.add(r); box(r, M('#d9dde0', { metalness: .5 }), -.1, 0, -.015, .1, .03, .015); return r; });
  const poleM = M('#9aa3a8', { metalness: .6, roughness: .35 }); box(HLM, poleM, .48, .78, -.2, .51, 1.75, -.17);
  const res = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .3, 24), new THREE.MeshStandardMaterial({ color: '#e6eef2', transparent: true, opacity: .35, roughness: .1 })); res.position.set(.36, 1.45, -.18); HLM.add(res);
  const blood = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .17, 24), M('#6d0c10', { roughness: .25, emissive: '#2a0304' })); blood.position.set(.36, 1.385, -.18); HLM.add(blood);
  const heat = screenTex(256, 128); const heatS = new THREE.Mesh(new THREE.PlaneGeometry(.26, .13), new THREE.MeshBasicMaterial({ map: heat.t, toneMapped: false })); heatS.position.set(-.2, .55, .325); HLM.add(heatS);
  const stripe = (() => { const f = screenTex(64, 8), x = f.x; x.fillStyle = '#5a0a0d'; x.fillRect(0, 0, 64, 8); x.fillStyle = '#8f1418'; x.fillRect(0, 0, 22, 8); f.up(); f.t.wrapS = f.t.wrapT = THREE.RepeatWrapping; f.t.repeat.set(40, 1); return f.t; })();
  const lineM = new THREE.MeshStandardMaterial({ map: stripe, roughness: .2, emissive: '#250304' }); g.updateMatrixWorld(true);
  const groin = new THREE.Vector3(.05, TY + .12, .18);
  const lineTo = (a, k) => { const A = HLM.localToWorld(a.clone()).sub(ORw), mid = A.clone().lerp(groin, .5).add(new THREE.Vector3(0, -.35, .15 + k * .1)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A, mid, groin.clone().add(new THREE.Vector3(.05 * k, 0, 0))]), 48, .009, 8), lineM); m.castShadow = true; OR.add(m); };
  lineTo(new THREE.Vector3(-.39, .86, .1), 0); lineTo(new THREE.Vector3(-.13, .86, .1), 1);
  // the monitor on its boom by her head: the trace, and the rate
  const mon = screenTex(512, 288); const monG = new THREE.Group(); monG.position.set(-1.2, 1.85, -.75); monG.rotation.y = .55; OR.add(monG);
  box(monG, M('#22272a', { roughness: .5 }), -.3, -.19, -.04, .3, .19, 0); box(monG, poleM, -.02, .19, -.03, .02, Hh - 1.85, -.01);
  const monS = new THREE.Mesh(new THREE.PlaneGeometry(.56, .315), new THREE.MeshBasicMaterial({ map: mon.t, toneMapped: false })); monS.position.z = .002; monG.add(monS);
  const monL = new THREE.PointLight('#7dffb0', .6, 1.6, 1.5); monL.position.set(0, 0, .3); monG.add(monL);
  const clock = wallClock(OR, new THREE.Vector3(1.9, 2.35, -Dp / 2 + .03), .2);
  // the team in scrubs: places around the table, and Gilbert
  const scrub = ['#2f5d66', '#355f6a', '#2b5560', '#3a6470', '#2f5d66', '#31596a', '#2d5a63'];
  const team = scrub.map(c => { const P = mk({ jacket: c, trousers: c, hat: c, puff: .012 }); OR.add(P.group); return P; });
  const FOOT = (() => { const P = team[0]; P.group.position.set(0, 0, 0); P.group.rotation.set(0, 0, 0); P.pose({}); return P.bone('LeftFoot').getWorldPosition(new THREE.Vector3()).y - ORw.y; })();
  const stand = (P, x, z, yaw, pose) => { P.group.visible = true; P.group.position.set(x, 0, z); P.group.rotation.set(0, yaw, 0); P.pose(pose); const f = Math.min(P.bone('LeftFoot').getWorldPosition(new THREE.Vector3()).y, P.bone('RightFoot').getWorldPosition(new THREE.Vector3()).y) - ORw.y; P.group.position.y = FOOT - f; P.group.updateMatrixWorld(true); };
  const atTable = (P, x, z, t, k) => { const yaw = Math.atan2(-x * .15, -z); stand(P, x, z, yaw, { Spine: [.28 + .03 * Math.sin(t * .7 + k), 0, 0], Spine1: [.1, 0, 0], Head: [.35, .1 * Math.sin(t * .4 + k), 0] });
    const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), L = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), base = new THREE.Vector3(x, TY + .14, z).add(ORw).addScaledVector(f, Math.abs(z) - .3);
    P.reach('Left', base.clone().addScaledVector(L, .16 + .03 * Math.sin(t * 1.3 + k)), new THREE.Vector3(0, -1, 0).addScaledVector(L, .6)); P.reach('Right', base.clone().addScaledVector(L, -.16), new THREE.Vector3(0, -1, 0).addScaledVector(L, -.6)); };
  const PLACES = [[[-.4, .72], [.45, .72], [-.1, -.72], [-1.55, .1], [1.25, -1.55]], [[.1, .72], [-.6, -.72], [.5, -.72], [-1.55, -.2], [1.4, -1.6]], [[-.6, .72], [.3, .72], [-.2, -.72], [-1.6, .2], [1.2, -1.5]]];
  let beatsT = []; const ecg = p => p < .04 ? 0 : p < .08 ? .12 * Math.sin((p - .04) / .04 * Math.PI) : p < .12 ? 0 : p < .135 ? -.12 : p < .16 ? 1 : p < .18 ? -.25 : p < .3 ? 0 : p < .42 ? .22 * Math.sin((p - .3) / .12 * Math.PI) : 0;
  const set = (t, { mins = 21 * 60 + 10, temp = null, beatFrom = Infinity, team: cfg = 0, gilbert = false, flow = 0, bpm = 46, empty = false, noPerf = false } = {}) => {
    anna.group.visible = sheet.visible = !empty; anna.pose(AP); anna.group.updateMatrixWorld(true); anna.restArms(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0));
    clock.set(mins); rollers.forEach((r, i) => { r.rotation.y = flow * t * (i % 2 ? 2.2 : 2.6); }); stripe.offset.x = -flow * t * 1.5;
    team.forEach(P => { P.group.visible = false; });
    if (gilbert === 'table') atTable(team[6], -.35, -.72, t, 6);
    else if (gilbert) { const P = team[6]; stand(P, (dx0 + dx1) / 2, -Dp / 2 - .25, 0, { LeftArm: [1.3, 0, .1], RightArm: [1.3, 0, -.1], LeftForeArm: [0, 0, .15], RightForeArm: [0, 0, -.15], Head: [.12, 0, 0], Spine: [.02, 0, 0] }); }
    if (cfg >= 0) PLACES[cfg % 3].forEach(([x, z], k) => { if (k === 4 && noPerf) return; if (k === 4) stand(team[k], x, z, -.9, { Spine: [.12, 0, 0], Head: [.4, 0, 0], LeftArm: [1.1, 0, .5], RightArm: [1.1, 0, -.5], LeftForeArm: [0, 0, .6], RightForeArm: [0, 0, -.6] }); else atTable(team[k], x, z, t, k); });
    // the heater's read-out
    const hx = heat.x; hx.fillStyle = '#07100c'; hx.fillRect(0, 0, 256, 128); if (temp !== null) { hx.fillStyle = '#ffb86b'; hx.font = '700 64px sans-serif'; hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillText(`${temp.toFixed(1)}°C`, 128, 66); } heat.up();
    // the monitor: a sweeping trace, flat until beatFrom (film seconds), then beats; the rate in the corner
    const mx = mon.x; mx.fillStyle = '#030806'; mx.fillRect(0, 0, 512, 288); mx.shadowColor = '#59ff95'; mx.shadowBlur = 10; mx.strokeStyle = '#59ff95'; mx.lineWidth = 4; mx.beginPath();
    for (let x = 0; x <= 400; x += 2) { const tt = t - (400 - x) / 400 * 4; let v = 0; if (tt >= beatFrom) { const p = ((tt - beatFrom) * bpm / 60) % 1; v = ecg(p); } const y = 150 - v * 90 + 1.5 * Math.sin(x * .7 + t * 2); x ? mx.lineTo(x + 20, y) : mx.moveTo(x + 20, y); }
    mx.stroke(); mx.shadowBlur = 0; mx.fillStyle = '#59ff95'; mx.font = '700 56px sans-serif'; mx.textAlign = 'right'; mx.fillText(t >= beatFrom + 2 ? String(bpm) : '0', 496, 60); mon.up(); };
  set(0);
  const W = o => o.getWorldPosition(new THREE.Vector3());
  return { group: g, out: PAD.clone().add(at), or: ORw, OR, set, anna, team, lamp: () => W(lampG), monitor: () => W(monS), monitorN: () => new THREE.Vector3(0, 0, 1).applyQuaternion(monS.getWorldQuaternion(new THREE.Quaternion())),
    heater: () => W(heatS), heaterN: () => new THREE.Vector3(0, 0, 1).applyQuaternion(heatS.getWorldQuaternion(new THREE.Quaternion())), door: new THREE.Vector3((dx0 + dx1) / 2, 0, -Dp / 2).add(ORw), clock: () => W(clock.group), rollers: () => W(rollers[1]), chest: () => anna.bone('Spine2').getWorldPosition(new THREE.Vector3()), head: () => anna.bone('Head').getWorldPosition(new THREE.Vector3()) };
}

// walking, stepped by distance d (metres): the pose for a figure facing +z
export const walkPose = (d, stride = .72) => { const ph = d / stride * Math.PI, s = Math.sin(ph);
  return { LeftUpLeg: [.42 * s, 0, .05], RightUpLeg: [-.42 * s, 0, -.05], LeftLeg: [-(.15 + .5 * Math.max(0, Math.cos(ph))), 0, 0], RightLeg: [-(.15 + .5 * Math.max(0, -Math.cos(ph))), 0, 0],
    LeftArm: [1.3, 0, -.25 * s], RightArm: [1.3, 0, -.25 * s], LeftForeArm: [0, 0, .2], RightForeArm: [0, 0, -.2], Spine: [.06, 0, 0], Head: [.05, 0, 0] }; };

// After: the intensive-care room (ten days; she wakes; the feeling coming back to her hand), the corridor in Tromsø in October
// where she walks back in to meet the team, and the reading room ten years on.
//   const WD = await wardA(ST.S, mk);  WD.set(t, { day, eyes, head, fingers, walk, nurse, visitor })
export async function wardA(S, mk, at = new THREE.Vector3(1800, 0, 0)) {
  const g = new THREE.Group(); g.position.copy(at); S.add(g); const V = (x, y, z) => new THREE.Vector3(x, y, z), Wp = o => o.getWorldPosition(new THREE.Vector3());
  const FOOTH = (() => { const P = mk({}); P.pose({}); const y = P.bone('LeftFoot').getWorldPosition(new THREE.Vector3()).y; return y; })();
  const stand = (P, x, z, yaw, pose, base = 0) => { P.group.visible = true; P.group.position.set(x, 0, z); P.group.rotation.set(0, yaw, 0); P.pose(pose); const f = Math.min(Wp(P.bone('LeftFoot')).y, Wp(P.bone('RightFoot')).y) - at.y; P.group.position.y = base + FOOTH - f; P.group.updateMatrixWorld(true); };
  // ---- intensive care
  const IC = new THREE.Group(); g.add(IC); const W = 4.6, D = 5, Hh = 2.9, wall = M('#3d4648', { roughness: .9 }), wz0 = -.8, wz1 = .8, wy0 = .9, wy1 = 2.2;
  box(IC, M('#30383b', { roughness: .5 }), -W / 2, -.05, -D / 2, W / 2, 0, D / 2); box(IC, M('#2c3335'), -W / 2, Hh, -D / 2, W / 2, Hh + .1, D / 2);
  box(IC, wall, -W / 2, 0, -D / 2 - .12, W / 2, Hh, -D / 2); box(IC, wall, W / 2, 0, -D / 2, W / 2 + .12, Hh, D / 2); box(IC, wall, -W / 2, 0, D / 2, W / 2, Hh, D / 2 + .12);
  box(IC, wall, -W / 2 - .12, 0, -D / 2, -W / 2, Hh, wz0); box(IC, wall, -W / 2 - .12, 0, wz1, -W / 2, Hh, D / 2); box(IC, wall, -W / 2 - .12, 0, wz0, -W / 2, wy0, wz1); box(IC, wall, -W / 2 - .12, wy1, wz0, -W / 2, Hh, wz1);
  const skyM = new THREE.MeshBasicMaterial({ color: '#1b2a44', fog: false }), sky = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), skyM); sky.position.set(-W / 2 - 1.2, 1.5, 0); sky.rotation.y = Math.PI / 2; IC.add(sky);
  const winL = new THREE.SpotLight('#cfe0ff', 4, 8, .7, .8, 1); winL.position.set(-W / 2 - .6, 2.1, 0); winL.target.position.set(.3, .5, -.3); winL.castShadow = true; winL.shadow.mapSize.set(1024, 1024); IC.add(winL, winL.target);
  box(IC, M('#bfc6c8', { roughness: .6 }), -W / 2 - .14, wy0 - .04, wz0, -W / 2 + .08, wy0, wz1);   // the sill
  const bed = new THREE.Group(); bed.position.set(.2, 0, -.3); IC.add(bed); box(bed, M('#8d969a', { metalness: .4, roughness: .4 }), -.5, .3, -1.05, .5, .5, 1.05); box(bed, M('#c9d0d3', { roughness: .9 }), -.46, .5, -1.02, .46, .6, 1.02);
  box(bed, M('#9aa3a6', { metalness: .4 }), -.5, .5, -1.12, .5, 1.05, -1.06); box(bed, M('#2a2f31'), -.4, 0, -.9, .4, .3, .9);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(.6, .12, .38, 6, 2, 4), M('#d9dfe1', { roughness: 1 })); pillow.position.set(0, .66, -.82); pillow.castShadow = true; bed.add(pillow);
  const anna = mk({ jacket: '#56646a', trousers: '#56646a', hat: null }); IC.add(anna.group);
  const AP = { Neck: [-.1, 0, 0], Head: [-.15, 0, 0], LeftFoot: [-.5, 0, 0], RightFoot: [-.5, 0, 0] };
  anna.group.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); anna.group.position.set(0, 0, 0); anna.pose(AP); g.updateMatrixWorld(true);
  const LIFT = at.y - new THREE.Box3().setFromObject(anna.group, true).min.y + .02 + .6; const HEADZ = -.3 - .72;
  // the blanket: a sheet draped over her from the chest down. Its shape is worked out from her bones each frame, so feet and arms
  // stay under it; at the mattress edges it falls away.
  const blanket = (() => { const gm = new THREE.PlaneGeometry(1.06, 1.72, 40, 64); gm.rotateX(-Math.PI / 2); const p = gm.attributes.position;
    for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) + .2); p.setZ(i, p.getZ(i) + .06); }
    const m = new THREE.Mesh(gm, new THREE.MeshStandardMaterial({ color: '#6f838c', roughness: 1, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; IC.add(m); return m; })();
  const SEGS = [['Hips', 'Spine2', .12], ['LeftUpLeg', 'LeftLeg', .085], ['RightUpLeg', 'RightLeg', .085], ['LeftLeg', 'LeftFoot', .065], ['RightLeg', 'RightFoot', .065],
    ['LeftFoot', 'LeftToeBase', .06], ['RightFoot', 'RightToeBase', .06], ['LeftArm', 'LeftForeArm', .055], ['LeftForeArm', 'LeftHand', .05], ['RightArm', 'RightForeArm', .055], ['RightForeArm', 'RightHand', .05]];
  const icL = b => IC.worldToLocal(b.getWorldPosition(new THREE.Vector3()));
  const drape = skip => { const segs = SEGS.filter(sg => !skip.includes(sg[1]) && anna.bone(sg[0]) && anna.bone(sg[1])).map(([a, b, r]) => { const A = icL(anna.bone(a)), B = icL(anna.bone(b)); if (b.includes('Toe')) B.sub(A).multiplyScalar(1.9).add(A); return [A, B, r]; });
    const p = blanket.geometry.attributes.position, T = .6 + .025, AB = new THREE.Vector3(), AP2 = new THREE.Vector3();
    const hAt = (x, z) => { let h = T; for (const [A, B, r] of segs) { AB.set(B.x - A.x, 0, B.z - A.z); AP2.set(x - A.x, 0, z - A.z); const L2 = AB.lengthSq() || 1e-6, u = Math.max(0, Math.min(1, AP2.dot(AB) / L2)),
        dx = x - (A.x + AB.x * u), dz = z - (A.z + AB.z * u), d2 = dx * dx + dz * dz, top = A.y + (B.y - A.y) * u + r + .05, R = r + .11; h = Math.max(h, T + (top - T) * Math.exp(-d2 / (R * R))); } return h; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), edge = Math.max(0, Math.abs(x - .2) - .47) + Math.max(0, z - .73); p.setY(i, hAt(x, z) - edge * 1.6); }
    p.needsUpdate = true; blanket.geometry.computeVertexNormals(); return hAt; };
  const mon = screenTex(512, 288), monG = new THREE.Group(); monG.position.set(1.05, 1.45, -1.25); monG.rotation.y = -.6; IC.add(monG);
  box(monG, M('#22272a'), -.26, -.17, -.05, .26, .17, 0); box(monG, M('#9aa3a8', { metalness: .6 }), -.02, -1.45, -.04, .02, -.17, -.02);
  const monS = new THREE.Mesh(new THREE.PlaneGeometry(.48, .27), new THREE.MeshBasicMaterial({ map: mon.t, toneMapped: false })); monS.position.z = .002; monG.add(monS);
  const monL = new THREE.PointLight('#7dffb0', .35, 1.5, 1.5); monL.position.set(0, 0, .3); monG.add(monL);
  box(IC, M('#9aa3a8', { metalness: .6 }), -.62, 0, -1.2, -.6, 2.0, -1.18); const ivb = new THREE.Mesh(new THREE.BoxGeometry(.12, .2, .04), new THREE.MeshStandardMaterial({ color: '#e8f0f2', transparent: true, opacity: .6 })); ivb.position.set(-.61, 1.85, -1.19); IC.add(ivb);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); ceil.rotation.x = Math.PI / 2; ceil.position.set(.2, Hh - .01, -.6); IC.add(ceil);
  const ceilL = new THREE.PointLight('#f2f5f8', .5, 5, 1.3); ceilL.position.set(.2, Hh - .3, -.6); IC.add(ceilL);
  const nurse = mk({ jacket: '#2f5d66', trousers: '#2f5d66', hat: null }); IC.add(nurse.group);
  // ---- the corridor in Tromsø, October: long and pale, a tall window at the end in low sun; the team waiting there
  const CO = new THREE.Group(); CO.position.set(0, 0, 60); g.add(CO); const CL = 26, CW = 3.2, CH = 2.9;
  box(CO, M('#8e999c', { roughness: .22, metalness: .1 }), -CW / 2, -.05, -CL, CW / 2, 0, 2); box(CO, M('#5a6366'), -CW / 2, CH, -CL, CW / 2, CH + .1, 2);
  box(CO, M('#6d7779', { roughness: .9 }), -CW / 2 - .1, 0, -CL, -CW / 2, CH, 2); box(CO, M('#6d7779', { roughness: .9 }), CW / 2, 0, -CL, CW / 2 + .1, CH, 2);
  for (let k = 0; k < 8; k++) { const d = M('#4e5759', { roughness: .7 }); box(CO, d, -CW / 2, 0, -3 - k * 3, -CW / 2 + .04, 2.1, -2 - k * 3); box(CO, d, CW / 2 - .04, 0, -4.5 - k * 3, CW / 2, 2.1, -3.5 - k * 3); }
  for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.5, 1.1), new THREE.MeshBasicMaterial({ color: '#e9eef0' })); p.rotation.x = Math.PI / 2; p.position.set(0, CH - .01, -1 - k * 3); CO.add(p); }
  const endW = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ color: '#fff2dc', fog: false })); endW.position.set(0, CH / 2, -CL - .02); CO.add(endW);
  const endL = new THREE.SpotLight('#ffe2b8', 30, 40, .5, .7, 1); endL.position.set(0, 2, -CL + .5); endL.target.position.set(0, 0, -4); endL.castShadow = true; CO.add(endL, endL.target);
  const walker = mk({ jacket: '#4a2c2c', trousers: '#2a3a2e', hat: null }); CO.add(walker.group);
  const team = ['#2f5d66', '#355f6a', '#3a3f46', '#2b5560', '#45403a', '#31596a'].map(c => { const P = mk({ jacket: c, trousers: c === '#3a3f46' || c === '#45403a' ? '#1c1f22' : c, hat: null }); CO.add(P.group); return P; });
  // ---- the reading room, ten years on: two screens with a grey scan, her at the desk
  const RR = new THREE.Group(); RR.position.set(0, 0, 120); g.add(RR); box(RR, M('#1d2224'), -3, -.05, -3, 3, 0, 3); box(RR, M('#1f2427'), -3, 0, -3.1, 3, 2.8, -3); box(RR, M('#1f2427'), -3.1, 0, -3, -3, 2.8, 3); box(RR, M('#1f2427'), 3, 0, -3, 3.1, 2.8, 3); box(RR, M('#181c1e'), -3, 2.8, -3, 3, 2.9, 3);
  box(RR, M('#2b2f31', { roughness: .6 }), -1.0, .72, -1.6, 1.0, .76, -.9); for (const [x, z] of [[-.95, -1.55], [.95, -1.55], [-.95, -.95], [.95, -.95]]) box(RR, M('#2b2f31'), x - .03, 0, z - .03, x + .03, .72, z + .03);
  const scan = screenTex(512, 640); { const x = scan.x; x.fillStyle = '#060606'; x.fillRect(0, 0, 512, 640); const gr = x.createRadialGradient(256, 330, 40, 256, 330, 260); gr.addColorStop(0, '#9a9a9a'); gr.addColorStop(.7, '#5a5a5a'); gr.addColorStop(1, '#0b0b0b'); x.fillStyle = gr; x.beginPath(); x.ellipse(256, 330, 190, 250, 0, 0, 7); x.fill();
    x.fillStyle = '#151515'; x.beginPath(); x.ellipse(175, 300, 70, 160, .1, 0, 7); x.fill(); x.beginPath(); x.ellipse(337, 300, 70, 160, -.1, 0, 7); x.fill(); x.strokeStyle = 'rgba(200,200,200,.35)'; x.lineWidth = 6;
    for (let k = 0; k < 7; k++) { x.beginPath(); x.ellipse(256, 190 + k * 42, 170 - k * 4, 26, 0, Math.PI * .05, Math.PI * .95); x.stroke(); } scan.up(); }
  const screens = [-.42, .42].map(x => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.46, .58), new THREE.MeshBasicMaterial({ map: scan.t })); s.position.set(x, 1.12, -1.45); s.rotation.y = -x * .45; RR.add(s);
    box(RR, M('#111'), x - .25, .8, -1.52, x + .25, 1.43, -1.47).rotation.y = -x * .45; return s; });
  const glow = new THREE.PointLight('#cfd8e0', 1.6, 3, 1.4); glow.position.set(0, 1.15, -1.1); RR.add(glow);
  const reader = mk({ jacket: '#2b2f36', trousers: '#1c1f22', hat: null }); RR.add(reader.group); reader.group.position.set(0, 0, -.25); reader.group.rotation.y = Math.PI;
  box(RR, M('#1b1d20'), -.25, .45, -.5, .25, .5, 0); box(RR, M('#1b1d20'), -.25, .5, -.03, .25, .95, .02);
  const ecgShape = p => p < .04 ? 0 : p < .08 ? .12 * Math.sin((p - .04) / .04 * Math.PI) : p < .12 ? 0 : p < .135 ? -.12 : p < .16 ? 1 : p < .18 ? -.25 : p < .3 ? 0 : p < .42 ? .22 * Math.sin((p - .3) / .12 * Math.PI) : 0;
  const set = (t, { day = 0, head = 0, fingers = 0, handOut = false, nurse: nu = 0, walk = -1, show = 'icu' } = {}) => {
    // the window: night blue to a pale northern day
    skyM.color.set('#1b2a44').lerp(new THREE.Color('#c8d4de'), day); winL.intensity = .6 + 5 * day; winL.color.set('#7d97c4').lerp(new THREE.Color('#e8eef5'), day);
    anna.group.position.set(.2, LIFT, HEADZ + 1.47);   // head on the pillow
    anna.pose({ ...AP, Head: [-.15, head, 0], Neck: [-.1, head * .4, 0] }); anna.group.updateMatrixWorld(true);
    anna.restArms(V(1, 0, 0), V(0, 1, 0));
    // the arms lie under the blanket; for the fingers shot her right hand comes out and rests on top of it, on the window side
    const hAt = drape(handOut ? ['RightForeArm', 'RightHand'] : []);
    if (handOut) { const hip = icL(anna.bone('Hips')), x = hip.x - .29, z = hip.z + .12; anna.reach('Right', IC.localToWorld(V(x, hAt(x, z) + .035, z)), V(-.4, -1, 0)); }
    // her right hand (on the window side): the fingers curling a little as the feeling comes back
    ['Index', 'Middle', 'Ring', 'Pinky'].forEach((f, i) => [1, 2, 3].forEach(j => { const b = anna.bone('RightHand' + f + j); if (b) b.rotateZ(-fingers * (.35 + .1 * j) * (1 - i * .08)); })); ['Thumb'].forEach(f => [1, 2].forEach(j => { const b = anna.bone('RightHand' + f + j); if (b) b.rotateX(fingers * .25); }));
    nurse.group.visible = nu > 0; if (nu > 0) { stand(nurse, -.55, -.85, Math.PI / 2 - .2, { Spine: [.25 + .35 * nu, 0, 0], Spine1: [.1 + .1 * nu, 0, 0], Head: [.4, 0, 0], LeftArm: [1.25, 0, .2], RightArm: [1.25, 0, -.2], LeftForeArm: [0, 0, .3], RightForeArm: [0, 0, -.3] }); }
    const mx = mon.x; mx.fillStyle = '#030806'; mx.fillRect(0, 0, 512, 288); mx.shadowColor = '#59ff95'; mx.shadowBlur = 10; mx.strokeStyle = '#59ff95'; mx.lineWidth = 4; mx.beginPath();
    for (let x = 0; x <= 400; x += 2) { const tt = t - (400 - x) / 400 * 4, v = ecgShape((tt * 72 / 60) % 1), y = 150 - v * 90; x ? mx.lineTo(x + 20, y) : mx.moveTo(x + 20, y); } mx.stroke(); mx.shadowBlur = 0; mx.fillStyle = '#59ff95'; mx.font = '700 56px sans-serif'; mx.textAlign = 'right'; mx.fillText('72', 496, 60); mon.up();
    // the corridor: she walks from the camera end toward the window, the team waiting at the far end
    walker.group.visible = walk >= 0; if (walk >= 0) { const z = -walk; walker.group.position.set(0, 0, z); stand(walker, -.15, z, Math.PI, walkPose(walk)); walker.group.position.add(V(0, .02 * Math.abs(Math.cos(walk / .72 * Math.PI)), 0)); }
    team.forEach((P, i) => { const x = -1.05 + i * .42, z = -CL + 2.2 + (i % 2) * .5; stand(P, x, z, -x * .12, { LeftArm: [1.3, 0, .05], RightArm: [1.3, 0, -.05], Head: [.08, .1 * Math.sin(i), 0], Spine: [.03, 0, 0] }); });
    // the reader at her desk
    reader.pose({ LeftUpLeg: [1.5, 0, .08], RightUpLeg: [1.5, 0, -.08], LeftLeg: [-1.45, 0, 0], RightLeg: [-1.45, 0, 0], Spine: [.15, 0, 0], Head: [.1, .08 * Math.sin(t * .3), 0] });
    reader.group.position.y = 0; reader.group.updateMatrixWorld(true); const desk = V(0, .78, -1.15).add(RR.position).add(at); reader.reach('Right', desk.clone().add(V(-.18, 0, .05)), V(0, -1, 0)); reader.reach('Left', desk.clone().add(V(.2, 0, .1)), V(0, -1, 0));
  };
  set(0);
  return { group: g, IC, CO, RR, set, anna, nurse, walker, icu: IC.getWorldPosition(new THREE.Vector3()), corridor: CO.getWorldPosition(new THREE.Vector3()), room: RR.getWorldPosition(new THREE.Vector3()),
    head: () => Wp(anna.bone('Head')), hand: () => Wp(anna.bone('RightHand')), screen: () => Wp(screens[0]), walkerHead: () => Wp(walker.bone('Head')), CL };
}
