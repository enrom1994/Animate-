// map.js — the maps channel's engine. NASA Blue Marble tiles (Web Mercator, GIBS) under Natural Earth shapes, on a 1080 x 1920 canvas.
//   await setup(canvas)                  loads countries.json (python3 reels/maps/fetch_assets.py)
//   await frame(cam)                     loads the tiles the camera needs and draws the satellite map, graded (cam: {lon, lat, zoom})
//   P(lon, lat)                          screen point of a place under the current camera
//   shape(name, part, o)                 a country (or the parts whose box centre passes part(lon, lat)) as a lifted paper cut-out
//   line(pts, u, o)                      a polyline of [lon, lat] drawn to fraction u; arc(a, b) a great-circle path
//   shared(a, partA, b, partB)           the border two shapes share, as [lon, lat] points in order
//   dot, label, big, card, caption       type and marks (Montserrat 800 for words, Anton for numbers)
// Every label is logged to window.LABELS (text and box) for the gate.
export const W = 1080, H = 1920, LABELS = [];
let g, C, cam = { lon: 0, lat: 0, zoom: 3 }; const TILE = 256, BASE = '/maps/assets/', cache = new Map();
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const out = u => 1 - Math.pow(1 - clamp(u), 3);
export const back = u => { u = clamp(u); return 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); };
export const lerp = (a, b, u) => a + (b - a) * u;
export async function setup(canvas) { canvas.width = W; canvas.height = H; g = canvas.getContext('2d'); C = await (await fetch(BASE + 'countries.json')).json(); return g; }
export const ctx = () => g;
const mx = lon => (lon + 180) / 360, my = lat => { const s = Math.sin(clamp(lat, -85, 85) * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
export const P = (lon, lat, c = cam) => { const k = TILE * 2 ** c.zoom; return [W / 2 + (mx(lon) - mx(c.lon)) * k, H / 2 + (my(lat) - my(c.lat)) * k]; };
// a fly-to between two cameras: zooms out while it travels and back in (van Wijk and Nuij), so a long trip never blurs into a pan
export function fly(a, b, u, rho = 1.4) {
  const k0 = 2 ** a.zoom, k1 = 2 ** b.zoom, x0 = [mx(a.lon) * TILE, my(a.lat) * TILE], x1 = [mx(b.lon) * TILE, my(b.lat) * TILE];
  const w0 = W / k0, w1 = W / k1, d = Math.hypot(x1[0] - x0[0], x1[1] - x0[1]); u = ease(u);
  if (d < 1e-6) return { lon: a.lon, lat: a.lat, zoom: lerp(a.zoom, b.zoom, u) };
  const r = i => { const b_ = (w1 * w1 - w0 * w0 + (i ? -1 : 1) * rho ** 4 * d * d) / (2 * (i ? w1 : w0) * rho * rho * d); return Math.log(Math.sqrt(b_ * b_ + 1) - b_); };
  const r0 = r(0), r1 = r(1), S = (r1 - r0) / rho, s = u * S;
  const cosh = Math.cosh, sinh = Math.sinh, tanh = Math.tanh;
  const us = w0 / (rho * rho) * (cosh(r0) * tanh(rho * s + r0) - sinh(r0)) / d, w = w0 * cosh(r0) / cosh(rho * s + r0);
  const X = x0[0] + (x1[0] - x0[0]) * us, Y = x0[1] + (x1[1] - x0[1]) * us;
  const lon = X / TILE * 360 - 180, lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * Y / TILE))) * 180 / Math.PI;
  return { lon, lat, zoom: Math.log2(W / w) };
}
function tile(z, x, y) {
  const n = 2 ** z; x = ((x % n) + n) % n; const key = `${z}/${x}/${y}`;
  if (!cache.has(key)) cache.set(key, new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `${BASE}tiles/${key}.jpg`; }));
  return cache.get(key);
}
async function tiles(c) {
  const zt = clamp(Math.ceil(c.zoom + .25), 2, 8), lv = [...new Set([2, clamp(zt - 2, 2, 8), zt - 1 >= 2 ? zt - 1 : 2, zt])].sort((a, b) => a - b), jobs = [];
  for (const z of lv) {
    const k = TILE * 2 ** c.zoom, s = 2 ** z, cx = mx(c.lon) * s, cy = my(c.lat) * s, half = [W / 2 / k * s, H / 2 / k * s];
    for (let y = Math.floor(cy - half[1]); y <= Math.floor(cy + half[1]); y++) if (y >= 0 && y < s) for (let x = Math.floor(cx - half[0]); x <= Math.floor(cx + half[0]); x++) jobs.push(tile(z, x, y).then(im => ({ im, z, x, y })));
  }
  return Promise.all(jobs);
}
// the satellite map under the camera, darkened toward the edges so the shapes and type carry the frame
export async function frame(c, { dark = .28 } = {}) {
  c = { ...c, zoom: Math.max(c.zoom, Math.log2(H / TILE) + .02) }; cam = c;   // never so far out that the world stops short of the frame LABELS.length = 0; const ts = await tiles(c); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#06101f'; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const { im, z, x, y } of ts) { if (!im) continue; const s = 2 ** z, k = TILE * 2 ** c.zoom, sz = k / s; const px = W / 2 + (x / s - mx(c.lon)) * k, py = H / 2 + (y / s - my(c.lat)) * k; g.drawImage(im, px - .5, py - .5, sz + 1, sz + 1); }
  g.fillStyle = `rgba(4,10,24,${dark})`; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H * .45, W * .35, W / 2, H * .5, H * .62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
const feat = name => { const f = C.find(c => c.name === name); if (!f) throw new Error('no country ' + name); return f.type === 'Polygon' ? [f.coords] : f.coords; };
const centre = poly => { let a = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of poly[0]) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; return [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2]; };
export const parts = (name, part) => feat(name).filter(p => !part || part(...centre(p)));
function path(polys) { const p = new Path2D(); for (const poly of polys) for (const ring of poly.slice(0, 1)) {   // outer rings only: lakes and river holes would scribble the shape ring.forEach(([x, y], i) => { const q = P(x, y); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }); p.closePath(); } return p; }
export function box(name, part) { let a = [1e9, 1e9, -1e9, -1e9]; for (const poly of parts(name, part)) for (const [x, y] of poly[0]) { const q = P(x, y); a = [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[0]), Math.max(a[3], q[1])]; } return a; }
// a country as a paper cut-out: white edge, soft shadow under it, lifted by `lift` (0..1); `flag` fills it with vertical bands
// edge 0: a tint with no paper edge (a neighbour, so its coast and rivers do not clutter the frame); outline: edge only, map visible through
export function shape(name, part, { fill = '#2f6fd6', alpha = 1, lift = 0, edge = 10, flag = null, glow = 0, outline = false } = {}) {
  if (alpha <= .01) return; const p = path(parts(name, part)); g.save(); g.globalAlpha = alpha; g.translate(0, -14 * lift); g.lineJoin = 'round';
  if (edge) { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10 + 40 * lift; g.shadowOffsetY = 6 + 26 * lift; g.strokeStyle = '#ffffff'; g.lineWidth = outline ? edge : edge * 2; g.stroke(p); g.shadowColor = 'transparent'; }
  if (outline) { g.globalAlpha = alpha * .22; g.fillStyle = fill; g.fill(p); g.restore(); return; }
  if (glow) { g.shadowColor = `rgba(255,210,63,${glow})`; g.shadowBlur = 50; g.stroke(p); g.shadowColor = 'transparent'; }
  if (flag) { g.save(); g.clip(p); const [x0, y0, x1, y1] = box(name, part), w = (x1 - x0) / flag.length; flag.forEach((c, i) => { g.fillStyle = c; g.fillRect(x0 + i * w - 1, y0 - 2, w + 2, y1 - y0 + 4 + 40); }); g.restore(); }
  else { g.fillStyle = fill; g.fill(p); }
  g.restore();
}
// the border two shapes share: the vertices they have in common (Natural Earth borders are shared exactly), in ring order
export function shared(a, partA, b, partB) {
  const key = ([x, y]) => x.toFixed(3) + ',' + y.toFixed(3), B = new Set(); for (const poly of parts(b, partB)) for (const q of poly[0]) B.add(key(q));
  let best = []; for (const poly of parts(a, partA)) { const r = poly[0], n = r.length; let s = r.findIndex(q => !B.has(key(q))); if (s < 0) continue; let run = [];
    for (let i = 1; i <= n; i++) { const q = r[(s + i) % n]; if (B.has(key(q))) run.push(q); else { if (run.length > best.length) best = run; run = []; } } if (run.length > best.length) best = run; }
  return best;
}
export const arc = (a, b, n = 80) => { const r = Math.PI / 180, v = ([lo, la]) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const A = v(a), B = v(b), om = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s0 = Math.sin((1 - t) * om) / Math.sin(om), s1 = Math.sin(t * om) / Math.sin(om), p = [0, 1, 2].map(j => s0 * A[j] + s1 * B[j]); out.push([Math.atan2(p[1], p[0]) / r, Math.asin(p[2]) / r]); }
  return out; };
