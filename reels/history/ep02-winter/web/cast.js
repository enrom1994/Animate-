// ---------- the family and Duchess: shapes first, so each reads as a black silhouette ----------
const C = { gcap: '#5B7EA6', gbeard: '#8F97A3', mother: '#F3E9D2', wine: '#8C2F3B', jeanne: '#D9798B', luc: '#6E8F3C', straw: '#d9a441', father: '#6B4630', fbeard: '#3a2a22', plait: '#7a4a25', cow: '#F1E2C4', patch: '#8A5232', muzzle: '#E7A48F', bell: '#D9A32B' };
const ln = (r) => Math.max(3, r * .085);
const st_ = (ctx, col, lw) => { ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
// a cap's dome over the top of the head
const dome = (ctx, x, y, r, low = -.18, top = 1.14) => { ctx.beginPath(); ctx.moveTo(x - r * 1.04, y + r * low); ctx.bezierCurveTo(x - r * 1.08, y - r * top * 1.12, x + r * 1.08, y - r * top * 1.12, x + r * 1.04, y + r * low); ctx.quadraticCurveTo(x, y + r * (low - .3), x - r * 1.04, y + r * low); ctx.closePath(); };
const band = (ctx, x, y, r, col, lw, low = -.18) => { ctx.beginPath(); ctx.moveTo(x - r * 1.08, y + r * (low - .16)); ctx.quadraticCurveTo(x, y + r * (low - .52), x + r * 1.08, y + r * (low - .16)); ctx.lineTo(x + r * 1.06, y + r * (low + .07)); ctx.quadraticCurveTo(x, y + r * (low - .28), x - r * 1.06, y + r * (low + .07)); ctx.closePath(); st_(ctx, col, lw); };
const WEAR = {
  // Grandfather: a long blue nightcap that flops over, and a wedge of a beard
  grandpa: { back() {}, front(ctx, x, y, r, fl) {
    const l = ln(r), d = -fl, sw = Math.sin((window.__T || 0) * 1.4) * r * .04;
    ctx.beginPath(); ctx.moveTo(x - r * .97, y + r * .12); ctx.bezierCurveTo(x - r * .8, y + r * .9, x - r * .3, y + r * 1.5, x - d * r * .1, y + r * 1.9); ctx.bezierCurveTo(x + r * .3, y + r * 1.5, x + r * .8, y + r * .9, x + r * .97, y + r * .12); ctx.quadraticCurveTo(x + r * .7, y + r * .68, x, y + r * .64); ctx.quadraticCurveTo(x - r * .7, y + r * .68, x - r * .97, y + r * .12); ctx.closePath(); st_(ctx, C.gbeard, l);
    ctx.beginPath(); ctx.moveTo(x - d * r * 1.02, y - r * .36); ctx.bezierCurveTo(x - d * r * .95, y - r * 1.5, x + d * r * .5, y - r * 1.75, x + d * r * 1.35, y - r * 1.05); ctx.bezierCurveTo(x + d * r * 1.75, y - r * .72, x + d * r * 1.8, y - r * .2, x + d * r * 1.62 + sw, y + r * .28); ctx.bezierCurveTo(x + d * r * 1.5, y - r * .2, x + d * r * 1.3, y - r * .45, x + d * r * 1.02, y - r * .36); ctx.quadraticCurveTo(x, y - r * .72, x - d * r * 1.02, y - r * .36); ctx.closePath(); st_(ctx, C.gcap, l);
    circle(ctx, x + d * r * 1.62 + sw, y + r * .38, r * .19); st_(ctx, '#dfe6ee', l * .8);
    band(ctx, x, y, r, '#dfe6ee', l * .8, -.3);
  } },
  // Mother: a wide frilled bonnet
  mother: { back(ctx, x, y, r) { const n = 13, l = ln(r); ctx.beginPath(); for (let i = 0; i < n; i++) { const a = Math.PI * .86 + i / (n - 1) * Math.PI * 1.28; ctx.moveTo(x + Math.cos(a) * r * 1.2 + r * .27, y + Math.sin(a) * r * 1.18); ctx.arc(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.18, r * .27, 0, TAU); } ctx.lineWidth = l * 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = C.mother; ctx.fill(); circle(ctx, x, y, r * 1.2); ctx.fill(); },
    front(ctx, x, y, r) { const l = ln(r); dome(ctx, x, y, r, -.3); st_(ctx, C.mother, l * .8); band(ctx, x, y, r, C.wine, l * .8, -.3); ctx.lineWidth = l * .6; ctx.beginPath(); ctx.moveTo(x - r * .2, y - r * 1.02); ctx.lineTo(x - r * .3, y - r * .86); ctx.moveTo(x + r * .2, y - r * 1.02); ctx.lineTo(x + r * .3, y - r * .86); ctx.stroke(); } },
  // Jeanne: a pompom and two plaits that stick straight out
  jeanne: { back(ctx, x, y, r) { const l = ln(r) * 1.2; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { ellipse(ctx, x + s * r * (1.12 + i * .27), y + r * (.18 - i * .05), r * .2, r * .17, s * .3); st_(ctx, C.plait, l * .8); } circle(ctx, x + s * r * 1.9, y + r * .03, r * .1); st_(ctx, C.jeanne, l * .7); ctx.beginPath(); ctx.moveTo(x + s * r * 1.96, y + r * .03); ctx.lineTo(x + s * r * 2.2, y - r * .14); ctx.lineTo(x + s * r * 2.2, y + r * .18); ctx.closePath(); st_(ctx, C.plait, l * .7); } },
    front(ctx, x, y, r) { const l = ln(r) * 1.2; circle(ctx, x, y - r * 1.2, r * .36); st_(ctx, '#fff3e6', l * .9); dome(ctx, x, y, r); st_(ctx, C.jeanne, l * .9); band(ctx, x, y, r, '#fff3e6', l * .8); } },
  // Luc: straw hair everywhere and a cap that has slid over one eye
  luc: { back(ctx, x, y, r) { const l = ln(r); ctx.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = s > 0 ? -.3 + i * .3 : Math.PI + .3 - i * .3; ctx.moveTo(x + Math.cos(a - .2) * r * .8, y + Math.sin(a - .2) * r * .8); ctx.lineTo(x + Math.cos(a) * r * 1.46, y + Math.sin(a) * r * 1.4); ctx.lineTo(x + Math.cos(a + .2) * r * .8, y + Math.sin(a + .2) * r * .8); } st_(ctx, C.straw, l); },
    front(ctx, x, y, r, fl) { const l = ln(r); ctx.save(); ctx.translate(x, y); ctx.rotate(-fl * .34); dome(ctx, 0, 0, r, -.12, 1.2); st_(ctx, C.luc, l); band(ctx, 0, 0, r, '#e8e0c8', l * .8, -.12); ctx.beginPath(); ctx.moveTo(fl * r * .1, -r * 1.0); ctx.quadraticCurveTo(fl * r * .3, -r * 1.75, -fl * r * .55, -r * 1.5); ctx.quadraticCurveTo(-fl * r * .3, -r * 1.1, -fl * r * .5, -r * .92); ctx.closePath(); st_(ctx, C.luc, l); ctx.restore(); } },
  // Father: a flat cap, heavy brows, a square beard
  father: { back() {}, front(ctx, x, y, r) { const l = ln(r);
    ctx.beginPath(); ctx.moveTo(x - r * .99, y - r * .1); ctx.lineTo(x - r * 1.02, y + r * .75); ctx.quadraticCurveTo(x - r * .98, y + r * 1.3, x - r * .6, y + r * 1.3); ctx.lineTo(x + r * .6, y + r * 1.3); ctx.quadraticCurveTo(x + r * .98, y + r * 1.3, x + r * 1.02, y + r * .75); ctx.lineTo(x + r * .99, y - r * .1); ctx.quadraticCurveTo(x + r * .82, y + r * .66, x, y + r * .64); ctx.quadraticCurveTo(x - r * .82, y + r * .66, x - r * .99, y - r * .1); ctx.closePath(); st_(ctx, C.fbeard, l);
    ctx.beginPath(); ctx.moveTo(x - r * 1.18, y - r * .42); ctx.bezierCurveTo(x - r * 1.3, y - r * 1.12, x + r * 1.3, y - r * 1.12, x + r * 1.18, y - r * .42); ctx.quadraticCurveTo(x, y - r * .7, x - r * 1.18, y - r * .42); ctx.closePath(); st_(ctx, C.father, l); } },
  bix: { back() {}, front() {} },
};
const CAST = {
  grandpa: { s: 1, k: 1.0, cols: ['#51657f', '#51657f'], lean: .2 }, mother: { s: 1, k: 1.0, cols: [C.wine, C.wine], outfit: 'dress' }, jeanne: { s: .6, k: .62, cols: [C.jeanne, C.jeanne], outfit: 'dress' },
  luc: { s: .76, k: .75, cols: [C.luc, C.luc], pants: '#5a4a3a', shoes: '#3a2a22' }, father: { s: 1.1, k: 1.12, cols: [C.father, C.father], pants: '#40342c', shoes: '#2a2020' }, bix: { s: .95, k: 1.0 },
};
const person = (who, x, y, s, o = {}) => who === 'bix' ? actor({ name: 'bix', ...CAST_PRESETS.bix, x, y, s: s * .95, ...o }) : actor({ name: who, style: 'classic', x, y, ...CAST[who], s: s * CAST[who].s, wear: WEAR[who].front, wearBack: WEAR[who].back, ...o });

