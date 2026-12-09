// skiers.js: the three of them on skis, coming down the south slope of the ravine to the stream. Each skier is a figure in a
// skiing crouch with two skis under the boots and a pole in each hand; place() stands them on the snow at a point on the run,
// facing along it, leaning into the turns.
//   const SK = makeSkiers(mk, ground);  SK.skiers[i].place(s, t, { fall })   s: 0 the top of the run .. 1 the stream
//   SK.path(s) -> world point on the run
import * as THREE from 'three';
const ski = M => { const g = new THREE.BoxGeometry(.075, .016, 1.75, 1, 1, 30), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = Math.max(0, (z - .62) / .25); p.setY(i, p.getY(i) + k * k * .07); if (z > .75) p.setX(i, p.getX(i) * (1 - (z - .75) * 2.2)); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, M); m.castShadow = true; return m; };
const pole = () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: .8, roughness: .3 });
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(.008, .009, 1.2, 6), m); sh.position.y = -.6; g.add(sh);
  const b = new THREE.Mesh(new THREE.TorusGeometry(.045, .006, 6, 16), new THREE.MeshStandardMaterial({ color: '#222' })); b.rotation.x = Math.PI / 2; b.position.y = -1.1; g.add(b);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; };

export function makeSkiers(mk, ground, { top = [-4, -43], bottom = [6, -2.7], who: whoIn } = {}) {
  // the run: from the plateau down the steep south slope to the stream, in long S-turns that die out toward the bottom
  const path = s => { const x = top[0] + (bottom[0] - top[0]) * s + 5 * Math.sin(s * Math.PI * 3.2) * Math.max(0, 1 - s) ** 1.3, z = top[1] + (bottom[1] - top[1]) * s;
    return new THREE.Vector3(x, ground(x, z), z); };
  const who = [{ jacket: '#4a2c2c', trousers: '#2a3a2e', hat: '#2b2f36', ski: '#b8332c' },   // Anna (the same colours as under the ice)
               { jacket: '#22384f', trousers: '#181b20', hat: '#3a2b2b', ski: '#2d5d8a' },   // Marie
               { jacket: '#3b2f45', trousers: '#16181c', hat: '#23262c', ski: '#e0b33a' }];  // Torvind
  const skiers = (whoIn || who).map(c => {
    const P = mk(c), g = new THREE.Group(), M = new THREE.MeshStandardMaterial({ color: c.ski, roughness: .35, metalness: .1 });
    g.add(P.group); const skis = [ski(M), ski(M)]; skis.forEach(s => g.add(s)); const poles = [pole(), pole()]; poles.forEach(p => g.add(p));
    const fwd = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4();
    // s on the run; t the film time (for the pole plant rhythm); crouch 0..1; fall 0..1 pitches her forward, head first
    const place = (s, t, { crouch = .6, fall = 0, stand = 0, dx = 0 } = {}) => {
      const a = path(Math.max(0, s - .004)), b = path(Math.min(1, s + .004)); fwd.subVectors(b, a); const slope = fwd.y / Math.hypot(fwd.x, fwd.z); fwd.y = 0; fwd.normalize();
      const turn = (path(Math.min(1, s + .02)).x - 2 * path(s).x + path(Math.max(0, s - .02)).x) * 40;   // sideways curvature: lean into it
      side.crossVectors(up, fwd).normalize();
      g.position.copy(path(s)).addScaledVector(side, dx); g.position.y = ground(g.position.x, g.position.z); m4.makeBasis(side.clone().negate(), up, fwd); g.quaternion.setFromRotationMatrix(m4);
      // pitch the whole skier to the slope, roll into the turn
      g.rotateX(-Math.atan(slope) * (1 - fall)); g.rotateZ(THREE.MathUtils.clamp(turn, -.35, .35) * (1 - stand));
      const c = crouch * (1 - stand), plant = Math.max(0, Math.sin(t * 5.5));
      P.pose({ LeftUpLeg: [.25 + .55 * c, 0, .05], RightUpLeg: [.25 + .55 * c, 0, -.05], LeftLeg: [-.3 - .9 * c, 0, 0], RightLeg: [-.3 - .9 * c, 0, 0], LeftFoot: [.15 + .35 * c, 0, 0], RightFoot: [.15 + .35 * c, 0, 0],
        Spine: [.15 + .3 * c + 1.2 * fall, 0, 0], Spine1: [.08 + .1 * c + .3 * fall, 0, 0], Neck: [-.1 * c, 0, 0], Head: [-.2 * c - .3 * fall, 0, 0],
        LeftArm: [1.05 + .25 * stand - .6 * fall, 0, (.55 + .1 * plant) * (1 - stand) + .2 * stand + .6 * fall], RightArm: [1.05 + .25 * stand - .6 * fall, 0, -(.55 + .1 * plant) * (1 - stand) - .2 * stand - .6 * fall], LeftForeArm: [0, 0, .45 - .2 * stand], RightForeArm: [0, 0, -.45 + .2 * stand] });
      P.group.position.set(0, -.08 * c, 0);
      // the skis run under the boots, along the run; the poles hang from the hands back toward the snow
      g.updateMatrixWorld(true);
      ['LeftFoot', 'RightFoot'].forEach((n, k) => { const f = g.worldToLocal(P.bone(n).getWorldPosition(new THREE.Vector3())); skis[k].position.set(f.x, f.y - .07, f.z + .08 + .02); skis[k].rotation.set(fall * .6, 0, 0); skis[k].visible = true; });
      ['LeftHand', 'RightHand'].forEach((n, k) => { const h = g.worldToLocal(P.bone(n).getWorldPosition(new THREE.Vector3())); poles[k].position.copy(h); poles[k].rotation.set((-.45 - .3 * plant) * (1 - stand) - .08 * stand, 0, (k ? -1 : 1) * (.12 + .1 * stand)); });
    };
    return { P, group: g, place };
  });
  return { skiers, path };
}
