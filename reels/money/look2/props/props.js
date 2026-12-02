// The prop library: everyday objects as small 3D models in real metres, generic designs (no brands, no copied products).
// Each export returns { faces, size: [length x, height y, depth z], name }. Front of a prop faces +z unless it says otherwise.
import { box, extrude, cyl, panel, panelX, proj } from './mesh.js';
import { getM, setM, shape, fillOnly, stroke, text, ell } from '../toon.js';
const poly = (pts, col, n, o = {}) => ({ pts, col, n, part: -3, bias: .015, ...o });
const GLASS = '#9fbccc', TYRE = '#26242a', RIM = '#c9ccd4', TRIM = '#2d2b30', CHROME = '#d0d3d8';
// ---- vehicles ----
// a five-door hatchback, 4.3 x 1.5 x 1.8 m, nose toward +x
export function car(paint = '#3f5f8a') {
  const prof = [[-2.15, .3], [2.15, .3], [2.18, .55], [2.1, .82], [1.0, .97], [.35, 1.45], [-1.05, 1.48], [-1.85, 1.05], [-2.15, .9], [-2.2, .55]];
  const f = [...extrude(prof, -.86, .86, paint, i => i === 4 || i === 6 ? GLASS : null)];
  for (const s of [1, -1]) { const z = s * .865;   // the glasshouse on each side, split by the pillar, and the door seams
    f.push(poly([[.92, 1.0, z], [.38, 1.4, z], [-.15, 1.42, z], [-.15, 1.0, z]], GLASS, [0, 0, s]), poly([[-.25, 1.0, z], [-.25, 1.42, z], [-1.0, 1.43, z], [-1.7, 1.05, z]], GLASS, [0, 0, s]));
    f.push(poly([[-.2, .38, z], [-.18, .38, z], [-.18, 1.0, z], [-.2, 1.0, z]], TRIM, [0, 0, s], { lw: 1.5 }), poly([[.95, .38, z], [.97, .38, z], [.97, .98, z], [.95, .98, z]], TRIM, [0, 0, s], { lw: 1.5 }));
    f.push(poly([[.3, .78, z], [.5, .78, z], [.5, .82, z], [.3, .82, z]], TRIM, [0, 0, s], { lw: 1.5 }), poly([[-.75, .78, z], [-.55, .78, z], [-.55, .82, z], [-.75, .82, z]], TRIM, [0, 0, s], { lw: 1.5 }));
    f.push(poly([[2.15, .3, z], [2.18, .52, z], [1.55, .52, z], [1.55, .3, z]], TRIM, [0, 0, s]), poly([[-1.55, .3, z], [-1.55, .52, z], [-2.2, .52, z], [-2.15, .3, z]], TRIM, [0, 0, s]));   // bumper corners
    for (const x of [1.38, -1.38]) { f.push(...cyl('z', [x, .33, 0], .33, s * .76, s * .97, TYRE, 14)); f.push(...cyl('z', [x, .33, 0], .19, s * .975, s * .985, RIM, 10)); }
    f.push(poly([[2.12, .66, s * .45], [2.12, .66, s * .78], [2.07, .8, s * .78], [2.07, .8, s * .45]], '#fff4d0', [1, 0, 0], { glow: true }));            // headlight
    f.push(poly([[-2.16, .7, s * .5], [-2.16, .7, s * .8], [-2.12, .86, s * .8], [-2.12, .86, s * .5]], '#c42a24', [-1, 0, 0], { glow: true }));          // tail light
    f.push(...box(.55, 1.0, s * .86, .72, 1.1, s * (.86 + .12), paint));   // mirror
  }
  f.push(poly([[2.19, .42, -.6], [2.19, .42, .6], [2.19, .54, .6], [2.19, .54, -.6]], TRIM, [1, 0, 0]), poly([[2.11, .62, -.4], [2.11, .62, .4], [2.11, .72, .4], [2.11, .72, -.4]], '#1d1b1f', [1, 0, 0]));   // grille, lower intake
  f.push(poly([[-2.21, .4, .7], [-2.21, .4, -.7], [-2.21, .52, -.7], [-2.21, .52, .7]], TRIM, [-1, 0, 0]));
  return { faces: f, size: [4.3, 1.5, 1.8], name: 'car (hatchback)' };
}
// ---- shop ----
export function counter(len = 2.4) {   // a shop counter: front panel faces +z, a till on top
  const f = [...box(-len / 2, 0, -.3, len / 2, .9, .3, { all: '#9c8a6a', front: '#8a7a5c' }), ...box(-len / 2 - .05, .9, -.34, len / 2 + .05, .95, .34, '#d8c7a8')];
  f.push(panel(-len / 2 + .1, .1, len / 2 - .1, .8, .301, '#7d6e56'), ...box(.5, .95, -.2, .9, 1.05, .15, '#3a3840'), ...box(.55, 1.05, -.12, .85, 1.25, -.08, '#2d2b30'), panel(.58, 1.08, .82, 1.22, -.079, '#9fd6b8', { glow: true }));
  return { faces: f, size: [len, .95, .6], name: 'counter + till' };
}
export function shelf(prods = ['#d9433a', '#f2c14e', '#4f8fd6', '#7ab55c', '#e8742e', '#b45fc4']) {   // a shop shelving unit, 1.0 x 1.8 x 0.5
  const f = [...box(-.5, 0, -.25, .5, .12, .25, '#6b5a4a'), ...box(-.5, 0, -.25, -.46, 1.8, .25, '#8a8f99'), ...box(.46, 0, -.25, .5, 1.8, .25, '#8a8f99'), ...box(-.5, .12, -.25, .5, 1.8, -.2, '#b9bcc4')];
  for (let r = 0; r < 4; r++) { const y = .12 + r * .42; f.push(...box(-.46, y, -.2, .46, y + .03, .25, '#c9ccd4'));
    for (let i = 0; i < 5; i++) { const x = -.42 + i * .17, h = .22 + ((i * 7 + r * 3) % 5) * .03; f.push(...box(x, y + .03, -.12, x + .14, y + .03 + h, .2, prods[(i + r * 2) % prods.length])); } }
  return { faces: f, size: [1.0, 1.8, .5], name: 'shop shelving' };
}
export function pylon(col = '#c8433a') {   // a roadside price sign on a pole: 2.4 x 4.2 m
  const f = [...box(-.1, 0, -.1, .1, 3.0, .1, '#5a5f66'), ...box(-1.2, 3.0, -.15, 1.2, 4.2, .15, '#2d2a33')];
  f.push(panel(-1.12, 3.08, 1.12, 4.12, .151, '#f4e7c4'), panel(-1.0, 3.75, 1.0, 4.02, .152, col), panel(-1.0, 3.18, 1.0, 3.62, .152, '#1d1b1f'));
  return { faces: f, size: [2.4, 4.2, .3], name: 'pylon sign' };
}
// ---- home ----
export function tv() {   // a 55-inch TV (1.22 x 0.7 m) on a low cabinet
  const f = [...box(-.8, 0, -.22, .8, .45, .22, { all: '#6b4f3a', front: '#5a4230' }), panel(-.75, .06, -.02, .4, .221, '#5a4230'), panel(.02, .06, .75, .4, .221, '#5a4230')];
  f.push(...box(-.2, .45, -.1, .2, .48, .1, '#2d2b30'), ...box(-.03, .48, -.04, .03, .58, .0, '#2d2b30'), ...box(-.61, .58, -.03, .61, 1.28, .02, '#1d1b1f'), panel(-.58, .61, .58, 1.25, .021, '#5b86a8', { glow: true }));
  return { faces: f, size: [1.6, 1.28, .44], name: 'TV (55 in) + cabinet' };
}
export function sofa(col = '#5a7f8a') {   // a three-seat sofa, 2.0 x 0.85 x 0.9
  const f = [...box(-1, .1, -.45, 1, .45, .45, col), ...box(-1, .45, -.45, 1, .85, -.2, col), ...box(-1, .1, -.45, -.82, .65, .45, col), ...box(.82, .1, -.45, 1, .65, .45, col)];
  for (let i = 0; i < 3; i++) f.push(...box(-.8 + i * .54, .45, -.2, -.28 + i * .54, .55, .43, col));
  for (const x of [-.95, .95]) for (const z of [-.4, .4]) f.push(...box(x - .03, 0, z - .03, x + .03, .1, z + .03, '#2d2b30'));
  return { faces: f, size: [2.0, .85, .9], name: 'sofa' };
}
export function table() {   // a dining table 1.2 x 0.75 x 0.8, and one chair
  const f = [...box(-.6, .71, -.4, .6, .75, .4, '#9a6a3f')];
  for (const x of [-.55, .51]) for (const z of [-.35, .31]) f.push(...box(x, 0, z, x + .04, .71, z + .04, '#7a5030'));
  const cx = 0, cz = .75; f.push(...box(cx - .22, .44, cz - .2, cx + .22, .48, cz + .2, '#9a6a3f'), ...box(cx - .22, .48, cz + .16, cx + .22, .95, cz + .2, '#9a6a3f'));
  for (const x of [-.2, .17]) for (const z of [-.18, .15]) f.push(...box(cx + x, 0, cz + z, cx + x + .03, .44, cz + z + .03, '#7a5030'));
  return { faces: f, size: [1.2, .95, 1.6], name: 'table + chair' };
}
export function fridge() {   // a fridge-freezer 0.7 x 1.8 x 0.7
  const f = [...box(-.35, 0, -.35, .35, 1.8, .35, '#e9e6de'), panel(-.33, .02, .33, 1.18, .351, '#e2ded4'), panel(-.33, 1.2, .33, 1.78, .351, '#e2ded4')];
  f.push(...box(.24, .7, .35, .27, 1.1, .38, CHROME), ...box(.24, 1.3, .35, .27, 1.55, .38, CHROME));
  return { faces: f, size: [.7, 1.8, .7], name: 'fridge' };
}
// a run of kitchen cupboards along a wall, front toward +z: base units 0.6 m deep and 0.9 m high (doors, a toe kick, a worktop with a
// sink and a tap), wall units from 1.45 to 2.15 m, 0.35 m deep, a kettle on the worktop. len: the run's length in metres
// open: unit numbers (0 = left) with no wall cupboard, so a window can sit there; sink: its x along the run (default: under the first unit)
export function kitchenRun(len = 2.4, { unit = '#e8e2d0', unitS = '#d6cfbb', top = '#8a7a66', handle = '#5a5560', open = [], sink = null } = {}) {
  const f = [...box(-len / 2, .1, -.3, len / 2, .86, .3, unit), ...box(-len / 2 + .03, 0, -.27, len / 2 - .03, .1, .26, '#4a4650'),   // carcass, toe kick
    ...box(-len / 2 - .02, .86, -.31, len / 2 + .02, .9, .32, top)];                                                                   // worktop
  const n = Math.max(2, Math.round(len / .6)), w = len / n;
  for (let i = 0; i < n; i++) { const x0 = -len / 2 + i * w + .015, x1 = x0 + w - .03;
    f.push(panel(x0, .13, x1, .83, .301, unitS, { lw: 1.5 }), ...box(x1 - .07, .7, .3, x1 - .04, .78, .33, handle));                 // base doors and handles
    if (!open.includes(i)) f.push(...box(-len / 2 + i * w, 1.45, -.3, -len / 2 + (i + 1) * w, 2.15, .05, unit), panel(x0, 1.48, x1, 2.12, .051, unitS, { lw: 1.5 }), ...box(x0 + .04, 1.5, .05, x0 + .07, 1.58, .08, handle)); }   // wall units
  const sx = sink ?? -len / 2 + w * .5;                                                                                                     // the sink, under the window
  f.push(poly([[sx - .25, .901, -.2], [sx + .25, .901, -.2], [sx + .25, .901, .2], [sx - .25, .901, .2]], '#b9bcc4', [0, 1, 0], { lw: 1.5 }), ...box(sx - .02, .9, -.27, sx + .02, 1.18, -.23, CHROME), ...box(sx - .02, 1.14, -.27, sx + .02, 1.18, -.08, CHROME));
  f.push(...box(len / 2 - .45, .9, -.12, len / 2 - .25, 1.12, .06, '#c8433a'), ...box(len / 2 - .28, .98, -.05, len / 2 - .22, 1.06, -.01, '#c8433a'));   // a kettle
  return { faces: f, size: [len, 2.15, .62], name: 'kitchen run' };
}
const kitchen24 = () => kitchenRun(2.4);
export function door() {   // a front door in its frame: 0.9 x 2.05 m opening
  const f = [...box(-.55, 0, -.05, -.45, 2.15, .05, '#efe6d2'), ...box(.45, 0, -.05, .55, 2.15, .05, '#efe6d2'), ...box(-.55, 2.05, -.05, .55, 2.15, .05, '#efe6d2'), ...box(-.45, 0, -.03, .45, 2.05, .02, '#2f6f73')];
  f.push(panel(-.35, 1.15, .35, 1.9, .021, '#2a6266'), panel(-.35, .15, .35, 1.0, .021, '#2a6266'), ...box(.3, .98, .02, .36, 1.04, .07, '#d9a83a'));
  return { faces: f, size: [1.1, 2.15, .1], name: 'front door' };
}
export function phone() {   // a smartphone 0.072 x 0.15 x 0.008, standing
  const f = [...box(-.036, 0, -.004, .036, .15, .004, '#26242a'), panel(-.032, .005, .032, .145, .0041, '#3f6f8a', { glow: true })];
  return { faces: f, size: [.072, .15, .008], name: 'phone' };
}

