// devices.js — One Bad Day's explaining devices, drawn flat on the 2D canvas over the 3D picture (1920 × 1080).
// Quiet and documentary: dark glass panels, off-white type, one ice-blue accent, red only for the heart.
// Every device springs in with s (0..1+) and logs its box to LABELS for the gate.
//   stamp(x, y, top, big, o)           a place-and-date stamp, left aligned:   stamp(120, 900, 'NARVIK, NORWAY', 'May 20, 1999')
//   clock(x, y, R, mins, o)            an analogue face and the time under it; mins = minutes after midnight (18*60+27 = 6:27 pm)
//   thermo(x, y, H, u, o)              two thermometers, you 98.6 °F and Anna falling to 56.7 °F as u goes 0..1
//   timer(x, y, secs, o)               'NO HEARTBEAT' over a running h:mm:ss
//   ecg(x, y, w, h, t, o)              a monitor trace: flat, or beating from o.beatFrom (seconds) on
//   map(x, y, w, h, u, o)              northern Norway (real coastline), Narvik to Tromsø, the flight drawing in as u goes 0..1
//   rule(x, y, top, big, o)            the film's rule of thumb: a wide panel, a small line over big type (big may have \n)
//   survival(x, y, w, h, u, o)         before 1999: 0 survivors; 1999–2013: 9 of 24 (Hilmo et al. 2014), dots filling with u
import { LABELS } from '/why/look/ui.js';
let g; export function setupDevices(canvas) { g = canvas.getContext('2d'); }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => u * u * (3 - 2 * u);
export const C = { ink: '#f4f1ea', dim: 'rgba(244,241,234,.62)', ice: '#8fd3ff', red: '#ff4a3d', glass: 'rgba(10,16,24,.72)', line: 'rgba(244,241,234,.22)' };
const font = (px, w = 800) => `${w} ${px}px Cap`;
const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// a dark rounded panel centred on (x, y), scaled by s; the body draws in panel space with (0, 0) at the centre
function panel(x, y, w, h, s, text, body) {
  if (s <= .01) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(s, s); g.globalAlpha = clamp(s);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 30; g.shadowOffsetY = 8; g.fillStyle = C.glass; rr(-w / 2, -h / 2, w, h, 22); g.fill();
  g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; g.strokeStyle = C.line; g.lineWidth = 2; g.stroke(); body(); g.restore();
  if (s > .95) LABELS.push({ text, box: [x - w / 2, y - h / 2, x + w / 2, y + h / 2] });
}
const txt = (t, x, y, px, col = C.ink, align = 'center', w = 800) => { g.font = font(px, w); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y); };
export const clockText = mins => { const m = Math.floor(mins) % (24 * 60), h = Math.floor(m / 60), mm = m % 60; return `${(h + 11) % 12 + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

export function stamp(x, y, top, big, { s = 1, accent = C.ice } = {}) {
  if (s <= .01) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(s);
  g.font = font(30); const w1 = g.measureText(top).width; g.font = font(64); const w2 = g.measureText(big).width, W = Math.max(w1, w2) + 56;
  g.fillStyle = 'rgba(10,16,24,.58)'; rr(x - 14, y - 68, W + 14, 136, 16); g.fill();
  g.fillStyle = accent; g.fillRect(x, y - 52, 6, 104);
  g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 14; txt(top, x + 26, y - 26, 30, C.dim, 'left'); txt(big, x + 26, y + 22, 64, C.ink, 'left'); g.restore();
  if (s > .95) LABELS.push({ text: big, box: [x, y - 56, x + W, y + 56] });
}

export function clock(x, y, R, mins, { s = 1, label = null } = {}) {
  g.font = font(26); const lw = label ? g.measureText(label).width + 60 : 0, w = Math.max(R * 2 + 80, lw), h = R * 2 + (label ? 190 : 150);
  panel(x, y, w, h, s, clockText(mins), () => {
    const cy = label ? -65 : -45; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.arc(0, cy, R, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = R * (i % 3 ? .86 : .78); g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(Math.sin(a) * r0, cy - Math.cos(a) * r0); g.lineTo(Math.sin(a) * R * .94, cy - Math.cos(a) * R * .94); g.stroke(); }
    const hand = (a, len, wd, col) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.sin(a) * len, cy - Math.cos(a) * len); g.stroke(); };
    hand((mins / 720) * Math.PI * 2, R * .52, 9, C.ink); hand((mins / 60) * Math.PI * 2, R * .8, 6, C.ice);
    g.fillStyle = C.ink; g.beginPath(); g.arc(0, cy, 9, 0, Math.PI * 2); g.fill();
    txt(clockText(mins), 0, cy + R + 55, 58); if (label) txt(label, 0, cy + R + 103, 26, C.dim);
  });
}

// °F to a height on the scale (50..100 °F)
export function thermo(x, y, H, u, { s = 1 } = {}) {
  const w = 700, h = H + 230, anna = 98.6 + (56.7 - 98.6) * ease(clamp(u));
  panel(x, y, w, h, s, 'thermo', () => {
    const top = -h / 2 + 50, bot = top + H, yOf = f => bot - (f - 50) / 50 * H;
    for (let f = 50; f <= 100; f += 10) { g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + 70, yOf(f)); g.lineTo(w / 2 - 40, yOf(f)); g.stroke(); txt(`${f}°`, -w / 2 + 40, yOf(f), 22, C.dim); }
    const bar = (cx, f, col, name, sub) => { const bw = 46; g.fillStyle = 'rgba(244,241,234,.12)'; rr(cx - bw / 2, top, bw, H + 30, bw / 2); g.fill();
      g.fillStyle = col; rr(cx - bw / 2 + 6, yOf(f), bw - 12, bot - yOf(f) + 24, (bw - 12) / 2); g.fill(); g.beginPath(); g.arc(cx, bot + 24, 34, 0, Math.PI * 2); g.fill();
      txt(`${f.toFixed(1)}°F`, cx + 40, yOf(f), 40, C.ink, 'left'); txt(name, cx, bot + 92, 32); if (sub) txt(sub, cx, bot + 130, 26, C.dim); };
    bar(-130, 98.6, C.red, 'YOU', '37°C'); bar(110, anna, C.ice, 'ANNA', u >= .999 ? '13.7°C' : '');
  });
}

export function timer(x, y, secs, { s = 1, head = 'NO HEARTBEAT' } = {}) {
  const t = Math.max(0, Math.floor(secs)), hh = Math.floor(t / 3600), mm = Math.floor(t / 60) % 60, ss = t % 60, str = `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  panel(x, y, 560, 230, s, str, () => {
    g.fillStyle = C.red; g.beginPath(); g.arc(-200, -58, 11, 0, Math.PI * 2); g.fill(); txt(head, -176, -58, 32, C.ink, 'left');
    g.font = font(110); g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    // fixed-width digits so the number does not wobble as it runs
    const cw = 70, chars = str.split(''), total = chars.reduce((a, c) => a + (c === ':' ? cw * .5 : cw), 0); let px = -total / 2;
    chars.forEach(c => { const cwi = c === ':' ? cw * .5 : cw; g.fillText(c, px + cwi / 2, 42); px += cwi; });
  });
}

