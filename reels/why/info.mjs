// node reels/why/info.mjs <page>   loads a page (served like the renderer: /why/, /story/, /money/, /node_modules/) and prints
// its window.INFO as JSON once window.done is set: a way to ask a 3D page about its models (sizes, parts, positions).
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const WHY = path.dirname(new URL(import.meta.url).pathname), REPO = path.resolve(WHY, '../..'), KIT = path.join(REPO, '.claude/kit'), HOWTO = path.join(REPO, 'reels/howto');
let chromium; try { ({ chromium } = createRequire(HOWTO + '/')('playwright')); } catch { ({ chromium } = createRequire(KIT + '/')('playwright')); }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]);
  const p = u.startsWith('/story/') ? path.join(REPO, 'reels/story', u.slice(7)) : u.startsWith('/why/') ? path.join(WHY, u.slice(5)) : u.startsWith('/money/') ? path.join(REPO, 'reels/money', u.slice(7)) : u.startsWith('/node_modules/') ? path.join(KIT, u) : path.join(HOWTO, u);
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise(r => server.listen(0, r));
const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await br.newPage();
pg.on('pageerror', e => console.log('[pageerror]', e.message));
await pg.goto(`http://localhost:${server.address().port}${process.argv[2]}`); await pg.waitForFunction(() => window.done, null, { timeout: 180000 });
console.log(JSON.stringify(await pg.evaluate(() => window.INFO), null, 0)); await br.close(); server.close();