// a sports coupe, 4.5 x 1.3 x 1.9 m, nose toward +x: low, gold rims, a rear wing (the spender's car)
export function coupe(paint = '#c8302a') {
  const prof = [[-2.25, .28], [2.25, .28], [2.3, .5], [2.2, .66], [.9, .84], [.05, 1.27], [-1.0, 1.3], [-1.9, .95], [-2.25, .88], [-2.3, .5]];
  const f = [...extrude(prof, -.93, .93, paint, i => i === 4 || i === 6 ? GLASS : null)];
  for (const s of [1, -1]) { const z = s * .935;
    f.push(poly([[.8, .88], [.08, 1.23], [-.95, 1.26], [-1.55, .92]].map(([x, y]) => [x, y, z]), GLASS, [0, 0, s]));
    f.push(poly([[.05, .36, z], [.07, .36, z], [.07, .86, z], [.05, .86, z]], TRIM, [0, 0, s], { lw: 1.5 }), poly([[-.4, .7, z], [-.2, .7, z], [-.2, .73, z], [-.4, .73, z]], TRIM, [0, 0, s], { lw: 1.5 }));
    f.push(poly([[1.0, .3, z], [1.9, .3, z], [1.9, .38, z], [1.0, .38, z]], '#1d1b1f', [0, 0, s]));   // side skirt
    for (const x of [1.45, -1.45]) { f.push(...cyl('z', [x, .34, 0], .34, s * .8, s * 1.0, TYRE, 14)); f.push(...cyl('z', [x, .34, 0], .25, s * 1.005, s * 1.015, '#e3b23c', 12)); }
    f.push(poly([[2.24, .55, s * .5], [2.24, .55, s * .82], [2.18, .64, s * .82], [2.18, .64, s * .5]], '#fff4d0', [1, 0, 0], { glow: true }));
    f.push(poly([[-2.27, .7, s * .35], [-2.27, .7, s * .85], [-2.24, .8, s * .85], [-2.24, .8, s * .35]], '#c42a24', [-1, 0, 0], { glow: true }));
    f.push(...box(-2.05, .93, s * .55, -1.98, 1.06, s * .62, TRIM));   // wing posts
    f.push(...box(.4, .86, s * .93, .55, .95, s * 1.03, paint)); }
  f.push(...box(-2.25, 1.06, -.88, -1.85, 1.1, .88, '#1d1b1f'));   // the wing
  f.push(poly([[2.31, .32, -.7], [2.31, .32, .7], [2.31, .46, .7], [2.31, .46, -.7]], '#1d1b1f', [1, 0, 0]));
  return { faces: f, size: [4.6, 1.3, 1.9], name: 'sports coupe' };
}
// ---- houses ----
// a house, front toward +z: w wide, d deep, storeys of 2.8 m, a gabled roof with the ridge along x, lit windows, a porch;
// garage: a garage door on the right. Windows and doors are real size (door 0.9 x 2.05, windows 1.2 x 1.3)
let HP = 90000; const part = faces => { const id = HP++; faces.forEach(q => q.part = id); return faces; };
export function house({ w = 10, d = 9, storeys = 1, wall = '#c9b79a', roof = '#6e4a42', trim = '#efe6d2', door = '#2f6f73', garage = false, lit = [1, 0, 1, 1, 0, 1] } = {}) {
  const h = storeys * 2.8, rh = 2.4, o = .45, f = [...box(-w / 2, 0, -d / 2, w / 2, h, d / 2, { all: wall, front: wall })];
  const Z = d / 2 + o, R = [[-w / 2 - o, h, Z], [w / 2 + o, h, Z], [w / 2 + o, h + rh, 0], [-w / 2 - o, h + rh, 0]];
  f.push(...part([{ pts: R, col: roof }, { pts: [[w / 2 + o, h, -Z], [-w / 2 - o, h, -Z], [-w / 2 - o, h + rh, 0], [w / 2 + o, h + rh, 0]], col: roof },
    { pts: [[w / 2, h, Z - o], [w / 2, h, -Z + o], [w / 2, h + rh * (1 - o / Z), 0]], col: wall }, { pts: [[-w / 2, h, -Z + o], [-w / 2, h, Z - o], [-w / 2, h + rh * (1 - o / Z), 0]], col: wall }]));
  f.push(...box(-w / 2 - o, h - .12, Z - .08, w / 2 + o, h, Z, trim));   // fascia board
  const fz = d / 2 + .001, win = (x, y, on) => { f.push(panel(x - .66, y - .06, x + .66, y + 1.36, fz, trim), panel(x - .6, y, x + .6, y + 1.3, fz + .002, on ? '#ffd98a' : '#3a4258', { glow: on })); f.push(panel(x - .02, y, x + .02, y + 1.3, fz + .004, trim, { lw: 1.5 })); };
  const gw = garage ? 3.0 : 0, dx = garage ? -w / 2 + 2.2 : -.0;
  let li = 0; for (let st = 0; st < storeys; st++) { const y = st * 2.8 + .95;
    for (const x of (st === 0 ? (garage ? [-w / 2 + 4.4, -w / 2 + 6.2].filter(x => x < w / 2 - gw - .6) : [-w / 2 + 1.6, w / 2 - 1.6, w / 2 - 3.4]) : [-w / 2 + 1.6, -w / 2 + 3.6, w / 2 - 1.6, w / 2 - 3.6])) win(x, y, lit[li++ % lit.length]); }
  const doorX = garage ? -w / 2 + 2.0 : -w / 2 + 3.6;
  f.push(panel(doorX - .55, 0, doorX + .55, 2.2, fz, trim), panel(doorX - .45, 0, doorX + .45, 2.05, fz + .002, door, { bias: .12 }), panel(doorX - .25, 1.3, doorX + .25, 1.8, fz + .004, '#ffd98a', { glow: true, bias: .14 }));   // the door sits on its frame: its centre is lower than the frame's, so a plain depth sort put it behind (bias keeps it in front)
  f.push(...box(doorX - 1.1, 0, d / 2, doorX + 1.1, .18, d / 2 + 1.3, '#a9a295'));                                   // the porch step
  f.push(...box(doorX - 1.15, 2.5, d / 2, doorX + 1.15, 2.6, d / 2 + 1.35, roof), ...box(doorX - 1.05, .18, d / 2 + 1.18, doorX - .95, 2.5, d / 2 + 1.28, trim), ...box(doorX + .95, .18, d / 2 + 1.18, doorX + 1.05, 2.5, d / 2 + 1.28, trim));
  f.push(panel(doorX + .7, 1.6, doorX + .85, 1.75, fz + .006, '#ffe9a8', { glow: true }));   // porch light
  if (garage) { const gx = w / 2 - gw / 2 - .4; f.push(panel(gx - gw / 2 - .08, 0, gx + gw / 2 + .08, 2.38, fz, trim), panel(gx - gw / 2, 0, gx + gw / 2, 2.3, fz + .002, '#e8e2d0'));
    for (let i = 1; i < 5; i++) f.push(panel(gx - gw / 2, i * .46 - .02, gx + gw / 2, i * .46 + .02, fz + .004, '#b9b4a8', { lw: 1.5 })); }
  f.push(...box(w / 2 - 2.6, h + .6, -1.2, w / 2 - 1.9, h + rh + .3, -.5, '#8a3a2e'));   // chimney
  return { faces: f, size: [w + 2 * o, h + rh, d + 1.35], name: garage ? `house with garage (${storeys} storey)` : `house (${storeys} storey)` };
}
const houseBig = () => house({ w: 12, d: 9, storeys: 2, wall: '#e8e2d0', roof: '#3a3d48', door: '#c8302a', garage: true });
// ---- parcels ----
// a delivery box on the doorstep, sized for what is inside (outer sizes, metres): a pair of sneakers 0.36 x 0.14 x 0.25, a phone
// 0.22 x 0.09 x 0.15, a game console 0.50 x 0.16 x 0.38. Cardboard, a strip of tape over the top, a white shipping label on the front.
export const PARCEL = { sneakers: [.36, .14, .25], phone: [.22, .09, .15], console: [.50, .16, .38] };
export function parcel(kind = 'sneakers') {
  const [w, h, d] = PARCEL[kind], up = [0, 1, 0], f = [...box(-w / 2, 0, -d / 2, w / 2, h, d / 2, { all: '#c99a62', top: '#d6aa72' })];
  const tw = Math.min(.05, w * .18);
  f.push(poly([[-tw / 2, h + .001, -d / 2], [tw / 2, h + .001, -d / 2], [tw / 2, h + .001, d / 2], [-tw / 2, h + .001, d / 2]], '#b88a52', up, { lw: 1.2 }));   // tape over the top
  f.push(panel(-tw / 2, h * .55, tw / 2, h, d / 2 + .001, '#b88a52', { lw: 1.2 }));                                                                     // and down the front
  f.push(panel(w * .12, h * .18, w * .12 + Math.min(.1, w * .3), h * .18 + Math.min(.065, h * .5), d / 2 + .002, '#f6f3ea', { lw: 1.2 }));             // the shipping label
  return { faces: f, size: [w, h, d], name: `parcel (${kind})` };
}
const parcelShoes = () => parcel('sneakers'), parcelConsole = () => parcel('console');
// ---- paper ----
// a car-loan payment statement, US letter (216 x 279 mm), lying flat; its print is drawn on the sheet's own plane from any camera
export function bill() {
  const W = .216, D = .279, up = [0, 1, 0], f = [...box(-W / 2, 0, -D / 2, W / 2, .002, D / 2, '#f6f3ea')];
  f.push(poly([[-W / 2, .0021, -D / 2], [W / 2, .0021, -D / 2], [W / 2, .0021, -D / 2 + .04], [-W / 2, .0021, -D / 2 + .04]], '#2f6f73', up, { lw: 1.5 }));   // the lender's band
  const flatAt = (at, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return ([x, y, z]) => [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c]; };
  // held up: the page stands facing +z, its top leaning back by `lean` (radians), turned by `rot` about the vertical
  const heldAt = (at, lean = .15, rot = 0) => { const cl = Math.cos(lean), sl = Math.sin(lean), c = Math.cos(rot), s = Math.sin(rot);
    return ([x, y, z]) => { const X = x, Y = -z * cl + y * sl, Z = y * cl + z * sl; return [at[0] + X * c + Z * s, at[1] + Y, at[2] - X * s + Z * c]; }; };
  return { faces: f, size: [W, .002, D], name: 'payment statement (letter paper)', flatAt, heldAt,
    placed: m => { const o = m([0, 0, 0]); return f.map(q => ({ ...q, n: q.n && m(q.n).map((v, i) => v - o[i]), pts: q.pts.map(m) })); },   // the sheet's faces moved by a placement (a facing turns with it)
    ink: (at = [0, 0, 0], rot = 0) => billInk(typeof at === 'function' ? at : flatAt(at, rot)) };
}
function billInk(m) {   // print in millimetres on the sheet: u across from the left edge, v down from the top edge; m places a sheet point in the world
  const w = (u, v) => proj(...m([-.108 + u / 1000, .0022, -.1395 + v / 1000]));
  const o = w(0, 0), a = w(1, 0), b = w(0, 1), m0 = getM(); setM([a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]]);
  const big = Math.hypot(a[0] - o[0], a[1] - o[1]) * 216 > 150;   // print only when the sheet is big enough on screen to read
  if (big) text('AUTO LOAN', 108, 21, { font: '800 24px Cap', fill: '#ffffff' });
  if (big) text('PAYMENT DUE', 108, 57, { font: '800 20px Cap', fill: '#2e1d1c' });
  shape([[12, 72], [204, 72], [204, 128], [12, 128]], { fill: '#fff7e6', lw: 2, boil: .15 });
  if (big) text('$787.00', 108, 101, { font: '800 38px Cap', fill: '#b8302a' });
  for (let i = 0; i < 5; i++) fillOnly([[22, 144 + i * 11], [22 + (i % 2 ? 120 : 160), 144 + i * 11], [22 + (i % 2 ? 120 : 160), 148 + i * 11], [22, 148 + i * 11]], '#b9b4a8', { boil: 0 });   // fine print
  for (let u = 8; u < 210; u += 9) fillOnly([[u, 206], [u + 5, 206], [u + 5, 207.5], [u, 207.5]], '#9a958a', { boil: 0 });                                                     // the tear line
  for (let i = 0; i < 26; i++) { const x = 120 + i * 3.4, ww = i % 3 ? 1.4 : 2.4; fillOnly([[x, 226], [x + ww, 226], [x + ww, 262], [x, 262]], '#2e1d1c', { boil: 0 }); }     // barcode on the stub
  fillOnly([[20, 226], [100, 226], [100, 230], [20, 230]], '#b9b4a8', { boil: 0 }); fillOnly([[20, 238], [80, 238], [80, 242], [20, 242]], '#b9b4a8', { boil: 0 });
  setM(m0);
}