// one heartbeat shape over a unit of time: p in 0..1
const beat = p => p < .1 ? 0 : p < .14 ? .12 * Math.sin((p - .1) / .04 * Math.PI) : p < .18 ? 0 : p < .2 ? -.15 : p < .23 ? 1 : p < .26 ? -.35 : p < .3 ? 0 : p < .42 ? .22 * Math.sin((p - .3) / .12 * Math.PI) : 0;
export function ecg(x, y, w, h, t, { s = 1, beatFrom = Infinity, beatUntil = Infinity, bpm = 50, col = null } = {}) {
  panel(x, y, w, h, s, 'ecg', () => {
    const on = tt => tt >= beatFrom && tt < beatUntil, live = on(t), c = col || (live ? '#62f08a' : C.red), span = 4, x0 = -w / 2 + 30, x1 = w / 2 - 30, mid = 10;
    g.strokeStyle = C.line; g.lineWidth = 1.5; for (let gx = x0; gx <= x1; gx += 40) { g.beginPath(); g.moveTo(gx, -h / 2 + 66); g.lineTo(gx, h / 2 - 20); g.stroke(); }
    g.strokeStyle = c; g.lineWidth = 5; g.lineJoin = 'round'; g.shadowColor = c; g.shadowBlur = 12; g.beginPath();
    for (let i = 0; i <= 400; i++) { const px = x0 + (x1 - x0) * i / 400, tt = t - span + span * i / 400, v = on(tt) ? beat((((isFinite(beatFrom) ? tt - beatFrom : tt)) * bpm / 60) % 1) : 0;
      const py = mid - v * (h * .36); i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke(); g.shadowBlur = 0; g.shadowColor = 'transparent'; txt(live ? 'HEARTBEAT' : 'NO HEARTBEAT', -w / 2 + 30, -h / 2 + 30, 26, live ? '#62f08a' : C.red, 'left');
  });
}

// the real coastline (Natural Earth, public domain), loaded once
let LAND = null; export async function loadMap() { LAND = await (await fetch('/story/look/norway.json')).json(); }
const PLACES = { narvik: [17.427, 68.438], tromso: [18.956, 69.649] }, ARCTIC = 66.563;
export function map(x, y, w, h, u, { s = 1, heli = true } = {}) {
  panel(x, y, w, h, s, 'map', () => {
    const [lo0, la0, lo1, la1] = [13.2, 66.2, 21.6, 70.3], k = Math.cos(68.5 * Math.PI / 180), mw = w - 40, mh = h - 40;
    const sc = Math.min(mw / ((lo1 - lo0) * k), mh / (la1 - la0)), P = ([lo, la]) => [((lo - (lo0 + lo1) / 2) * k) * sc, -(la - (la0 + la1) / 2) * sc];
    g.save(); rr(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 16); g.clip(); g.fillStyle = '#0d2233'; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = '#2b3a46'; g.strokeStyle = 'rgba(244,241,234,.35)'; g.lineWidth = 1.5;
    for (const r of LAND.rings) { g.beginPath(); r.forEach((q, i) => { const [px, py] = P(q); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fill(); g.stroke(); }
    const [, ay] = P([0, ARCTIC]); g.setLineDash([14, 10]); g.strokeStyle = 'rgba(143,211,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w / 2, ay); g.lineTo(w / 2, ay); g.stroke(); g.setLineDash([]);
    txt('ARCTIC CIRCLE', w / 2 - 30, ay - 22, 22, C.ice, 'right');
    const A = P(PLACES.narvik), B = P(PLACES.tromso), M = [(A[0] + B[0]) / 2 + 60, (A[1] + B[1]) / 2 + 10], q = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    const uu = ease(clamp(u)); g.strokeStyle = C.ink; g.lineWidth = 5; g.setLineDash([2, 12]); g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 60; i++) { const t = uu * i / 60, px = q(A[0], M[0], B[0], t), py = q(A[1], M[1], B[1], t); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.setLineDash([]);
    const dot = ([px, py], name, dx, col) => { g.fillStyle = col; g.beginPath(); g.arc(px, py, 11, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#0d2233'; g.lineWidth = 3; g.stroke();
      g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 8; txt(name, px + dx, py, 34, C.ink, dx < 0 ? 'right' : 'left'); g.shadowBlur = 0; };
    dot(A, 'Narvik', -22, C.ice); dot(B, 'Tromsø', -22, C.red);
    if (heli && u > 0 && u < 1) { const t = uu, px = q(A[0], M[0], B[0], t), py = q(A[1], M[1], B[1], t); g.fillStyle = '#f2c21a'; g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill(); }
    g.restore();
  });
}

export function survival(x, y, w, h, u, { s = 1, zero = 1 } = {}) {
  panel(x, y, w, h, s, 'survival', () => {
    const lx = -w / 2 + w * .22, rx = w * .14;
    txt('BEFORE 1999', lx, -h / 2 + 60, 30, C.dim); g.save(); g.globalAlpha *= zero; g.translate(lx, 0); g.scale(1.6 - .6 * zero, 1.6 - .6 * zero); txt('0', 0, 0, 200, C.ink); g.restore(); txt('survived', lx, 120, 32, C.dim);
    g.strokeStyle = C.line; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + w * .44, -h / 2 + 40); g.lineTo(-w / 2 + w * .44, h / 2 - 40); g.stroke();
    txt('1999 – 2013', rx, -h / 2 + 60, 30, C.dim);
    const n = 24, lit = Math.round(9 * clamp(u * 1.2)), cols = 8, gap = 62, ox = rx - (cols - 1) * gap / 2, oy = -70;
    for (let i = 0; i < n; i++) { const cx = ox + (i % cols) * gap, cy = oy + Math.floor(i / cols) * gap * 1.15, on = i < lit;
      g.fillStyle = on ? C.ice : 'rgba(244,241,234,.18)'; g.beginPath(); g.arc(cx, cy - 16, 11, 0, Math.PI * 2); g.fill(); rr(cx - 14, cy - 2, 28, 30, 12); g.fill(); }
    txt(u > .05 ? `${lit} of 24 survived` : '24 patients', rx, 150, 44, u > .05 ? C.ink : C.dim);
  });
}

export function rule(x, y, top, big, { s = 1, px = 76 } = {}) {
  const lines = String(big).split('\n'); g.font = font(px); const w = Math.max(...lines.map(l => g.measureText(l).width)) + 140, h = lines.length * px * 1.15 + 130;
  panel(x, y, w, h, s, big, () => { txt(top, 0, -h / 2 + 46, 28, C.ice); lines.forEach((l, i) => txt(l, 0, -h / 2 + 100 + px * .55 + i * px * 1.15, px)); });
}


// how much oxygen the brain needs, warm against cold: two bars, no numbers (qualitative; the cold one shrinks in as u goes 0..1)
export function oxygen(x, y, u, { s = 1 } = {}) {
  const w = 900, h = 380, cold = 1 - .78 * ease(clamp(u));
  panel(x, y, w, h, s, 'oxygen', () => {
    txt('OXYGEN THE BRAIN NEEDS', 0, -h / 2 + 50, 28, C.ice);
    const bar = (yy, f, col, name) => { const L = -w / 2 + 230, bw = w - 300; txt(name, L - 30, yy, 30, C.ink, 'right'); g.fillStyle = 'rgba(244,241,234,.12)'; rr(L, yy - 22, bw, 44, 22); g.fill(); g.fillStyle = col; rr(L, yy - 22, Math.max(44, bw * f), 44, 22); g.fill(); };
    bar(-20, 1, C.red, 'WARM'); bar(90, cold, C.ice, 'COLD');
  });
}
