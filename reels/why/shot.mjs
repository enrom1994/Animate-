// node reels/why/shot.mjs <page> <t> <out.png> [W H]   e.g. /why/ep01-liftaxle/film.html 0.4 cover.png
// Saves one frame of a Why-channel page at full size: every canvas in #stage (the WebGL picture, then the type) drawn into one
// PNG of W × H (default 1080 × 1920). Captions are HTML and are left out (covers and channel art carry no caption).
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const WHY = path.dirname(new URL(import.meta.url).pathname), REPO = path.resolve(WHY, '../..'), KIT = path.join(REPO, '.claude/kit'), HOWTO = path.join(REPO, 'reels/howto');
let chromium; try { ({ chromium } = createRequire(HOWTO + '/')('playwright')); } catch { ({ chromium } = createRequire(KIT + '/')('playwright')); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]);
  const p = u.startsWith('/story/') ? path.join(WHY, '../story', u.slice(7)) : u.startsWith('/why/') ? path.join(WHY, u.slice(5)) : u.startsWith('/node_modules/') ? path.join(KIT, u) : path.join(HOWTO, u);
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise(r => server.listen(0, r));
const [page, t, out, W = 1080, H = 1920] = process.argv.slice(2);
const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage();
pg.on('pageerror', e => console.log('[pageerror]', e.message));
pg.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(`[console.${m.type()}]`, m.text().slice(0, 300)); });   // shader errors land here
await pg.goto(`http://localhost:${server.address().port}${page}`); await pg.waitForFunction(() => window.done, null, { timeout: 180000 });
const url = await pg.evaluate(([t, W, H]) => { window.renderAt(t); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  for (const k of document.querySelectorAll('#stage canvas')) x.drawImage(k, 0, 0, W, H); return c.toDataURL('image/png'); }, [Number(t), Number(W), Number(H)]);
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await br.close(); server.close(); console.log('wrote', out, `${W}x${H}`);