// ---- coffee (ep. 6) ----
// round things (cups) are lathes: a profile of [radius, height] turned about the vertical, drawn as one toon outline from wherever the
// camera is, so the size and the ellipse of the rim are true to the view. ink(at) draws it standing at `at` (its base centre).
export function lathe(prof, bands, at = [0, 0, 0], { lw = 3, lid = null } = {}) {   // bands: [h0, h1, r0, r1, colour], bottom to top
  const [x, y, z] = at, ring = (r, h, n = 28) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, p = proj(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r); return [p[0], p[1]]; });
  // a band is a frustum, so what the camera sees of it is the convex hull of its two rims (true from any view above it)
  const hull = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = []; for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of P.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  for (const [h0, h1, r0, r1, col] of bands) shape(hull([...ring(r0, h0), ...ring(r1, h1)]), { fill: col, lw, boil: .2 });
  const top = prof[prof.length - 1]; if (lid) shape(ring(top[0], top[1]), { fill: lid, lw, boil: .2 });
}
export function takeawayCup(sleeve = '#a8743f') {   // a 12 oz takeaway cup: 0.09 m across the top, 0.15 m with its lid
  const bands = [[0, .04, .03, .034, '#f4efe2'], [.04, .1, .034, .041, sleeve], [.1, .125, .041, .044, '#f4efe2'], [.125, .145, .046, .046, '#efe9da']];
  return { faces: [], size: [.092, .15, .092], name: 'takeaway cup (12 oz)', ink: (at = [0, 0, 0]) => { lathe([[.03, 0], [.046, .145]], bands, at, { lw: 2.5, lid: '#f7f3e8' });
    const [a, b] = [proj(at[0], at[1] + .145, at[2]), proj(at[0], at[1] + .152, at[2])]; shape(ell((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(proj(at[0] + .018, at[1] + .15, at[2])[0] - a[0]), Math.max(2, Math.abs(a[1] - b[1]) * 1.4), 12), { fill: '#e2dccb', lw: 2, boil: .2 }); } };
}
export function mug(col = '#2f6f73') {   // a mug, 0.085 across, 0.095 tall (handle not drawn)
  return { faces: [], size: [.085, .095, .085], name: 'mug', ink: (at = [0, 0, 0]) => lathe([[.042, 0], [.042, .095]], [[0, .095, .042, .042, col]], at, { lw: 2.5, lid: '#5a3a28' }) };
}
export function espresso() {   // a two-group espresso machine 0.75 x 0.5 x 0.55, on a counter
  const f = [...box(-.375, 0, -.27, .375, .38, .27, { all: '#c9ccd4', front: '#b9bcc4' }), ...box(-.38, .38, -.28, .38, .5, .28, '#3a3840'),
    ...box(-.3, .04, -.02, .3, .07, .25, '#5a5d66')];   // body, the cup warmer on top, the drip tray
  for (const x of [-.17, .17]) f.push(...box(x - .05, .2, .27, x + .05, .26, .37, '#3a3840'), ...box(x - .015, .2, .37, x + .015, .23, .45, '#2d2b30'));   // the two group heads and their handles
  f.push(panel(-.12, .28, .12, .34, .271, '#26242a'), panel(-.09, .29, .09, .33, .272, '#9fd6b8', { glow: true }));
  return { faces: f, size: [.76, .5, .56], name: 'espresso machine' };
}
export function menuBoard(rows = [['COFFEE', '$5.00'], ['LATTE', '$5.75'], ['TEA', '$3.50'], ['MUFFIN', '$4.25']]) {   // a 1.4 x 0.9 m chalk menu, hung on a wall (faces +z)
  const f = [...box(-.72, 0, 0, .72, .92, .03, '#6b4a2e'), panel(-.67, .05, .67, .87, .031, '#26302c')];
  return { faces: f, size: [1.44, .92, .03], name: 'menu board', ink: (at = [0, 0, 0]) => {   // chalk lettering on the board
    // each word placed at its own projected point, with the board's local scale and slant there, so it stays on the board at any angle
    const m0 = getM(), Z = at[2] + .032, pt = (u, v) => proj(at[0] - .67 + u / 1000, at[1] + .87 - v / 1000, Z);
    const word = (str, u, v, px, fill, align) => { const o = pt(u, v), a = pt(u + 10, v), b = pt(u, v + 10); if (o[2] < -50) return;
      const sx = (a[0] - o[0]) / 10, sy = (a[1] - o[1]) / 10, tx = (b[0] - o[0]) / 10, ty = (b[1] - o[1]) / 10; if (Math.hypot(sx, sy) * 1340 < 160) return;
      setM([sx, sy, tx, ty, o[0], o[1]]); text(str, 0, 0, { font: `800 ${px}px Cap`, fill, align, scenery: true }); };
    word('MENU', 670, 110, 120, '#f2c14e', 'center');
    rows.forEach(([n, p], i) => { word(n, 90, 300 + i * 140, 92, '#f4efe2', 'left'); word(p, 1250, 300 + i * 140, 92, '#f4efe2', 'right'); });
    setM(m0); } };
}
const cupAndMug = () => ({ ...takeawayCup(), size: [.25, .15, .1], name: 'takeaway cup + mug', ink: () => { takeawayCup().ink([-.07, 0, 0]); mug().ink([.07, 0, 0]); } });


// ---- trucks (the "Why" channel) ----
// a model moved and turned (about the vertical) into a bigger model's frame: faces keep their parts, so depth order still works
export const placeFaces = (faces, [x, y, z], rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot), R = ([a, b, d]) => [a * c + d * s, b, -a * s + d * c];
  return faces.map(f => ({ ...f, n: f.n && R(f.n), pts: f.pts.map(p => { const q = R(p); return [q[0] + x, q[1] + y, q[2] + z]; }) })); };
