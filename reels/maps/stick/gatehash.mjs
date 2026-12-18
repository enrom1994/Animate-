// gatehash.mjs: the fingerprint of everything a stick-figure film draws from, so a render can prove the gate passed on THIS version.
//   filmHash('/abs/path/reels/maps/<film>')  ->  sha256 of the film folder's .html/.js/.json files (not gate_pass.json, and not shots.json,
//   which the page writes out and never reads) and every
//   .js file in reels/maps/stick/ (sets, cast, camera, overlay, probe). Change any of them and the film must pass the gate again.
// check.mjs writes <film>/gate_pass.json when the gate reports 0 errors; render2d.mjs refuses a video of a /maps/ stick film without it.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const STICK = path.dirname(new URL(import.meta.url).pathname);
export const isStickFilm = filmDir => { try { return /installProbe/.test(fs.readFileSync(path.join(filmDir, 'film.html'), 'utf8')); } catch { return false; } };
export function filmHash(filmDir) {
  const files = [...fs.readdirSync(filmDir).filter(f => /\.(html|js|mjs|json)$/.test(f) && f !== 'gate_pass.json' && f !== 'shots.json').map(f => path.join(filmDir, f)),
    ...fs.readdirSync(STICK).filter(f => /\.js$/.test(f)).map(f => path.join(STICK, f))].sort();
  const h = crypto.createHash('sha256'); for (const f of files) { h.update(path.relative(path.join(STICK, '..'), f)); h.update(fs.readFileSync(f)); } return h.digest('hex');
}
export function gateStatus(filmDir) {
  const p = path.join(filmDir, 'gate_pass.json'); if (!fs.existsSync(p)) return { ok: false, why: 'it has never passed the gate' };
  const g = JSON.parse(fs.readFileSync(p, 'utf8')); return g.hash === filmHash(filmDir) ? { ok: true, g } : { ok: false, why: `a file it uses changed since it passed the gate (${g.when})` };
}
