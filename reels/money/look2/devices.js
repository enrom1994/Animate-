// devices.js — number devices: ways to show a number that are not a phone screen or a card.
//   grid100(t, o): a 100-square grid, one square per percent. groups: [{ n, col, label, t0, t1 }] fill in order, row by row;
//   the remainder is `rest` (grey). hl: the index of a group to pulse. Each square springs in on its own beat between t0 and t1.
import { shape, text, push, pop, translate, scale, rr } from './toon.js';
import { clamp, pr, back } from './edit.js';
export function grid100(t, { x = 540, y = 780, cell = 58, gap = 7, groups = [], rest = { col: '#cfc8b8', label: 'EVERYTHING ELSE', t0: 0, t1: 0 }, hl = -1, legend = true, src = '' } = {}) {
  const W = 10 * cell + 9 * gap, x0 = x - W / 2, y0 = y - W / 2, pad = 34, legH = legend ? 62 * (groups.length + 1) + 20 : 0;
  shape(rr(x0 - pad, y0 - pad, W + 2 * pad, W + 2 * pad + legH + (src ? 40 : 0), 26), { fill: '#fbf7ee', lw: 8, boil: .2 });
  const all = [...groups, { ...rest, n: 100 - groups.reduce((a, g) => a + g.n, 0) }];
  let k = 0;
  all.forEach((G, gi) => { for (let i = 0; i < G.n; i++, k++) {
    const r = Math.floor(k / 10), c = k % 10, cx = x0 + c * (cell + gap) + cell / 2, cy = y0 + r * (cell + gap) + cell / 2;
    const tk = G.t0 + (G.t1 - G.t0) * (G.n > 1 ? i / (G.n - 1) : 0), s = back(clamp((t - tk) / .22)) * (t >= tk ? 1 : 0);
    shape(rr(cx - cell / 2, cy - cell / 2, cell, cell, 9), { fill: '#efe9dc', lw: 2.5, boil: .1 });   // the empty square
    if (s > .01) { const p = gi === hl ? 1 + .12 * Math.max(0, Math.sin((t - G.t0) * 7)) : 1;
      push(); translate(cx, cy); scale(s * p); shape(rr(-cell / 2, -cell / 2, cell, cell, 9), { fill: G.col, lw: 4, boil: .15 }); pop(); } } });
  if (legend) all.forEach((G, gi) => { const ly = y0 + W + pad + 30 + gi * 62, s = back(clamp((t - G.t0) / .3)) * (t >= G.t0 ? 1 : 0); if (s <= .01) return;
    push(); translate(x0 - pad + 40, ly); scale(s); shape(rr(-18, -18, 36, 36, 7), { fill: G.col, lw: 4 }); pop();
    text(G.label, x0 - pad + 76, ly + 2, { font: '800 32px Cap', fill: gi === hl ? '#b8302a' : '#2e1d1c', align: 'left' });
    if (G.pct) text(G.pct, x0 + W + pad - 22, ly + 2, { font: '800 38px Cap', fill: gi === hl ? '#b8302a' : '#2e1d1c', align: 'right' }); });
  if (src) text(src, x, y0 + W + pad + legH + 12, { font: '800 24px Cap', fill: '#8a8275' });
  return { top: y0 - pad, bottom: y0 + W + pad + legH + (src ? 40 : 0) };
}
