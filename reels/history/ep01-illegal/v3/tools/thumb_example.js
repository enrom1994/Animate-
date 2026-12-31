// The thumbnail example for ChatGPT, drawn from the film's own first shot: no customers, no place name, the cup below his face. node tools/thumb_example.js <out.jpg>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('page', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../web/index.html') + '?part=open'); await p.waitForTimeout(1500);
  const u = await p.evaluate(`(async () => { await document.fonts.load('700 40px Poppins');
    const room = cafeRoom; window.cafeRoom = (c, t, o) => room(c, t, { ...o, people: [], year: 0 });
    window.cupToLips = (c, h) => { cup(c, h.R[0] - 34, h.R[1] + 10, 42); ellipse(c, h.R[0] + 6, h.R[1] - 8, 17, 14, .3); c.fillStyle = INK; c.fill(); };
    hero1.pose(-.9, 'stand', { hands: { R: [.5, -.12], L: [.3, .5] } }).face(1.85, 'scared').look(1.85, [.95, -.55]);
    renderFrame(60); const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d'), im = new Image(); im.src = grab(1); await im.decode();
    const z = 1.16; x.drawImage(im, -90, -8, 1920 * z, 1080 * z);
    x.translate(505, 965); x.rotate(-.05); x.font = '700 215px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    for (const [w, k] of [[62, INK], [42, '#fff']]) { x.lineWidth = w; x.strokeStyle = k; x.strokeText('ILLEGAL?', 0, 0); } x.fillStyle = '#5b32d6'; x.fillText('ILLEGAL?', 0, 0); return c.toDataURL('image/jpeg', .93); })()`);
  fs.writeFileSync(process.argv[2], Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
