// holeScene.js: look A's ice hole on the stream below the waterfall, with the two friends kneeling either side holding Anna's skis.
// Above: the ravine at dusk, a hole cut through 20 cm of ice with straight broken edges, black water, loose slabs, her boots at the
// waterline (head first under the ice, so the ski bases face up) and two rigged figures in winter clothes. Their breath clouds in
// the cold. Below (under(true)): the same place from under the ice: a glowing ice ceiling, light falling through the hole, her legs
// going down into dark water.
//   const H = await buildHole(ST);  H.HO the hole's centre;  H.set(t, { pull });  H.under(on);  H.headOf(i), H.handOf(i)
import * as THREE from 'three';
import { loadFigure } from '/story/lookA/figure.js';
import { buildRavine, FALL, iceY } from '/story/look/ravine.js';

const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(12345);   // seeded: every render process makes the same scene
export async function buildHole(ST, { fog = ['#7f93ab', .024] } = {}) {
  // ravineSet: everything the ravine adds, hidden under the ice so that from below only the sky shows through the hole
  const S = ST.S, before = new Set(S.children); await buildRavine(S); const ravineSet = S.children.filter(o => !before.has(o)); const airFog = new THREE.FogExp2(fog[0], fog[1]); S.fog = airFog;
  const Y = iceY(FALL.x) + .01, HO = new THREE.Vector3(FALL.x, Y, FALL.z);
  // the ravine's twelve-sided rocks become rounded, uneven stones; the snow loses its stretched colour texture on the steep slopes
  S.traverse(o => { if (!o.isMesh) return;
    if (o.geometry.type === 'DodecahedronGeometry') { const r = o.geometry.parameters.radius, g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), k = 1 + .18 * Math.sin(n.x * 4.1 + n.y * 2.3) * Math.cos(n.z * 3.7 - n.y) + .07 * Math.sin(n.x * 11 + n.z * 9);
        v.copy(n).multiplyScalar(r * k * (n.y < -.2 ? .8 : 1)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); o.geometry = g; o.material = o.material.clone(); o.material.flatShading = false; o.material.color.set('#4b525c'); }
    if (o.material?.color?.getHexString?.() === 'f6f8fc' && o.material.map) { o.material.map = null; o.material.color.set('#e9eef5'); o.material.normalScale?.set(.25, .25); o.material.needsUpdate = true; } });
  // the far peaks: the ravine's ten-sided cones become mountains: ridged, uneven flanks, rock below and snow above, smooth shading
  { const hsh = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
    const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
      return hsh(xi, yi) * (1 - u) * (1 - w) + hsh(xi + 1, yi) * u * (1 - w) + hsh(xi, yi + 1) * (1 - u) * w + hsh(xi + 1, yi + 1) * u * w; };
    const fb = (x, y) => vn(x, y) * .55 + vn(x * 2.3, y * 2.3) * .28 + vn(x * 5.1, y * 5.1) * .17;
    const peaks = []; S.traverse(o => { if (o.isMesh && o.geometry.type === 'ConeGeometry' && o.geometry.parameters.radius > 60) peaks.push(o); });
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 }), rockC = new THREE.Color('#5a626e'), snowC = new THREE.Color('#e8edf3');
    peaks.forEach((o, i) => { const { radius: r, height: h } = o.geometry.parameters; if (r < 300) { o.visible = false; o.userData.gone = true; return; }   // the old snow caps (r at most 280; the peaks 380 and up)
      const g = new THREE.CylinderGeometry(r * .002, r, h, 96, 32, true),   // not ConeGeometry: three 0.169 keeps only one triangle per quad of a cone with several rows
      p = g.attributes.position, col = []; const seed = i * 7.3;
      for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), v = (y + h / 2) / h, a = Math.atan2(z, x);
        const ridge = 1 - Math.abs(2 * vn(a * 1.6 + seed, v * 2.2) - 1), r2 = 1 - Math.abs(2 * vn(a * 6 + seed * 2, v * 3.5) - 1), n = fb(a * 2.2 + seed, v * 3), sc = 1 + .5 * (n - .5) + .35 * (ridge - .5) + .24 * (r2 - .5) * (1 - .5 * v);   // big buttresses, then smaller ribs and gullies
        p.setXYZ(k, x * sc, y, z * sc);   // only outward: moving rows up or down folds the surface over itself
        const sn = THREE.MathUtils.smoothstep(v + .22 * (fb(a * 1.3 + seed, v * 1.7) - .5) - .15 * (1 - ridge), .3, .52), c = rockC.clone().lerp(snowC, sn); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); o.geometry = g; o.material = mat; });
  }
  // the hole: an irregular polygon with straight broken edges (ice cracks in lines, not curves)
  const HP = (() => { const n = 11, out = []; for (let i = 0; i < n; i++) { const h = Math.sin(i * 91.7 + 3.1) * 43758.5; const f = h - Math.floor(h), th = (i + (f - .5) * .55) / n * Math.PI * 2, r = .5 + .32 * ((Math.sin(i * 17.3) * 9113.7) % 1 + 1) % 1; out.push([Math.cos(th) * r * 1.15, Math.sin(th) * r * .85]); } return out; })();
  const rHole = th => { const d = [Math.cos(th), Math.sin(th)]; let best = 9; for (let i = 0; i < HP.length; i++) { const a = HP[i], b = HP[(i + 1) % HP.length], ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-6) continue;
    const tt = (a[0] * ey - a[1] * ex) / den, u = (a[0] * d[1] - a[1] * d[0]) / den; if (tt > 0 && u >= 0 && u <= 1) best = Math.min(best, tt); } return best; };
  // cut the hole out of any material: fragments over the polygon are discarded
  const HOLE = { value: 1 };   // 0: the ice still whole (before she falls), 1: the hole
  const cut = m => { m.onBeforeCompile = sh => { sh.uniforms.uHole = HOLE;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform float uHole;').replace('void main() {', `void main() { vec2 d = vW.xz - vec2(${HO.x.toFixed(3)}, ${HO.z.toFixed(3)});
      bool inside = false; vec2 P[${HP.length}]; ${HP.map((p, i) => `P[${i}] = vec2(${p[0].toFixed(4)}, ${p[1].toFixed(4)});`).join(' ')}
      for (int i = 0, j = ${HP.length - 1}; i < ${HP.length}; j = i++) { if (((P[i].y > d.y) != (P[j].y > d.y)) && (d.x < (P[j].x - P[i].x) * (d.y - P[i].y) / (P[j].y - P[i].y) + P[i].x)) inside = !inside; }
      if (inside && uHole > .5) discard;`); }; m.needsUpdate = true; return m; };
  S.traverse(o => { if (o.isMesh && o.getWorldPosition(new THREE.Vector3()).distanceTo(HO) < 2.5 && new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).length() < 4) { o.visible = false; o.userData.gone = true; }   // the ravine's flat hole and ring
    if (o.isMesh && o.material?.color?.getHexString?.() === 'a9c6d4') cut(o.material); });
  const above = new THREE.Group(), below = new THREE.Group(); S.add(above, below); let edgeRef;
  // the broken edge: the cut face down through 20 cm of ice, black water, loose slabs
  { const N = 440, pos = [], idx = []; for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2, r = rHole(th) - .002, x = Math.cos(th) * r, z = Math.sin(th) * r; pos.push(x, 0, z, x * 1.01, -.2, z * 1.01); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const edge = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2f5560', roughness: .12, side: THREE.DoubleSide, envMapIntensity: .35 })); edge.position.copy(HO); edge.receiveShadow = true; S.add(edge); edgeRef = edge;
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshBasicMaterial({ color: '#030608' })); water.rotation.x = -Math.PI / 2; water.position.set(HO.x, Y - .12, HO.z); above.add(water);
    const shardM = new THREE.MeshStandardMaterial({ color: '#c3dde6', roughness: .25 });
    for (let k = 0; k < 9; k++) { const th = k * 2.39 + .4, r = rHole(th) + .12 + (k % 3) * .16, sh = new THREE.Shape(), m = 4 + (k % 3), sz = .07 + (k % 4) * .035;
      for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2 + (k * .7 + i * 1.3) % .6, rr = sz * (.6 + ((k * 7 + i * 3) % 5) / 6); i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      const g2 = new THREE.ExtrudeGeometry(sh, { depth: .025 + (k % 2) * .02, bevelEnabled: false }); g2.rotateX(-Math.PI / 2);
      const p = new THREE.Mesh(g2, shardM); p.position.set(HO.x + Math.cos(th) * r, Y - .005, HO.z + Math.sin(th) * r); p.rotation.set((k % 3 - 1) * .08, th * 1.7, (k % 2 - .5) * .1); p.castShadow = p.receiveShadow = true; above.add(p); } }
  // her skis and boots: head first under the ice, the boots at the waterline, ski bases up, the tips rising out; her legs go down into the water
  const skiM = new THREE.MeshStandardMaterial({ color: '#b8332c', roughness: .35, metalness: .1 }), bootM = new THREE.MeshStandardMaterial({ color: '#202327', roughness: .6 }), legM = new THREE.MeshStandardMaterial({ color: '#2a3a2e', roughness: .9 });
  const ski = () => { const g = new THREE.BoxGeometry(.075, .016, 1.0, 1, 1, 24).translate(0, 0, .375), p = g.attributes.position;   // boot to tip only: the tail is in the water
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = Math.max(0, (z - .62) / .25); p.setY(i, p.getY(i) + k * k * .07); if (z > .75) p.setX(i, p.getX(i) * (1 - (z - .75) * 2.2)); } g.computeVertexNormals();
    const m = new THREE.Group(), s = new THREE.Mesh(g, skiM); s.castShadow = true; m.add(s);
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .2, 6, 12), bootM); boot.rotation.x = Math.PI / 2; boot.scale.set(1, 1, 1.35); boot.position.set(0, .085, -.05); boot.castShadow = true; m.add(boot);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.065, .07, .14, 12), bootM); cuff.position.set(0, .2, -.09); m.add(cuff); return m; };
  // each ski stands from her boot (at the waterline) toward the hands of the friend holding it, so a grip never misses
  const feet = new THREE.Group(); S.add(feet);
  const LEGDIR = new THREE.Vector3(-.78, -.62, 0).normalize();   // her legs go down and away under the ice, whatever the skis do
  const skis = [-.2, .2].map(dz => { const s = ski(); s.matrixAutoUpdate = false; feet.add(s); const base = new THREE.Vector3(HO.x, Y + .06, HO.z + dz);
    return { s, base }; });
  const DOWN = new THREE.Vector3(0, -1, 0), tv = new THREE.Vector3(), dv = new THREE.Vector3(), xv = new THREE.Vector3();
  // a ski stands from her boot along dir; returns the point at distance l along it (where a hand goes)
  const aimSki = (k, dir, lift) => { const { s, base } = skis[k], b = base.clone(); b.y += lift; tv.copy(dir).normalize();
    dv.copy(DOWN).addScaledVector(tv, -DOWN.dot(tv)).normalize(); xv.crossVectors(dv, tv); s.matrix.makeBasis(xv, dv, tv).setPosition(b.clone().addScaledVector(tv, .05)); s.matrixWorldNeedsUpdate = true;
    return l => b.clone().addScaledVector(tv, l); };
  // the friends, kneeling either side, leaning in, hands on the skis; pull (0..1) rocks them back
  const mk = await loadFigure();
  const POSE = (s, p) => ({ LeftUpLeg: [.25 - .2 * p, 0, .06], RightUpLeg: [.25 - .2 * p, 0, -.06], LeftLeg: [-1.65 + .1 * p, 0, 0], RightLeg: [-1.65 + .1 * p, 0, 0], LeftFoot: [.6, 0, 0], RightFoot: [.6, 0, 0],
    Spine: [.36 - .22 * p, 0, 0], Spine1: [.14 - .08 * p, 0, 0], Spine2: [.06, 0, 0], Neck: [.05 + .05 * p, 0, 0], Head: [.3 + .1 * p, s * .1, 0],
    LeftArm: [1.22 + .1 * p, 0, 1.75 + .05 * p], RightArm: [1.22 + .1 * p, 0, -1.75 - .05 * p], LeftForeArm: [0, 0, .25 - .2 * p], RightForeArm: [0, 0, -.25 + .2 * p],
    LeftHand: [0, 0, .3], RightHand: [0, 0, -.3] });
  const friends = [['#22384f', '#181b20', '#3a2b2b', .78, Math.PI], ['#3b2f45', '#16181c', '#23262c', -.78, 0]].map(([j, tr, h, dz, face], i) => {
    const P = mk({ jacket: j, trousers: tr, hat: h }); P.group.position.set(HO.x + .05, Y - .42, HO.z + dz * .72); P.group.rotation.y = face + (i ? .2 : -.2); P.pose(POSE(i ? 1 : -1, 0)); above.add(P.group); P.base = P.group.position.clone(); return P; });
  // Anna: under the ice, lying just beneath it on her back, head toward the ceiling (where the air pocket is), legs rising to her boots in the hole.
  // Her feet are solved onto the boots every frame, so whatever the skis do the legs stay in them; the current sways her body and arms.
  const anna = mk({ jacket: '#4a2c2c', trousers: '#2a3a2e', hat: '#2b2f36' }); feet.add(anna.group);
  const UPW = new THREE.Vector3(0, 1, 0), bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3(), mB = new THREE.Matrix4();
  // life: 1 awake in the air pocket (breathing, moving with the current), 0 still: only the water moves her, slowly
  const placeAnna = (t, life = 1) => { const a = .35 + .65 * life, s1 = Math.sin(t * .7) * a, s2 = Math.sin(t * .45 + 1) * a, s3 = Math.sin(t * 1.1 + 2) * a, br = Math.sin(t * 2.3) * life;
    anna.pose({ Spine: [-.05 - .03 * br, 0, .04 * s2], Spine1: [-.04, 0, 0], Neck: [-.15, 0, 0], Head: [-.35 - .07 * br, .1 * s2, 0],
      LeftArm: [1.15 + .12 * s1, 0, .55 + .1 * s3], RightArm: [1.15 - .1 * s1, 0, -.55 - .1 * s3], LeftForeArm: [0, 0, .35 + .15 * s2], RightForeArm: [0, 0, -.35 - .15 * s1], LeftHand: [0, 0, .2], RightHand: [0, 0, -.2] });
    by.set(-1, .65, .1 * s2).normalize(); bz.copy(UPW).addScaledVector(by, -UPW.dot(by)).normalize(); bx.crossVectors(by, bz);
    anna.group.quaternion.setFromRotationMatrix(mB.makeBasis(bx, by, bz)); anna.group.position.set(0, 0, 0); anna.group.updateMatrixWorld(true);
    const hip = new THREE.Vector3(HO.x - .52, Y + .06 - .56 + .03 * s1, HO.z + .04 * s2), hw = anna.bone('Hips').getWorldPosition(new THREE.Vector3());
    anna.group.position.copy(hip).sub(hw); anna.group.updateMatrixWorld(true);
    [['Left', 0], ['Right', 1]].forEach(([side, k]) => { skis[k].s.updateMatrixWorld(true); const ankle = new THREE.Vector3(0, .17, -.08).applyMatrix4(skis[k].s.matrixWorld);
      anna.reach(side, ankle, new THREE.Vector3(.3, 1, 0), ['UpLeg', 'Leg', 'Foot']); }); };
  // her ski poles, dropped in the snow beside the hole when she fell
  const POLES = new THREE.Vector3(HO.x + 1.25, Y, HO.z + 1.55);
  [[0, .35, .02], [.22, -.25, .05]].forEach(([dx, ry, rz]) => { const pg = new THREE.Group(); pg.position.set(POLES.x + dx, Y + .012, POLES.z + dx * .6); pg.rotation.set(0, ry, 0); above.add(pg);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.008, .009, 1.25, 8), new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: .8, roughness: .3 })); shaft.rotation.set(Math.PI / 2, 0, 0); shaft.rotation.z = rz; pg.add(shaft);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(.016, .014, .16, 10), new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .7 })); grip.rotation.x = Math.PI / 2; grip.position.z = .6; pg.add(grip);
    const basket = new THREE.Mesh(new THREE.TorusGeometry(.045, .006, 6, 18), new THREE.MeshStandardMaterial({ color: '#222' })); basket.position.set(0, .03, -.52); basket.rotation.x = .3; pg.add(basket);
    pg.traverse(o => { if (o.isMesh) o.castShadow = true; }); });
  // breath in the cold: a soft cloud from each friend every few seconds, lit warm from behind
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const puffs = friends.map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#fff1e2', transparent: true, depthWrite: false, opacity: 0 })); above.add(sp); return sp; });
  // a little snow in the air
  const flakes = (() => { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = -6 + rnd() * 12; p[i * 3 + 1] = rnd() * 4; p[i * 3 + 2] = -5 + rnd() * 10; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffe9d0', size: .012, transparent: true, opacity: .8, depthWrite: false })); m.position.copy(HO); above.add(m); return m; })();
  // below the ice: a glowing ceiling with the hole cut in it, light falling through, specks in the water, a dark tank round the camera
  const POCKET = new THREE.Vector3(HO.x - 1.02, 0, HO.z), POCKET_R = .42;
  const FLOW = { value: 0 }, pocketBits = [];
  const UY = Y - .205, waterFog = new THREE.FogExp2('#0b2b35', .32);
  { const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 1, 1), cut(new THREE.MeshBasicMaterial({ color: '#5fa9b8', side: THREE.DoubleSide })));
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(255,255,255,${.04 + rnd() * .06})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 14, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; for (let k = 0; k < 40; k++) { g.beginPath(); let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - .5) * 90; y += (rnd() - .5) * 90; g.lineTo(x, y); } g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 5); tx.colorSpace = THREE.SRGBColorSpace; ceil.material.map = tx;
    ceil.rotation.x = Math.PI / 2; ceil.position.set(HO.x, UY, HO.z); below.add(ceil);
    // the air pocket over her head: a shallow dome up into the ice, its water surface a silver mirror seen from below
    const prev = ceil.material.onBeforeCompile; ceil.material.onBeforeCompile = sh => { prev(sh);
      sh.fragmentShader = sh.fragmentShader.replace('if (inside && uHole > .5) discard;', `if ((inside && uHole > .5) || (uHole > .5 && length(vW.xz - vec2(${POCKET.x.toFixed(3)}, ${POCKET.z.toFixed(3)})) < ${POCKET_R})) discard;`); };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(POCKET_R, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#a9dbe4', side: THREE.BackSide }));
    dome.scale.y = .15 / POCKET_R; dome.position.set(POCKET.x, UY, POCKET.z); below.add(dome); pocketBits.push(dome);
    const sheen = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(.8, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
    const surf = new THREE.Mesh(new THREE.CircleGeometry(POCKET_R * 1.02, 48), new THREE.MeshBasicMaterial({ map: sheen, color: '#e6f6fa', transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    surf.rotation.x = -Math.PI / 2; surf.position.set(POCKET.x, UY + .004, POCKET.z); below.add(surf); pocketBits.push(surf);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 14, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#061a21', side: THREE.BackSide })); tank.position.set(HO.x, UY - 7, HO.z); below.add(tank);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 40), new THREE.MeshBasicMaterial({ color: '#04141a' })); floor.rotation.x = -Math.PI / 2; floor.position.set(HO.x, UY - 14, HO.z); below.add(floor);
    const shaftTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), gx = g.createLinearGradient(0, 0, 64, 0);
      gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
      g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); })();
    for (let k = 0; k < 7; k++) { const w = .35 + rnd() * .5, r = new THREE.Mesh(new THREE.PlaneGeometry(w, 5.5), new THREE.MeshBasicMaterial({ map: shaftTex, color: '#cdeff5', transparent: true, opacity: .1 + rnd() * .08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      r.geometry.translate(0, -2.75, 0); r.position.set(HO.x + (rnd() - .5) * .8, UY, HO.z + (rnd() - .5) * .6); r.rotation.set((rnd() - .5) * .35, rnd() * Math.PI, (rnd() - .5) * .35); below.add(r); }
    const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = HO.x - 5 + rnd() * 10; p[i * 3 + 1] = UY - rnd() * 6; p[i * 3 + 2] = HO.z - 5 + rnd() * 10; }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pm = new THREE.PointsMaterial({ color: '#a8d8e0', size: .01, transparent: true, opacity: .5, depthWrite: false });
    pm.onBeforeCompile = sh => { sh.uniforms.uT = FLOW; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.x = mod(position.x - ${(HO.x - 5).toFixed(3)} + uT * .35, 10.0) + ${(HO.x - 5).toFixed(3)};`); };   // the current carries the specks downstream
    below.add(new THREE.Points(g2, pm)); }
  below.visible = false;
  const v = new THREE.Vector3(); let intactNow = false;
  return { HOLE, HO, Y, UY, POCKET, POLES, mk, friends, anna, feet, above, below,
    headOf: i => friends[i].bone('Head').getWorldPosition(new THREE.Vector3()), handOf: i => friends[i].bone('LeftHand').getWorldPosition(new THREE.Vector3()),
    showFriends: on => { friends.forEach(P => { P.group.visible = on; }); puffs.forEach(p => { p.visible = on; }); },
    // intact: the ice before she falls: no hole, no friends, no skis or poles, nobody under it
    intact: on => { intactNow = on; HOLE.value = on ? 0 : 1; pocketBits.forEach(o => { o.visible = !on; }); above.children.forEach(o => { if (!o.isPoints) o.visible = !on; }); feet.visible = !on; edgeRef.visible = edgeRef.visible && !on; },
    under: on => { below.visible = on; edgeRef.visible = !on && !intactNow; ravineSet.forEach(o => { o.visible = !on && !o.userData.gone; }); S.fog = on ? waterFog : airFog; S.environmentIntensity = on ? .25 : .9; },
    // pull: 0 holding still, 1 leaning back with everything; the skis rise a little with them
    set: (t, { pull = 0, life = 1 } = {}) => {
      friends.forEach((P, i) => { const breathe = .02 * Math.sin(t * 1.7 + i * 2), p = Math.max(0, Math.min(1, pull)); P.pose(POSE(i ? 1 : -1, p + breathe)); P.group.position.copy(P.base);
        const away = new THREE.Vector3(0, 0, i ? -1 : 1).multiplyScalar(.06 * p); P.group.position.add(away); });
      // the skis first (standing out of the hole, leaning toward whoever holds them, more as they pull), then both hands onto them
      friends.forEach((P, i) => { const p = Math.max(0, Math.min(1, pull)), side = i ? -1 : 1, toward = new THREE.Vector3(0, 0, side);
        const on = aimSki(i ? 0 : 1, new THREE.Vector3(.12, 1, 0).addScaledVector(toward, .22 + .3 * p), .03 * p);
        P.group.updateMatrixWorld(true); const left = new THREE.Vector3(1, 0, 0).applyQuaternion(P.group.quaternion), down = new THREE.Vector3(0, -.5, 0);
        P.reach('Left', on(.58).addScaledVector(toward, .045), left.clone().add(down)); P.reach('Right', on(.4).addScaledVector(toward, .045), left.clone().negate().add(down)); });
      placeAnna(t, life); FLOW.value = t;
      friends.forEach((P, i) => { const ph = ((t + i * 1.6) % 3.2) / 1.6, sp = puffs[i]; if (ph > 1) { sp.material.opacity = 0; return; }
        const h = P.bone('Head').getWorldPosition(v), f = new THREE.Vector3(0, 0, 1).applyQuaternion(P.group.quaternion);
        sp.position.copy(h).addScaledVector(f, .14 + .25 * ph).add(new THREE.Vector3(0, -.06 + .12 * ph, 0)); sp.scale.setScalar(.08 + .3 * ph); sp.material.opacity = .22 * Math.sin(Math.PI * ph); });
      flakes.position.set(HO.x + .05 * Math.sin(t * .3), HO.y - (t * .05) % .4, HO.z + t * .02);
    } };
}
