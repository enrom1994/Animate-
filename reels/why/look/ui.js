// ui.js — the Why channel's type and marks, drawn on a transparent 2D canvas over the 3D picture (1080 × 1920).
// Clean, flat and solid (no ink boil: the picture is realistic). One type: Montserrat 800. Everything springs in (s 0..1+).
//   card(x, y, head, big, o)  a white card: a small grey line over a big coloured one
//   tag(p, [ax, ay], text, o) a label at (ax, ay) with a leader line to the scene point p (screen px)
//   ring(p, r, o)             a ring round a scene point; source(text) a small line bottom-left
// Every label is logged to window.LABELS for the gate (box, text), so overlaps and the caption band can be checked.
let g, UW = 1080, UH = 1920; export const LABELS = []; export function setupUI(canvas) { g = canvas.getContext('2d'); UW = canvas.width; UH = canvas.height; }
export const clear = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, UW, UH); LABELS.length = 0; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const back = u => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
export const pop = (t, t0, d = .35) => t < t0 ? 0 : back(clamp((t - t0) / d));
const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const font = px => `800 ${px}px Cap`;
const shadow = on => { g.shadowColor = on ? 'rgba(0,0,0,.35)' : 'transparent'; g.shadowBlur = on ? 18 : 0; g.shadowOffsetY = on ? 6 : 0; };
export function card(x, y, head, big, { col = '#1d1f24', bigPx = 92, headPx = 38, s = 1, w = 0, accent = null } = {}) {
  if (s <= .01) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); g.scale(s, s);
  const lines = String(big).split('\n'); g.font = font(bigPx); const bw = Math.max(...lines.map(l => g.measureText(l).width)); g.font = font(headPx); const hw = head ? g.measureText(head).width : 0;
  const lh = bigPx * 1.05, W = Math.max(w, bw + 80, hw + 80), H = (head ? headPx + 18 : 0) + lh * lines.length + 40;
  shadow(true); g.fillStyle = '#ffffff'; rr(-W / 2, -H / 2, W, H, 26); g.fill(); shadow(false);
  if (accent) { g.fillStyle = accent; rr(-W / 2, -H / 2, 16, H, 8); g.fill(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (head) { g.font = font(headPx); g.fillStyle = '#6b6f78'; g.fillText(head, 0, -H / 2 + 22 + headPx / 2); }
  g.font = font(bigPx); g.fillStyle = col; lines.forEach((l, i) => g.fillText(l, 0, H / 2 - 20 - lh * (lines.length - 1 - i) - lh / 2 + 4));
  g.restore(); if (s > .95) LABELS.push({ text: big, box: [x - W / 2, y - H / 2, x + W / 2, y + H / 2] });
}
export function tag(p, [ax, ay], text, { col = '#1d1f24', fill = '#ffffff', px = 58, s = 1, line = '#ffffff' } = {}) {
  if (s <= .01 || !p) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = clamp(s); g.strokeStyle = line; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (ax - p[0]) * clamp(s), p[1] + (ay - p[1]) * clamp(s)); g.stroke();
  g.fillStyle = line; g.beginPath(); g.arc(p[0], p[1], 9, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  g.translate(ax, ay); g.scale(s, s); g.font = font(px); const w = g.measureText(text).width + 56, h = px + 38;
  shadow(true); g.fillStyle = fill; rr(-w / 2, -h / 2, w, h, 18); g.fill(); shadow(false);
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore();
  if (s > .95) LABELS.push({ text, box: [ax - w / 2, ay - h / 2, ax + w / 2, ay + h / 2] });
}
export function ring(p, r, { col = '#ff3b2f', s = 1, w = 10 } = {}) {
  if (s <= .01 || !p) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = col; g.lineWidth = w;
  g.beginPath(); g.arc(p[0], p[1], r * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(s)); g.stroke(); g.restore();
}
export function source(text, { y = UH - 60 } = {}) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = font(28); g.fillStyle = 'rgba(255,255,255,.9)'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.fillText(text, 40, y); g.restore(); }
