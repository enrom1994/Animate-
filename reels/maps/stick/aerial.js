// aerial.js: the Bering Strait from the air, in metres and to scale. North is -z, east is +x.
// Little Diomede (US): about 2.9 x 2.5 km, 494 m high. Big Diomede (Russia): about 3.4 x 8.6 km, 505 m high.
// Their nearest shores are 3.8 km apart; the date line runs down the gap (x = DL).
import * as THREE from 'three';

const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function noise2(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const s = t => t * t * (3 - 2 * t);
  const h = (a, b) => hash(a * 57.3 + b * 131.9); const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); }
const fbm = (x, y, o = 4) => { let v = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { v += a * noise2(x * f, y * f); a *= 0.5; f *= 2.03; } return v; };
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });

export const LITTLE = { x: 3900, z: 0, rx: 1400, rz: 1250, h: 494 };
export const BIG = { x: -3000, z: -600, rx: 1700, rz: 4300, h: 505 };
export const DL = 600;

// a steep-sided, flat-topped island as a height field: cliffs all round, a rolling top, gullies running down the sides
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function islandH(I, seed, x, z) { const dx = (x - I.x) / I.rx, dz = (z - I.z) / I.rz; const a = Math.atan2(dz, dx);
  const r = Math.hypot(dx, dz) * (0.92 + fbm(a * 2.2 + seed, seed, 3) * 0.16 + (fbm(dx * 9 + seed, dz * 9, 3) - 0.5) * 0.05);
  const edge = 1 - sstep(0.74, 1.0, r); const cliff = Math.pow(edge, 0.55);
  const dome = 1 + (fbm(dx * 2.5 + seed, dz * 2.5, 4) - 0.5) * 0.12 - r * r * 0.1;
  const gul = (fbm(a * 26 + seed, r * 2, 4) - 0.5) * (1 - edge) * edge * 1.4;
  return { h: Math.max(-6, I.h * (cliff * dome - gul) - (r > 1.0 ? 8 : 0)), r, a, edge }; }