// a polyline of [lon, lat] drawn to fraction u of its length; returns the screen point at the tip
export function line(pts, u = 1, { col = '#FFD23F', w = 12, dash = null, glow = .8, under = true } = {}) {
  const q = pts.map(([x, y]) => P(x, y)); let L = 0; const seg = []; for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); seg.push(d); L += d; }
  let left = L * clamp(u), tip = q[0]; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
  const p = new Path2D(); p.moveTo(q[0][0], q[0][1]);
  for (let i = 1; i < q.length && left > 0; i++) { const f = Math.min(1, left / (seg[i - 1] || 1)); tip = [lerp(q[i - 1][0], q[i][0], f), lerp(q[i - 1][1], q[i][1], f)]; p.lineTo(tip[0], tip[1]); left -= seg[i - 1]; }
  if (under) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = w + 10; g.stroke(p); }
  if (glow) { g.shadowColor = col; g.shadowBlur = 30 * glow; } g.strokeStyle = col; g.lineWidth = w; g.stroke(p); g.restore(); return tip;
}
const font = (px, num) => num ? `${px}px Num` : `800 ${px}px Cap`;
function outlined(text, x, y, px, { fill = '#ffffff', stroke = '#0b0f1a', sw = 0, num = false, align = 'center' } = {}) {
  g.font = font(px, num); g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = sw || px * .2; g.strokeStyle = stroke; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y); return g.measureText(text).width;
}
// a place: a dot with a white ring and its name beside it
export function dot(lon, lat, name, { s = 1, side = 'right', px = 54, col = '#ffffff', dy = 0 } = {}) {
  if (s <= .01) return; const [x, y] = P(lon, lat); g.save(); g.globalAlpha = clamp(s * 3); const r = 13 * back(s);
  g.fillStyle = '#0b0f1a'; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  if (name) { const ox = side === 'right' ? r + 26 : -(r + 26), w = outlined(name, x + ox, y + dy, px, { align: side === 'right' ? 'left' : 'right', sw: 14 }); const bx = side === 'right' ? x + ox : x + ox - w; LABELS.push({ text: name, box: [bx, y + dy - px / 2, bx + w, y + dy + px / 2] }); }
  g.restore();
}
// a name written on the map, centred on a place
export function label(lon, lat, text, { s = 1, px = 64, fill = '#ffffff', dy = 0 } = {}) { if (s <= .01) return; const [x, y] = P(lon, lat); g.save(); g.globalAlpha = clamp(s * 2); g.translate(x, y + dy); g.scale(back(s), back(s)); const w = outlined(text, 0, 0, px, { fill, sw: 16 }); g.restore(); LABELS.push({ text, box: [x - w / 2, y + dy - px / 2, x + w / 2, y + dy + px / 2] }); }
// a big number or word (Anton), springing in; `accent` colours it
export function big(text, x, y, { s = 1, px = 220, fill = '#ffffff', rot = 0, num = true } = {}) { if (s <= .01) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(back(s), back(s)); const w = outlined(text, 0, 0, px, { fill, num, sw: px * .16 }); g.restore(); LABELS.push({ text, box: [x - w / 2, y - px / 2, x + w / 2, y + px / 2] }); }
// the spoken words, two or three at a time, low in the middle of the frame; the beat's key word in yellow
export function caption(words, t, { y = 1430, px = 84, key = [] } = {}) {
  const cur = words.filter(w => w.s <= t && t < w.e + .25); if (!cur.length) return; const grp = cur[cur.length - 1].g, ws = words.filter(w => w.g === grp);
  g.save(); g.font = font(px); const sp = px * .28, widths = ws.map(w => g.measureText(w.w).width), tw = widths.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let x = W / 2 - tw / 2;
  const s0 = ws[0].s, k = back(clamp((t - s0) / .18)); g.translate(W / 2, y); g.scale(k, k); g.translate(-W / 2, -y);
  ws.forEach((w, i) => { const hit = key.includes(w.w.toLowerCase().replace(/[^a-z0-9]/g, '')); outlined(w.w, x + widths[i] / 2, y, px, { fill: hit ? '#FFD23F' : (t >= w.s ? '#ffffff' : 'rgba(255,255,255,.92)'), sw: 18 }); x += widths[i] + sp; });
  g.restore(); LABELS.push({ text: ws.map(w => w.w).join(' '), box: [W / 2 - tw / 2, y - px / 2, W / 2 + tw / 2, y + px / 2], caption: true });
}
// a white card with a small grey line over a big one (facts that need words, not a number)
export function card(x, y, head, main, { s = 1, px = 76, col = '#0b0f1a' } = {}) {
  if (s <= .01) return; g.save(); g.translate(x, y); g.scale(back(s), back(s)); g.font = font(px); const mw = g.measureText(main).width; g.font = font(34); const hw = head ? g.measureText(head).width : 0;
  const Wc = Math.max(mw, hw) + 80, Hc = px + (head ? 64 : 0) + 44; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = '#fff';
  g.beginPath(); g.roundRect(-Wc / 2, -Hc / 2, Wc, Hc, 24); g.fill(); g.shadowColor = 'transparent'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (head) { g.font = font(34); g.fillStyle = '#6b6f78'; g.fillText(head, 0, -Hc / 2 + 44); } g.font = font(px); g.fillStyle = col; g.fillText(main, 0, Hc / 2 - 22 - px / 2);
  g.restore(); LABELS.push({ text: main, box: [x - Wc / 2, y - Hc / 2, x + Wc / 2, y + Hc / 2] });
}
// a simple rocket (our own drawing), nose along `ang` (radians, 0 = up), with a flame
export function rocket(x, y, ang, { s = 1, flame = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#0b0f1a';
  if (flame > 0) { const f = 70 * flame; const gr = g.createLinearGradient(0, 60, 0, 60 + f); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.4, '#ffb020'); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-16, 58); g.quadraticCurveTo(0, 60 + f * 1.2, 16, 58); g.fill(); }
  g.fillStyle = '#f4f6fa'; g.beginPath(); g.moveTo(0, -80); g.bezierCurveTo(24, -50, 24, 20, 20, 60); g.lineTo(-20, 60); g.bezierCurveTo(-24, 20, -24, -50, 0, -80); g.fill(); g.stroke();
  g.fillStyle = '#e2453c'; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 20, 20); g.lineTo(sd * 42, 64); g.lineTo(sd * 20, 56); g.closePath(); g.fill(); g.stroke(); });
  g.fillStyle = '#2f6fd6'; g.beginPath(); g.arc(0, -22, 11, 0, 7); g.fill(); g.stroke(); g.restore();
}
