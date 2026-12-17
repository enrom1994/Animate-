// overlay.js: 2D layers drawn over the 3D frame for the stick-figure Shorts (1080 x 1920 canvas).
// Captions: one group of 1-3 words at a time, big white Montserrat with a thick ink stroke, the spoken word in yellow.
const INK = '#121218', YEL = '#ffd21f';
export const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
export const back = k => { k = Math.max(0, Math.min(1, k)); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
// every box drawn this frame (canvas px), for the layout check (check.mjs): { kind, text, x0, y0, x1, y1 }, or a path { kind: 'path', pts }
export const BOXES = []; globalThis.__ovBoxes = BOXES;
export const resetBoxes = () => { BOXES.length = 0; };
// keep a w x h box (centred on x, y) inside the frame and out of the caption band (captions sit at y 1420)
const FW = 1080, FH = 1920, BAND = [1345, 1495], M = 24;
export function fit(x, y, w, h) { x = clamp(x, w / 2 + M, FW - w / 2 - M); if (y + h / 2 > BAND[0] && y - h / 2 < BAND[1]) y = y < 1420 ? BAND[0] - h / 2 : BAND[1] + h / 2; return [x, clamp(y, h / 2 + M, FH - h / 2 - M)]; }
export const markBox = (kind, text, cx, cy, w, h) => BOXES.push({ kind, text, x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 });

export function caption(g, W, words, t, y = 1420) {
  const cur = words.filter(w => w.s <= t + 0.03); if (!cur.length) return; const last = cur[cur.length - 1];
  if (t > last.e + 0.5) { const nxt = words.find(w => w.s > t); if (!nxt || nxt.s - t > 0.25) return; }
  const grp = words.filter(w => w.g === last.g); const txt = grp.map(w => w.w.toUpperCase().replace(/[,.]$/, ''));
  g.save(); let px = 104; g.font = `800 ${px}px Cap`; const gap = 30; let ws = txt.map(s => g.measureText(s).width); let tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  while (tot * 1.12 > W - 90) { px -= 4; g.font = `800 ${px}px Cap`; ws = txt.map(s => g.measureText(s).width); tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); }
  const pop = 1 + 0.12 * (1 - ease((t - grp[0].s) / 0.12)); markBox('caption', txt.join(' '), W / 2, y, (tot + px * 0.24) * pop, px * 1.05 * pop); g.translate(W / 2, y); g.scale(pop, pop); let x = -tot / 2;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  grp.forEach((w, i) => { const cx = x + ws[i] / 2, act = w === last || (w.s <= t && t < w.e + 0.05);
    g.lineWidth = px * 0.24; g.strokeStyle = INK; g.strokeText(txt[i], cx, 0); g.fillStyle = act ? YEL : '#ffffff'; g.fillText(txt[i], cx, 0); x += ws[i] + gap; });
  g.restore();
}
// a rounded label, optionally with a pointer line to (px, py)
export function label(g, text, x, y, { px: pointX, py: pointY, size = 50, bg = '#ffffff', fg = INK, k = 1, sub = null, subSize = 30 } = {}) {
  if (k <= 0) return; g.save(); const s = back(k);
  { g.font = `800 ${size}px Cap`; let bw0 = g.measureText(text).width + size, h0 = size * 1.45; if (sub) { g.font = `800 ${subSize}px Cap`; bw0 = Math.max(bw0, g.measureText(sub).width + subSize); h0 += subSize * 1.2; } [x, y] = fit(x, y, bw0, h0); }
  if (pointX != null) { g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (pointX - x) * ease(k), y + (pointY - y) * ease(k)); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(pointX, pointY, 10 * ease(k), 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.translate(x, y); g.scale(s, s); g.font = `800 ${size}px Cap`; const w = g.measureText(text).width + size * 1.0; let h = size * 1.45; let sw = 0;
  if (sub) { g.font = `800 ${subSize}px Cap`; sw = g.measureText(sub).width + subSize; h += subSize * 1.2; g.font = `800 ${size}px Cap`; }
  const bw = Math.max(w, sw); markBox('label', text, x, y, bw * s, h * s); if (pointX != null) BOXES.push({ kind: 'path', text, pts: [[x, y], [pointX, pointY]], tip: [pointX, pointY] }); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.roundRect(-bw / 2 + 6, -h / 2 + 8, bw, h, 18); g.fill();
  g.fillStyle = bg; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-bw / 2, -h / 2, bw, h, 18); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (sub) { g.font = `800 ${subSize}px Cap`; g.globalAlpha = 0.7; g.fillText(sub, 0, -h / 2 + subSize * 0.95); g.globalAlpha = 1; g.font = `800 ${size}px Cap`; g.fillText(text, 0, subSize * 0.55); }
  else g.fillText(text, 0, 3);
  g.restore();
}
// a calendar page
export function calCard(g, x, y, top, day, time, { k = 1, col = '#c0392b', rot = -0.05 } = {}) {
  if (k <= 0) return; g.save(); g.translate(x, y); const s = back(k); g.scale(s, s); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.roundRect(-150 + 10, -170 + 12, 300, 340, 26); g.fill();
  g.fillStyle = '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.roundRect(-150, -170, 300, 340, 26); g.fill(); g.stroke();
  g.fillStyle = col; g.beginPath(); g.roundRect(-145, -165, 290, 92, [20, 20, 0, 0]); g.fill();
  for (const rx of [-80, 80]) { g.fillStyle = INK; g.beginPath(); g.roundRect(rx - 9, -196, 18, 52, 8); g.fill(); }
  g.fillStyle = '#fff'; g.font = '800 40px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(top, 0, -118);
  g.fillStyle = INK; g.font = '128px Num'; g.fillText(day, 0, 10); g.font = '800 46px Cap'; g.fillStyle = '#555'; g.fillText(time, 0, 118); g.restore();
}
// a big stamped word or number (a year, "+21 HOURS")
export function stamp(g, text, x, y, { k = 1, size = 190, fill = YEL, rot = -0.07, sub = null } = {}) {
  if (k <= 0) return; g.save(); g.font = `${size}px Num`; [x, y] = fit(x, y, g.measureText(text).width + size * 0.3, sub ? size * 1.15 : size * 0.9); g.translate(x, y); g.rotate(rot); const s = 1 + 0.6 * (1 - ease(k * 3)); g.scale(s, s); g.globalAlpha = clamp(k * 4);
  g.font = `${size}px Num`; { const tw = g.measureText(text).width + size * 0.16; markBox('stamp', text, x, y + (sub ? size * 0.12 : 0), tw * s, (sub ? size * 1.05 : size * 0.85) * s); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = INK; g.strokeText(text, 0, 0); g.fillStyle = fill; g.fillText(text, 0, 0);
  if (sub) { g.font = `800 ${size * 0.26}px Cap`; g.lineWidth = size * 0.06; g.strokeText(sub, 0, size * 0.62); g.fillStyle = '#fff'; g.fillText(sub, 0, size * 0.62); }
  g.restore();
}
// a flag badge (us / ru), drawn
// flag painters: each draws a w x h flag centred on 0,0 (simplified, no fine emblems)
const bands = (g, w, h, cols, vert) => cols.forEach((c, i) => { g.fillStyle = c; if (vert) g.fillRect(-w / 2 + i * w / cols.length, -h / 2, w / cols.length + 1, h); else g.fillRect(-w / 2, -h / 2 + i * h / cols.length, w, h / cols.length + 1); });
const tri = (g, pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); };
const star = (g, cx, cy, r, n, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
const FLAGS = {
  es: (g, w, h) => { g.fillStyle = '#aa151b'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#f1bf00'; g.fillRect(-w / 2, -h / 4, w, h / 2); },
  fr: (g, w, h) => bands(g, w, h, ['#002654', '#ffffff', '#ce1126'], true),
  ml: (g, w, h) => bands(g, w, h, ['#14b53a', '#fcd116', '#ce1126'], true),
  mn: (g, w, h) => { bands(g, w, h, ['#c4272f', '#015197', '#c4272f'], true); const x = -w / 3, c = '#f9cf02'; g.fillStyle = c; g.beginPath(); g.arc(x, -h * 0.12, w * 0.035, 0, 7); g.fill(); g.fillRect(x - w * 0.05, h * 0.0, w * 0.1, h * 0.03); g.fillRect(x - w * 0.05, h * 0.26, w * 0.1, h * 0.03); g.fillRect(x - w * 0.075, h * 0.0, w * 0.02, h * 0.29); g.fillRect(x + w * 0.055, h * 0.0, w * 0.02, h * 0.29); tri(g, [[x, -h * 0.34], [x - w * 0.03, -h * 0.2], [x + w * 0.03, -h * 0.2]], c); g.beginPath(); g.arc(x, h * 0.145, w * 0.035, 0, 7); g.fill(); },
  jp: (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#bc002d'; g.beginPath(); g.arc(0, 0, h * 0.3, 0, 7); g.fill(); },
  kr: (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(-w / 2, -h / 2, w, h); const r = h * 0.25; g.save(); g.rotate(Math.atan2(2, 3));
    g.fillStyle = '#cd2e3a'; g.beginPath(); g.arc(0, 0, r, Math.PI, 0); g.fill(); g.fillStyle = '#0047a0'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.fill();
    g.fillStyle = '#cd2e3a'; g.beginPath(); g.arc(-r / 2, 0, r / 2, 0, 7); g.fill(); g.fillStyle = '#0047a0'; g.beginPath(); g.arc(r / 2, 0, r / 2, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#000'; [[-1, -1, '111'], [1, 1, '000'], [1, -1, '010'], [-1, 1, '101']].forEach(([sx, sy, bars]) => { g.save(); g.translate(sx * w * 0.32, sy * h * 0.3); g.rotate(Math.atan2(-sx * sy * 2, 3) + Math.PI / 2); for (let k = 0; k < 3; k++) { const y = -h * 0.07 + k * h * 0.055; if (bars[k] === '1') g.fillRect(-h * 0.08, y, h * 0.16, h * 0.035); else { g.fillRect(-h * 0.08, y, h * 0.07, h * 0.035); g.fillRect(h * 0.01, y, h * 0.07, h * 0.035); } } g.restore(); }); },
  iq: (g, w, h) => { bands(g, w, h, ['#ce1126', '#ffffff', '#000000']); g.fillStyle = '#007a3d'; g.font = `700 ${Math.round(h * 0.2)}px 'DejaVu Sans'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('\u0627\u0644\u0644\u0647 \u0623\u0643\u0628\u0631', 0, h * 0.01); g.direction = 'ltr'; },
  jo: (g, w, h) => { bands(g, w, h, ['#000000', '#ffffff', '#007a3d']); tri(g, [[-w / 2, -h / 2], [-w / 2 + w * 0.5, 0], [-w / 2, h / 2]], '#ce1126'); star(g, -w / 2 + w * 0.15, 0, h * 0.09, 7, '#ffffff'); },
  sd: (g, w, h) => { bands(g, w, h, ['#d21034', '#ffffff', '#000000']); tri(g, [[-w / 2, -h / 2], [-w / 2 + w * 0.33, 0], [-w / 2, h / 2]], '#007229'); },
  eg: (g, w, h) => { bands(g, w, h, ['#ce1126', '#ffffff', '#000000']); const c = '#c09300'; tri(g, [[0, -h * 0.13], [-h * 0.15, h * 0.04], [0, h * 0.13], [h * 0.15, h * 0.04]], c); g.fillStyle = c; g.beginPath(); g.arc(0, -h * 0.12, h * 0.035, 0, 7); g.fill(); },
  za: (g, w, h) => { g.fillStyle = '#e03c31'; g.fillRect(-w / 2, -h / 2, w, h / 2); g.fillStyle = '#001489'; g.fillRect(-w / 2, 0, w, h / 2); const L = -w / 2, X = -w / 2 + w * 0.42, Y = (pts, c) => tri(g, pts, c);
    Y([[L, -h / 2], [L + h * 0.2, -h / 2], [X + h * 0.0, -h * 0.1], [w / 2, -h * 0.1], [w / 2, h * 0.1], [X, h * 0.1], [L + h * 0.2, h / 2], [L, h / 2]], '#ffffff');
    Y([[L, -h / 2 + h * 0.06], [X - h * 0.06, -h * 0.06], [w / 2, -h * 0.06], [w / 2, h * 0.06], [X - h * 0.06, h * 0.06], [L, h / 2 - h * 0.06]], '#007749');
    Y([[L, -h * 0.3], [L + w * 0.27, 0], [L, h * 0.3]], '#ffb81c'); Y([[L, -h * 0.22], [L + w * 0.2, 0], [L, h * 0.22]], '#000000'); },
};
export function flagBadge(g, kind, x, y, { k = 1, w = 170, name = null } = {}) {
  if (k <= 0) return; { const bw = name ? Math.max(w, name.length * 34) : w, bh = w * 0.62 + (name ? 70 : 0); [x, y] = fit(x, y + (name ? 30 : 0), bw, bh); if (name) y -= 30; } g.save(); g.translate(x, y); const s = back(k); g.scale(s, s); const h = w * 0.62;
  markBox('flag', kind, x, y + (name ? 30 : 0) * s, (name ? Math.max(w, name.length * 34) : w) * s, (h + (name ? 70 : 0)) * s);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  if (kind === 'ca') { g.fillStyle = '#ffffff'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#d52b1e'; g.fillRect(-w / 2, -h / 2, w / 4, h); g.fillRect(w / 4, -h / 2, w / 4, h);
    const s = h * 0.0072; g.beginPath(); [[0, -48], [9, -30], [20, -36], [16, -12], [34, -22], [30, -12], [44, -6], [24, 10], [28, 20], [4, 16], [5, 40], [-5, 40], [-4, 16], [-28, 20], [-24, 10], [-44, -6], [-30, -12], [-34, -22], [-16, -12], [-20, -36], [-9, -30]].forEach(([x, y], i) => i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)); g.closePath(); g.fill(); }
  else if (kind === 'nl') { ['#ae1c28', '#ffffff', '#21468b'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-w / 2, -h / 2 + i * h / 3, w, h / 3 + 1); }); }
  else if (kind === 'ru') { ['#ffffff', '#1c4fb0', '#d52b1e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-w / 2, -h / 2 + i * h / 3, w, h / 3 + 1); }); }
  else if (kind in FLAGS) FLAGS[kind](g, w, h);
  else { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#b22234'; g.fillRect(-w / 2, -h / 2 + i * h / 13, w, h / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(-w / 2, -h / 2, w * 0.4, h * 7 / 13); g.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { g.beginPath(); g.arc(-w / 2 + 9 + c * 13, -h / 2 + 8 + r * 12, 2.6, 0, 7); g.fill(); } }
  g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(-w / 2, -h / 2, w, h);
  if (name) { g.font = '800 48px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText(name, 0, h / 2 + 46); g.fillStyle = '#fff'; g.fillText(name, 0, h / 2 + 46); }
  g.restore();
}
// a dashed path through screen points, drawn up to k
export function dashPath(g, pts, k, { col = '#ffffff', width = 9, dash = [26, 18] } = {}) {
  if (k <= 0 || pts.length < 2) return; BOXES.push({ kind: 'path', text: 'dash', pts: pts.map(p => [p[0], p[1]]) }); let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(k); g.save(); g.lineCap = 'round'; g.setLineDash(dash); g.strokeStyle = INK; g.lineWidth = width + 8; const path = () => { g.beginPath(); g.moveTo(...pts[0]); let r = rem; for (let i = 1; i < pts.length && r > 0; i++) { const f = Math.min(1, r / seg[i - 1]); g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); r -= seg[i - 1]; } };
  path(); g.stroke(); g.strokeStyle = col; g.lineWidth = width; path(); g.stroke(); g.restore();
}
export function fade(g, W, H, a, col = '0,0,0') { if (a <= 0) return; g.fillStyle = `rgba(${col},${clamp(a)})`; g.fillRect(0, 0, W, H); }
// falling snow / spindrift
export function snowfall(g, W, H, t, n = 120, wind = 60) { g.save(); g.fillStyle = 'rgba(255,255,255,0.85)'; const h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < n; i++) { const sp = 120 + h(i) * 220, r = 2 + h(i + 1) * 5; const y = (h(i + 2) * H + t * sp) % H, x = (h(i + 3) * W + t * wind * (0.5 + h(i + 4)) + Math.sin(t * 2 + i) * 20) % W; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
