// Draws the channel art's figures as see-through PNG layers, from the films' own code. node tools/layers.js <outdir>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = process.argv[2], H = path.resolve(__dirname, '../..');
const JOBS = [
  ['ep02-winter/thumb/web/index.html', {
    bix_happy: [1400, 2700, `const a = actor({ name: 'b', ...CAST_PRESETS.bix, x: 700, y: 2600, s: 2300, autoTurn: false, turn: .25, shadow: false }).pose(-1, 'stand').face(-1, 'grin').look(-1, [.35, -.05]); a.draw(x, 1);`],
    bix_curious: [1400, 2700, `const a = actor({ name: 'b', ...CAST_PRESETS.bix, x: 700, y: 2600, s: 2300, autoTurn: false, turn: .25, shadow: false }).pose(-1, 'stand').face(-1, 'calm').look(-1, [.6, -.1]); a.draw(x, 1);`],
    cow: [1100, 1900, `rrect(x, 40, 760, 560, 1300, 170); fillStroke(x, C.cow, 14); cowHead(x, 560, 680, 640, { look: [1, 0], rot: .04, chew: 0 });`],
  }],
  ['ep01-illegal/v2/web/index.html?part=xmas', {
    lady: [900, 1760, `folk17(1, { name: 'l', x: 450, y: 1700, s: 1300, flip: 1, shadow: false }).pose(-1, 'stand').face(-1, 'laugh').draw(x, 1);`],
  }],
  ['ep01-illegal/v3/web/index.html?part=dress', {
    stamp: [1500, 2000, `const a = official('chan', 800, 1950, 1400, -1); a.pose(-1, 'stand', { hands: { L: [-.35, .55], R: [.3, .45] } }).face(-1, 'angry').look(-1, [.7, .1]); holdStamp(a, 330); a.draw(x, 1);`],
  }]];
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  await Promise.all(JOBS.map(async ([page, L]) => { const p = await b.newPage(); p.on('pageerror', e => console.log('page', e.message)); await p.goto('file://' + H + '/' + page); await p.waitForTimeout(1500);
    for (const [n, [w, h, code]] of Object.entries(L)) try { const u = await p.evaluate(`(() => { const c = document.createElement('canvas'); c.width = ${w}; c.height = ${h}; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; ${code}; return c.toDataURL('image/png'); })()`); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(u.split(',')[1], 'base64')); } catch (e) { console.log(n, e.message.slice(0, 200)); } }));
  await b.close(); })();
