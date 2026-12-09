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