// a head in bed. light: +1 the fire is on the right. mood, look and blink as in the rig
function bust(ctx, who, x, y, d, o = {}) {
  const r = d / 2, light = o.light ?? 1, t = window.__T || 0, fl = o.fl || 1, m = Object.assign({}, MOODS[o.mood || 'calm'], o.set || {});
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.translate(-x, -y);
  WEAR[who].back(ctx, x, y, r, o.capDir || fl);
  circle(ctx, x, y, r); ctx.fillStyle = RIG_HEAD; ctx.fill();
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.beginPath(); ctx.rect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); ctx.arc(x + light * r * .36, y - r * .06, r * 1.02, 0, TAU, true); ctx.fillStyle = '#cdbfae'; ctx.fill(); ctx.restore();
  circle(ctx, x, y, r); ctx.lineWidth = ln(r); ctx.strokeStyle = INK; ctx.stroke();
  WEAR[who].front(ctx, x, y, r, o.capDir || fl);
  if (who === 'bix') { ctx.save(); ctx.translate(x - r * .1, y - r * .95); ctx.rotate(Math.sin(t * 2) * .05); for (const [w, c] of [[r * .3, INK], [r * .17, '#3a2618']]) { ctx.beginPath(); ctx.moveTo(0, r * .12); ctx.bezierCurveTo(-r * .1, -r * .8, r * .8, -r, r * .62, -r * .48); ctx.quadraticCurveTo(r * .45, -r * .22, r * .22, -r * .42); ctx.lineCap = 'round'; ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } ctx.restore(); }
  drawFace(ctx, x, y + (who === 'father' ? r * .02 : who === 'grandpa' ? r * .17 : r * .08), r, m, 1, { turn: o.turn ?? .3, look: o.look || [0, 0], blink: o.blink || 0, talk: o.talk || 0, chatter: o.chatter || 0 }, ln(r), INK);
  if (who === 'father') { ctx.lineWidth = r * .17; ctx.strokeStyle = C.fbeard; ctx.lineCap = 'round'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + r * .1 + q * r * .13, y - r * .3); ctx.lineTo(x + r * .1 + q * r * .55, y - r * .38); ctx.stroke(); } }
  ctx.restore();
  if (window.markFace) window.markFace(ctx, x, y, r, who);
}

