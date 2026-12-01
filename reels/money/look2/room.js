// room.js — interiors, built like the store: a 3D shell in real metres seen through a real camera, furnished from the prop library,
// so every room is the right size from any angle. The camera stands on the open front side (+z) looking in.
//   kitchen(): Theo's kitchen — cupboards and a sink under the window on the back wall, the fridge, the table and a chair.
//   drawRoom(t, room, cam, { tod, people }): the shell, then furniture and people sorted by depth. The window shows the sky for the
//   time of day. people: [{ x, z, fn(sx, sy, kpx) }] (street.js person()), stood on the floor at that point.
import { view as meshView, proj, draw, box, panel } from './props/mesh.js';
import { kitchenRun, fridge, table } from './props/props.js';
import { ORIGIN_H } from './max.js';
const SKY = { morning: ['#9cc8e6', '#f3dcc0', '#f7c9a0'], day: ['#6fb4e3', '#aad5ef'], dusk: ['#7a4f7e', '#c96a6a', '#ec9a62'], night: ['#141b30'] };
// a room: w wide (x), d deep (z), h high, its back wall at z = -d/2; the window on the back wall (centre wx, width ww, sill y0 to y1)
export function shell({ w = 4.2, d = 3.6, h = 2.6, wall = '#d9cfb8', wallS = '#c8bea6', floor = '#b9a184', skirting = '#efe6d2', wx = -.6, ww = 1.2, y0 = 1.2, y1 = 2.0, side = '#cdc3ab' } = {}) {
  const f = [...box(-w / 2, -.05, -d / 2, w / 2, 0, d / 2 + 2, floor),                               // floor, running on under the camera
    ...box(-w / 2, h, -d / 2, w / 2, h + .05, d / 2 + 2, '#eee9dc'),                                  // ceiling
    ...box(-w / 2, 0, -d / 2 - .1, w / 2, h, -d / 2, { all: wall, front: wall }),                      // back wall
    ...box(-w / 2 - .1, 0, -d / 2, -w / 2, h, d / 2, { all: side, right: side }),                      // left wall
    ...box(w / 2, 0, -d / 2, w / 2 + .1, h, d / 2, { all: wallS, left: wallS }),                        // right wall
    panel(-w / 2, 0, w / 2, .1, -d / 2 + .001, skirting, { lw: 1.5 })];
  const win = { frame: panel(wx - ww / 2 - .06, y0 - .06, wx + ww / 2 + .06, y1 + .06, -d / 2 + .002, '#f4efe2'), x0: wx - ww / 2, x1: wx + ww / 2, y0, y1, z: -d / 2 + .004 };
  return { faces: f, win, w, d, h };
}
export function kitchen() {
  const S = shell({ wall: '#dfe5cf', wallS: '#cdd5bb', side: '#d6ddc4', floor: '#c9b08e', wx: -.7, ww: 1.1, y0: 1.15, y1: 2.0 });   // the window over the sink
  return { ...S, name: "Theo's kitchen", items: [
    { model: kitchenRun(2.6, { open: [1, 2], sink: 0 }).faces, at: [-.7, 0, -S.d / 2 + .31], z: -S.d / 2 + .31 },
    { model: fridge().faces, at: [1.0, 0, -S.d / 2 + .36], z: -S.d / 2 + .36 },
    { model: table().faces, at: [1.15, 0, .55], rot: 0, z: .55 } ] };
}
export function drawRoom(t, room, cam, { tod = 'morning', people = [] } = {}) {
  meshView({ yaw: cam.yaw || 0, pitch: Math.PI / 2 - cam.pitch, P: cam.P, ox: 540, oy: 960, cx: cam.cx, cy: cam.cy || 0, cz: cam.cz, dist: cam.dist || 0 });
  const opt = { lw: 3, boil: .25 };
  draw(room.faces, [0, 0, 0], 0, opt);
  // the window: the sky in bands, then the frame's bars on top
  const W = room.win, bands = SKY[tod] || SKY.day;
  draw([W.frame], [0, 0, 0], 0, opt);
  bands.forEach((c, i) => { const ya = W.y1 - (W.y1 - W.y0) * i / bands.length, yb = W.y1 - (W.y1 - W.y0) * (i + 1) / bands.length;
    draw([panel(W.x0, yb, W.x1, ya, W.z + i * .0002, c, { glow: true, lw: i ? 0 : 2 })], [0, 0, 0], 0, { lw: 2, boil: 0 }); });
  draw([panel((W.x0 + W.x1) / 2 - .02, W.y0, (W.x0 + W.x1) / 2 + .02, W.y1, W.z + .003, '#f4efe2'), panel(W.x0, (W.y0 + W.y1) / 2 - .02, W.x1, (W.y0 + W.y1) / 2 + .02, W.z + .003, '#f4efe2')], [0, 0, 0], 0, { lw: 1.5, boil: 0 });
  // furniture and people, far to near
  const things = [...room.items.map(it => ({ z: it.z, draw: () => draw(it.model, it.at, it.rot || 0, opt) })),
    ...people.map(p => ({ z: p.z, draw: () => { const a = proj(p.x, ORIGIN_H, p.z), b = proj(p.x, ORIGIN_H + 1, p.z); p.fn(a[0], a[1], Math.abs(a[1] - b[1])); } }))];
  things.sort((a, b) => a.z - b.z).forEach(th => th.draw());
}
