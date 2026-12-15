// tools_stills.mjs: three stills of every shot (just after the cut, the middle, just before the next cut) and contact sheets,
// for the fresh-eyes reviewer (REVIEWER.md) and for the maker's own look before a full render.
//   GL=swiftshader node reels/maps/tools_stills.mjs /maps/<film>/film.html
// Writes <film>/review/shot_<n>_<a|b|c>.png (1080x1920) and <film>/review/sheet_<k>.png (9 shots a sheet). Clears the folder first.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
const page = process.argv[2]; if (!page) { console.log('usage: node reels/maps/tools_stills.mjs /maps/<film>/film.html'); process.exit(2); }
const HERE = path.dirname(new URL(import.meta.url).pathname), R2D = path.resolve(HERE, '../howto/moneylook/render2d.mjs');
const KIT = path.resolve(HERE, '../../.claude/kit'), film = path.resolve(HERE, path.dirname(page.replace(/^\/maps\//, ''))), out = path.join(film, 'review');
const { chromium } = createRequire(R2D)('playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u.startsWith('/maps/') ? path.join(HERE, u.slice(6)) : path.join(KIT, u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 540, height: 960 } }); await pg.goto(`http://localhost:${server.address().port}${page}`);
await pg.waitForFunction(() => window.SHOTS && window.SHOTS.length, null, { timeout: 120000 }); const SHOTS = await pg.evaluate(() => window.SHOTS);
await br.close(); server.close();
const T = []; SHOTS.forEach(([a, b], i) => { const d = b - a, pts = [a + Math.min(0.15, d * 0.2), (a + b) / 2, b - Math.min(0.15, d * 0.2)];
  pts.forEach((t, k) => T.push({ t: +t.toFixed(2), name: `shot_${String(i + 1).padStart(2, '0')}_${'abc'[k]}` })); });
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(out, 'tmp_')), JOBS = Number(process.env.JOBS || 3), chunks = [...Array(JOBS)].map((_, j) => T.filter((_, i) => i % JOBS === j));
await Promise.all(chunks.map(c => new Promise(res => { const p = spawn('node', [R2D, page, 'stills', c.map(x => x.t).join(','), tmp], { stdio: 'inherit', env: { ...process.env, SIZE: '1080x1920', GL: process.env.GL || 'swiftshader' } }); p.on('close', res); })));
for (const x of T) { const f = path.join(tmp, `t_${x.t.toFixed(2)}.png`); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(out, `${x.name}.png`)); }
fs.rmSync(tmp, { recursive: true, force: true });
const py = `
import glob, os
from PIL import Image, ImageDraw
out = ${JSON.stringify(out)}; T = ${JSON.stringify(T)}
shots = sorted(set(x['name'][:7] for x in T)); per = 9
for k in range(0, len(shots), per):
    grp = shots[k:k + per]; o = Image.new('RGB', (3 * 240, len(grp) * 427), 'black')
    for r, s in enumerate(grp):
        for c, l in enumerate('abc'):
            f = os.path.join(out, f'{s}_{l}.png')
            if not os.path.exists(f): continue
            t = next(x['t'] for x in T if x['name'] == f'{s}_{l}')
            im = Image.open(f).resize((240, 427)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 120, 16), fill='black'); d.text((4, 2), f'{s[5:]}{l}  {t:.2f}s', fill='yellow')
            o.paste(im, (c * 240, r * 427))
    o.save(os.path.join(out, f'sheet_{k // per + 1}.png'))
print(len(shots), 'shots,', len(T), 'stills')`;
const r = spawnSync('python3', ['-c', py], { encoding: 'utf8' }); process.stdout.write(r.stdout + r.stderr);
