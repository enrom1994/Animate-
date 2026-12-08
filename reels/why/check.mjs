// The Why channel's gate:  GL=swiftshader node reels/why/check.mjs /why/<film>/film.html     (exit 1 = do not render)
// Steps through the film every 0.25 s and reads window.LABELS (every label ui.js drew: text and box) and the caption, then
// reports errors: labels cut off by the frame, labels running into each other (overlap over 8% of the smaller), a label under
// the caption band while a caption shows, a frame slower than 5 s to draw. Before that, a lint over the film and look/*.js for
// code hidden behind a mid-line // (a comment that swallowed the rest of its line, twice now).
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const WHY = path.dirname(new URL(import.meta.url).pathname), REPO = path.resolve(WHY, '../..'), KIT = path.join(REPO, '.claude/kit'), MONEY = path.join(REPO, 'reels/money'), HOWTO = path.join(REPO, 'reels/howto');
let chromium; try { ({ chromium } = createRequire(HOWTO + '/')('playwright')); } catch { ({ chromium } = createRequire(KIT + '/')('playwright')); }
const page = process.argv[2]; if (!page) { console.log('usage: node reels/why/check.mjs /why/<film>/film.html'); process.exit(2); }
const errors = [], warns = [];
// 1. lint: code after a // on the same line
const lintFiles = [page.startsWith('/story/') ? path.join(WHY, '../story', page.slice(7)) : path.join(WHY, page.replace(/^\/why\//, '')), ...fs.readdirSync(path.join(WHY, 'look')).filter(f => f.endsWith('.js')).map(f => path.join(WHY, 'look', f))];
for (const f of lintFiles) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { const k = l.indexOf('//'); if (k < 0 || !l.slice(0, k).trim() || /https?:\/\/|'\/\/|"\/\//.test(l)) return;   // only a // after code can swallow code
  const after = l.slice(k + 2); if ((/(^|\s)(const|let|for|if|return|else)\s*[\(\{\w]/.test(after) || /[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*\s*\([^)]*\)\s*;/.test(after)) && /[;{}]\s*$|\);/.test(after)) errors.push(`lint ${path.relative(REPO, f)}:${i + 1}: code after a // is commented out`); });
// 2. the film, frame by frame
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]);
  const p = u.startsWith('/story/') ? path.join(WHY, '../story', u.slice(7)) : u.startsWith('/why/') ? path.join(WHY, u.slice(5)) : u.startsWith('/money/') ? path.join(MONEY, u.slice(7)) : u.startsWith('/node_modules/') ? path.join(KIT, u) : path.join(HOWTO, u);
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise(r => server.listen(0, r));
const br = await chromium.launch({ args: process.env.GL === 'swiftshader' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [] });
// SIZE=1920x1080: a landscape film; labels are checked against that frame, and there is no burned-in caption band
const LAND = process.env.SIZE === '1920x1080', FW = LAND ? 1920 : 1080, FH = LAND ? 1080 : 1920;
const pg = await br.newPage({ viewport: LAND ? { width: 960, height: 540 } : { width: 720, height: 1280 } }); pg.on('pageerror', e => errors.push('page error: ' + e.message));
await pg.goto(`http://localhost:${server.address().port}${page}`); await pg.waitForFunction(() => window.done && window.renderAt, null, { timeout: 120000 });
const dur = await pg.evaluate(() => window.DURATION), CAP = LAND ? [-1, -1, -1, -1] : [60, 1395, 1020, 1500];
const area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]), inter = (a, b) => area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);
const seen = new Map(), note = (list, k, t) => { const key = k; if (!seen.has(key)) { seen.set(key, []); list.push(key); } seen.get(key).push(t); };
for (let t = 0; t < dur; t += .25) {
  const t0 = Date.now(); const { L, cap, sub } = await pg.evaluate(t => { window.renderAt(t); return { L: window.LABELS || [], cap: document.getElementById('cap')?.innerHTML || '', sub: window.SUBFRAMES || 1 }; }, t); const ms = Date.now() - t0;
  // a motion-blurred frame draws the scene `sub` times: the limit is 5 s for each of them
  if (ms > 5000 * sub) note(errors, `frame draws slowly (${(ms / 1000).toFixed(1)} s for ${sub} sub-frame${sub > 1 ? 's' : ''})`, t);
  L.forEach((a, i) => { const b = a.box;
    if (b[0] < 0 || b[1] < 0 || b[2] > FW || b[3] > FH) note(errors, `label "${a.text}" is cut off by the frame`, t);
    if (cap && inter(b, CAP) / (area(b) || 1) > .1) note(errors, `label "${a.text}" is under the caption`, t);
    L.slice(i + 1).forEach(c => { const o = inter(b, c.box) / Math.min(area(b) || 1, area(c.box) || 1); if (o > .08) note(errors, `labels "${a.text}" and "${c.text}" run into each other (${Math.round(o * 100)}%)`, t); }); });
}
await br.close(); server.close();
const fmt = k => { const ts = seen.get(k); return ts ? `  t=${ts.slice(0, 4).map(x => x.toFixed(2)).join(',')}${ts.length > 4 ? '…' : ''}` : ''; };
for (const e of errors) console.log('ERROR', e + fmt(e)); for (const w of warns) console.log('WARN ', w + fmt(w));
console.log(`\n${page}: ${errors.length} error(s), ${warns.length} warning(s)`); process.exit(errors.length ? 1 : 0);