// ---- Duchess. head: w = muzzle width; she never reacts, she only chews, slightly too slowly
function cowHead(ctx, x, y, w, o = {}) {
  const t = window.__T || 0, l = Math.max(4, w * .022), ch = Math.sin(t * 2.1) * w * .035 * (o.chew ?? 1), lk = o.look || [0, 0];
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const ear = s => { ctx.save(); ctx.translate(s * w * .3, -w * .3); ctx.rotate(s * (.08 + (s === 1 ? (o.ear || 0) : 0))); ctx.beginPath(); ctx.moveTo(0, -w * .06); ctx.bezierCurveTo(s * w * .18, -w * .16, s * w * .42, -w * .1, s * w * .46, w * .02); ctx.bezierCurveTo(s * w * .36, w * .12, s * w * .14, w * .11, 0, w * .06); ctx.closePath(); st_(ctx, s > 0 ? C.patch : C.cow, l); ctx.beginPath(); ctx.moveTo(s * w * .1, 0); ctx.quadraticCurveTo(s * w * .28, -w * .05, s * w * .37, w * .02); ctx.quadraticCurveTo(s * w * .24, w * .06, s * w * .1, w * .02); ctx.closePath(); ctx.fillStyle = C.muzzle; ctx.fill(); ctx.restore(); };
  ear(-1); ear(1);
  // horns: one good, one that went its own way
  const horn = (pts, base) => { ctx.beginPath(); ctx.moveTo(...base[0]); ctx.bezierCurveTo(...pts[0], ...pts[1], ...pts[2]); ctx.bezierCurveTo(...pts[3], ...pts[4], ...base[1]); ctx.closePath(); st_(ctx, '#d8cba8', l); };
  horn([[-w * .4, -w * .5], [-w * .46, -w * .72], [-w * .3, -w * .86], [-w * .34, -w * .7], [-w * .26, -w * .58]], [[-w * .25, -w * .42], [-w * .1, -w * .52]]);
  horn([[w * .38, -w * .6], [w * .52, -w * .56], [w * .58, -w * .28], [w * .42, -w * .44], [w * .32, -w * .44]], [[w * .25, -w * .42], [w * .1, -w * .52]]);
  // skull, narrower than the muzzle
  const skull = () => { ctx.beginPath(); ctx.moveTo(-w * .3, -w * .34); ctx.bezierCurveTo(-w * .26, -w * .58, w * .26, -w * .58, w * .3, -w * .34); ctx.bezierCurveTo(w * .33, -w * .1, w * .3, w * .06, w * .36, w * .2); ctx.lineTo(-w * .36, w * .2); ctx.bezierCurveTo(-w * .3, w * .06, -w * .33, -w * .1, -w * .3, -w * .34); ctx.closePath(); };
  skull(); ctx.fillStyle = C.cow; ctx.fill(); ctx.save(); skull(); ctx.clip(); ellipse(ctx, w * .22, -w * .22, w * .2, w * .27, .15); ctx.fillStyle = C.patch; ctx.fill(); if (o.light) { ctx.fillStyle = 'rgba(40,20,50,.16)'; ctx.fillRect(o.light > 0 ? -w * .5 : w * .16, -w, w * .34, w * 2); } ctx.restore(); skull(); ctx.lineWidth = l; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); for (const q of [-.09, 0, .09]) { ctx.moveTo(q * w - w * .05, -w * .5); ctx.quadraticCurveTo(q * w, -w * .3, q * w + w * .03, -w * .36); ctx.lineTo(q * w + w * .06, -w * .52); } st_(ctx, C.patch, l * .8);
  // half-shut eyes, small and wide apart
  for (const s of [-1, 1]) { const ex = s * w * .185, ey = -w * .16, er = w * .062, bl = o.blink || 0; circle(ctx, ex, ey, er); st_(ctx, '#fffdf6', l * .7); circle(ctx, ex + lk[0] * er * .45, ey + er * .22 + lk[1] * er * .3, er * .52); ctx.fillStyle = INK; ctx.fill();
    ctx.save(); circle(ctx, ex, ey, er + l * .2); ctx.clip(); ctx.fillStyle = s > 0 ? '#6f4026' : '#d9c6a2'; ctx.fillRect(ex - er * 2, ey - er * 2, er * 4, er * (1.95 + bl * 2)); ctx.restore(); ctx.beginPath(); ctx.moveTo(ex - er * 1.15, ey - er * .05 + bl * er); ctx.lineTo(ex + er * 1.15, ey - er * .05 + bl * er); ctx.lineWidth = l * .9; ctx.strokeStyle = INK; ctx.stroke(); }
  // lower jaw slides sideways, then the wide muzzle over it, a straw in the corner
  rrect(ctx, -w * .3 + ch, w * .3, w * .6, w * .2, w * .1); st_(ctx, '#d18f7b', l);
  ctx.beginPath(); ctx.moveTo(w * .34 + ch, w * .38); ctx.quadraticCurveTo(w * .5 + ch, w * .4, w * .62 + ch * 2, w * .3); ctx.lineWidth = l * 1.9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = l * .9; ctx.strokeStyle = '#e2b84d'; ctx.stroke();
  rrect(ctx, -w * .5, w * .04, w, w * .38, w * .19); st_(ctx, C.muzzle, l);
  ctx.save(); rrect(ctx, -w * .5, w * .04, w, w * .38, w * .19); ctx.clip(); ctx.fillStyle = 'rgba(255,240,230,.35)'; ellipse(ctx, 0, w * .06, w * .4, w * .07); ctx.fill(); ctx.restore();
  for (const s of [-1, 1]) { ellipse(ctx, s * w * .24, w * .2, w * .055, w * .036, s * .5); ctx.fillStyle = '#7a3f3a'; ctx.fill(); }
  ctx.restore();
}
function cowBell(ctx, x, y, w, rot = 0) { const l = Math.max(3, w * .09); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); rrect(ctx, -w * .13, -w * .9, w * .26, w * 1.0, w * .05); st_(ctx, '#7a3b2a', l * .8); ctx.beginPath(); ctx.moveTo(-w * .22, 0); ctx.quadraticCurveTo(-w * .3, w * .5, -w * .52, w * .8); ctx.lineTo(w * .52, w * .8); ctx.quadraticCurveTo(w * .3, w * .5, w * .22, 0); ctx.closePath(); st_(ctx, C.bell, l); circle(ctx, 0, w * .86, w * .13); st_(ctx, '#7a5a1a', l * .8); rrect(ctx, -w * .56, w * .72, w * 1.12, w * .14, w * .06); st_(ctx, '#f0c04a', l * .8); ctx.restore(); }
// the whole animal, head to the left (dir -1) or right: a loaf on four absurdly short legs. s = body length
function cow(ctx, x, y, s, o = {}) {
  const dir = o.dir || -1, l = Math.max(4, s * .014), t = window.__T || 0, top = y - s * .52, leg = s * .13;
  ctx.save(); ctx.translate(x, 0); ctx.scale(dir * -1, 1);   // drawn facing left
  for (const q of [-.3, -.17, .22, .35]) { ctx.save(); if (o.splay) { ctx.translate(q * s, y - leg); ctx.rotate(o.splay(q)); ctx.translate(-q * s, leg - y); } rrect(ctx, q * s - s * .04, y - leg - s * .06, s * .085, leg + s * .06, s * .02); st_(ctx, q === -.17 || q === .22 ? '#cbb893' : C.cow, l); rrect(ctx, q * s - s * .045, y - s * .035, s * .095, s * .035, s * .01); st_(ctx, '#4a3a34', l * .8); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(s * .47, top + s * .1); ctx.bezierCurveTo(s * .6, top + s * .12, s * .56, y - s * .3, s * (.56 + .015 * Math.sin(t * 2)), y - s * .2); ctx.lineWidth = l * 3.2; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = l * 1.4; ctx.strokeStyle = C.cow; ctx.stroke(); ellipse(ctx, s * .56, y - s * .17, s * .03, s * .05); st_(ctx, C.patch, l * .8);
  const body = () => rrect(ctx, -s * .46, top, s * .96, s * .43, [s * .17, s * .16, s * .19, s * .2]);
  body(); ctx.fillStyle = C.cow; ctx.fill(); ctx.save(); body(); ctx.clip(); ellipse(ctx, s * .16, top + s * .1, s * .17, s * .15, .3); ctx.fillStyle = C.patch; ctx.fill(); ellipse(ctx, s * .47, top + s * .3, s * .12, s * .12); ctx.fill(); ellipse(ctx, -s * .12, top + s * .4, s * .1, s * .07); ctx.fill(); ctx.fillStyle = 'rgba(40,20,50,.13)'; ctx.fillRect(-s, y - s * .19, s * 2, s * .2); ctx.restore(); body(); ctx.lineWidth = l; ctx.strokeStyle = INK; ctx.stroke();
  ellipse(ctx, s * .27, y - s * .1, s * .055, s * .035); st_(ctx, C.muzzle, l * .8);
  ctx.restore();
  const hx = x + dir * s * .47, hy = top + s * .1; cowBell(ctx, x + dir * s * .425, top + s * .3, s * .13, o.bell ?? Math.sin(t * 1.7) * .06); cowHead(ctx, hx, hy, s * .36, o);
}
