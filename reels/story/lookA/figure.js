// figure.js: look A's people. A real-proportioned, rigged mannequin (1.75 m, "Mannequin Female" by sketchpunk, CC BY) dressed
// for the cold: the skin pushed out along its normals (a padded jacket and trousers), matte cloth, a knitted hat on the head bone.
// With the low sun behind them they read as people, not toys, and they have no faces to get wrong.
//   const mk = await loadFigure();  const P = mk({ jacket, trousers, hat });  P.group, P.pose({ Bone: [x, y, z], ... }), P.bone(name)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export async function loadFigure() {
  const src = (await new GLTFLoader().loadAsync('/story/assets/models/mannequin.glb')).scene;
  return ({ jacket = '#1d2a3a', trousers = '#15181d', hat = '#2b2f36', puff = .018 } = {}) => {
    const root = SkeletonUtils.clone(src), group = new THREE.Group(); group.add(root);
    const bones = {}; root.traverse(o => { if (o.isBone) bones[o.name.replace(/_\d+$/, '')] = o; });
    root.traverse(o => { if (!o.isSkinnedMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      // one outward direction per position, so the seams (split vertices) move together and the cloth never tears open
      if (!o.geometry.attributes.puffN) { const P = o.geometry.attributes.position, N = o.geometry.attributes.normal, acc = new Map(), key = i => `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`;
        for (let i = 0; i < P.count; i++) { const k = key(i), v = acc.get(k) || [0, 0, 0]; v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); acc.set(k, v); }
        const pn = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const v = acc.get(key(i)), l = Math.hypot(...v) || 1; pn[i * 3] = v[0] / l; pn[i * 3 + 1] = v[1] / l; pn[i * 3 + 2] = v[2] / l; }
        o.geometry.setAttribute('puffN', new THREE.BufferAttribute(pn, 3)); }
      // cloth: one material, coloured by height on the body in its rest pose (legs trousers, the rest jacket), puffed out along the normal
      const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .92, metalness: 0 });
      m.onBeforeCompile = sh => { sh.uniforms.cJ = { value: new THREE.Color(jacket) }; sh.uniforms.cT = { value: new THREE.Color(trousers) };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRestY; attribute vec3 puffN;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRestY = position.y; transformed += puffN * ${puff.toFixed(3)};`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRestY; uniform vec3 cJ, cT;')
          .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( mix(cT, cJ, smoothstep(.93, .99, vRestY / REST_H)), opacity );'); };
      m.defines = { REST_H: 1.75 }; o.material = m; });
    // the hat: a knitted cap over the crown, on the head bone so it follows every turn of the head
    const head = bones.Head; if (head && hat) { const capM = new THREE.MeshStandardMaterial({ color: hat, roughness: 1, side: THREE.DoubleSide });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(.104, 24, 16), capM); cap.scale.set(1, 1.0, 1.08); cap.rotation.x = -.25; cap.castShadow = true;
      const wp = head.getWorldPosition(new THREE.Vector3()); cap.position.set(0, .14 / (head.getWorldScale(new THREE.Vector3()).y || 1), .005); head.add(cap); cap.userData.wp = wp;
}
    const rest = {}; for (const [n, b] of Object.entries(bones)) rest[n] = b.quaternion.clone();
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    // a pose: bone name -> [x, y, z] radians added to the rest pose (each bone's own axes)
    const pose = P => { for (const [n, b] of Object.entries(bones)) b.quaternion.copy(rest[n]);
      for (const [n, r] of Object.entries(P)) { const b = bones[n]; if (!b) continue; b.quaternion.multiply(q.setFromEuler(e.set(r[0], r[1], r[2], 'XYZ'))); }
      group.updateMatrixWorld(true); };
    // reach: put one hand (side 'Left' or 'Right') on a world point (or a foot, with chain ['UpLeg', 'Leg', 'Foot']) by turning the upper arm and forearm (two-bone IK).
    // The elbow bends toward pole (a world direction, e.g. down and outward). The bones' own +Y runs along the arm.
    const W = (b, v = new THREE.Vector3()) => b.getWorldPosition(v), Y1 = new THREE.Vector3(0, 1, 0);
    const aimBone = (b, dir) => { const wq = b.getWorldQuaternion(new THREE.Quaternion()), cur = Y1.clone().applyQuaternion(wq);
      const nq = new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize()).multiply(wq), pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
      b.quaternion.copy(pq.invert().multiply(nq)); b.updateMatrixWorld(true); };
    const reach = (side, target, pole, chain = ['Arm', 'ForeArm', 'Hand']) => { const A = bones[side + chain[0]], F = bones[side + chain[1]], Hd = bones[side + chain[2]]; group.updateMatrixWorld(true);
      const s = W(A), a = W(F).distanceTo(s), b = W(Hd).distanceTo(W(F)), d = target.clone().sub(s), c = Math.min(d.length(), (a + b) * .999), u = d.normalize();
      const w = pole.clone().addScaledVector(u, -pole.dot(u)).normalize(), al = Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c))));
      const e = s.clone().addScaledVector(u, a * Math.cos(al)).addScaledVector(w, a * Math.sin(al));
      aimBone(A, e.clone().sub(s)); aimBone(F, s.clone().addScaledVector(u, c).sub(W(F))); };
    // lying on her back: hands resting at her sides by the hips, elbows down. left: her left side, up: the way her face points (world)
    const restArms = (left, up, lift = 0) => { const hip = W(bones.Hips), feet = W(bones.LeftFoot).add(W(bones.RightFoot)).multiplyScalar(.5).sub(hip).normalize();
      [['Left', 1], ['Right', -1]].forEach(([sd, k]) => reach(sd, hip.clone().addScaledVector(left, .27 * k).addScaledVector(feet, .06).addScaledVector(up, lift - .02), left.clone().multiplyScalar(.4 * k).addScaledVector(up, -1))); };
    return { group, bones, pose, reach, restArms, bone: n => bones[n] };
  };
}
