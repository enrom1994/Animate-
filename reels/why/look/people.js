// people.js — Road Reasons' characters, our own designs (not the reference channel's pin bodies and white heads).
// Built from rounded shapes at real size (about 1.78 m tall, feet on y = 0, facing +z), toon-shaded in three tones with a black
// ink outline on the characters only, so they read against the realistic world. The face is a drawn decal, so an expression
// is a redraw: P.setFace('neutral' | 'shock' | 'grin' | 'worry').
//   makePerson('hank' | 'dot' | 'peg')  -> THREE.Group with userData { setFace, height }
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const GRAD = (() => { const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...o });
// the ink line: the same mesh drawn again, black, back faces only, pushed out along its normals
const inkMat = w => { const m = new THREE.MeshBasicMaterial({ color: '#141414', side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`); }; return m; };
const add = (parent, geo, mat, pos, { rot = [0, 0, 0], scale = [1, 1, 1], ink = .012 } = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale); m.castShadow = true; parent.add(m);
  if (ink) { const o = new THREE.Mesh(geo, inkMat(ink / Math.max(...scale))); m.add(o); } return m; };
const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 16);
// a plaid (flannel) texture, drawn
const plaid = (base, line) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  x.globalAlpha = .55; x.fillStyle = line; for (let i = 0; i < 128; i += 32) { x.fillRect(i, 0, 12, 128); x.fillRect(0, i, 128, 12); } x.globalAlpha = .25; x.fillStyle = '#ffffff'; for (let i = 16; i < 128; i += 32) { x.fillRect(i, 0, 3, 128); x.fillRect(0, i, 128, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; return t; };
// the face decal: eyes, brows, mouth on a transparent plane in front of the head; redrawn per expression
function face(style) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = (e = 'neutral') => { x.clearRect(0, 0, 256, 256); x.lineCap = 'round'; x.strokeStyle = x.fillStyle = '#1a1412';
    const ey = style.eyeY ?? 112, ex = style.eyeX ?? 46, big = e === 'shock' ? 1.35 : 1, squint = e === 'grin' ? .55 : 1;
    for (const s of [-1, 1]) {   // eyes: tall ovals with a white glint
      x.save(); x.translate(128 + s * ex, ey); x.scale(1, squint); x.beginPath(); x.ellipse(0, 0, 13 * big, 19 * big, 0, 0, Math.PI * 2); x.fill(); x.restore();
      if (e !== 'grin') { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128 + s * ex + 4, ey - 7 * big, 4.5 * big, 0, Math.PI * 2); x.fill(); x.fillStyle = '#1a1412'; }
      // brows: thick, their angle carries the feeling
      const by = ey - 38 - (e === 'shock' ? 14 : 0), tilt = { neutral: 0, shock: -4, grin: -2, worry: 14 }[e] * s;
      x.lineWidth = style.brow ?? 11; x.beginPath(); x.moveTo(128 + s * (ex - 20), by + (e === 'worry' ? -tilt : 0)); x.lineTo(128 + s * (ex + 20), by + (e === 'worry' ? tilt : 0) - (e === 'neutral' ? 2 : 0)); x.stroke(); }
    const my = style.mouthY ?? 178; x.lineWidth = 8;   // mouth
    if (e === 'shock') { x.beginPath(); x.ellipse(128, my + 4, 16, 22, 0, 0, Math.PI * 2); x.fill(); }
    else if (e === 'grin') { x.beginPath(); x.moveTo(98, my - 6); x.quadraticCurveTo(128, my + 30, 158, my - 6); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(104, my - 4, 48, 7); }
    else if (e === 'worry') { x.beginPath(); x.moveTo(108, my + 6); x.quadraticCurveTo(128, my - 6, 148, my + 6); x.stroke(); }
    else { x.beginPath(); x.moveTo(110, my); x.quadraticCurveTo(128, my + 8, 146, my); x.stroke(); }
    t.needsUpdate = true; };
  draw(); return { tex: t, draw };
}
export function makePerson(kind = 'hank') {
  const P = new THREE.Group(), skin = { hank: '#d99c74', dot: '#8a5a3c', peg: '#efc29a' }[kind];
  let F;
  if (kind === 'hank') {   // the trucker: big and boxy, beard, cap, red flannel, jeans, work boots
    const denim = toon('#3b5578'), boot = toon('#4a3324'), shirt = toon('#ffffff', { map: plaid('#b3262a', '#3a0d10') }), sk = toon(skin);
    for (const s of [-1, 1]) { add(P, cap(.095, .55), denim, [s * .12, .45, 0]); add(P, new RoundedBoxGeometry(.18, .12, .3, 3, .04), boot, [s * .12, .06, .04]); }
    add(P, new RoundedBoxGeometry(.56, .62, .36, 4, .12), shirt, [0, 1.08, 0]);                                   // torso
    add(P, new RoundedBoxGeometry(.5, .1, .3, 3, .04), toon('#2a2522'), [0, .8, 0], { ink: .008 });               // belt
    for (const s of [-1, 1]) { add(P, cap(.075, .42), shirt, [s * .36, 1.02, .02], { rot: [-.12, 0, s * .22] }); add(P, new THREE.SphereGeometry(.082, 16, 12), sk, [s * .43, .76, .06]); }
    const head = new THREE.Group(); head.position.y = 1.56; P.add(head);
    add(head, new RoundedBoxGeometry(.34, .36, .32, 4, .11), sk, [0, 0, 0]);
    add(head, new RoundedBoxGeometry(.33, .17, .2, 4, .07), toon('#5a3a25'), [0, -.1, .07], { ink: .008 });      // beard
    add(head, new THREE.SphereGeometry(.044, 16, 12), sk, [0, -.025, .17], { ink: 0 });   // no ink on the nose: its hull showed as a ring in close-up                        // nose
    for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(.045, 12, 10), sk, [s * .175, 0, 0], { ink: .006 });
    const crown = add(head, new THREE.SphereGeometry(.185, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#1f4e8a'), [0, .1, -.01], { scale: [1, .75, 1] });
    add(head, new RoundedBoxGeometry(.3, .025, .16, 2, .01), toon('#1f4e8a'), [0, .11, .2]);                      // visor
    add(head, new THREE.PlaneGeometry(.17, .07), toon('#f2efe6'), [0, .17, .17], { rot: [-.35, 0, 0], ink: 0 });  // the cap's blank front panel (no brand)
    F = face({ eyeY: 92, eyeX: 52, mouthY: 200, brow: 13 });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false })); fp.position.set(0, -.01, .176); head.add(fp);   // in front of the beard, so the mouth shows on it
    P.userData.height = 1.85;
  } else if (kind === 'dot') {   // the road crew: bobblehead proportions, hard hat, round glasses, hi-vis vest
    const navy = toon('#2c3550'), vest = toon('#ff7a1a'), band = toon('#e9ecef'), sk = toon(skin), boot = toon('#2a2420');
    for (const s of [-1, 1]) { add(P, cap(.08, .5), navy, [s * .1, .42, 0]); add(P, new RoundedBoxGeometry(.15, .1, .26, 3, .04), boot, [s * .1, .05, .03]); }
    add(P, new THREE.CapsuleGeometry(.2, .32, 8, 20), navy, [0, 1.02, 0], { scale: [1.05, 1, .8] });             // torso
    add(P, new THREE.CapsuleGeometry(.205, .3, 8, 20), vest, [0, 1.03, 0], { scale: [1.07, .97, .83], ink: .008 }); // vest over it
    for (const y of [.95, 1.1]) add(P, new THREE.CylinderGeometry(.222, .222, .04, 28, 1, true), band, [0, y, 0], { scale: [1.07, 1, .83], ink: 0 });   // reflective bands
    for (const s of [-1, 1]) { add(P, cap(.06, .4), navy, [s * .28, 1.0, .02], { rot: [-.12, 0, s * .22] }); add(P, new THREE.SphereGeometry(.07, 16, 12), sk, [s * .34, .76, .06]); }
    const head = new THREE.Group(); head.position.y = 1.5; P.add(head);
    add(head, new THREE.SphereGeometry(.23, 32, 24), sk, [0, 0, 0], { scale: [1, 1.02, .95] });
    add(head, new THREE.SphereGeometry(.245, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ffd21f'), [0, .06, 0]);   // hard hat
    add(head, new THREE.CylinderGeometry(.3, .3, .02, 32), toon('#ffd21f'), [0, .065, .015]);                     // its brim
    for (const s of [-1, 1]) add(head, new THREE.TorusGeometry(.06, .011, 8, 24), toon('#1a1412'), [s * .085, -.01, .215], { ink: 0 });   // round glasses
    add(head, new THREE.SphereGeometry(.038, 12, 10), sk, [0, -.05, .22], { ink: .006 });
    F = face({ eyeY: 122, eyeX: 42, mouthY: 196, brow: 10 });
    const fp = new THREE.Mesh(new THREE.SphereGeometry(.2305, 32, 24, -Math.PI * .3 + Math.PI / 2, Math.PI * .6, Math.PI * .3, Math.PI * .45), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false }));
    fp.scale.set(1, 1.02, .95); head.add(fp); P.userData.height = 1.81;
  } else {   // peg: faceted low-poly, minimal face, a work jacket; flat shading, the facets carry the light
    const jacket = toon('#2f6f73', { flatShading: true }), trousers = toon('#3a3d44', { flatShading: true }), sk = toon(skin, { flatShading: true });
    for (const s of [-1, 1]) add(P, new THREE.CylinderGeometry(.09, .075, .82, 6), trousers, [s * .11, .41, 0]);
    add(P, new THREE.CylinderGeometry(.2, .26, .66, 7), jacket, [0, 1.15, 0]);
    for (const s of [-1, 1]) { add(P, new THREE.CylinderGeometry(.06, .05, .58, 6), jacket, [s * .32, 1.1, .02], { rot: [-.12, 0, s * .2] }); add(P, new THREE.IcosahedronGeometry(.075, 0), sk, [s * .38, .81, .06]); }
    const head = new THREE.Group(); head.position.y = 1.6; P.add(head);
    add(head, new THREE.IcosahedronGeometry(.19, 1), sk, [0, 0, 0], { scale: [1, 1.1, 1] });
    add(head, new THREE.IcosahedronGeometry(.2, 1), toon('#2a1d16', { flatShading: true }), [0, .09, -.03], { scale: [1.02, .6, 1.02] });   // hair
    F = face({ eyeY: 120, eyeX: 40, mouthY: 182, brow: 9 });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), new THREE.MeshBasicMaterial({ map: F.tex, transparent: true, depthWrite: false })); fp.position.set(0, -.02, .2); head.add(fp);
    P.userData.height = 1.8;
  }
  P.userData.setFace = F.draw; return P;
}
