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
    for (const sd of [1, -1]) { const side = box(0.08, 0.42, L, m); side.position.set((B / 2 - 0.04) * sd, 0.3, 0); g.add(side); }
    for (const z of [-L / 2]) { const end = box(B, 0.42, 0.08, m); end.position.set(0, 0.3, z); g.add(end); }
    const bow = new THREE.Mesh(new THREE.CylinderGeometry(B / 2, B / 2, 0.42, 16, 1, false, 0, Math.PI), m); bow.scale.set(1, 1, 0.95); bow.rotation.y = Math.PI / 2; bow.position.set(0, 0.3, L / 2); g.add(bow);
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
export const R = { bench: 0.9, lamp: 0.3, bike: 0.95, planter: 0.6, crate: 0.45, barrel: 0.35, post: 0.2, lifebuoy: 0.35, cafe: 1.4, canoe: 2.3, punt: 3.0, sign: 0.65, fence: 1.6, mailbox: 0.25, bin: 0.3, bush: 0.7 };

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