// a US car carrier, nose toward +x: a long-nose tractor with a head rack over the cab, and a two-deck trailer. 21 m long, 2.6 m
// wide, 4.1 m to the top of the highest car (the 13 ft 6 in limit). load: [{ at: 'head' | 'up' | 'low', x, back, kind, paint }]
export function carCarrier({ cab = '#f2b705', cabS = '#d99a00', frame = '#3a3d48', load = [] } = {}) {
  const f = [], W = 1.3, T = TYRE;
  // the tractor: chassis, long hood, cab, stacks, tank, wheels
  f.push(...box(2.6, .55, -.5, 9.3, .85, .5, '#2d2b30'));                                                                  // chassis rails
  f.push(...box(8.0, .9, -1.05, 9.6, 2.05, 1.05, { all: cab, top: cabS }), panelX(-.8, .95, .8, 1.95, 9.601, CHROME));   // hood, and the grille on its face
  for (let i = -6; i <= 6; i++) f.push(panelX(i * .12 - .03, 1.0, i * .12 + .03, 1.9, 9.603, '#5a5d66', { lw: 0, bias: .03 }));                // the grille's bars
  f.push(...box(9.5, .5, -1.25, 9.95, .85, 1.25, CHROME));                                                                  // bumper
  f.push(...box(5.9, .9, -1.25, 8.0, 2.75, 1.25, { all: cab, top: cabS }));                                                 // cab
  f.push(poly([[8.0, 1.85, -1.1], [8.0, 1.85, 1.1], [7.8, 2.6, 1.1], [7.8, 2.6, -1.1]], GLASS, [1, .27, 0]));             // windscreen
  for (const s of [1, -1]) { f.push(poly([[6.9, 1.8, s * 1.251], [7.75, 1.8, s * 1.251], [7.75, 2.55, s * 1.251], [6.9, 2.55, s * 1.251]], GLASS, [0, 0, s]));   // side windows
    f.push(...box(5.75, .9, s * 1.0 - .1, 5.9, 3.6, s * 1.0 + .1, CHROME));                                                  // exhaust stacks
    f.push(...cyl('x', [0, .75, s * 1.05], .32, 6.0, 7.2, '#c9ccd4', 12));                                                   // fuel tanks
    f.push(...box(9.75, .55, s * .95 - .25, 9.8, .75, s * .95 + .25, CHROME));
    f.push(panelX(s > 0 ? .82 : -1.0, 1.45, s > 0 ? 1.0 : -.82, 1.8, 9.602, '#fff4d0', { glow: true }));   // headlights, on the hood's face beside the grille
    for (const x of [8.6, 4.6, 3.3]) f.push(...cyl('z', [x, .52, 0], .52, s * .78, s * 1.22, T, 14), ...cyl('z', [x, .52, 0], .26, s * 1.225, s * 1.235, RIM, 10)); }
  // the head rack over the cab, and the trailer's frame: rails on both sides of both decks, posts between them
  f.push(...box(4.2, 2.8, -W, 9.9, 2.88, -W + .1, frame), ...box(4.2, 2.8, W - .1, 9.9, 2.88, W, frame));
  for (const x of [4.4, 9.6]) for (const s of [1, -1]) f.push(...box(x - .06, .9, s * W - .06, x + .06, 2.88, s * W + .06, frame));
  for (const [y0, y1] of [[.72, .82], [2.2, 2.3]]) for (const s of [1, -1]) f.push(...box(-12, y0, s * W - .08, 4.2, y1, s * W + .08, frame));
  for (let x = -12; x <= 4.2; x += 2.7) for (const s of [1, -1]) f.push(...box(x - .07, .72, s * W - .07, x + .07, 3.0, s * W + .07, frame));
  f.push(...box(-12, .5, -.4, 3.4, .72, .4, '#2d2b30'));                                                                    // the trailer's spine
  for (const s of [1, -1]) for (const x of [-9.4, -10.6]) f.push(...cyl('z', [x, .52, 0], .52, s * .78, s * 1.22, T, 14), ...cyl('z', [x, .52, 0], .26, s * 1.225, s * 1.235, RIM, 10));
  const Y = { head: 2.9, up: 2.31, low: .83 }, K = { car, coupe };
  for (const c of load) f.push(...placeFaces((K[c.kind || 'car'])(c.paint).faces, [c.x, Y[c.at], 0], c.back ? Math.PI : 0));
  return { faces: f, size: [21.8, 4.15, 2.6], name: 'car carrier (US, 21 m)' };
}
const carrierLoaded = () => carCarrier({ load: [{ at: 'head', x: 7.3, back: true, paint: '#e8e6e1', kind: 'coupe' }, { at: 'up', x: 1.6, back: true, paint: '#3f6fa8' }, { at: 'up', x: -3.2, paint: '#c8302a', kind: 'coupe' }, { at: 'up', x: -8.6, back: true, paint: '#9aa0a8' },
  { at: 'low', x: 1.2, paint: '#2d2b30' }, { at: 'low', x: -3.6, back: true, paint: '#e8e6e1' }, { at: 'low', x: -8.6, paint: '#7d8f86' }] });

export const ALL = [carrierLoaded, house, houseBig, coupe, bill, parcelShoes, parcelConsole, kitchen24, cupAndMug, espresso, menuBoard, car, counter, shelf, pylon, tv, sofa, table, fridge, door, phone];
