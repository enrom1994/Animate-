// cab.js — the inside of Hank's cab, cut away on the driver's side (the camera looks in from the left), for close shots.
// Real sizes: a cab-over day cab about 2.3 m wide inside, seat cushion 0.5 m up, the wheel 0.45 m across tilted toward the driver,
// the windscreen ahead. Built at the origin facing +x (the way the truck drives); place the group where you need it.
//   const C = makeCab();  C.group; C.seat (where Hank sits: his hips); C.setGauge(u) the brake-temperature needle, 0..1 (red at
//   the top); C.setWheel(a) turns the wheel (radians); C.setLever(u) the gear lever, 0 = high gear, 1 = pulled to a low gear
import * as THREE from 'three';
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const box = (p, mat, x0, y0, z0, x1, y1, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
function gaugeFace() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#121418'; x.beginPath(); x.arc(128, 128, 124, 0, Math.PI * 2); x.fill();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.25 - 1.5 * i / 10); x.strokeStyle = i >= 8 ? '#ff3b2f' : '#e8e8e8'; x.lineWidth = i % 5 ? 4 : 8;
    x.beginPath(); x.moveTo(128 + Math.cos(a) * 100, 128 - Math.sin(a) * 100); x.lineTo(128 + Math.cos(a) * 82, 128 - Math.sin(a) * 82); x.stroke(); }
  x.strokeStyle = '#ff3b2f'; x.lineWidth = 14; x.beginPath(); x.arc(128, 128, 108, -Math.PI * .25 - Math.PI * .3, -Math.PI * .25); x.stroke();
  x.fillStyle = '#e8e8e8'; x.font = '800 30px Cap'; x.textAlign = 'center'; x.fillText('BRAKE', 128, 190); x.fillText('TEMP', 128, 222);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function makeCab() {
  const g = new THREE.Group(), steel = M('#22262c', { metalness: .4 }), trim = M('#3a3f47'), seatM = M('#5a3c2a', { roughness: .85 }), floorM = M('#2a2d32', { roughness: .95 });
  const W = 2.3, X0 = -.9, X1 = 1.5, H = 2.0;
  box(g, floorM, X0, -.05, -W / 2, X1, 0, W / 2);                                                     // floor
  const wallM = M('#3d4450', { roughness: .8 });   // a lighter grey-blue: the cab reads as a room, not a hole
  box(g, wallM, X0 - .06, 0, -W / 2, X0, H, W / 2);                                                   // back wall
  box(g, wallM, X0, H, -W / 2, X1, H + .06, W / 2);                                                   // roof
  // the far side wall, with a window cut in it (the road and the hillside show through)
  box(g, wallM, X0, 0, -W / 2 - .06, X1, 1.0, -W / 2); box(g, wallM, X0, H - .15, -W / 2 - .06, X1, H, -W / 2); box(g, wallM, X0, 1.0, -W / 2 - .06, X0 + .9, H - .15, -W / 2); box(g, wallM, X1 - .2, 1.0, -W / 2 - .06, X1, H - .15, -W / 2);
  // beyond the far window: a painted backdrop (sky over pines), since the real one is the grey rock wall
  { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7a9cc8'); gr.addColorStop(.6, '#f2c08a'); gr.addColorStop(1, '#e8a878'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    x.fillStyle = '#2c4a2e'; for (let i = 0; i < 14; i++) { const px = i * 20 - 6, h = 60 + (i * 37 % 50); x.beginPath(); x.moveTo(px, 256); x.lineTo(px + 12, 256 - h); x.lineTo(px + 24, 256); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), new THREE.MeshBasicMaterial({ map: t })); bd.position.set((X0 + X1) / 2 + .2, 1.45, -W / 2 - .35); g.add(bd); }
  const glass = new THREE.MeshBasicMaterial({ color: '#cfe3ef', transparent: true, opacity: .12, depthWrite: false });   // see-through: the road outside must show
  box(g, glass, X1 - .02, .95, -W / 2, X1 + .02, H - .05, W / 2);                                      // windscreen
  box(g, glass, X0 + .9, 1.0, -W / 2 - .07, X1 - .2, H - .15, -W / 2 - .05);                          // far side window
  box(g, steel, X1 - .02, 0, -W / 2, X1 + .05, .95, W / 2);                                            // below the windscreen
  // the dashboard, the wheel's column, the wheel; the brake-temperature gauge left of the wheel's hub, clear of the column
  box(g, trim, X1 - .55, .78, -W / 2, X1 - .02, 1.02, W / 2);
  const gauge = new THREE.Mesh(new THREE.CircleGeometry(.07, 40), new THREE.MeshBasicMaterial({ map: gaugeFace() })); gauge.position.set(X1 - .56, .95, .34); gauge.rotation.y = -Math.PI / 2; g.add(gauge);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(.004, .055, .006), new THREE.MeshBasicMaterial({ color: '#ff8a1f' })); const needleHub = new THREE.Group(); needleHub.position.set(X1 - .565, .95, .34); needleHub.rotation.y = -Math.PI / 2; needleHub.add(needle); needle.position.y = .025; g.add(needleHub);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .5, 12), trim); col.position.set(X1 - .62, .82, .5); col.rotation.z = Math.PI / 2 - .55; g.add(col);
  const wheel = new THREE.Group(); wheel.position.set(X1 - .82, .98, .5); wheel.rotation.z = .55; g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.225, .022, 12, 48), M('#16181b', { roughness: .5 })); rim.rotation.y = Math.PI / 2; wheel.add(rim);
  for (const a of [0, 2.1, 4.2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.015, .2, .03), trim); sp.position.set(0, Math.cos(a) * .1, Math.sin(a) * .1); sp.rotation.x = -a; wheel.add(sp); }
  // the seat: cushion, back, a base; the gear lever between the seats
  box(g, steel, -.25, 0, .3, .2, .35, .7); box(g, seatM, -.3, .35, .25, .25, .5, .75); box(g, seatM, -.38, .5, .25, -.26, 1.25, .75);
  const lever = new THREE.Group(); lever.position.set(.25, .0, .05); g.add(lever);   // between the seats, ahead of Hank's knee
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .5, 10), M('#9aa0a8', { metalness: .9, roughness: .3 })); stick.position.y = .25; lever.add(stick);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 12), M('#151515', { roughness: .4 })); knob.position.y = .52; lever.add(knob);
  // a little life: a coffee cup on the dash, a pine-tree air freshener
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.04, .033, .11, 20), M('#f4efe2')); cup.position.set(X1 - .35, 1.08, -.45); g.add(cup);
  const fresh = new THREE.Mesh(new THREE.ConeGeometry(.04, .1, 3), M('#2f7a3a')); fresh.position.set(X1 - .15, 1.55, .1); g.add(fresh);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return { group: g, seat: new THREE.Vector3(-.02, .48, .5), wheelAt: wheel.position.clone(),
    setGauge: u => { needleHub.rotation.x = Math.PI * (-.75 + 1.5 * Math.max(0, Math.min(1, u))); },
    setWheel: a => { wheel.rotation.x = a; }, setLever: u => { lever.rotation.z = .5 * Math.max(0, Math.min(1, u)); } };
}
