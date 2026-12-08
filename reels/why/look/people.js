// people.js — Road Reasons' cast, our own designs: Hank (the trucker) and Dot (road crew). Real size (feet on y = 0, facing +z),
// toon-shaded in three tones, a black ink outline on the characters only, a drawn face.
//   const P = makePerson('hank' | 'dot');  P.userData.pose(p)  P.userData.face(expr, { talk, blink })  P.userData.height
// A pose is a plain object of joint angles (radians), any subset of POSE_KEYS; missing keys are 0 (standing, arms down).
// Helpers: POSES (stand, walk(phase), sit, steer, point, wave(phase), shrug, ohno, look), blendPose(a, b, u).
// Joints: hip (lower the body: drop in metres), lean (forward), head yaw/pitch/tilt; each arm: shoulder swing (forward +),
// shoulder raise (out to the side +), elbow (bend +), twist; each leg: hip swing (forward +), knee (bend +).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const GRAD = (() => { const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...o });
// the ink line: the same mesh again, black, back faces only, pushed out along its normals
const inkMat = w => { const m = new THREE.MeshBasicMaterial({ color: '#141414', side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`); }; return m; };
const add = (parent, geo, mat, pos, { rot = [0, 0, 0], scale = [1, 1, 1], ink = .012 } = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale); m.castShadow = true; parent.add(m);
  if (ink) m.add(new THREE.Mesh(geo, inkMat(ink / Math.max(...scale)))); return m; };
const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 16);
const joint = (parent, pos) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };
const plaid = (base, line) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  x.globalAlpha = .55; x.fillStyle = line; for (let i = 0; i < 128; i += 32) { x.fillRect(i, 0, 12, 128); x.fillRect(0, i, 128, 12); } x.globalAlpha = .25; x.fillStyle = '#ffffff'; for (let i = 16; i < 128; i += 32) { x.fillRect(i, 0, 3, 128); x.fillRect(0, i, 128, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; return t; };
// the face: eyes, brows, mouth drawn on a canvas; expr neutral | shock | grin | worry, talk 0..1 opens the mouth, blink shuts the eyes
function face(style) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  let last = '';
  const draw = (e = 'neutral', { talk = 0, blink = false } = {}) => { const key = `${e}|${talk.toFixed(1)}|${blink}`; if (key === last) return; last = key;
    x.clearRect(0, 0, 256, 256); x.lineCap = 'round'; x.strokeStyle = x.fillStyle = '#1a1412';
    const ey = style.eyeY ?? 112, ex = style.eyeX ?? 46, big = e === 'shock' ? 1.35 : 1, squint = e === 'grin' ? .55 : 1;
    for (const s of [-1, 1]) {
      if (blink) { x.lineWidth = 7; x.beginPath(); x.moveTo(128 + s * ex - 14, ey + 2); x.quadraticCurveTo(128 + s * ex, ey + 8, 128 + s * ex + 14, ey + 2); x.stroke(); }
      else { x.save(); x.translate(128 + s * ex, ey); x.scale(1, squint); x.beginPath(); x.ellipse(0, 0, 13 * big, 19 * big, 0, 0, Math.PI * 2); x.fill(); x.restore();
        if (e !== 'grin') { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128 + s * ex + 4, ey - 7 * big, 4.5 * big, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1a1412'; } }
      const by = ey - 38 - (e === 'shock' ? 14 : 0), tilt = { neutral: 0, shock: -4, grin: -2, worry: 14 }[e] * s;
      x.lineWidth = style.brow ?? 11; x.beginPath(); x.moveTo(128 + s * (ex - 20), by + (e === 'worry' ? -tilt : 0)); x.lineTo(128 + s * (ex + 20), by + (e === 'worry' ? tilt : 0) - (e === 'neutral' ? 2 : 0)); x.stroke(); }
    const my = style.mouthY ?? 178; x.lineWidth = 8;
    if (e === 'shock') { x.beginPath(); x.ellipse(128, my + 4, 16, 22 + 6 * talk, 0, 0, Math.PI * 2); x.fill(); }
    else if (talk > .15) { x.beginPath(); x.ellipse(128, my + 2, 20, 4 + 16 * talk, 0, 0, Math.PI * 2); x.fill(); }   // talking: the mouth opens with the voice
    else if (e === 'grin') { x.beginPath(); x.moveTo(98, my - 6); x.quadraticCurveTo(128, my + 30, 158, my - 6); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(104, my - 4, 48, 7); }
    else if (e === 'worry') { x.beginPath(); x.moveTo(108, my + 6); x.quadraticCurveTo(128, my - 6, 148, my + 6); x.stroke(); }
    else { x.beginPath(); x.moveTo(110, my); x.quadraticCurveTo(128, my + 8, 146, my); x.stroke(); }
    t.needsUpdate = true; };
  draw(); return { tex: t, draw };
}
// the body plan of each character: lengths in metres, colours, and the parts that make it them
const PLAN = {
  hank: { height: 1.85, hipY: .9, hipX: .12, thigh: .42, shin: .4, legR: .095, torso: [.56, .62, .36], torsoY: .3, shoulderY: .52, shoulderX: .34, upper: .3, fore: .28, armR: .075, handR: .082, neckY: .66, skin: '#d99c74' },
  person: { height: 1.74, hipY: .84, hipX: .1, thigh: .4, shin: .37, legR: .075, torso: null, torsoY: .17, shoulderY: .4, shoulderX: .25, upper: .26, fore: .25, armR: .056, handR: .062, neckY: .6, skin: '#e8b896' },
  dot:  { height: 1.81, hipY: .86, hipX: .1, thigh: .4, shin: .38, legR: .08, torso: null, torsoY: .17, shoulderY: .42, shoulderX: .27, upper: .26, fore: .25, armR: .06, handR: .07, neckY: .64, skin: '#8a5a3c' },
};
export const POSE_KEYS = ['drop', 'lean', 'headYaw', 'headPitch', 'headTilt', 'lSwing', 'lRaise', 'lElbow', 'lTwist', 'rSwing', 'rRaise', 'rElbow', 'rTwist', 'lHip', 'lKnee', 'rHip', 'rKnee', 'turn'];
// a pose mirrored left for right (point the other way, wave the other hand); head turns and tilts flip too
export const mirrorPose = p => { const o = {}; for (const [k, v] of Object.entries(p)) { const m = k.startsWith('l') && k !== 'lean' ? 'r' + k.slice(1) : k.startsWith('r') ? 'l' + k.slice(1) : k; o[m] = ['headYaw', 'headTilt', 'turn'].includes(k) ? -v : v; } return o; };
export const blendPose = (a, b, u) => { const o = {}; for (const k of POSE_KEYS) o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * u; return o; };
export const POSES = {
  stand: { lRaise: .12, rRaise: .12, lElbow: .15, rElbow: .15 },
  // a walk cycle: phase 0..1 per two steps; legs swing, knees bend on the passing leg, arms swing against the legs, a small bob
  walk: ph => { const a = Math.sin(ph * Math.PI * 2), b = Math.cos(ph * Math.PI * 2);
    return { lHip: .42 * a, rHip: -.42 * a, lKnee: .55 * Math.max(0, -b) + .08, rKnee: .55 * Math.max(0, b) + .08, lSwing: -.38 * a, rSwing: .38 * a, lRaise: .12, rRaise: .12, lElbow: .35, rElbow: .35, drop: .025 * Math.abs(b), lean: .06 }; },
  sit: { drop: .38, lHip: 1.45, rHip: 1.45, lKnee: 1.45, rKnee: 1.45, lRaise: .1, rRaise: .1, lElbow: .3, rElbow: .3 },
  steer: { drop: .38, lHip: 1.45, rHip: 1.45, lKnee: 1.45, rKnee: 1.45, lSwing: .75, rSwing: .75, lElbow: .95, rElbow: .95, lRaise: .25, rRaise: .25, lean: .1 },
  point: { rSwing: .55, rRaise: 1.25, rElbow: .05, lRaise: .12, lElbow: .2, headYaw: -.45 },   // out to the side: an arm aimed at the camera foreshortens to nothing
  wave: ph => ({ rRaise: 2.5, rElbow: .7 + .35 * Math.sin(ph * Math.PI * 2), rSwing: .15, lRaise: .12, lElbow: .2, headTilt: .08 }),
  shrug: { lRaise: .55, rRaise: .55, lElbow: 1.5, rElbow: 1.5, lSwing: .3, rSwing: .3, headTilt: .15 },
  // raking: both hands forward and low on a handle, the body leaning in; phase 0..1 pulls the rake back and pushes it out
  rake: ph => { const k = Math.sin(ph * Math.PI * 2); return { lean: .28, lSwing: .7 + .25 * k, rSwing: .95 + .25 * k, lElbow: .5, rElbow: .2, lRaise: .05, rRaise: .1, lHip: .12, rHip: -.08, lKnee: .2, rKnee: .1, headPitch: .25 }; },
  ohno: { lRaise: 2.3, rRaise: 2.3, lTwist: 1.57, rTwist: 1.57, lElbow: 2.3, rElbow: 2.3, lSwing: .2, rSwing: .2, lean: -.05 },   // hands on the head, not above it
};
// makePerson('person', spec): the One Bad Day cast. spec: { skin, hair: 'short' | 'long' | 'bun' | 'none', hairCol, top, topS (an
// open jacket's front, or null), legs, boots, hat: 'none' | 'beanie' | 'helmet' | 'surgical', hatCol, glasses, mask, slim }
export function makePerson(kind = 'hank', spec = {}) {
  const L = kind === 'person' ? { ...PLAN.person, skin: spec.skin || PLAN.person.skin, ...(spec.slim ? { torsoScale: .92 } : {}) } : PLAN[kind], P = new THREE.Group(), sk = toon(L.skin), parts = {};
  const root = joint(P, [0, L.hipY, 0]);   // the hips: everything hangs from here; drop lowers it (sitting, the walk's bob)
  const torso = joint(root, [0, 0, 0]);
  let mats;
  if (kind === 'hank') mats = { leg: toon('#3b5578'), boot: toon('#4a3324'), sleeve: toon('#ffffff', { map: plaid('#b3262a', '#3a0d10') }), fore: sk };
  else if (kind === 'person') mats = { leg: toon(spec.legs || '#3a3f4a'), boot: toon(spec.boots || '#2a2420'), sleeve: toon(spec.top || '#4a6a8a'), fore: toon(spec.top || '#4a6a8a') };
  else mats = { leg: toon('#2c3550'), boot: toon('#2a2420'), sleeve: toon('#2c3550'), fore: toon('#2c3550') };
  // legs: a hip joint, the thigh hanging from it, a knee joint, the shin, the boot
  for (const s of [-1, 1]) { const side = s < 0 ? 'l' : 'r', hip = joint(root, [s * L.hipX, 0, 0]);
    add(hip, cap(L.legR, L.thigh - L.legR * 2), mats.leg, [0, -L.thigh / 2, 0]);
    const knee = joint(hip, [0, -L.thigh, 0]); add(knee, cap(L.legR * .92, L.shin - L.legR * 2), mats.leg, [0, -L.shin / 2, 0]);
    add(knee, new RoundedBoxGeometry(L.legR * 1.9, .12, .3, 3, .04), mats.boot, [0, .06 - (L.hipY - L.thigh), .05]);   // the boot's centre 6 cm up: its sole on the ground when standing
    parts[side + 'Hip'] = hip; parts[side + 'Knee'] = knee; }
  // the body
  if (kind === 'hank') { add(torso, new RoundedBoxGeometry(...L.torso, 4, .12), mats.sleeve, [0, L.torsoY, 0]); add(torso, new RoundedBoxGeometry(.5, .1, .3, 3, .04), toon('#2a2522'), [0, .02, 0], { ink: .008 }); }
  else if (kind === 'person') { const k = L.torsoScale || 1;
    add(torso, new THREE.CapsuleGeometry(.19, .3, 8, 20), mats.sleeve, [0, L.torsoY, 0], { scale: [1.02 * k, 1, .78 * k] });
    // the front: a zip line (spec.topS), or reflective bands round the body (spec.bands)
    if (spec.topS) add(torso, new THREE.BoxGeometry(.018, .42, .02), toon(spec.topS), [0, L.torsoY + .02, .152 * k], { ink: 0 });
    if (spec.bands) for (const y of [.06, .2]) add(torso, new THREE.CylinderGeometry(.196, .196, .045, 28, 1, true), toon(spec.bands), [0, y, 0], { scale: [1.04 * k, 1, .8 * k], ink: 0 }); }
  else { add(torso, new THREE.CapsuleGeometry(.2, .32, 8, 20), mats.leg, [0, L.torsoY, 0], { scale: [1.05, 1, .8] });
    add(torso, new THREE.CapsuleGeometry(.205, .3, 8, 20), toon('#ff7a1a'), [0, L.torsoY + .01, 0], { scale: [1.07, .97, .83], ink: .008 });
    for (const y of [.09, .24]) add(torso, new THREE.CylinderGeometry(.222, .222, .04, 28, 1, true), toon('#e9ecef'), [0, y, 0], { scale: [1.07, 1, .83], ink: 0 }); }
  // arms: a shoulder joint, the upper arm, an elbow joint, the forearm (Hank's sleeves are rolled: skin), the hand
  for (const s of [-1, 1]) { const side = s < 0 ? 'l' : 'r', sh = joint(torso, [s * L.shoulderX, L.shoulderY, 0]);
    add(sh, cap(L.armR, L.upper - L.armR), mats.sleeve, [0, -L.upper / 2, 0]);
    const el = joint(sh, [0, -L.upper, 0]); add(el, cap(L.armR * .9, L.fore - L.armR), mats.fore, [0, -L.fore / 2, 0]);
    add(el, new THREE.SphereGeometry(L.handR, 16, 12), sk, [0, -L.fore - L.handR * .4, 0]);
    parts[side + 'Shoulder'] = sh; parts[side + 'Elbow'] = el; parts[side + 'Side'] = s; }
  // the head
  const head = joint(torso, [0, L.neckY, 0]); let F;
  if (kind === 'hank') {
    add(head, new RoundedBoxGeometry(.34, .36, .32, 4, .11), sk, [0, 0, 0]);
    add(head, new RoundedBoxGeometry(.33, .17, .2, 4, .07), toon('#5a3a25'), [0, -.1, .07], { ink: .008 });           // beard
    add(head, new THREE.SphereGeometry(.044, 16, 12), sk, [0, -.025, .17], { ink: 0 });                                // nose (no ink: it ringed in close-up)
    for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(.045, 12, 10), sk, [s * .175, 0, 0], { ink: .006 });
    add(head, new THREE.SphereGeometry(.185, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#1f4e8a'), [0, .1, -.01], { scale: [1, .75, 1] });
    add(head, new RoundedBoxGeometry(.3, .025, .16, 2, .01), toon('#1f4e8a'), [0, .11, .2]);                           // visor
    add(head, new THREE.PlaneGeometry(.17, .07), toon('#f2efe6'), [0, .17, .17], { rot: [-.35, 0, 0], ink: 0 });       // the cap's blank panel (no brand)
    F = face({ eyeY: 92, eyeX: 52, mouthY: 200, brow: 13 });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false })); fp.position.set(0, -.01, .176); head.add(fp);
  } else if (kind === 'person') {
    const R = .2; add(head, new THREE.SphereGeometry(R, 32, 24), sk, [0, 0, 0], { scale: [1, 1.04, .95] });
    add(head, new THREE.SphereGeometry(.034, 12, 10), sk, [0, -.045, .19], { ink: 0 });
    for (const sd of [-1, 1]) add(head, new THREE.SphereGeometry(.035, 12, 10), sk, [sd * .195, -.01, 0], { ink: .006 });
    const hairM = toon(spec.hairCol || '#4a3020'), cap = (col, sc = 1.06, lift = .045, cover = .4) => add(head, new THREE.SphereGeometry(R * sc, 32, 16, 0, Math.PI * 2, 0, Math.PI * cover), toon(col), [0, lift, -.01]);
    if (spec.hair && spec.hair !== 'none') { add(head, new THREE.SphereGeometry(R * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI * .42), hairM, [0, .02, -.015], { scale: [1, 1.05, 1] });
      if (spec.hair === 'long') add(head, new THREE.CapsuleGeometry(.15, .2, 6, 16), hairM, [0, -.12, -.09], { scale: [1.25, 1, .7] });
      if (spec.hair === 'bun') add(head, new THREE.SphereGeometry(.075, 16, 12), hairM, [0, .1, -.2]); }
    if (spec.hat === 'beanie') { cap(spec.hatCol || '#c0392b', 1.09, .05, .38); add(head, new THREE.TorusGeometry(R * .93, .032, 8, 32), toon(spec.hatCol || '#c0392b'), [0, .115, -.01], { rot: [Math.PI / 2, 0, 0] }); }
    if (spec.hat === 'helmet') cap(spec.hatCol || '#d23a2a', 1.13, .06, .4);
    if (spec.hat === 'surgical') cap(spec.hatCol || '#7fb6c9', 1.07, .05, .38);
    if (spec.glasses) for (const sd of [-1, 1]) add(head, new THREE.TorusGeometry(.05, .009, 8, 24), toon('#1a1412'), [sd * .072, .0, .19], { ink: 0 });
    F = face({ eyeY: 118, eyeX: 40, mouthY: 190, brow: 10 });
    const fp = new THREE.Mesh(new THREE.SphereGeometry(R * 1.003, 32, 24, -Math.PI * .3 + Math.PI / 2, Math.PI * .6, Math.PI * .3, Math.PI * .45), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false }));
    fp.scale.set(1, 1.04, .95); head.add(fp);
    if (spec.mask) add(head, new THREE.SphereGeometry(R * 1.02, 24, 12, Math.PI * .2, Math.PI * .6, Math.PI * .55, Math.PI * .3), toon('#bfe0ea'), [0, 0, 0], { scale: [1, 1.04, .97], ink: .004 });
  } else {
    add(head, new THREE.SphereGeometry(.23, 32, 24), sk, [0, 0, 0], { scale: [1, 1.02, .95] });
    add(head, new THREE.SphereGeometry(.245, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ffd21f'), [0, .06, 0]);   // hard hat
    add(head, new THREE.CylinderGeometry(.3, .3, .02, 32), toon('#ffd21f'), [0, .065, .015]);
    for (const s of [-1, 1]) add(head, new THREE.TorusGeometry(.06, .011, 8, 24), toon('#1a1412'), [s * .085, -.01, .215], { ink: 0 });   // round glasses
    add(head, new THREE.SphereGeometry(.038, 12, 10), sk, [0, -.05, .22], { ink: .006 });
    F = face({ eyeY: 122, eyeX: 42, mouthY: 196, brow: 10 });
    const fp = new THREE.Mesh(new THREE.SphereGeometry(.2305, 32, 24, -Math.PI * .3 + Math.PI / 2, Math.PI * .6, Math.PI * .3, Math.PI * .45), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false }));
    fp.scale.set(1, 1.02, .95); head.add(fp);
  }
  // set every joint from a pose (missing keys are 0). Arms: swing turns about x (forward +), raise about z (outward +), the
  // elbow bends forward; legs: hip swing forward +, the knee bends back.
  const pose = (p = POSES.stand) => { const g = k => p[k] || 0;
    root.position.y = L.hipY - g('drop'); torso.rotation.x = g('lean'); P.rotation.y = P.userData.facing + g('turn');
    head.rotation.set(-g('headPitch'), g('headYaw'), g('headTilt'));
    for (const side of ['l', 'r']) { const s = parts[side + 'Side'];
      // twist turns the arm about its own length first, so the elbow's forward hinge can fold the forearm in toward the head
      parts[side + 'Shoulder'].rotation.set(-g(side + 'Swing'), s * g(side + 'Twist'), s * g(side + 'Raise'), 'XZY');
      parts[side + 'Elbow'].rotation.set(-g(side + 'Elbow'), 0, 0);
      parts[side + 'Hip'].rotation.set(-g(side + 'Hip'), 0, 0); parts[side + 'Knee'].rotation.set(g(side + 'Knee'), 0, 0); } };
  P.userData = { height: L.height, facing: 0, pose, face: F.draw, setFace: F.draw, kind };
  P.traverse(o => { if (o.isMesh) o.castShadow = true; }); pose(); return P;
}
