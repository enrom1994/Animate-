// node moneylook/render2d.mjs <page.html> stills t1,t2 <dir>   |   node moneylook/render2d.mjs <page.html> video <out.mp4> [fps]
// Renders a 2D money-channel page whose frames are window.renderAt(t). No GPU needed: it is canvas drawing.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), KIT = path.resolve(ROOT, '../../.claude/kit');
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire(KIT + '/')('playwright')); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream' };
// the channels' films: reels/money under /money/, reels/why under /why/, reels/story (One Bad Day) under /story/, reels/maps under /maps/
const MONEY = path.resolve(ROOT, '../money'), WHY = path.resolve(ROOT, '../why'), STORY = path.resolve(ROOT, '../story'), MAPS = path.resolve(ROOT, '../maps');
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]), p = u.startsWith('/money/') ? path.join(MONEY, u.slice(7)) : u.startsWith('/why/') ? path.join(WHY, u.slice(5)) : u.startsWith('/story/') ? path.join(STORY, u.slice(7)) : u.startsWith('/maps/') ? path.join(MAPS, u.slice(6)) : path.join(u.startsWith('/node_modules/') ? KIT : ROOT, u); fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); }).listen(0);
const [page, mode, a, b] = process.argv.slice(2);
// a stick-figure geography film (reels/maps, uses stick/probe.js) may only be rendered to video after its current version passed the gate
if (mode === 'video' && page?.startsWith('/maps/')) { const fd = path.join(MAPS, path.dirname(page.slice(6))), G = await import(path.join(MAPS, 'stick/gatehash.mjs'));
  if (G.isStickFilm(fd)) { const st = G.gateStatus(fd); if (!st.ok) { console.error(`REFUSED: ${page} ${st.why}. Run: GL=swiftshader node reels/maps/stick/check.mjs ${page}`); process.exit(3); } } }
// SIZE=1920x1080: a landscape film (long-form); the page shows its canvases at 960 x 540 CSS px. Default: a vertical Short.
// SIZE=1080x1920: a vertical Short captured at device scale 1.5, so it is drawn at a true 1080 x 1920 instead of upscaled from 720 x 1280.
const LAND = process.env.SIZE === '1920x1080', SHARP = process.env.SIZE === '1080x1920', DPR = LAND ? 2 : SHARP ? 1.5 : 1, [VW, VH, OW, OH] = LAND ? [960, 540, 1920, 1080] : [720, 1280, 1080, 1920];   // landscape is captured at device scale 2: true 1920 x 1080
// GL=swiftshader: for pages that draw with WebGL (no GPU here)
const br = await chromium.launch({ args: process.env.GL === 'swiftshader' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : [] }), pg = await br.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR }); pg.on('pageerror', e => console.log('[pageerror]', e.message));
await pg.goto(`http://localhost:${server.address().port}${page.startsWith('/') ? page : '/moneylook/' + page}`);   // a path from the root, or a page in moneylook/
await pg.waitForFunction(() => window.done && window.renderAt, null, { timeout: 30000 });   // (this wait once sat behind the comment above, so it never ran)
const shot = () => pg.screenshot({ clip: { x: 0, y: 0, width: VW, height: VH }, type: 'png', scale: DPR > 1 ? 'device' : 'css' });
if (mode === 'probe') { const fps = Number(a || 4), dur = await pg.evaluate(() => window.DURATION), out = [];   // probe <fps> <out.json>: the page's window.__probe() after each frame (stick/check.mjs reads it)
  const [F0, F1] = (process.env.RANGE || `0:${Math.floor(dur * fps)}`).split(':').map(Number);
  for (let n = F0; n < F1; n++) { const t = n / fps; await pg.evaluate(t => window.renderAt(t), t); out.push({ t, shot: await pg.evaluate(t => (window.SHOTS || []).findIndex(s => t >= s[0] && t < s[1]), t), whip: await pg.evaluate(t => (window.WHIPS || []).some(w => t >= w[0] - 0.05 && t <= w[1] + 0.05), t), ...(await pg.evaluate(() => window.__probe ? window.__probe() : {})), ...(n === F0 ? { meta: await pg.evaluate(() => window.SHOTMETA || null) } : {}) }); }
  fs.writeFileSync(b, JSON.stringify(out)); console.log(`probed ${out.length} frames`); }
else if (mode === 'shots') console.log(JSON.stringify(await pg.evaluate(() => ({ dur: window.DURATION, shots: window.SHOTS || [], meta: window.SHOTMETA || [] }))));   // print the page's shot list
else if (mode === 'stills') { fs.mkdirSync(b, { recursive: true }); for (const t of a.split(',').map(Number)) { await pg.evaluate(t => window.renderAt(t), t); fs.writeFileSync(path.join(b, `t_${t.toFixed(2)}.png`), await shot()); } }
else { const fps = Number(b || 30), dur = await pg.evaluate(() => window.DURATION), T0 = Date.now();
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-', '-vf', `scale=${OW}:${OH}:flags=lanczos`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(dur * fps), [F0, F1] = (process.env.RANGE || `0:${N}`).split(':').map(Number);   // RANGE=a:b renders frames a..b-1 (to split a render across processes)
  for (let n = F0; n < Math.min(F1, N); n++) { await pg.evaluate(t => window.renderAt(t), n / fps); const buf = await shot(); if ((n - F0) % 10 === 9) console.log(`frame ${n + 1 - F0}/${Math.min(F1, N) - F0}, ${((Date.now() - T0) / (n + 1 - F0) / 1000).toFixed(1)} s a frame`);   // progress, so a crash shows within minutes
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(`${Math.min(F1, N) - F0} frames, ${((Date.now() - T0) / (Math.min(F1, N) - F0)).toFixed(0)} ms a frame`); }
await br.close(); server.close();
