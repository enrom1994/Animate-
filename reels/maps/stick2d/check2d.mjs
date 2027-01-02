// 2D gate for flat stick-figure films (engine in .claude/skills/stick-figure). Usage, from the repo root:
//   CHROME=/opt/pw-browsers/chromium NODE_PATH=.claude/kit/node_modules node reels/maps/stick2d/check2d.mjs <film dir> [fps=6]
// Spot check one stretch: T0=110 T1=116 (env) checks only those seconds and writes nothing. Needs web/probe2d.js loaded after main.js. Writes <film>/shots.json (for scrollstop.py) and <film>/check2d_report.txt.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(path.resolve('.claude/kit/node_modules') + '/')('playwright');
const film = path.resolve(process.argv[2]); const FPS = +(process.argv[3] || 6);
// spot check: T0 and T1 (seconds) check only that range, print the result and write no files
const T0 = process.env.T0 != null ? +process.env.T0 : null, T1 = process.env.T1 != null ? +process.env.T1 : null, SPOT = T0 != null;
let W = 1080, H = 1920; const CAP_Y = 1345;
const wide = fs.existsSync(path.join(film, 'web/format.js')) && /16:9/.test(fs.readFileSync(path.join(film, 'web/format.js'), 'utf8')); if (wide) { W = 1920; H = 1080; }
const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
const pg = await br.newPage({ viewport: { width: W, height: H } });
const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(m.text()); });
await pg.goto('file://' + path.join(film, 'web/index.html') + (process.env.PART ? '?part=' + process.env.PART : '')); await pg.waitForFunction(() => window.TOTAL_FRAMES > 0 && window.SHOTMETA, null, { timeout: 30000 });
const info = await pg.evaluate(() => ({ spans: window.SHOT_SPANS, meta: window.SHOTMETA, tr: window.SHOTTR, dur: window.DUR, fps: window.FPS || 30 }));
if (!SPOT) fs.writeFileSync(path.join(film, process.env.TAG ? `shots_${process.env.TAG}.json` : 'shots.json'), JSON.stringify({ shots: info.spans, meta: info.meta }, null, 1));
const out = []; const add = (lvl, code, t, msg) => out.push({ lvl, code, t: +t.toFixed(2), msg });
const inWhip = t => info.spans.some(([a], i) => i > 0 && info.tr[i - 1] === 'whip' && Math.abs(t - a) < .2);   // tr is the transition out of a shot
const ov = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
for (let t = SPOT ? T0 : 0; t < (SPOT ? Math.min(T1, info.dur) : info.dur); t += 1 / FPS) {
  const f = Math.round(t * info.fps);
  const B = await pg.evaluate(f => { window.renderFrame(f); return window.__BOX; }, f);
  if (inWhip(t)) continue;
  const faces = B.filter(b => b.type === 'face').map(b => ({ ...b, x0: b.x - b.r, x1: b.x + b.r, y0: b.y - b.r, y1: b.y + b.r }));
  const labels = B.filter(b => b.type === 'label' && b.k >= .95), cap = B.filter(b => b.type === 'caption');
  for (const L of labels) {
    if (L.x0 < 0 || L.x1 > W || L.y0 < 0 || L.y1 > H) add('error', 'LABEL-OFF', t, `"${L.name}" runs off the frame`);
    for (const F of faces) { const a = ov(L, F) / ((F.x1 - F.x0) * (F.y1 - F.y0)); if (a > .08) add('error', 'LABEL-ON-FACE', t, `"${L.name}" covers ${(a * 100) | 0}% of ${F.name}'s face`); }
    for (const C of cap) if (ov(L, C) > 0) add('error', 'LABEL-ON-CAPTION', t, `"${L.name}" overlaps the caption`);
    for (const M of labels) if (M !== L && L.name < M.name && ov(L, M) > 0) add('error', 'LABEL-ON-LABEL', t, `"${L.name}" overlaps "${M.name}"`);
  }
  // limbs: an arm through another figure's head (or its own face), heads on top of each other, a hand on another body
  const segD = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l)); return Math.hypot(px - x1 - u * dx, py - y1 - u * dy); };
  const segSeg = (a, b) => Math.min(segD(a[0], a[1], b[0], b[1], b[2], b[3]), segD(a[2], a[3], b[0], b[1], b[2], b[3]), segD(b[0], b[1], a[0], a[1], a[2], a[3]), segD(b[2], b[3], a[0], a[1], a[2], a[3]));
  for (const Q of B) if (Q.type === 'reach' && Q.x > 0 && Q.x < W && Q.y > 0 && Q.y < H) add('error', 'HAND-OFF', t, `${Q.name}'s ${Q.k === 'R' ? 'near' : 'far'} hand stops short of what it holds`);
  const LB = B.filter(b => b.type === 'limbs');
  // a packed crowd (actors named crowd_…): the arm of someone drawn behind a head is simply hidden by it, so only arms drawn over a face count
  for (const A of LB) for (const arm of A.arms) {
    const up = arm.slice(0, 4), fore = arm.slice(2, 6);
    for (const Bf of LB) {
      const [hx, hy, hr] = Bf.head, own = Bf === A;
      if (!own && /^crowd_/.test(A.name) && LB.indexOf(A) < LB.indexOf(Bf)) continue;
      const d = Math.min(own ? 1e9 : segD(hx, hy, ...up), segD(hx, hy, ...fore));
      if (d < hr * (own ? .7 : .8)) add('error', 'LIMB-IN-HEAD', t, own ? `${A.name}'s arm crosses its own face` : `${A.name}'s arm goes through ${Bf.name}'s head`);
      if (!own && segSeg(fore, Bf.torso) < (A.w + Bf.w) * .5) add('warn', 'LIMB-ON-BODY', t, `${A.name}'s hand is on ${Bf.name}'s body (fine if meant: a push, a hug)`);
    }
  }
  for (const A of LB) for (const Bf of LB) if (A.name < Bf.name) { const d = Math.hypot(A.head[0] - Bf.head[0], A.head[1] - Bf.head[1]); if (d < (A.head[2] + Bf.head[2]) * .8) add('warn', 'HEADS-OVERLAP', t, `${A.name}'s and ${Bf.name}'s heads overlap`); }
  for (const F of faces) {
    for (const C of cap) { const a = ov(F, C) / ((F.x1 - F.x0) * (F.y1 - F.y0)); if (a > .12) add(a > .35 ? 'error' : 'warn', 'FACE-UNDER-CAPTION', t, `caption covers ${(a * 100) | 0}% of ${F.name}'s face`); }
    const vis = (Math.min(F.x1, W) - Math.max(F.x0, 0)) * (Math.min(F.y1, H) - Math.max(F.y0, 0)) / ((F.x1 - F.x0) * (F.y1 - F.y0));
    if (vis > .05 && vis < .7 && F.r > 60) add('warn', 'FACE-CUT', t, `${F.name}'s face is ${(100 - vis * 100) | 0}% off the frame`);
  }
}
for (const e of errs) add('error', 'PAGE-ERROR', 0, e);
// collapse repeats: one line per code+message run
const runs = []; for (const o of out) { const r = runs.find(r => r.code === o.code && r.msg.replace(/\d+%/, '') === o.msg.replace(/\d+%/, '') && o.t - r.t1 <= 2 / FPS); if (r) r.t1 = o.t; else runs.push({ ...o, t0: o.t, t1: o.t }); }
const E = runs.filter(r => r.lvl === 'error'), Wn = runs.filter(r => r.lvl === 'warn');
const rep = [`check2d ${path.basename(film)}: ${E.length} errors, ${Wn.length} warnings`, ...runs.map(r => `${r.lvl.toUpperCase().padEnd(5)} ${r.code.padEnd(18)} ${r.t0.toFixed(2)}-${r.t1.toFixed(2)} s  ${r.msg}`)].join('\n');
if (!SPOT) fs.writeFileSync(path.join(film, process.env.TAG ? `check2d_${process.env.TAG}.txt` : 'check2d_report.txt'), rep + '\n'); console.log(SPOT ? '(spot check ' + T0 + '-' + T1 + ' s, no files written)\n' + rep : rep);
await br.close(); process.exit(E.length ? 1 : 0);
