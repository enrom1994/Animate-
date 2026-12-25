// Props, cards and the map board for history ep. 1 (shared by every section).

// ---- paper: a law page that slams down (k 0..1 the slam), title and year
function lawPage(ctx, t, t0, x, y, title, year, w = 380, rot = -.06) {
  const k = clamp((t - t0) / .18); if (k <= 0) return;
  const s = lerp(1.6, 1, easeOut(k)), a = k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  const h = w * 1.25;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h);
  rrect(ctx, -w / 2, -h / 2, w, h, 10); fillStroke(ctx, '#f3ead2', 6);
  text(ctx, title, 0, -h / 2 + 62, fitSize(ctx, title, w * .13, w * .84), '#7a1f1f', INK, 0);
  for (let i = 0; i < (year ? w < 300 ? 5 : 6 : 7); i++) line(ctx, -w * .38, -h / 2 + 120 + i * w * .1, w * (.38 - (i % 3) * .1), -h / 2 + 120 + i * w * .1, 7, '#8a7a5a');
  if (year) text(ctx, year, 0, h / 2 - 60, fitSize(ctx, year, w * .17, w * .82), '#221c22', INK, 0);
  ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: title, x0: x - w / 2, x1: x + w / 2, y0: y - w * .62, y1: y + w * .62 });
}
// a reason card (MONEY, WAR, POWER, FEAR) that drops onto a board
// a label fixed to the screen, so no camera move can push it out of the frame
function pinTag(ctx, x, y, str, size = 54, col = '#fffdf2') { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); tag(ctx, x, y, str, size, col); ctx.restore(); }
function reasonCard(ctx, t, t0, x, y, word, col) {
  const k = clamp((t - t0) / .35); if (k <= 0) return;
  const yy = lerp(y - 500, y, backOut(k));
  ctx.save(); ctx.translate(x, yy); ctx.rotate(.04 * Math.sin(x));
  rrect(ctx, -190, -70, 380, 140, 18); fillStroke(ctx, col, 8);
  text(ctx, word, 0, 4, 74, '#fff', INK, 10);
  ctx.restore();
}
// the largest size up to `size` at which str is no wider than maxW
function fitSize(ctx, str, size, maxW) { ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width; return w > maxW ? size * maxW / w : size; }
// the running board of reasons: four numbered slots, each with a photo of the ban it came from. The first n are filled;
// slot n shows its photo at once and its card drops at tNew; later slots wait as "?" (so the viewer counts along)
const REASONS = [['MONEY', '#2f9a4a'], ['WAR', '#6a6a5a'], ['POWER', '#7a2a8a'], ['FEAR', '#c23b3b']];
const SLOTX = [690, 1000, 1310, 1620];
function reasonPhoto(ctx, t, k) {
  ctx.save(); ctx.beginPath(); ctx.rect(-112, -100, 224, 190); ctx.clip();
  ctx.fillStyle = ['#efe0b8', '#c9dfc4', '#2f4a78', '#5e3620'][k]; ctx.fillRect(-120, -110, 240, 210);
  ctx.fillStyle = ['#d8b47c', '#a87a4a', '#f2f5fa', '#3a2014'][k]; ctx.fillRect(-120, 50, 240, 60);
  if (k === 0) margarineBlock(ctx, 0, 52, '#f7d23a');
  if (k === 1) { ctx.save(); ctx.translate(0, 56); ctx.scale(.62, .62); loaf(ctx, 0, 0, 1); ctx.restore(); }
  if (k === 2) { ctx.fillStyle = '#6b3a24'; ctx.fillRect(-55, -90, 110, 142); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeRect(-55, -90, 110, 142); wreath(ctx, 0, -28, 38); }
  if (k === 3) { cup(ctx, 0, 24, 38); steam(ctx, t, 0, -30, .5, 3); }
  ctx.restore();
}
function reasonBoard(ctx, t, n, tNew) {
  corkBoard(ctx); tag(ctx, 1155, 150, 'WHY BAN IT?', 56);
  SLOTX.forEach((x, k) => {
    if (k > n) {
      ctx.save(); ctx.setLineDash([22, 16]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(60,32,12,.6)'; rrect(ctx, x - 130, 260, 260, 480, 16); ctx.stroke(); ctx.restore();
      text(ctx, '?', x, 510, 150, 'rgba(60,32,12,.55)', INK, 0); return;
    }
    ctx.save(); ctx.translate(x, 380); ctx.rotate([-.04, .03, -.03, .04][k]);
    rrect(ctx, -128, -118, 256, 256, 6); fillStroke(ctx, '#fffdf6', 5); reasonPhoto(ctx, t, k); ctx.restore(); pin(ctx, x, 262);
    ctx.save(); ctx.translate(x, 640); ctx.scale(.68, .68); reasonCard(ctx, t, k < n ? -10 : tNew, 0, 0, REASONS[k][0], REASONS[k][1]); ctx.restore();
    if (k < n || t > tNew) tag(ctx, x, 760, '#' + (k + 1), 40);
  });
}
// Bix in front of the board, cut at the waist by the frame: thinks, then points when the card lands
function boardGuide(a, tNew) {
  const b = bix({ x: 290, y: 1300, s: 820, flip: 1, autoTurn: false, turn: .5 });
  b.pose(0, 'think', { hands: { L: [.32, -.2] } }).face(0, 'calm').look(0, [.8, -.3]).pose(tNew, 'point', { hands: { R: [.62, .02] }, blend: .15 }).face(tNew, 'grin');
  return b;
}
function corkBoard(ctx) {
  ctx.fillStyle = '#b5824f'; ctx.fillRect(-600, -400, 3200, 1900);
  const R = rng(21); ctx.fillStyle = 'rgba(90,50,20,.18)'; for (let i = 0; i < 400; i++) { circle(ctx, -600 + R() * 3200, -400 + R() * 1900, 2 + R() * 4); ctx.fill(); }
  ctx.lineWidth = 30; ctx.strokeStyle = '#6b4024'; ctx.strokeRect(-20, -20, 1960, 1120);
}
function pin(ctx, x, y, col = '#e8413a') { line(ctx, x, y, x + 6, y + 26, 5, '#555'); circle(ctx, x, y, 16); fillStroke(ctx, col, 5); }
function tag(ctx, x, y, str, size = 44, col = '#fffdf2') {
  ctx.save(); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size;
  rrect(ctx, x - w / 2, y - size * .8, w, size * 1.4, 10); fillStroke(ctx, col, 5); text(ctx, str, x, y - size * .07, size, INK, INK, 0); ctx.restore();
  if (window.__BOX) __BOX.push({ type: 'label', name: str, x0: x - w / 2, x1: x + w / 2, y0: y - size * .8, y1: y + size * .6 });
}
// a stylised North America on the board (paper cut-out): Canada above, the US below, Wisconsin and Boston marked
// margarine on a china plate in an opened paper wrapper, with its name: readable away from the kitchen
function margarinePlate(ctx, x, y) {
  ellipse(ctx, x, y + 6, 130, 24); fillStroke(ctx, '#dfe8ee', 5); ellipse(ctx, x, y + 2, 92, 14); fillStroke(ctx, '#f4f8fa', 3);
  margarineBlock(ctx, x, y);
  path(ctx, [[x - 78, y - 54], [x + 6, y - 54], [x + 22, y - 40], [x + 4, y - 26], [x + 20, y - 12], [x + 4, y + 3], [x - 78, y + 3]], true); fillStroke(ctx, '#4f9bd0', 5);
  for (let i = 0; i < 3; i++) line(ctx, x - 66 + i * 24, y - 48, x - 66 + i * 24, y - 3, 7, 'rgba(255,255,255,.55)');
}
// a map sheet on the cork board: sea, faint latitude lines, then draw() clipped to the sheet
function mapSheet(ctx, draw) {
  corkBoard(ctx); ctx.fillStyle = 'rgba(40,20,8,.35)'; rrect(ctx, 112, 64, 1720, 960, 14); ctx.fill();
  ctx.save(); rrect(ctx, 100, 50, 1720, 960, 14); ctx.fillStyle = '#cfe4ec'; ctx.fill(); ctx.clip();
  for (let y = 130; y < 1010; y += 110) line(ctx, 100, y, 1820, y, 2, 'rgba(255,255,255,.45)');
  draw(); ctx.restore();
  rrect(ctx, 100, 50, 1720, 960, 14); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (const [x, y] of [[130, 80], [1790, 80], [130, 980], [1790, 980]]) { circle(ctx, x, y, 9); fillStroke(ctx, '#e8413a', 3); }
}
function geoPath(ctx, rings) { ctx.beginPath(); for (const r of rings) { ctx.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i], r[i + 1]); ctx.closePath(); } }
function land(ctx, rings, col, lw = 4, edge = INK) { geoPath(ctx, rings); ctx.fillStyle = col; ctx.fill('evenodd'); if (lw) { ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = edge; ctx.stroke(); } }
// Canada and the United States from real outlines (maps.js), Wisconsin and Canada coloured on request
function mapNA(ctx, t, o = {}) {
  mapSheet(ctx, () => {
    land(ctx, GEO_NA.other, '#e2dccb', 3, '#8f8776');
    land(ctx, GEO_NA.CAN, o.can || '#efe4c6'); if (o.can) land(ctx, GEO_NA.NL, '#e2dccb', 3, '#8f8776');   /* Newfoundland and Labrador joined Canada only in 1949 */ land(ctx, GEO_NA.USA, '#f8f0da');
    geoPath(ctx, GEO_NA.states); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(120,100,70,.5)'; ctx.stroke();
    land(ctx, GEO_NA.lakes, '#cfe4ec', 2.5, '#5d8aa0');
    if (o.wisc) land(ctx, GEO_NA.WI, o.wisc, 4);
    if (o.labels !== false) { text(ctx, 'CANADA', 755, 372, 46, '#7a6a4a', INK, 0); text(ctx, 'UNITED STATES', 905, 720, 38, '#7a6a4a', INK, 0); }
  });
}
function barn(ctx, x, y, k = 1, frown = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  path(ctx, [[-50, 0], [50, 0], [50, -60], [0, -100], [-50, -60]]); fillStroke(ctx, '#c23b3b', 5);
  ctx.fillStyle = '#fff'; ctx.fillRect(-16, -40, 32, 40); line(ctx, -16, -40, 16, 0, 3); line(ctx, 16, -40, -16, 0, 3);
  if (frown) { ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, -52, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  ctx.restore();
}
// ---- kitchen props
function butterDish(ctx, x, y) {
  ellipse(ctx, x, y, 110, 22); fillStroke(ctx, '#dfe8ee', 5);
  rrect(ctx, x - 70, y - 50, 140, 46, 8); fillStroke(ctx, '#f7d23a', 6);
}
function dyePacket(ctx, x, y, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.2);
  rrect(ctx, -34, -46, 68, 92, 8); fillStroke(ctx, '#f2c230', 5);
  text(ctx, 'DYE', 0, 12, 26, INK, INK, 0);
  if (open > 0) { ctx.globalAlpha = clamp(open); for (let i = 0; i < 6; i++) { circle(ctx, -10 + i * 6, -50 - i * 14 * open, 7); ctx.fillStyle = '#f2c230'; ctx.fill(); } }
  ctx.restore();
}
function bowl(ctx, x, y, mixK = 0, t = 0) {
  ellipse(ctx, x, y - 70, 170, 40); fillStroke(ctx, '#f7f3ea', 6);
  ctx.save(); ellipse(ctx, x, y - 70, 150, 32); ctx.clip(); ctx.fillStyle = '#fffdf2'; ctx.fillRect(x - 160, y - 110, 320, 80);
  ctx.lineWidth = 16; ctx.strokeStyle = '#f2c230'; ctx.globalAlpha = .4 + .6 * mixK;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const a = j / 20 * TAU + t * 4 + i * 1.6, r = 30 + i * 28; const xx = x + Math.cos(a) * r, yy = y - 70 + Math.sin(a) * r * .22; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
  path(ctx, [[x - 170, y - 70], [x + 170, y - 70], [x + 120, y], [x - 120, y]]); fillStroke(ctx, '#7aa7c7', 6);
}
function plate(ctx, x, y) { ellipse(ctx, x, y, 120, 26); fillStroke(ctx, '#f7f3ea', 6); ellipse(ctx, x, y, 80, 15); ctx.lineWidth = 3; ctx.strokeStyle = '#cfc6b4'; ctx.stroke(); }
function loaf(ctx, x, y, sliced = 0, crooked = 0, nSl = 0, mirror = 0) {
  ctx.save(); ctx.translate(x, y); if (mirror) ctx.scale(-1, 1);
  rrect(ctx, -120, -90, 240, 90, 40); fillStroke(ctx, '#d79a52', 6);
  rrect(ctx, -105, -80, 210, 30, 15); ctx.fillStyle = '#e8b878'; ctx.fill();
  if (sliced) for (let i = 1; i < 8; i++) line(ctx, -120 + i * 30, -86, -120 + i * 30, -4, 4, '#8a5a2a');
  for (let i = 0; i < nSl; i++) { const ang = crooked * (i % 2 ? .25 : -.2); ctx.save(); ctx.translate(150 + i * 34, -8); ctx.rotate(ang); rrect(ctx, -12, -84 + i * 4 * crooked, 24, 84 - i * 6 * crooked, 8); fillStroke(ctx, '#f3e0b5', 5); ctx.restore(); }
  ctx.restore();
}
function radio(ctx, x, y, t) {
  rrect(ctx, x - 90, y - 120, 180, 120, 40); fillStroke(ctx, '#8a5a32', 6);
  rrect(ctx, x - 60, y - 96, 80, 70, 10); fillStroke(ctx, '#e8d8b0', 4);
  for (let i = 0; i < 4; i++) line(ctx, x - 52, y - 84 + i * 16, x + 12, y - 84 + i * 16, 3, '#8a7a5a');
  circle(ctx, x + 50, y - 60, 14); fillStroke(ctx, '#e8d8b0', 4);
  for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 90, y - 80, 20 + ph * 60, -.6, .6); ctx.stroke(); } ctx.globalAlpha = 1;
}
function calendar(ctx, x, y, month, day, year, flipK = 0) {
  rrect(ctx, x - 110, y - 130, 220, 260, 10); fillStroke(ctx, '#ffffff', 6);
  ctx.fillStyle = '#c23b3b'; ctx.fillRect(x - 107, y - 127, 214, 64);
  text(ctx, month, x, y - 82, 34, '#fff', INK, 0); text(ctx, String(day), x, y + 40, fitSize(ctx, String(day), 100, 182), INK, INK, 0); text(ctx, String(year), x, y + 100, 30, '#555', INK, 0);
  if (flipK > 0 && flipK < 1) { ctx.save(); ctx.globalAlpha = 1 - flipK; ctx.translate(x, y - 130); ctx.scale(1, 1 - flipK); rrect(ctx, -110, 0, 220, 260, 10); fillStroke(ctx, '#f4f4f4', 6); ctx.restore(); }
  if (window.__BOX) __BOX.push({ type: 'label', name: month, x0: x - 110, x1: x + 110, y0: y - 130, y1: y + 130 });
}
function warPoster(ctx, x, y) {
  rrect(ctx, x - 130, y - 180, 260, 360, 8); fillStroke(ctx, '#f0e2bc', 6);
  ctx.fillStyle = '#2b3d8f'; ctx.fillRect(x - 120, y - 170, 240, 120); text(ctx, 'SAVE', x, y - 92, 70, '#fff', INK, 0);
  text(ctx, 'FOR', x, y + 10, 48, '#c23b3b', INK, 0); text(ctx, 'VICTORY', x, y + 80, 44, '#c23b3b', INK, 0);
}
function newspaper(ctx, t, t0, x, y, head, quote) {
  const k = clamp((t - t0) / .4); if (k <= 0) return;
  ctx.save(); ctx.translate(lerp(x + 1400, x, easeOut(k)), y); ctx.rotate(.05);
  rrect(ctx, -330, -230, 660, 460, 6); fillStroke(ctx, '#f2eee2', 6);
  text(ctx, head, 0, -170, 52, INK, INK, 0); line(ctx, -300, -140, 300, -140, 5);
  for (let i = 0; i < 8; i++) line(ctx, -300, -100 + i * 26, i % 2 ? 260 : 300, -100 + i * 26, 6, '#9a9488');
  ctx.fillStyle = 'rgba(255,214,58,.75)'; ctx.fillRect(-310, 110, 620, 90);
  text(ctx, quote, 0, 168, 34, INK, INK, 0);
  ctx.restore();
}
// a simple factory belt: blocks ride from left to right, white before the dye nozzle and yellow after it
function factoryBelt(ctx, t) {
  ctx.fillStyle = '#d9d4c8'; ctx.fillRect(-600, -400, 3200, 1900);
  ctx.fillStyle = '#9a9488'; ctx.fillRect(-600, FLOOR, 3200, 600);
  rrect(ctx, -100, FLOOR - 260, 2120, 50, 25); fillStroke(ctx, '#555', 6);
  for (let x = -60; x < 2000; x += 80) { circle(ctx, x + ((t * 120) % 80), FLOOR - 235, 14); fillStroke(ctx, '#888', 3); }
  path(ctx, [[880, FLOOR - 560], [1040, FLOOR - 560], [1000, FLOOR - 420], [920, FLOOR - 420]]); fillStroke(ctx, '#c9a03a', 6);
  for (let i = 0; i < 9; i++) { const x = -200 + ((t * 180 + i * 260) % 2340); margarineBlock(ctx, x, FLOOR - 262, x > 960 ? '#f7d23a' : '#fffdf2'); }
  const d = (t * 180) % 260; if (d < 120) { ctx.fillStyle = 'rgba(242,194,48,.8)'; ctx.fillRect(950, FLOOR - 420, 20, 110); }
}
function salesArrow(ctx, t, t0, x, y) {
  const k = clamp((t - t0) / 1.4); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -20, -360, 380, 380, 14); fillStroke(ctx, '#ffffff', 6);
  ctx.lineWidth = 14; ctx.strokeStyle = '#2f9a4a'; ctx.beginPath(); const P = [[20, -40], [110, -110], [190, -90], [300, -300]];
  const n = k * (P.length - 1); ctx.moveTo(...P[0]); for (let i = 1; i <= Math.floor(n); i++) ctx.lineTo(...P[i]);
  const i0 = Math.floor(n), f = n - i0; if (i0 < P.length - 1) ctx.lineTo(lerp(P[i0][0], P[i0 + 1][0], f), lerp(P[i0][1], P[i0 + 1][1], f)); ctx.stroke();
  text(ctx, 'SALES', 160, -320, 36, INK, INK, 0);
  ctx.restore();
}
// a grey hand (no person) that slides a block in from the side
function hand(ctx, x, y, rot = 0, col = '#e2b48a') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); line(ctx, 0, 0, 300, 0, 60, '#4a5a7a'); circle(ctx, 0, 0, 40); fillStroke(ctx, col, 6); ctx.restore(); }
// a small generic kid for crowds (never a real person)
const kid = (o) => actor(Object.assign({ name: 'kid', style: 'classic', s: 250, y: FLOOR, cols: ['#e86fa3', '#e86fa3'] }, o));
