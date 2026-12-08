// heli.js — the Sea King (CC0 model, real size, nose toward +z) with its own spinning main rotor: the model's rotor is part
// of its body mesh, so its blades are cut out of the mesh and a 5-blade rotor, 18.9 m across like the real Sea King's, turns in
// their place, with a faint blurred disc when it spins fast. No real air force: the panels are plain rescue yellow and the lettering,
// serial and crest are cut out of the mesh.
//   const HL = await makeHeli();  HL.group; HL.spin(t, rpmScale = 1)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function makeHeli(renderer) {
  const g = new THREE.Group(), body = (await new GLTFLoader().loadAsync('/story/assets/models/seaking.glb')).scene; g.add(body); body.updateMatrixWorld(true);
  // 1 the model's own rotor: in its large meshes, drop every triangle that lies high up and well out from the rotor hub (the blades),
  //   keeping the cabin roof (low), the tail fin (far back, narrow) and the hub itself
  const HUB = new THREE.Vector3(-.04, 4.55, -1.2), keep = p => p.y < 3.25 || Math.hypot(p.x - HUB.x, p.z - HUB.z) < 1.3 || (Math.abs(p.x) < 1.3 && (p.z < -7.5 || p.y < 4.15));
  body.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const b = new THREE.Box3().setFromObject(o); if (b.max.x - b.min.x < 8) return;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), pos = geo.attributes.position, m = o.matrixWorld, v = new THREE.Vector3(), keepTri = [];
    for (let i = 0; i < pos.count; i += 3) { let k = false; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(pos, i + j).applyMatrix4(m); if (keep(v)) k = true; } keepTri.push(k); }
    const out = new THREE.BufferGeometry(); for (const [name, attr] of Object.entries(geo.attributes)) { const a = []; for (let i = 0; i < pos.count; i++) if (keepTri[Math.floor(i / 3)]) for (let c = 0; c < attr.itemSize; c++) a.push(attr.array[i * attr.itemSize + c]);
      out.setAttribute(name, new THREE.Float32BufferAttribute(a, attr.itemSize, attr.normalized)); } o.geometry = out; });
  // 2 no real air force: the painted panels (with roundels, RAF lettering and a serial) become plain rescue yellow; the badge goes
  body.traverse(o => { if (!o.isMesh) return; if (/badge/i.test(o.parent?.name || '')) o.visible = false;
    if (/seaking_paint/i.test(o.material.name)) { o.material = new THREE.MeshStandardMaterial({ color: '#f2c21a', roughness: .5, metalness: .1 }); } });
  // the lettering ('RAF', 'RESCUE', 'ROYAL AIR FORCE'), the serial and the crest are not in any texture: they are thin geometry
  //   inside the two big body meshes, coloured through palette column 38 (the near-black) and 14, 18, 26 (the crest). Cut them out.
  cutColumns(body, [38, 14, 18, 26]);
  const hub = new THREE.Group(); hub.position.set(-.04, 4.55, -1.2); g.add(hub);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, .5, 12), new THREE.MeshStandardMaterial({ color: '#3a3d42', metalness: .6, roughness: .4 })); mast.position.y = -.2; hub.add(mast);
  const bladeM = new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: .6 }), blades = new THREE.Group(); hub.add(blades);
  for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(9.2, .06, .46), bladeM); b.position.x = 4.75; const arm = new THREE.Group(); arm.rotation.y = k * Math.PI * 2 / 5; arm.add(b); blades.add(arm); b.castShadow = true; }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(9.45, 48), new THREE.MeshBasicMaterial({ color: '#2a2c30', transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide }));
  disc.rotation.x = -Math.PI / 2; hub.add(disc);
  const update = () => g.updateMatrixWorld(true);
  // about 200 rpm for a Sea King's main rotor: 3.4 turns a second; seen on video it strobes, so blades show at reduced speed
  const spin = (t, k = 1) => { update(); blades.rotation.y = t * 2.1 * k; disc.visible = k > .5; bladeM.transparent = k > .5; bladeM.opacity = k > .5 ? .55 : 1; };
  return { group: g, spin, update };
}
// drop the triangles of the two big body meshes whose UV picks one of the given palette columns (the strip is 256 wide)
function cutColumns(body, cols, test = () => true) {
  body.traverse(o => { if (!o.isMesh || !/Object_[45]$/.test(o.name)) return; const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, U = geo.attributes.uv, P = geo.attributes.position, keepTri = [], v = new THREE.Vector3();
    for (let i = 0; i < U.count; i += 3) { const u = (U.getX(i) + U.getX(i + 1) + U.getX(i + 2)) / 3, X = Math.min(255, Math.max(0, Math.floor(((u % 1) + 1) % 1 * 256)));
      v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); keepTri.push(!(cols.includes(X) && test(v))); }
    const out = new THREE.BufferGeometry(); for (const [name, attr] of Object.entries(geo.attributes)) { const a = []; for (let i = 0; i < U.count; i++) if (keepTri[Math.floor(i / 3)]) for (let c = 0; c < attr.itemSize; c++) a.push(attr.array[i * attr.itemSize + c]);
      out.setAttribute(name, new THREE.Float32BufferAttribute(a, attr.itemSize, attr.normalized)); } o.geometry = out; });
}