export const heightAt = (which, x, z) => islandH(which === 'big' ? BIG : LITTLE, which === 'big' ? 17 : 3, x, z).h - 2;
function island(I, seed, snowy) {
  const N = 260, W = I.rx * 2.5, D = I.rz * 2.5; const g = new THREE.PlaneGeometry(W, D, N, Math.round(N * D / W)); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + I.x, z = p.getZ(i) + I.z; const { h } = islandH(I, seed, x, z); p.setY(i, h < 2 ? h - 40 * sstep(2, 0, h) : h); }   // below the waterline the ground falls away steeply, so it never meets the sea at one depth
  g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + I.x, z = p.getZ(i) + I.z, y = p.getY(i) / I.h, ny = nr.getY(i);
    const slope = 1 - ny; const n1 = fbm(x / 90 + seed, z / 90, 4), n2 = fbm(x / 25, z / 25 + seed, 3);
    const rock = new THREE.Color(0.27 + n1 * 0.12, 0.24 + n1 * 0.1, 0.21 + n1 * 0.08).multiplyScalar(0.8 + n2 * 0.4);
    const tundra = snowy ? new THREE.Color(0.93, 0.95, 0.99) : new THREE.Color(0.42 + n1 * 0.12, 0.44 + n1 * 0.1, 0.27).multiplyScalar(0.85 + n2 * 0.3);
    const c = tundra.clone().lerp(rock, sstep(0.18, 0.42, slope));
    const streak = sstep(0.6, 0.72, fbm(x / 140 + seed, z / 140, 4) + (n2 - 0.5) * 0.3) * (y > 0.12 ? 1 : 0);
    c.lerp(new THREE.Color(0.92, 0.94, 0.98), Math.min(1, streak * (snowy ? 1 : 0.4) + (snowy ? sstep(0.5, 0.2, slope) * 0.6 : 0)));
    if (y < 0.02) c.copy(rock).multiplyScalar(0.55);
    col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, std({ vertexColors: true, roughness: 0.95 })); m.position.set(I.x, -2, I.z);
  m.castShadow = true; m.receiveShadow = true; return m;
}
function seaNormal() { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const img = g.createImageData(512, 512);
  const per = (fx, fy, ox) => { const u = x => x / 512, wx = u(fx), wy = u(fy); return fbm(fx / 30 + ox, fy / 18, 4) * (1 - wx) * (1 - wy) + fbm((fx - 512) / 30 + ox, fy / 18, 4) * wx * (1 - wy) + fbm(fx / 30 + ox, (fy - 512) / 18, 4) * (1 - wx) * wy + fbm((fx - 512) / 30 + ox, (fy - 512) / 18, 4) * wx * wy; };
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const a = per(x, y, 0), b = per(x, y, 7); const i = (y * 512 + x) * 4; img.data[i] = 128 + (a - 0.5) * 140; img.data[i + 1] = 128 + (b - 0.5) * 140; img.data[i + 2] = 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(160, 160); return t; }
function iceTex() { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#eef5fa'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${200 + hash(i) * 40},${220 + hash(i + 1) * 25},245,${0.3 + hash(i + 2) * 0.4})`; g.beginPath(); g.ellipse(hash(i + 3) * 1024, hash(i + 4) * 1024, 10 + hash(i + 5) * 60, 6 + hash(i + 6) * 30, hash(i + 7) * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(120,150,175,0.55)'; g.lineWidth = 2.5; for (let i = 0; i < 160; i++) { let x = hash(i + 900) * 1024, y = hash(i + 901) * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (hash(i * 7 + k) - 0.5) * 120; y += (hash(i * 7 + k + 3) - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

export function buildStrait(world) {
  const A = { group: new THREE.Group() }; world.add(A.group); const G = A.group;
  const nrm = seaNormal(); A.nrm = nrm;
  A.seaMat = std({ color: '#1c5e98', roughness: 0.38, normalMap: nrm, normalScale: new THREE.Vector2(0.35, 0.35) });
  const it = iceTex(); it.repeat.set(60, 60); A.iceMat = std({ map: it, color: '#ffffff', roughness: 0.55 });
  A.sea = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000), A.seaMat); A.sea.rotation.x = -Math.PI / 2; A.sea.receiveShadow = true; G.add(A.sea);
  A.little = island(LITTLE, 3, false); A.big = island(BIG, 17, false); G.add(A.little, A.big);
  A.littleW = island(LITTLE, 3, true); A.bigW = island(BIG, 17, true); A.littleW.visible = A.bigW.visible = false; G.add(A.littleW, A.bigW);
  // floes
  const fsh = new THREE.Shape(); for (let k = 0; k < 11; k++) { const ang = k / 11 * Math.PI * 2, rr = 0.7 + hash(k * 3.1) * 0.5; k ? fsh.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : fsh.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } const fg = new THREE.ExtrudeGeometry(fsh, { depth: 1, bevelEnabled: false }); fg.rotateX(-Math.PI / 2); const floes = new THREE.InstancedMesh(fg, std({ color: '#f4f8fb', roughness: 0.5 }), 400); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 400; i++) { const x = (hash(i + 50) - 0.5) * 30000, z = (hash(i + 51) - 0.5) * 30000; const s = 12 + hash(i + 52) * 70;
    if (Math.hypot((x - LITTLE.x) / LITTLE.rx, (z - LITTLE.z) / LITTLE.rz) < 1.15 || Math.hypot((x - BIG.x) / BIG.rx, (z - BIG.z) / BIG.rz) < 1.1) { mm.makeScale(0, 0, 0); floes.setMatrixAt(i, mm); continue; }
    mm.compose(new THREE.Vector3(x, -0.6, z), q.setFromEuler(e.set(0, hash(i + 53) * 6, 0)), new THREE.Vector3(s, 2, s * (0.5 + hash(i + 54) * 0.6))); floes.setMatrixAt(i, mm); }
  G.add(floes); A.floes = floes;
  // the date line: dashes on the water, revealed from north to south by A.drawLine(k)
  A.dashes = []; for (let i = -30; i <= 30; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(46, 6, 190), new THREE.MeshBasicMaterial({ color: '#ffd21f', toneMapped: false, fog: false })); d.position.set(DL, 3, i * 320); G.add(d); A.dashes.push(d); }
  A.drawLine = k => A.dashes.forEach((d, i) => d.visible = i / (A.dashes.length - 1) <= k);
  // the ice curtain: a wall of ice blocks along the date line; A.raise(k) lifts it
  const cm = std({ color: '#5fa9d6', roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.94, emissive: '#1f5f88', emissiveIntensity: 0.35 });
  A.curtain = []; for (let i = -40; i <= 40; i++) { const h = 260 + hash(i + 300) * 260; const b = new THREE.Mesh(new THREE.BoxGeometry(70 + hash(i + 301) * 40, 1, 230), cm); b.userData.h = h; b.position.set(DL + (hash(i + 302) - 0.5) * 40, 0, i * 225); b.rotation.y = (hash(i + 303) - 0.5) * 0.25; b.castShadow = true; G.add(b); A.curtain.push(b); }
  A.raise = k => A.curtain.forEach((b, i) => { const kk = Math.max(0, Math.min(1, k * 1.6 - Math.abs(i - 40) / 80 * 0.6)); const h = b.userData.h * (1 - Math.pow(1 - kk, 3)); b.visible = h > 1; b.scale.y = Math.max(1, h); b.position.y = h / 2; });
  A.raise(0);
  // the village on Little Diomede's west shore, and the post on Big Diomede's plateau (small, seen from the air)
  const vil = new THREE.Group(); G.add(vil); ['#b5563f', '#4f7fa8', '#d1a84a', '#6d9a62', '#9aa3ab', '#c0703f', '#e3dccf', '#b5563f', '#4f7fa8'].forEach((c, i) => { const h = new THREE.Mesh(new THREE.BoxGeometry(9, 6, 8), std({ color: c })); const hz = -40 + (i % 3) * 22 + Math.floor(i / 3) * 9, want = 6 + Math.floor(i / 3) * 9; let hx = LITTLE.x - LITTLE.rx * 1.3; while (heightAt('little', hx, hz) < want && hx < LITTLE.x) hx += 2; h.position.set(hx, heightAt('little', hx, hz) + 3, hz); h.castShadow = true; vil.add(h); });
  A.village = vil;
  const post = new THREE.Group(); G.add(post); { const b = new THREE.Mesh(new THREE.BoxGeometry(24, 10, 16), std({ color: '#8a9196' })); b.position.y = 5; post.add(b); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1, 40, 6), std({ color: '#9aa0a6' })); m.position.set(16, 20, 0); post.add(m); }
  post.position.set(BIG.x + 300, heightAt('big', BIG.x + 300, BIG.z - 900), BIG.z - 900); A.post = post;
  A.winter = on => { A.sea.material = on ? A.iceMat : A.seaMat; A.little.visible = A.big.visible = !on; A.littleW.visible = A.bigW.visible = on; floes.visible = !on; };
  A.tick = t => { nrm.offset.set(t * 0.002, t * 0.004); };
  return A;
}
