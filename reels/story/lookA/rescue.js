// rescue.js: chapter 4 on the ice. The first team (three, in rust-red jackets) with a rope and a snow shovel; the second team (two)
// walking up the stream from below, one carrying a pointed garden shovel; the hole it cuts; Anna out on the ice beside the hole,
// her friends doing CPR. Every person is a look A figure, placed and posed per frame by RS.set(t, scene, u).
//   const RS = makeRescue(ST.S, H.mk, H);  RS.set(t, 'rope' | 'shovel' | 'walk' | 'stab' | 'haul' | 'ice', u, opts);  RS.hide()
// Points for the camera: RS.annaChest(), RS.annaHead(), RS.cut (the spade's hole), RS.team[i]
import * as THREE from 'three';
import { iceY } from '/story/look/ravine.js';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), fwdOf = y => V(Math.sin(y), 0, Math.cos(y)), leftOf = y => V(Math.cos(y), 0, -Math.sin(y));

export function makeRescue(S, mk, H) {
  const { HO, Y } = H, root = new THREE.Group(); S.add(root);
  const floor = (x, z) => Math.abs(z - HO.z) < 2.1 ? iceY(x) + .01 : Y;   // on the stream's ice, which falls 6 cm a metre downstream
  const team = [['#6e2c1f', '#17191d', '#2b2f36'], ['#7a3a1c', '#15171b', '#3a2b2b'], ['#5c2a24', '#1a1c20', '#23262c'],   // the first team
                ['#3c4430', '#16181c', '#2b2f36'], ['#6a4a22', '#15181d', '#3a2b2b']]                                        // the second
    .map(([j, tr, h]) => { const P = mk({ jacket: j, trousers: tr, hat: h }); root.add(P.group); return P; });
  const marie = mk({ jacket: '#22384f', trousers: '#181b20', hat: '#3a2b2b' }), torvind = mk({ jacket: '#3b2f45', trousers: '#16181c', hat: '#23262c' });
  const anna = mk({ jacket: '#4a2c2c', trousers: '#2a3a2e', hat: '#2b2f36' }); [marie, torvind, anna].forEach(P => root.add(P.group));
  const people = [...team, marie, torvind, anna];
  // the height of the ankle bone above the soles in the rest pose: a standing figure is lifted so its lower foot is that high
  const FOOT = (() => { const P = team[0]; P.group.position.set(0, 0, 0); P.group.rotation.set(0, 0, 0); P.pose({}); return P.bone('LeftFoot').getWorldPosition(V()).y; })();
  const stand = (P, x, z, yaw, pose) => { P.group.visible = true; P.group.position.set(x, 0, z); P.group.rotation.set(0, yaw, 0); P.pose(pose);
    const f = Math.min(P.bone('LeftFoot').getWorldPosition(V()).y, P.bone('RightFoot').getWorldPosition(V()).y); P.group.position.y = floor(x, z) + FOOT - f; P.group.updateMatrixWorld(true); };
  // kneeling: the same fold of the legs as the friends at the hole (knees on the ice, sitting back toward the heels)
  const KNEEL = (lean, head = .3) => ({ LeftUpLeg: [.25, 0, .06], RightUpLeg: [.25, 0, -.06], LeftLeg: [-1.65, 0, 0], RightLeg: [-1.65, 0, 0], LeftFoot: [.6, 0, 0], RightFoot: [.6, 0, 0],
    Spine: [.36 + lean, 0, 0], Spine1: [.14 + lean * .3, 0, 0], Spine2: [.06, 0, 0], Neck: [.05, 0, 0], Head: [head, 0, 0] });
  const kneel = (P, x, z, yaw, lean, head) => { P.group.visible = true; P.group.position.set(x, Y - .42, z); P.group.rotation.set(0, yaw, 0); P.pose(KNEEL(lean, head)); };
  const IDLE = (t, k) => ({ LeftArm: [1.3, 0, .06], RightArm: [1.3, 0, -.06], LeftForeArm: [0, 0, .12], RightForeArm: [0, 0, -.12], Spine: [.04 + .015 * Math.sin(t * .8 + k), 0, 0], Head: [.12, .15 * Math.sin(t * .3 + k * 2), 0] });
  // both hands on a point (or two), elbows bending down and out
  const hands = (P, l, r, yaw, down = 1) => { const L = leftOf(yaw); P.reach('Left', l, V(0, -down, 0).addScaledVector(L, .7)); P.reach('Right', r, V(0, -down, 0).addScaledVector(L, -.7)); };

  // the rope: a rescue line, re-laid every frame through the points it passes
  const rope = new THREE.Mesh(new THREE.BufferGeometry(), M('#b8562a', { roughness: .7 })); rope.castShadow = true; root.add(rope);
  const setRope = pts => { rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .009, 6); rope.visible = true; };
  // the shovels: local +y runs up the shaft from the top of the blade (the origin); the blade hangs below, its face toward local +z
  const wood = M('#5a3f28', { roughness: .75 }), steel = M('#8f959c', { metalness: .75, roughness: .35 }), blk = M('#1b1c1f', { roughness: .6 });
  const shovel = pointed => { const g = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.017, .019, 1.0, 10), wood); sh.position.y = .5; g.add(sh);
    const grip = new THREE.Mesh(new THREE.TorusGeometry(.05, .012, 6, 16), blk); grip.position.y = 1.06; g.add(grip);
    if (pointed) { const s = new THREE.Shape(); s.moveTo(-.11, 0); s.lineTo(.11, 0); s.lineTo(.115, -.19); s.quadraticCurveTo(.085, -.27, 0, -.31); s.quadraticCurveTo(-.085, -.27, -.115, -.19); s.closePath();
      const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false }), steel); b.position.z = -.002; g.add(b); }
    else { const b = new THREE.Mesh(new THREE.BoxGeometry(.3, .36, .008), M('#2d4a6b', { roughness: .45 })); b.position.y = -.18; g.add(b);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(.3, .012, .02), steel); lip.position.set(0, -.36, .006); g.add(lip); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(g); g.userData.blade = pointed ? .31 : .36; return g; };
  const snowShovel = shovel(false), spade = shovel(true);
  const orient = (g, top, dir, toward) => { const y = dir.clone().normalize(), z = toward.clone().addScaledVector(y, -toward.dot(y)).normalize(), x = V().crossVectors(y, z);
    g.visible = true; g.position.copy(top); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  // digging: standing behind the point B, the blade h above the ice (sunk 'sink' into it), the left hand on the grip, the right on the shaft
  const dig = (P, g, B, h, sink = 0, back = .85, lean = 0) => { const yaw = yawTo(P.at || B, B), fwd = fwdOf(yaw), at = B.clone().addScaledVector(fwd, -back), lift = Math.min(1, h / .5);
    stand(P, at.x, at.z, yaw, { LeftUpLeg: [.4, 0, .1], RightUpLeg: [-.12, 0, -.1], LeftLeg: [-.5, 0, 0], RightLeg: [-.3, 0, 0], LeftFoot: [.1, 0, 0],
      Spine: [.32 - .18 * lift + lean, 0, 0], Spine1: [.15 - .05 * lift, 0, 0], Neck: [.05, 0, 0], Head: [.4, 0, 0] });
    const tip = V(B.x, floor(B.x, B.z) + h - sink, B.z), G = P.group.position.clone().addScaledVector(fwd, .3).add(V(0, .9 + .3 * lift, 0)), dir = G.sub(tip).normalize();
    const top = tip.clone().addScaledVector(dir, g.userData.blade); orient(g, top, dir, fwd.clone().negate());
    hands(P, top.clone().addScaledVector(dir, 1.04), top.clone().addScaledVector(dir, .5), yaw); };
  // ice chips thrown up where a blade strikes: tau seconds after the strike
  const chipM = M('#e6f2f6', { roughness: .2 }), chips = Array.from({ length: 18 }, (_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.02, .012, .016), chipM); m.castShadow = true; root.add(m);
    const a = k * 2.4, sp = .5 + (k * .37 % 1); return { m, v: V(Math.cos(a) * sp * .45, 1 + (k * .61 % 1) * 1.4, Math.sin(a) * sp * .45) }; });
  const burst = (B, tau, n = 18, k = 1) => chips.forEach((c, i) => { const on = i < n && tau > 0 && tau < .75; c.m.visible = on; if (!on) return; const y0 = floor(B.x, B.z) + .01;
    c.m.position.set(B.x + c.v.x * tau * k, Math.max(y0, y0 + c.v.y * tau * k - 4.9 * tau * tau), B.z + c.v.z * tau * k); c.m.rotation.set(tau * 9 + i, tau * 7 + i, 0); });
  // the hole the spade cuts: black water in a ragged opening, over her
  const CUT = V(HO.x - 1.45, Y, HO.z - .05);   // clear of the first hole (which reaches 0.95 m upstream), over her head and shoulders
  const cutHole = (() => { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = .17 + .05 * Math.sin(k * 2.7 + 1); const x = Math.cos(a) * r * 1.35, y = Math.sin(a) * r; k ? s.lineTo(x, y) : s.moveTo(x, y); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), M('#06141a', { roughness: .06, metalness: .2 })); m.rotation.x = -Math.PI / 2; m.position.set(CUT.x, Y + .012, CUT.z); root.add(m); return m; })();
  const shards = Array.from({ length: 7 }, (_, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.09 + (k % 3) * .03, .03, .06 + (k % 2) * .03), M('#cfe4ec', { roughness: .15 })); const a = k / 7 * Math.PI * 2 + .3;
    m.position.set(CUT.x + Math.cos(a) * .34, Y + .02, CUT.z + Math.sin(a) * .26); m.rotation.set(.1 * (k % 3 - 1), a, .15 * (k % 2 - .5)); m.castShadow = true; root.add(m); return m; });

  // Anna on the ice: on her back beside the hole, feet toward it, head downstream; her left side toward +z
  const FEET = V(HO.x + .8, 0, HO.z + 1.2), ANNA_POSE = { LeftArm: [1.35, 0, .12], RightArm: [1.35, 0, -.12], LeftForeArm: [0, 0, .15], RightForeArm: [0, 0, -.15], Neck: [0, .1, 0], Head: [0, .3, 0],
    LeftUpLeg: [0, 0, .05], RightUpLeg: [0, 0, -.05], LeftFoot: [-.5, 0, 0], RightFoot: [-.5, 0, 0] };
  const LIFT = (() => { anna.group.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); anna.group.position.set(0, 0, 0); anna.pose(ANNA_POSE);
    return -new THREE.Box3().setFromObject(anna.group, true).min.y + .02; })();   // the cloth is puffed 2 cm past the skin
  const layAnna = (jolt = 0) => { anna.group.visible = true; anna.group.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); anna.group.position.set(FEET.x, Y + LIFT, FEET.z);
    anna.pose({ ...ANNA_POSE, Spine: [-.12 * jolt, 0, 0], Spine1: [-.06 * jolt, 0, 0], LeftArm: [1.35, 0, .12 + .25 * jolt], RightArm: [1.35, 0, -.12 - .25 * jolt] }); };
  const W = n => anna.bone(n).getWorldPosition(V());

  const hide = () => { people.forEach(P => { P.group.visible = false; }); [rope, snowShovel, spade, cutHole, ...shards].forEach(o => { o.visible = false; }); chips.forEach(c => { c.m.visible = false; }); };
  const idle = (t, i, x, z, toward) => stand(team[i], x, z, yawTo(V(x, 0, z), toward), IDLE(t, i));
  // walking, stepped by distance: d metres walked so far
  const walk = (P, x, z, yaw, d) => { const ph = d / .72 * Math.PI, s = Math.sin(ph);
    stand(P, x, z, yaw, { LeftUpLeg: [.42 * s, 0, .05], RightUpLeg: [-.42 * s, 0, -.05], LeftLeg: [-(.15 + .5 * Math.max(0, Math.cos(ph))), 0, 0], RightLeg: [-(.15 + .5 * Math.max(0, -Math.cos(ph))), 0, 0],
      LeftArm: [1.3, 0, -.3 * s], RightArm: [1.3, 0, -.3 * s], LeftForeArm: [0, 0, .2], RightForeArm: [0, 0, -.2], Spine: [.1, 0, 0], Head: [.1, 0, 0] });
    P.group.position.y += .025 * Math.abs(Math.cos(ph)); };

  // scene: which moment of the rescue; u: 0..1 through it (or seconds, where noted); o: the friends' ski grip from the hole scene
  const set = (t, scene, u = 0, o = {}) => { hide();
    if (scene === 'rope') {   // two of the first team haul on a rope tied to her boots; the third stands by with the shovel down
      const T = o.tie, p = o.pull; [[2.4, .25], [3.25, .4]].forEach(([dx, dz], i) => { const P = team[i], x = HO.x + dx, z = HO.z + dz, yaw = yawTo(V(x, 0, z), T);
        stand(P, x, z, yaw, { LeftUpLeg: [.55, 0, .08], RightUpLeg: [-.25, 0, -.08], LeftLeg: [-.35, 0, 0], RightLeg: [-.12, 0, 0], LeftFoot: [-.15, 0, 0],
          Spine: [-.18 - .16 * p, 0, 0], Spine1: [-.06 - .04 * p, 0, 0], Neck: [.12, 0, 0], Head: [.3, 0, 0] }); });
      const h = team.slice(0, 2).map((P, i) => { const f = fwdOf(P.group.rotation.y); return P.group.position.clone().addScaledVector(f, .38 - .06 * p).add(V(0, .92 - .05 * i, 0)); });
      const along = h[0].clone().sub(T).setY(0).normalize();
      team.slice(0, 2).forEach((P, i) => hands(P, h[i].clone().addScaledVector(along, -.07), h[i].clone().addScaledVector(along, .07), P.group.rotation.y, .6));
      const tail = V(HO.x + 4.3, floor(HO.x + 4.3, HO.z + .6) + .012, HO.z + .6);
      setRope([T, T.clone().lerp(h[0], .5).add(V(0, -.04 * (1 - p), 0)), h[0], h[0].clone().lerp(h[1], .5), h[1], h[1].clone().lerp(tail, .45).setY(tail.y + .15), tail, tail.clone().add(V(.6, 0, -.3))]);
      idle(t, 2, HO.x + 1.3, HO.z + 1.7, HO);
      orient(snowShovel, V(HO.x + 1.0, Y + .025, HO.z - 1.2), V(1, 0, .3), UP);   // lying on the ice, blade up
    }
    if (scene === 'shovel') {   // the third strikes the ice over her with the snow shovel; it bounces off
      const B = V(HO.x - 1.3, 0, HO.z + .1), ph = (u % 1), h = ph < .55 ? .5 * ss(ph / .55) : ph < .66 ? .5 * (1 - ((ph - .55) / .11) ** 2) : .05 * Math.sin((ph - .66) / .34 * Math.PI);
      team[2].at = V(B.x, 0, B.z + 1); dig(team[2], snowShovel, B, Math.max(0, h), 0, .85, ph > .55 && ph < .75 ? .12 : 0); burst(B, (ph - .66) * 1.1, 8, .6);
      idle(t, 0, HO.x + 1.3, HO.z + 1.3, B); idle(t, 1, HO.x + 2.2, HO.z - .9, B);
    }
    if (scene === 'walk') {   // the second team coming up the stream from below, the spade in the first one's hand
      [[0, 1.55], [1.2, .75]].forEach(([lag, dz], i) => walk(team[3 + i], o.x + lag, HO.z + dz, -Math.PI / 2, o.d + i * .35));   // o.x: the leader's x; o.d: metres walked
      const P = team[3], hd = P.bone('RightHand').getWorldPosition(V()), f = fwdOf(-Math.PI / 2), dir = UP.clone().multiplyScalar(1).addScaledVector(f, -.75).normalize();
      orient(spade, hd.clone().addScaledVector(dir, -.42), dir, leftOf(-Math.PI / 2).negate());
      idle(t, 0, HO.x + .6, HO.z + 1.2, V(o.x, 0, HO.z + 1)); idle(t, 1, HO.x + 1.7, HO.z - .8, V(o.x, 0, HO.z)); idle(t, 2, HO.x - .4, HO.z + 1.4, V(o.x, 0, HO.z));
    }
    if (scene === 'stab') {   // u seconds from the first thrust: two short thrusts, the third goes through and the hole opens
      const strikes = [0, .75, 1.5], last = strikes.filter(s => u >= s).pop() ?? -1, since = u - last, k = strikes.indexOf(last);
      const h = u < 0 ? .3 : since < .12 ? .3 * (1 - since / .12) : k === 2 ? 0 : since < .5 ? .3 * ss((since - .25) / .25) : .3, sink = k === 2 ? .16 * ss(since / .25) : 0;
      team[3].at = V(CUT.x, 0, CUT.z + 1); dig(team[3], spade, CUT, h, sink, .72, .1); burst(CUT, since - .1, k === 2 ? 18 : 6, k === 2 ? 1 : .5);
      if (u > 1.6) { const g = ss((u - 1.6) / .5); cutHole.visible = true; cutHole.scale.setScalar(.2 + .8 * g); shards.forEach((m, i) => { m.visible = g > i / 9; }); }
      idle(t, 4, CUT.x + .9, CUT.z - 1.0, CUT); idle(t, 0, HO.x + 1.2, HO.z + 1.4, CUT); idle(t, 1, HO.x + 1.5, HO.z - 1.2, CUT);
    }
    if (scene === 'haul') {   // kneeling either side of the cut, arms down into the water, rocking back; p 0..1 the heave
      const p = o.pull; [-1, 1].forEach((sd, i) => { const P = team[i], x = CUT.x + .05, z = CUT.z + sd * .62, yaw = yawTo(V(x, 0, z), CUT); kneel(P, x, z, yaw, .5 - .4 * p, .45);
        const g = V(CUT.x, Y - .28 + .22 * p, CUT.z + sd * .09); hands(P, g.clone().add(V(-.07, 0, 0)), g.clone().add(V(.07, 0, 0)), yaw, .3); });
      cutHole.visible = true; cutHole.scale.setScalar(1.6); shards.forEach(m => { m.visible = true; });
      idle(t, 3, CUT.x + 1.3, CUT.z - 1.3, CUT); idle(t, 2, CUT.x + 2.85, CUT.z + .15, CUT); idle(t, 4, CUT.x + 1.8, CUT.z + 1.25, CUT);   // beyond the cut, clear of the first hole
    }
    if (scene === 'ice') {   // Anna out on the ice. o.pulse: a hand at her neck; o.cpr: Marie compressing, Torvind at her head (u seconds)
      layAnna(o.jolt || 0); cutHole.visible = true; cutHole.scale.setScalar(1.6); shards.forEach(m => { m.visible = true; });
      const chest = W('Spine2'), head = W('Head'), neck = W('Neck');
      if (o.pulse) { const x = chest.x - .1, z = chest.z - .55; kneel(team[0], x, z, 0, .45, .5); team[0].reach('Right', neck.clone().add(V(0, .06, -.07)), V(0, -1, 0)); team[0].reach('Left', V(x + .2, Y + .2, z + .25), V(0, -1, 0)); }
      else idle(t, 0, chest.x + .5, chest.z - 1.7, chest);
      if (o.cpr) { const c = Math.max(0, Math.sin(u * 1.8 * Math.PI * 2)), x = chest.x, z = chest.z + .58; kneel(marie, x, z, Math.PI, .5 + .12 * c, .4);
        const top = chest.y + .13 - .045 * c; hands(marie, V(chest.x + .02, top, chest.z + .02), V(chest.x - .02, top + .02, chest.z + .02), Math.PI, .1);
        kneel(torvind, head.x + .52, head.z + .08, -Math.PI / 2, .62, .5); hands(torvind, head.clone().add(V(.02, .06, .1)), head.clone().add(V(.02, .06, -.1)), -Math.PI / 2, .4); }
      [[1, head.x + 1.5, chest.z - 1.0], [2, head.x + 1.3, chest.z + 1.5], [3, FEET.x - .1, chest.z - 1.6], [4, FEET.x + .1, chest.z + 1.7]].forEach(([i, x, z]) => idle(t, i, x, z, chest));
    }
  };
  return { set, hide, team, anna, marie, torvind, CUT, FEET, floor, annaChest: () => W('Spine2'), annaHead: () => W('Head'), annaNeck: () => W('Neck') };
}
