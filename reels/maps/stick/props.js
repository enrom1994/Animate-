// props.js: the stick look's prop library. Every prop is built in real metres (sizes from the real thing, noted beside each),
// stands on its own origin at ground level, carries userData.prop (its kind: the gate's BARE-SET counts them) and userData.solid
// (so placement and the gate's CLASH test see its box). Check a new prop on stick/props.html, beside a 1.75 m person, before a film
// uses it. Place props with placeProps(): by rule, with a clearance test against every solid, never by typed coordinates.
import * as THREE from 'three';
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r0, r1, h, m, n = 12) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m);
function woodTex(col, seed = 1, planks = 6, vertical = false) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = col; g.fillRect(0, 0, 256, 256); const n = planks;
  for (let i = 0; i < n; i++) { const a = i * 256 / n; g.fillStyle = `rgba(0,0,0,${0.04 + hash(seed + i) * 0.08})`; vertical ? g.fillRect(a, 0, 256 / n, 256) : g.fillRect(0, a, 256, 256 / n);
    g.fillStyle = 'rgba(0,0,0,0.35)'; vertical ? g.fillRect(a, 0, 2, 256) : g.fillRect(0, a, 256, 2);
    for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(0,0,0,${0.06 + hash(seed + i * 7 + k) * 0.06})`; g.lineWidth = 1; g.beginPath(); const o = a + hash(seed + i + k * 3) * 256 / n;
      vertical ? (g.moveTo(o, 0), g.lineTo(o + 6, 256)) : (g.moveTo(0, o), g.lineTo(256, o + 4)); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const wood = (col, seed, planks, vertical) => std({ map: woodTex(col, seed, planks, vertical) });
const fin = (g, kind, solid = true) => { g.userData.prop = kind; if (solid) g.userData.solid = kind; g.name = kind; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

export const P = {
  // a park bench: 1.6 m long, seat 0.45 m high, back 0.85 m
  bench(s = 1) { const g = new THREE.Group(), w = wood('#8a5a32', s, 3), iron = std({ color: '#2a2a2a', roughness: 0.6 });
    const seat = box(1.6, 0.05, 0.42, w); seat.position.set(0, 0.45, 0); g.add(seat); const back = box(1.6, 0.32, 0.04, w); back.position.set(0, 0.7, -0.2); back.rotation.x = -0.12; g.add(back);
    for (const x of [-0.7, 0.7]) { const l = box(0.06, 0.45, 0.42, iron); l.position.set(x, 0.225, 0); g.add(l); const a = box(0.06, 0.5, 0.05, iron); a.position.set(x, 0.65, -0.2); g.add(a); }
    return fin(g, 'bench'); },
  // a street lamp: 3.6 m, a lantern head
  lamp() { const g = new THREE.Group(), m = std({ color: '#25302a', roughness: 0.5 }); const p = cyl(0.05, 0.08, 3.4, m); p.position.y = 1.7; g.add(p);
    const head = cyl(0.18, 0.12, 0.35, std({ color: '#fff1c4', emissive: '#ffcf70', emissiveIntensity: 0.25 }), 6); head.position.y = 3.55; g.add(head);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 6), m); cap.position.y = 3.81; g.add(cap); return fin(g, 'lamp'); },
  // a bicycle, parked: 1.75 m long, wheels 0.68 m
  bike(col = '#2f5fa8') { const g = new THREE.Group(), fm = std({ color: col, roughness: 0.5 }), tm = std({ color: '#1a1a1a', roughness: 0.7 });
    for (const z of [-0.56, 0.56]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.025, 6, 24), tm); w.rotation.y = Math.PI / 2; w.position.set(0, 0.34, z); g.add(w); }
    const bar = (a, b) => { const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), m = cyl(0.018, 0.018, v.length(), fm, 6); m.position.set(...a).add(v.clone().multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(m); };
    bar([0, 0.34, -0.56], [0, 0.4, 0]); bar([0, 0.4, 0], [0, 0.78, -0.1]); bar([0, 0.78, -0.1], [0, 0.8, 0.42]); bar([0, 0.8, 0.42], [0, 0.34, 0.56]); bar([0, 0.4, 0], [0, 0.8, 0.42]); bar([0, 0.34, -0.56], [0, 0.78, -0.1]);
    const sd = box(0.12, 0.05, 0.24, tm); sd.position.set(0, 0.84, -0.12); g.add(sd); const hb = box(0.5, 0.025, 0.025, tm); hb.position.set(0, 0.98, 0.45); g.add(hb); bar([0, 0.8, 0.42], [0, 0.98, 0.45]);
    const bk = box(0.32, 0.18, 0.26, std({ color: '#7a5030' })); bk.position.set(0, 0.88, 0.62); g.add(bk);   // a basket
    return fin(g, 'bike'); },
  // a flower planter: 1.0 x 0.4 m, 0.45 m high, flowers on top
  planter(s = 1) { const g = new THREE.Group(), b = box(1.0, 0.4, 0.4, wood('#6b4a2e', s, 2)); b.position.y = 0.2; g.add(b);
    const cols = ['#e04a5a', '#f0c030', '#ffffff', '#d070c0', '#f08030'];
    for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06 + hash(s + i) * 0.03, 8, 6), std({ color: cols[Math.floor(hash(s * 3 + i) * cols.length)] })); f.position.set(-0.42 + hash(s + i * 2) * 0.84, 0.45 + hash(s + i * 5) * 0.12, -0.14 + hash(s + i * 7) * 0.28); g.add(f); }
    const leaf = box(0.96, 0.08, 0.36, std({ color: '#4f7a34' })); leaf.position.y = 0.42; g.add(leaf); return fin(g, 'planter'); },
  // a wooden crate 0.6 m, a barrel 0.9 m
  crate(s = 1) { const g = new THREE.Group(), b = box(0.6, 0.6, 0.6, wood('#a07848', s, 4)); b.position.y = 0.3; g.add(b); return fin(g, 'crate'); },
  barrel() { const g = new THREE.Group(), b = cyl(0.29, 0.29, 0.9, wood('#7a5030', 4, 10, true), 16); b.position.y = 0.45; g.add(b);
    for (const y of [0.15, 0.75]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 4, 20), std({ color: '#3a3a3a' })); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); } return fin(g, 'barrel'); },
  // a mooring post 1.2 m, a lifebuoy on a post
  post() { const g = new THREE.Group(), p = cyl(0.11, 0.12, 1.2, wood('#5a4030', 2, 6, true), 10); p.position.y = 0.6; g.add(p); return fin(g, 'mooring post'); },
  lifebuoy() { const g = new THREE.Group(), p = box(0.1, 1.5, 0.1, std({ color: '#e8e4dc' })); p.position.y = 0.75; g.add(p);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 20), std({ color: '#e5562a' })); r.position.set(0, 1.1, 0.12); g.add(r); return fin(g, 'lifebuoy'); },
  // a cafe table with two chairs and a parasol: table 0.75 m high, parasol 2.4 m
  cafe(col = '#d8473b') { const g = new THREE.Group(), m = std({ color: '#2e2e2e' }); const top = cyl(0.4, 0.4, 0.04, std({ color: '#f1ece2' }), 18); top.position.y = 0.75; g.add(top);
    const leg = cyl(0.03, 0.03, 0.75, m, 6); leg.position.y = 0.375; g.add(leg);
    for (const s of [1, -1]) { const c = new THREE.Group(); c.position.set(0.65 * s, 0, 0); c.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(c);
      const st = box(0.42, 0.04, 0.42, m); st.position.y = 0.45; c.add(st); const bk = box(0.42, 0.42, 0.04, m); bk.position.set(0, 0.68, -0.2); c.add(bk);
      for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const l = box(0.04, 0.45, 0.04, m); l.position.set(x, 0.225, z); c.add(l); } }
    const pole = cyl(0.025, 0.025, 2.4, m, 6); pole.position.y = 1.2; g.add(pole);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.45, 8, 1, true), std({ color: col, side: THREE.DoubleSide })); shade.position.y = 2.3; g.add(shade); return fin(g, 'cafe table'); },
  // a canoe: 4.5 m long, 0.8 m wide
  canoe(col = '#c8502e') { const g = new THREE.Group(); const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std({ color: col, side: THREE.DoubleSide }));
    hull.scale.set(0.4, 0.32, 2.25); hull.position.y = 0.32; g.add(hull); return fin(g, 'canoe'); },
  // a Gieterse punter (NL Wikipedia: about 6.30 m long, 1.45 m wide at most), flat-bottomed, poled standing up. Deck at y 0.18.
  punt(col = '#2f6a8a', s = 1) { const g = new THREE.Group(), m = std({ color: col }), w = wood('#9a7048', s, 6), L = 5.6, B = 1.45;
    const floor = box(B - 0.08, 0.08, L - 0.06, w); floor.position.y = 0.14; g.add(floor);
    for (const sd of [1, -1]) { const side = box(0.08, 0.42, L - 0.04, m); side.position.set((B / 2 - 0.04) * sd, 0.3, 0); g.add(side); }   // 2 cm short of the bow's flat face: no flicker
    for (const z of [-L / 2]) { const end = box(B - 0.17, 0.4, 0.08, m); end.position.set(0, 0.29, z); g.add(end); }   // the stern board sits between the sides: no shared faces
    const bow = new THREE.Mesh(new THREE.CylinderGeometry(B / 2, B / 2, 0.4, 16, 1, false, 0, Math.PI), m); bow.scale.set(1, 1, 0.95); bow.rotation.y = Math.PI / 2; bow.position.set(0, 0.29, L / 2); g.add(bow);   // top 1 cm under the sides' tops: no flicker
    for (const z of [-1.6, 0, 1.4]) { const b = box(B - 0.1, 0.06, 0.35, w); b.position.set(0, 0.52, z); g.add(b); }
    const deck = floor; deck.userData.deck = true; return fin(g, 'boat'); },
  // a wooden arched footbridge: span metres, 1.4 m wide, 1.0 m rise, rails 1.0 m
  footbridge(span = 7, rise = 1.0, s = 1) { const g = new THREE.Group(), w = wood('#8a6040', s, 8, true), rail = std({ color: '#f2efe8' }), N = 14;
    for (let i = 0; i < N; i++) { const a = i / (N - 1) - 0.5, x = a * span, y = rise * (1 - 4 * a * a), dy = -8 * a * rise / span; const pl = box(span / (N - 1) * 1.08, 0.08, 1.4, w); pl.position.set(x, y + 0.04 + (i % 2) * 0.025, 0); pl.rotation.z = Math.atan(dy); g.add(pl); pl.userData.hard = true; }
    for (const z of [-0.68, 0.68]) for (let i = 0; i < N; i++) { const a = i / (N - 1) - 0.5, x = a * span, y = rise * (1 - 4 * a * a); const p = box(0.07, 1.0, 0.07, rail); p.position.set(x, y + 0.5, z); g.add(p);
      if (i) { const a0 = (i - 1) / (N - 1) - 0.5, x0 = a0 * span, y0 = rise * (1 - 4 * a0 * a0), l = Math.hypot(x - x0, y - y0), r = box(l, 0.07, 0.07, rail); r.position.set((x + x0) / 2, (y + y0) / 2 + 1.0, z); r.rotation.z = Math.atan2(y - y0, x - x0); g.add(r); } }
    g.userData.span = true; return fin(g, 'footbridge'); },   // span: the gate checks its two ends rest on the banks
  // a jetty: planks on posts at the water's edge, w x l, 0.4 m above the water
  jetty(w = 1.6, l = 4, s = 1) { const g = new THREE.Group(), d = box(w, 0.08, l, wood('#8a6040', s, 10, true)); d.position.y = 0.44; d.userData.hard = true; g.add(d);
    for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) for (const z of [-l / 2 + 0.1, 0, l / 2 - 0.1]) { const p = cyl(0.07, 0.07, 1.1, wood('#5a4030', 3, 6, true), 8); p.position.set(x, -0.1, z); g.add(p); }
    return fin(g, 'jetty'); },
  // a sign on a post: text on a board, 1.6 m to its top
  sign(text = 'GIETHOORN', col = '#1f4f8a') { const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = col; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 112); x.fillStyle = '#ffffff'; x.font = 'bold 64px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const side = std({ color: col }), face = std({ map: t }), b = box(1.2, 0.3, 0.04, side); b.material = [side, side, side, side, face, face];
    b.position.y = 1.45; g.add(b); const p = box(0.08, 1.3, 0.08, std({ color: '#e8e4dc' })); p.position.y = 0.65; g.add(p); return fin(g, 'sign'); },
  // a picket fence section: len metres, 0.9 m high
  fence(len = 3, col = '#f2efe8') { const g = new THREE.Group(), m = std({ color: col });
    for (let x = -len / 2 + 0.06; x < len / 2; x += 0.16) { const p = box(0.08, 0.9, 0.03, m); p.position.set(x, 0.45, 0); g.add(p); }
    for (const y of [0.25, 0.7]) { const r = box(len, 0.07, 0.03, m); r.position.set(0, y, -0.03); g.add(r); } return fin(g, 'fence'); },
  // a letterbox on a post, 1.2 m
  mailbox(col = '#e07a1a') { const g = new THREE.Group(), p = box(0.08, 1.0, 0.08, std({ color: '#3a3a3a' })); p.position.y = 0.5; g.add(p);
    const b = box(0.3, 0.36, 0.2, std({ color: col })); b.position.y = 1.15; g.add(b); return fin(g, 'mailbox'); },
  // a bin, 0.9 m
  bin() { const g = new THREE.Group(), b = cyl(0.24, 0.21, 0.85, std({ color: '#2f5a3a' }), 14); b.position.y = 0.425; g.add(b); const l = cyl(0.26, 0.26, 0.05, std({ color: '#244a2e' }), 14); l.position.y = 0.87; g.add(l); return fin(g, 'bin'); },
  // a bush, ~1 m, and a small tree in a pot
  bush(s = 1, col = '#4f7a34') { const g = new THREE.Group(), m = std({ color: col }); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + hash(s + i) * 0.2, 1), m); b.position.set((hash(s + i * 2) - 0.5) * 0.7, 0.35 + hash(s + i * 3) * 0.3, (hash(s + i * 4) - 0.5) * 0.6); g.add(b); } return fin(g, 'bush'); },
};
// sizes for the clearance test: half the footprint (metres)
export const R = { peatyard: 2.6, peatstack: 0.5, barrow: 0.6, bench: 0.9, lamp: 0.3, bike: 0.95, planter: 0.6, crate: 0.45, barrel: 0.35, post: 0.2, lifebuoy: 0.35, cafe: 1.4, canoe: 2.3, punt: 3.0, sign: 0.65, fence: 1.6, mailbox: 0.25, bin: 0.3, bush: 0.7 };

// place props by rule: each spec { kind, args, near: [x, z], r (search radius), y (ground height, or a function (x, z) => y), yaw ('face' a point, a number,
// or random), n } is tried on a spiral round `near` until its footprint clears every solid (boxes of userData.solid meshes and groups in `solids`)
// and every prop placed before it. Returns the placed props. Deterministic (seeded).
export function placeProps(parent, specs, solids = [], { seed = 1, gap = 0.3 } = {}) {
  const boxes = solids.map(o => new THREE.Box3().setFromObject(o)), out = [];
  const clear = (x, z, r) => !boxes.some(b => x + r + gap > b.min.x && x - r - gap < b.max.x && z + r + gap > b.min.z && z - r - gap < b.max.z);
  specs.forEach((sp, si) => { for (let k = 0; k < (sp.n || 1); k++) { const r = R[sp.kind] ?? 0.6;
    for (let i = 0; i < 200; i++) { const a = hash(seed + si * 31 + k * 7 + i) * 6.283, d = (sp.r ?? 3) * Math.sqrt(i / 200) + (sp.min ?? 0), x = sp.near[0] + Math.cos(a) * d, z = sp.near[1] + Math.sin(a) * d;
      if (!clear(x, z, r)) continue; if (sp.ok && !sp.ok(x, z)) continue;
      const o = P[sp.kind](...(sp.args || [])); o.position.set(x, typeof sp.y === 'function' ? sp.y(x, z) : (sp.y ?? 0), z);
      o.rotation.y = Array.isArray(sp.yaw) ? Math.atan2(sp.yaw[0] - x, sp.yaw[1] - z) : typeof sp.yaw === 'number' ? sp.yaw : hash(seed + si + k * 13) * 6.283;
      parent.add(o); o.updateMatrixWorld(true); boxes.push(new THREE.Box3().setFromObject(o)); out.push(o); break; } } });
  return out;
}

// ---- ep. 4 additions (Giethoorn). Sizes in real metres from the real thing. ----
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const sph = (r, m, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.scale.set(sx, sy, sz); return o; };
// an animal body: a capsule body, a head, four legs, a tail on a pivot (userData.tail: sway it with life.js)
function beast({ len, h, col, ear = 'point', tailLen = 0.3, head = 0.12, snout = 0 }) { const g = new THREE.Group(), m = std({ color: col }), ink = std({ color: '#141414' });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(h * 0.22, len * 0.55, 4, 10), m); body.rotation.x = Math.PI / 2; body.position.y = h * 0.62; g.add(body);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = cyl(h * 0.05, h * 0.045, h * 0.5, m, 6); l.position.set(x * h * 0.13, h * 0.25, z * len * 0.3); g.add(l); }
  const hd = sph(head, m); hd.position.set(0, h * 0.86, len * 0.45); g.add(hd);
  if (snout) { const sn = sph(head * 0.6, m, 0.8, 0.7, 1.2); sn.position.set(0, h * 0.8, len * 0.45 + head * 0.9); g.add(sn); const no = sph(head * 0.18, ink); no.position.set(0, h * 0.84, len * 0.45 + head * 1.6); g.add(no); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(head * 0.38, head * (ear === 'point' ? 0.8 : 0.6), 4), m); e.position.set(s * head * 0.55, h * 0.86 + head * 0.85, len * 0.45); if (ear !== 'point') e.rotation.z = s * 1.1; g.add(e);
    const ey = sph(head * 0.13, ink); ey.position.set(s * head * 0.4, h * 0.9, len * 0.45 + head * 0.88); g.add(ey); }
  const tp = new THREE.Group(); tp.position.set(0, h * 0.7, -len * 0.48); g.add(tp); const tl = cyl(h * 0.035, h * 0.02, tailLen, m, 6); tl.position.y = tailLen / 2; tp.add(tl); tp.rotation.x = -0.6; g.userData.tail = tp;
  return g; }
export const H = {   // things a person holds: attach to rig.arms[i].wrist (userData.held true by default, so the arm check keeps them out of heads)
  // a punt pole 4.2 m, a fishing rod 3 m, a narrow peat spade 1.3 m, a broom 1.4 m
  pole() { const p = cyl(0.025, 0.025, 4.2, std({ color: '#8a6a40' }), 6); p.rotation.x = 0.35; p.position.y = -0.4; return p; },
  spade() { const g = new THREE.Group(), w = std({ color: '#8a6a40' }); const s = cyl(0.02, 0.02, 1.1, w, 6); s.position.y = -0.35; g.add(s);
    const bl = box(0.14, 0.32, 0.02, std({ color: '#7a7a78', metalness: 0.4, roughness: 0.5 })); bl.position.y = -1.0; g.add(bl); const hd = box(0.16, 0.03, 0.03, w); hd.position.y = 0.2; g.add(hd); return g; },
  broom() { const g = new THREE.Group(), s = cyl(0.018, 0.018, 1.3, std({ color: '#a07848' }), 6); s.position.y = -0.45; g.add(s); const b = box(0.32, 0.12, 0.08, std({ color: '#c8a060' })); b.position.y = -1.12; g.add(b); return g; },
  cup() { const g = new THREE.Group(), c = cyl(0.045, 0.04, 0.1, std({ color: '#f2efe8' }), 14); c.position.y = -0.08; g.add(c); const hn = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.009, 6, 12), std({ color: '#f2efe8' })); hn.position.set(0.05, -0.08, 0); g.add(hn); return g; },
  loaf() { const l = sph(0.1, std({ color: '#c48a42' }), 1.5, 0.7, 0.8); l.position.y = -0.08; return l; },
  boom() { const g = new THREE.Group(), p = cyl(0.015, 0.015, 3.0, std({ color: '#5a5a5a' }), 6); p.rotation.x = 1.0; p.translateY(1.2); g.add(p);
    const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.25, 4, 8), std({ color: '#8a8a7a', roughness: 1 })); mic.position.set(0, 1.3, 2.4); mic.rotation.x = Math.PI / 2; g.add(mic); return g; },
  clapper() { const g = new THREE.Group(), slate = box(0.3, 0.22, 0.02, std({ map: tex(256, 192, (x, w, h) => { x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 36px sans-serif'; x.fillText('FANFARE', 20, 90); x.font = '28px sans-serif'; x.fillText('1958', 20, 150); }) }));
    slate.position.y = -0.14; g.add(slate); const arm = new THREE.Group(); arm.position.set(-0.15, -0.02, 0); g.add(arm); const st = box(0.3, 0.05, 0.022, std({ map: tex(128, 16, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff' : '#111'; x.fillRect(i * 16, 0, 16, h); } }) })); st.position.x = 0.15; arm.add(st); g.userData.arm = arm; return g; },
  trumpet() { const g = new THREE.Group(), br = std({ color: '#d8a83a', metalness: 0.6, roughness: 0.3 }); const t = cyl(0.012, 0.012, 0.45, br, 8); t.rotation.x = Math.PI / 2; t.position.set(0, -0.05, 0.12); g.add(t);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 14, 1, true), br); bell.rotation.x = -Math.PI / 2; bell.position.set(0, -0.05, 0.4); g.add(bell); return g; },
  tuba() { const g = new THREE.Group(), br = std({ color: '#d8a83a', metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }); const b = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 18), br); b.position.set(0, -0.15, 0.1); g.add(b);
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.06, 0.4, 16, 1, true), br); bell.position.set(0.05, 0.2, 0.1); g.add(bell); return g; },
  selfie() { const g = new THREE.Group(), s = cyl(0.012, 0.012, 0.9, std({ color: '#2a2a2a' }), 6); s.rotation.x = -0.9; s.translateY(0.4); g.add(s); const ph = box(0.08, 0.15, 0.01, std({ color: '#1a1a1a' })); ph.position.set(0, 0.55, 0.62); g.add(ph); return g; },
  camera() { const c = box(0.12, 0.08, 0.06, std({ color: '#2a2a2a' })); c.position.y = -0.04; return c; },
  flowers() { const g = new THREE.Group(); for (let i = 0; i < 7; i++) { const f = sph(0.04, std({ color: ['#ffffff', '#f6c0d0', '#f0e060'][i % 3] })); f.position.set((hash(i) - 0.5) * 0.12, -0.02 + hash(i + 3) * 0.08, (hash(i + 5) - 0.5) * 0.12); g.add(f); } return g; },
  bag() { const b = box(0.2, 0.25, 0.08, std({ color: '#c8b088' })); b.position.y = -0.18; return b; },
};
Object.assign(P, {
  // a house cat, 0.45 m long, 0.25 m to the back; a dog, 0.7 m long, 0.5 m high
  cat(col = '#3a3a3a') { return fin(beast({ len: 0.45, h: 0.28, col, tailLen: 0.28, head: 0.08 }), 'cat', false); },
  dog(col = '#b07a3a') { return fin(beast({ len: 0.7, h: 0.5, col, ear: 'flop', tailLen: 0.25, head: 0.11, snout: 1 }), 'dog', false); },
  // a laundry line: two posts 1.9 m, 3 m of line, four cloths on pivots (userData.cloths: sway them in the wind)
  laundry() { const g = new THREE.Group(), w = std({ color: '#e8e4dc' }); for (const x of [-1.5, 1.5]) { const p = box(0.08, 1.9, 0.08, w); p.position.set(x, 0.95, 0); g.add(p); }
    const ln = cyl(0.006, 0.006, 3, std({ color: '#ddd' }), 4); ln.rotation.z = Math.PI / 2; ln.position.y = 1.85; g.add(ln); g.userData.cloths = [];
    ['#e8e4dc', '#6a9ad0', '#e07070', '#f0d060'].forEach((c, i) => { const pv = new THREE.Group(); pv.position.set(-1.05 + i * 0.7, 1.85, 0); g.add(pv); const cl = box(0.5, 0.6 + (i % 2) * 0.2, 0.01, std({ color: c, side: THREE.DoubleSide })); cl.position.y = -0.35 - (i % 2) * 0.1; pv.add(cl); g.userData.cloths.push(pv); });
    return fin(g, 'laundry line'); },
  // a coach: 12 m x 2.55 m x 3.3 m, no names or logos
  bus(col = '#e8e4dc') { const g = new THREE.Group(), b = box(2.55, 2.8, 12, std({ color: col })); b.position.y = 1.85; g.add(b); const gl = std({ color: '#2b3e52', roughness: 0.2 });
    for (const s of [1, -1]) { const w = box(0.02, 1.0, 10.4, gl); w.position.set(s * 1.29, 2.4, -0.4); g.add(w); } const ws = box(2.3, 1.4, 0.02, gl); ws.position.set(0, 2.3, 6.01); g.add(ws);
    const st = box(2.6, 0.35, 12.05, std({ color: '#2f5fa8' })); st.position.y = 1.0; g.add(st);
    for (const z of [-4, 3.8]) for (const s of [1, -1]) { const wh = cyl(0.5, 0.5, 0.3, std({ color: '#1a1a1a' }), 16); wh.rotation.z = Math.PI / 2; wh.position.set(s * 1.15, 0.5, z); g.add(wh); }
    const door = box(0.03, 2.1, 1.1, gl); door.position.set(1.29, 1.5, 4.6); g.add(door); return fin(g, 'bus', false); },
  // a small car, 3.9 x 1.7 x 1.45 m (shot 8 shows only its front), no names
  car(col = '#c0392b') { const g = new THREE.Group(), b = box(1.7, 0.7, 3.9, std({ color: col, roughness: 0.4 })); b.position.y = 0.6; g.add(b);
    const top = box(1.5, 0.55, 2.0, std({ color: col, roughness: 0.4 })); top.position.set(0, 1.2, -0.2); g.add(top); const gl = std({ color: '#2b3e52', roughness: 0.2 });
    const ws = box(1.4, 0.45, 0.02, gl); ws.position.set(0, 1.2, 0.81); ws.rotation.x = -0.35; g.add(ws);
    for (const z of [-1.3, 1.3]) for (const s of [1, -1]) { const wh = cyl(0.31, 0.31, 0.2, std({ color: '#1a1a1a' }), 14); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.8, 0.31, z); g.add(wh); }
    for (const s of [1, -1]) { const l = sph(0.1, std({ color: '#fff6d0', emissive: '#fff0b0', emissiveIntensity: 0.3 })); l.position.set(s * 0.6, 0.72, 1.95); g.add(l); } return fin(g, 'car', false); },
  // a film camera of the 1950s on a wooden tripod, lens 1.45 m high
  filmcam() { const g = new THREE.Group(), wd = std({ color: '#6a4a2a' }); for (let i = 0; i < 3; i++) { const l = cyl(0.02, 0.025, 1.45, wd, 6); const a = i * 2.1; l.position.set(Math.sin(a) * 0.25, 0.68, Math.cos(a) * 0.25); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); g.add(l); }
    const bd = box(0.3, 0.3, 0.45, std({ color: '#2a2a2a' })); bd.position.y = 1.5; g.add(bd); const ln = cyl(0.07, 0.08, 0.2, std({ color: '#1a1a1a' }), 12); ln.rotation.x = Math.PI / 2; ln.position.set(0, 1.5, 0.32); g.add(ln);
    for (const z of [-0.12, 0.14]) { const r = cyl(0.16, 0.16, 0.05, std({ color: '#3a3a3a' }), 18); r.rotation.z = Math.PI / 2; r.position.set(0, 1.82, z); g.add(r); } return fin(g, 'film camera'); },
  // cargo for a punt (stand it on the deck, y 0.18): a hay stack 1.3 x 2.0 x 3.6 m, a bread basket, a covered coffin 2.0 x 0.6 x 0.55 m, a flower garland
  // a hay load: lumpy, straw-gold with dark strands (a smooth pale capsule read as a glowing blob in ep. 4)
  hay() { const g = new THREE.Group(), m = std({ roughness: 1, map: tex(256, 256, (x, w, h) => { x.fillStyle = '#b08a3e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { x.strokeStyle = hash(i) > 0.55 ? 'rgba(90,64,24,0.6)' : 'rgba(214,180,96,0.7)'; x.lineWidth = 1.5; x.beginPath(); const a = hash(i * 3) * w, b = hash(i * 5) * h; x.moveTo(a, b); x.lineTo(a + (hash(i * 7) - 0.5) * 34, b + 10 + hash(i * 11) * 8); x.stroke(); } }) });
    for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), m); l.scale.set(1.05, 0.8, 1.2); l.position.set((hash(i * 13) - 0.5) * 0.35, 0.55 + (i % 3) * 0.32, -1.2 + Math.floor(i / 3) * 1.2 + (hash(i * 17) - 0.5) * 0.2); l.rotation.set(hash(i) * 3, hash(i * 2) * 3, 0); g.add(l); }
    return fin(g, 'hay', false); },
  breadbasket() { const g = new THREE.Group(), b = box(0.7, 0.3, 0.5, wood('#a07848', 7, 3)); b.position.y = 0.15; g.add(b);
    for (let i = 0; i < 6; i++) { const l = sph(0.1, std({ color: '#c48a42' }), 1.5, 0.7, 0.8); l.position.set(-0.2 + (i % 3) * 0.2, 0.33, (i < 3 ? -0.1 : 0.1)); l.rotation.y = 0.3; g.add(l); } return fin(g, 'bread basket', false); },
  coffin() { const g = new THREE.Group(), b = box(0.6, 0.45, 2.0, wood('#4a3020', 3, 3)); b.position.y = 0.23; g.add(b);
    const cl = box(0.72, 0.06, 2.1, std({ color: '#1e1e24' })); cl.position.y = 0.48; g.add(cl); for (const s of [1, -1]) { const d = box(0.02, 0.3, 2.1, std({ color: '#1e1e24' })); d.position.set(s * 0.36, 0.33, 0); g.add(d); }
    const wr = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 14), std({ color: '#f2efe8' })); wr.rotation.x = Math.PI / 2; wr.position.set(0, 0.52, 0.4); g.add(wr); return fin(g, 'coffin', false); },
  garland() { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const a = i / 15 * Math.PI, f = sph(0.07, std({ color: ['#ffffff', '#f6c0d0', '#f0e060', '#e07090'][i % 4] })); f.position.set(Math.cos(a) * 0.65, 0.55 - Math.sin(a) * 0.25, 0); g.add(f); } return fin(g, 'garland', false); },
  // peat: a block 0.25 x 0.12 x 0.12 m (turf), a drying stack ~1 m (blocks crossed in layers), a wheelbarrow, a flat peat boat 7 x 1.8 m
  peat() { const b = box(0.25, 0.12, 0.12, std({ color: '#3a2a1e', roughness: 1 })); b.position.y = 0.06; const g = new THREE.Group(); g.add(b); return fin(g, 'peat block', false); },
  peatstack(s = 1) { const g = new THREE.Group(), m = std({ color: '#3a2a1e', roughness: 1 }), m2 = std({ color: '#4a3626', roughness: 1 });
    for (let l = 0; l < 7; l++) { const n = 6 - Math.floor(l / 2); for (let i = 0; i < n; i++) { const b = box(0.25, 0.12, 0.12, (i + l) % 2 ? m : m2); const off = (i - (n - 1) / 2) * 0.16;   // each turf 0.12 wide across its row, 0.16 apart: rows never overlap (no flicker)
      if (l % 2) { b.rotation.y = Math.PI / 2; b.position.set(off, 0.06 + l * 0.125, 0); } else b.position.set(0, 0.06 + l * 0.125, off); b.position.x += (hash(s + l * 7 + i) - 0.5) * 0.03; g.add(b); } } return fin(g, 'peat stack'); },
  // a drying yard: turf stacked in rows on the field (how cut peat dried before it was shipped), readable from the air
  peatyard(s = 1) { const g = new THREE.Group(); for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const st = P.peatstack(s + r * 5 + c); st.position.set((c - 2) * 0.95 + (hash(s + r * 9 + c) - 0.5) * 0.15, 0, (r - 1) * 1.1); st.rotation.y = (hash(s * 3 + r + c) - 0.5) * 0.3; delete st.userData.prop; delete st.userData.solid; g.add(st); } return fin(g, 'peat yard'); },
  barrow() { const g = new THREE.Group(), w = wood('#8a6a40', 5, 4); const tr = box(0.6, 0.3, 0.8, w); tr.position.set(0, 0.45, 0); g.add(tr);
    const wh = cyl(0.2, 0.2, 0.06, std({ color: '#3a2a1a' }), 14); wh.rotation.z = Math.PI / 2; wh.position.set(0, 0.2, 0.55); g.add(wh);
    for (const s of [1, -1]) { const h = box(0.04, 0.04, 1.2, w); h.position.set(s * 0.25, 0.5, -0.4); h.rotation.x = -0.2; g.add(h); const lg = box(0.04, 0.35, 0.04, w); lg.position.set(s * 0.25, 0.17, -0.3); g.add(lg); } return fin(g, 'wheelbarrow'); },
  peatboat(load = 1) { const g = new THREE.Group(), w = wood('#6a5038', 9, 8); const fl = box(1.8, 0.08, 7, w); fl.position.y = 0.14; g.add(fl); fl.userData.deck = true;
    for (const s of [1, -1]) { const sd = box(0.08, 0.4, 7, w); sd.position.set(s * 0.88, 0.3, 0); g.add(sd); } for (const z of [-3.5, 3.5]) { const e = box(1.8, 0.4, 0.08, w); e.position.set(0, 0.3, z); g.add(e); }
    const cargo = new THREE.Group(); g.add(cargo); g.userData.cargo = cargo; const m = std({ color: '#3a2a1e', roughness: 1 }), m2 = std({ color: '#4a3626', roughness: 1 });
    for (let l = 0; l < 4; l++) for (let i = 0; i < 6; i++) for (let j = 0; j < 18; j++) { if (hash(l * 97 + i * 13 + j) > 0.92) continue; const b = box(0.24, 0.11, 0.11, (i + j + l) % 2 ? m : m2); b.position.set(-0.6 + i * 0.24, 0.24 + l * 0.12, -2.9 + j * 0.33 + (l % 2) * 0.1); b.userData.order = l * 108 + j * 6 + i; cargo.add(b); }
    return fin(g, 'peat boat'); },
});
Object.assign(R, { cat: 0.3, dog: 0.45, laundry: 1.6, bus: 6.2, car: 2.0, filmcam: 0.45, hay: 1.9, breadbasket: 0.45, coffin: 1.05, garland: 0.7, peat: 0.15, peatstack: 0.55, barrow: 0.75, peatboat: 3.6 });

// ---- the teeth episode (new channel ep. 1). Sizes in real metres; a few small things are shown larger than life, noted beside them. ----
const gold = () => std({ color: '#e2b23a', metalness: 0.7, roughness: 0.3 });
Object.assign(H, {
  // a baby tooth: real ones are about 8 mm; shown at 3 cm so it reads on a phone (a cartoon liberty, not a claim)
  tooth(s = 1) { const g = new THREE.Group(), m = std({ color: '#fbf8ef', roughness: 0.35 }); const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.011 * s, 0.012 * s, 4, 10), m); c.scale.set(1.15, 1, 0.9); g.add(c);
    for (const x of [-0.006, 0.006]) { const r = new THREE.Mesh(new THREE.ConeGeometry(0.005 * s, 0.014 * s, 6), m); r.rotation.x = Math.PI; r.position.set(x * s, -0.018 * s, 0); g.add(r); } g.name = 'tooth'; return g; },
  // a coin, 2.6 cm across
  coin() { const c = cyl(0.013, 0.013, 0.003, gold(), 20); c.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(c); g.name = 'coin'; return g; },
  // a five-dollar bill, 15.6 x 6.6 cm (real size): a cartoon note, pale green with a big 5 in the corners and the middle, no real design
  bill() { const t = tex(256, 108, (x, W, Hh) => { x.fillStyle = '#d9e6c8'; x.fillRect(0, 0, W, Hh); x.strokeStyle = '#4f7a4a'; x.lineWidth = 6; x.strokeRect(6, 6, W - 12, Hh - 12);
      x.fillStyle = '#c3d6ad'; x.beginPath(); x.ellipse(W / 2, Hh / 2, 34, 38, 0, 0, 7); x.fill(); x.fillStyle = '#3f6a3c'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = 'bold 54px sans-serif'; x.fillText('5', W / 2, Hh / 2 + 3); x.font = 'bold 30px sans-serif'; for (const [a, b] of [[26, 26], [W - 26, 26], [26, Hh - 24], [W - 26, Hh - 24]]) x.fillText('5', a, b); });
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.156, 0.0015, 0.066), [0, 0, 1, 1, 0, 0].map(f => std({ color: f ? '#ffffff' : '#c3d6ad', map: f ? t : null })));
    g.add(m); g.name = 'bill'; return g; },
  // a quill pen, 0.26 m: a white feather on a dark shaft, a black nib
  quill() { const g = new THREE.Group(), w = std({ color: '#f6f2e8', roughness: 0.8, side: THREE.DoubleSide });
    const sh = cyl(0.002, 0.0035, 0.24, std({ color: '#3a2f28' }), 6); sh.position.y = 0.12; g.add(sh);
    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.004, 0.022, 6), std({ color: '#141414', metalness: 0.4 })); nib.rotation.x = Math.PI; nib.position.y = -0.011; g.add(nib);
    const vane = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), w); vane.scale.set(0.9, 3.2, 0.12); vane.position.set(0.012, 0.16, 0); vane.rotation.z = -0.12; g.add(vane);
    g.name = 'quill'; return g; },
  // a small star wand, 0.2 m
  wand() { const g = new THREE.Group(), s = cyl(0.003, 0.003, 0.2, std({ color: '#f4f0ff' }), 6); s.position.y = 0.1; g.add(s);
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), std({ color: '#fff4b0', emissive: '#ffe680', emissiveIntensity: 0.9 })); st.position.y = 0.21; g.add(st); g.name = 'wand'; return g; },
});
Object.assign(P, {
  // a child's bed: 1.9 x 0.9 m, mattress top 0.5 m, headboard 0.95 m; userData.pillow is the pillow (things go under or on it)
  bed(col = '#3f7fc8') { const g = new THREE.Group(), w = wood('#9a6a3e', 11, 5);
    const fr = box(0.95, 0.3, 1.95, w); fr.position.y = 0.2; g.add(fr); const hb = box(0.99, 0.95, 0.06, w); hb.position.set(0, 0.475, -0.97); g.add(hb); const fb = box(0.99, 0.55, 0.06, w); fb.position.set(0, 0.275, 0.97); g.add(fb);
    const mt = box(0.88, 0.16, 1.86, std({ color: '#f3f0e8' })); mt.position.y = 0.43; g.add(mt);
    const bl = box(0.92, 0.06, 1.25, std({ color: col, map: tex(128, 128, (x, W, Hh) => { x.fillStyle = col; x.fillRect(0, 0, W, Hh); x.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * 16, W, 5); }) }));
    bl.position.set(0, 0.53, 0.3); g.add(bl); const fold = box(0.9, 0.07, 0.18, std({ color: '#f3f0e8' })); fold.position.set(0, 0.55, -0.3); g.add(fold);
    const pl = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.42, 4, 10), std({ color: '#fbfaf6' })); pl.rotation.z = Math.PI / 2; pl.scale.set(1, 1, 2.0); pl.position.set(0, 0.56, -0.72); g.add(pl); g.userData.pillow = pl;
    return fin(g, 'bed'); },
  // a chicken coop: a henhouse 1.2 x 1.0 m on 0.4 m legs, ridge 1.5 m, with a wire run 1.6 x 1.2 m in front; userData.door, userData.run (the run's floor centre)
  coop() { const g = new THREE.Group(), w = wood('#b5654a', 13, 6, true), dk = wood('#6e4a32', 14, 4), roof = std({ color: '#5b4a3a' });
    for (const [x, z] of [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]]) { const l = box(0.07, 0.4, 0.07, dk); l.position.set(x, 0.2, z - 0.9); g.add(l); }
    const hs = box(1.2, 0.75, 1.0, w); hs.position.set(0, 0.775, -0.9); g.add(hs);
    for (const s of [1, -1]) { const r = box(0.7, 0.05, 1.15, roof); r.position.set(s * 0.3, 1.32, -0.9); r.rotation.z = -s * 0.62; g.add(r); }
    const gab = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.4, 3), w); gab.rotation.set(0, 0, 0); gab.scale.set(1, 1, 1.1); gab.position.set(0, 1.2, -0.9); gab.rotation.y = Math.PI; g.add(gab);
    const door = box(0.32, 0.38, 0.02, std({ color: '#2a1d14' })); door.position.set(0, 0.62, -0.39); g.add(door); g.userData.door = door;
    const ramp = box(0.3, 0.03, 0.62, dk); ramp.position.set(0, 0.24, -0.12); ramp.rotation.x = 0.68; g.add(ramp);
    const mesh = std({ color: '#a8a8a8', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide, map: tex(128, 128, (x, W, Hh) => { x.clearRect(0, 0, W, Hh); x.strokeStyle = '#ddd'; x.lineWidth = 3; for (let i = 0; i <= W; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 64, Hh); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, Hh); x.stroke(); } }) });
    mesh.map.wrapS = mesh.map.wrapT = THREE.RepeatWrapping; mesh.map.repeat.set(3, 2); mesh.map.anisotropy = 8; mesh.map.minFilter = THREE.LinearMipmapLinearFilter; mesh.map.generateMipmaps = true;   // soft blend + mipmaps: wire greys out with distance instead of shimmering
    for (const [px, pz, wd, ry] of [[-0.8, 0.4, 1.2, Math.PI / 2], [0.8, 0.4, 1.2, Math.PI / 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(wd, 0.9), mesh); p.position.set(px, 0.45, pz); p.rotation.y = ry; g.add(p); }
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), mesh); fp.position.set(0, 0.45, 1.0); g.add(fp);
    for (const [x, z] of [[-0.8, 1.0], [0.8, 1.0], [-0.8, -0.2], [0.8, -0.2]]) { const p = box(0.05, 0.95, 0.05, dk); p.position.set(x, 0.475, z); g.add(p); }
    const run = new THREE.Object3D(); run.position.set(0, 0, 0.4); g.add(run); g.userData.run = run;
    return fin(g, 'chicken coop'); },
  // a hen: 0.4 m long, 0.42 m to the comb; userData.head (peck: rotate x), userData.legs
  hen(col = '#a8582e') { const g = new THREE.Group(), m = std({ color: col }), red = std({ color: '#d8302a' }), yel = std({ color: '#e8b030' });
    const b = sph(0.13, m, 1.0, 0.9, 1.35); b.position.y = 0.22; g.add(b); const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 6), m); tail.position.set(0, 0.32, -0.16); tail.rotation.x = -0.9; g.add(tail);
    const hp = new THREE.Group(); hp.position.set(0, 0.28, 0.13); g.add(hp); g.userData.head = hp; const nk = cyl(0.04, 0.05, 0.12, m, 8); nk.position.y = 0.04; hp.add(nk);
    const hd = sph(0.055, m); hd.position.set(0, 0.11, 0.02); hp.add(hd); const cb = box(0.015, 0.05, 0.07, red); cb.position.set(0, 0.17, 0.02); hp.add(cb);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 6), yel); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.1, 0.085); hp.add(bk); const wt = sph(0.018, red, 0.7, 1.4, 0.7); wt.position.set(0, 0.065, 0.06); hp.add(wt);
    for (const s of [-1, 1]) { const e = sph(0.011, std({ color: '#141414' })); e.position.set(s * 0.04, 0.125, 0.05); hp.add(e); }
    g.userData.legs = []; for (const s of [-1, 1]) { const l = cyl(0.008, 0.008, 0.12, yel, 5); l.position.set(s * 0.04, 0.06, 0.02); g.add(l); g.userData.legs.push(l); }
    return fin(g, 'hen', false); },
  // a dog kennel: 0.9 x 1.1 m, ridge 0.95 m, an arched door
  kennel() { const g = new THREE.Group(), w = wood('#c9a26a', 15, 6, true), roof = std({ color: '#a8432e' });
    const bx = box(0.9, 0.6, 1.1, w); bx.position.y = 0.3; g.add(bx); for (const s of [1, -1]) { const r = box(0.6, 0.04, 1.2, roof); r.position.set(s * 0.24, 0.76, 0); r.rotation.z = -s * 0.72; g.add(r); }
    const tri = new THREE.Shape([new THREE.Vector2(-0.45, 0), new THREE.Vector2(0.45, 0), new THREE.Vector2(0, 0.38)]);
    for (const z of [-0.551, 0.551]) { const gb = new THREE.Mesh(new THREE.ShapeGeometry(tri), w); gb.position.set(0, 0.6, z); if (z < 0) gb.rotation.y = Math.PI; g.add(gb); }
    const dr = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), std({ color: '#1e140c' })); dr.position.set(0, 0.32, 0.552); g.add(dr); const dr2 = box(0.4, 0.22, 0.01, std({ color: '#1e140c' })); dr2.position.set(0, 0.15, 0.552); g.add(dr2);
    const bowl = cyl(0.1, 0.08, 0.06, std({ color: '#3a6ab0' }), 14); bowl.position.set(0.35, 0.03, 0.75); g.add(bowl);
    return fin(g, 'kennel'); },
  // a mouse: body 8 cm, tail 8 cm, with a small satchel; a cartoon face (white eyes with black pupils, big ears) so it reads in a close-up;
  // front paws under the chin and userData.hold just in front of them for a tooth or a coin (it shows when the mouse sits up); userData.tail
  mouse(bag = '#c83a32', col = '#8c8a88') { const g = new THREE.Group(), m = std({ color: col }), pink = std({ color: '#e8a0a8' }), wht = std({ color: '#fbfaf6', roughness: 0.4 }), blk = std({ color: '#111', roughness: 0.3 });
    const b = sph(0.032, m, 0.9, 0.85, 1.4); b.position.y = 0.032; g.add(b); const hd = sph(0.026, m, 1, 0.95, 1.15); hd.position.set(0, 0.056, 0.05); g.add(hd);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.019, 16), pink); e.position.set(s * 0.022, 0.084, 0.04); e.rotation.y = s * 0.3; g.add(e);
      const ew = sph(0.0085, wht); ew.position.set(s * 0.011, 0.066, 0.072); g.add(ew); const pu = sph(0.0048, blk); pu.position.set(s * 0.011, 0.066, 0.0795); g.add(pu); }
    const no = sph(0.006, pink); no.position.set(0, 0.052, 0.08); g.add(no);
    for (const s of [-1, 1]) { const pw = sph(0.007, pink, 1, 0.8, 1.2); pw.position.set(s * 0.015, 0.007, 0.046); g.add(pw); }
    // hold sits between the front paws: at the chest once the mouse sits up (rotation.x about -1), under the chin on all fours
    const hold = new THREE.Group(); hold.position.set(0, 0.006, 0.05); g.add(hold); g.userData.hold = hold;
    const tp = new THREE.Group(); tp.position.set(0, 0.025, -0.04); g.add(tp); const tl = cyl(0.003, 0.0015, 0.08, pink, 4); tl.rotation.x = Math.PI / 2 + 0.4; tl.position.z = -0.04; tp.add(tl); g.userData.tail = tp;
    const sb = box(0.028, 0.026, 0.014, std({ color: bag })); sb.position.set(0.03, 0.03, 0.0); g.add(sb);
    return fin(g, 'mouse', false); },
  // a magpie: 0.45 m beak to tail tip, black and white, blue-green sheen on the wings and tail; a round body, white belly and shoulder
  // patches, a long tail that widens to a rounded end, wings that lie along the body and lift from the shoulder; userData.wings
  magpie() { const g = new THREE.Group(), blk = std({ color: '#111418', roughness: 0.5 }), wh = std({ color: '#f4f4f0' }), sheen = std({ color: '#1d3e48', metalness: 0.3, roughness: 0.35 }), ye = std({ color: '#3a2a10' });
    const b = sph(0.06, blk, 0.85, 0.85, 1.3); b.position.y = 0.12; g.add(b); const belly = sph(0.054, wh, 0.88, 0.8, 1.0); belly.position.set(0, 0.11, 0.012); g.add(belly);
    const hd = sph(0.036, blk); hd.position.set(0, 0.178, 0.072); g.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.04, 8), blk); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.172, 0.118); g.add(bk);
    for (const s of [-1, 1]) { const ew = sph(0.008, wh); ew.position.set(s * 0.024, 0.186, 0.088); g.add(ew); const e = sph(0.0045, ye); e.position.set(s * 0.027, 0.186, 0.094); g.add(e); }
    const tl = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.24, 12), sheen); tl.scale.set(1, 1, 0.22); tl.rotation.x = -Math.PI / 2 - 0.25; tl.position.set(0, 0.128, -0.18); g.add(tl);
    const tip = sph(0.034, sheen, 1, 0.22, 0.6); tip.position.set(0, 0.099, -0.297); tip.rotation.x = -0.25; g.add(tip);
    g.userData.wings = []; for (const s of [-1, 1]) { const wp = new THREE.Group(); wp.position.set(s * 0.046, 0.15, 0.03); g.add(wp);
      const wg = sph(0.03, sheen, 0.28, 0.9, 2.6); wg.position.set(s * 0.004, -0.008, -0.05); wg.rotation.x = 0.12; wp.add(wg);
      const pt = sph(0.02, wh, 0.32, 0.7, 1.4); pt.position.set(s * 0.008, 0.0, 0.005); wp.add(pt); g.userData.wings.push(wp); }
    for (const s of [-1, 1]) { const l = cyl(0.004, 0.004, 0.07, blk, 4); l.position.set(s * 0.015, 0.035, 0.0); g.add(l); }
    return fin(g, 'magpie', false); },
  // a pair of children's trainers, 18 cm long each
  shoes(col = '#d8473b') { const g = new THREE.Group(), m = std({ color: col }), sole = std({ color: '#f2f0ea' });
    for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 0.06, 0, 0); sh.rotation.y = s * 0.12; g.add(sh); const so = box(0.07, 0.02, 0.18, sole); so.position.y = 0.01; sh.add(so);
      const up = sph(0.045, m, 0.8, 0.7, 2.0); up.position.set(0, 0.04, -0.005); sh.add(up); const op = new THREE.Mesh(new THREE.CircleGeometry(0.025, 12), std({ color: '#2a1d14' })); op.rotation.x = -Math.PI / 2; op.position.set(0, 0.072, -0.03); sh.add(op);
      if (s > 0) g.userData.inside = op; }
    return fin(g, 'shoes', false); },
  // a storybook 0.24 x 0.32 m, 4 cm thick; userData.cover (open it: rotate y)
  storybook(col = '#a3342c') { const g = new THREE.Group(); const pg = box(0.23, 0.035, 0.31, std({ color: '#f4ecd8' })); pg.position.y = 0.02; g.add(pg);
    const bk = box(0.24, 0.006, 0.32, std({ color: col })); bk.position.y = 0.003; g.add(bk);
    const cv = new THREE.Group(); cv.position.set(-0.12, 0.04, 0); g.add(cv); const c = box(0.24, 0.006, 0.32, std({ color: col, map: tex(128, 160, (x, W, Hh) => { x.fillStyle = col; x.fillRect(0, 0, W, Hh); x.strokeStyle = '#e2b23a'; x.lineWidth = 5; x.strokeRect(10, 10, W - 20, Hh - 20); x.fillStyle = '#e2b23a'; x.beginPath(); x.arc(W / 2, Hh / 2, 18, 0, 7); x.fill(); }) }));
    c.position.x = 0.12; cv.add(c); g.userData.cover = cv; return fin(g, 'storybook', false); },
  // a small crown, 12 cm across (a child's crown, gold with red stones)
  crown() { const g = new THREE.Group(), m = gold(), R0 = 0.06, inner = std({ color: '#8a6a1c', metalness: 0.5, roughness: 0.5, side: THREE.BackSide });
    // a solid gold band (outside gold, inside darker), a red velvet cap filling it, five flat points with balls, gems on the band
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0 * 0.97, 0.034, 40, 1, true), m); band.position.y = 0.017; g.add(band);
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(R0 * 0.985, R0 * 0.955, 0.034, 40, 1, true), inner); bin.position.y = 0.017; g.add(bin);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(R0 * 0.94, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: '#b0182a', roughness: 0.9 })); cap.scale.y = 0.85; cap.position.y = 0.012; g.add(cap);
    const tri = new THREE.Shape(); tri.moveTo(-0.022, 0); tri.lineTo(0, 0.048); tri.lineTo(0.022, 0); tri.closePath();
    const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.004, bevelEnabled: false }); tg.translate(0, 0, -0.002);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, p = new THREE.Mesh(tg, m); p.position.set(Math.sin(a) * R0 * 0.99, 0.032, Math.cos(a) * R0 * 0.99); p.rotation.y = a; g.add(p);
      const b = sph(0.0065, m); b.position.set(Math.sin(a) * R0 * 0.99, 0.083, Math.cos(a) * R0 * 0.99); g.add(b);
      const gem = sph(0.0075, std({ color: i % 2 ? '#1f5fd0' : '#d0202a', roughness: 0.15, metalness: 0.1 })); gem.scale.z = 0.5; gem.position.set(Math.sin(a + Math.PI / 5) * R0 * 1.01, 0.017, Math.cos(a + Math.PI / 5) * R0 * 1.01); gem.rotation.y = a + Math.PI / 5; g.add(gem); }
    return fin(g, 'crown', false); },
  // a plain newspaper page 0.4 x 0.55 m: columns, "HOUSEHOLD HINTS", the date "1908" (no real paper's name or masthead)
  newspaper() { const g = new THREE.Group(), m = std({ color: '#ffffff', side: THREE.DoubleSide, roughness: 1, map: tex(400, 550, (x, W, Hh) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, W, Hh);
      x.fillStyle = '#2a2622'; x.fillRect(16, 58, W - 32, 3); x.font = 'bold 34px serif'; x.textAlign = 'center'; x.fillText('1908', W / 2, 44); x.font = 'bold 30px serif'; x.fillText('HOUSEHOLD HINTS', W / 2, 108);
      x.fillRect(16, 122, W - 32, 2); for (let c = 0; c < 3; c++) for (let l = 0; l < 30; l++) { x.fillStyle = `rgba(40,36,30,${0.35 + hash(c * 31 + l) * 0.3})`; x.fillRect(20 + c * 124, 140 + l * 13, 104 - hash(c + l * 7) * 30, 5); } }) });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55, 6, 1), m); p.position.y = 0.275; g.add(p); return fin(g, 'newspaper', false); },
  // a watering can, 0.3 m high
  wateringcan(col = '#3f8a4e') { const g = new THREE.Group(), m = std({ color: col, metalness: 0.3, roughness: 0.5 }); const b = cyl(0.11, 0.12, 0.24, m, 16); b.position.y = 0.12; g.add(b);
    const sp = cyl(0.012, 0.02, 0.3, m, 6); sp.rotation.z = -0.9; sp.position.set(0.2, 0.2, 0); g.add(sp); const hn = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 14, Math.PI), m); hn.position.set(-0.02, 0.25, 0); g.add(hn);
    return fin(g, 'watering can'); },
  // the tooth fairy: 0.3 m tall, pale blue dress, clear wings (userData.wings: flap on z), a soft glow; userData.wrist (hold the wand or a coin)
  fairy() { const g = new THREE.Group(), skin = std({ color: '#fbfaf6', roughness: 0.6 }), dress = std({ color: '#4f8fdc', emissive: '#3f7fd0', emissiveIntensity: 0.05 }), ink = std({ color: '#141414' });
    const d = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.15, 14), dress); d.position.y = 0.1; g.add(d);
    const hd = sph(0.055, skin); hd.position.y = 0.215; g.add(hd); const bun = sph(0.025, std({ color: '#c9853a' })); bun.position.set(0, 0.275, -0.02); g.add(bun);
    for (const s of [-1, 1]) { const e = sph(0.007, ink); e.position.set(s * 0.02, 0.225, 0.05); g.add(e); }
    const sm = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 4, 10, Math.PI), ink); sm.rotation.z = Math.PI; sm.position.set(0, 0.2, 0.053); g.add(sm);
    const wm = std({ color: '#cfe6ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, emissive: '#cfe8ff', emissiveIntensity: 0.12, depthWrite: false });
    g.userData.wings = []; for (const s of [-1, 1]) { const wp = new THREE.Group(); wp.position.set(s * 0.015, 0.17, -0.04); g.add(wp); const wg = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), wm); wg.scale.set(1, 1.4, 1); wg.position.set(s * 0.06, 0.04, 0); wp.add(wg);
      const w2 = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), wm); w2.position.set(s * 0.045, -0.05, 0.006); wp.add(w2); wp.rotation.y = -s * 0.5; g.userData.wings.push(wp); }
    for (const s of [-1, 1]) { const a = cyl(0.005, 0.005, 0.08, skin, 5); a.position.set(s * 0.045, 0.14, 0.01); a.rotation.z = s * 0.6; g.add(a); }
    const wr = new THREE.Object3D(); wr.position.set(0.07, 0.115, 0.02); g.add(wr); g.userData.wrist = wr;
    const glow = new THREE.PointLight('#cfe4ff', 0.12, 0.8); glow.position.y = 0.15; g.add(glow);
    return fin(g, 'tooth fairy', false); },
});
Object.assign(R, { bed: 1.05, coop: 0.95, hen: 0.2, kennel: 0.75, mouse: 0.06, magpie: 0.2, shoes: 0.12, storybook: 0.2, crown: 0.07, newspaper: 0.3, wateringcan: 0.2, fairy: 0.1 });
