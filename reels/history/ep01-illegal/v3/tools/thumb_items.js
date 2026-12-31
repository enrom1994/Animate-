// Thumbnail example B: all four banned things on one table (the owner's idea). node tools/thumb_items.js <out.jpg>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('page', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../web/index.html') + '?part=open'); await p.waitForTimeout(1500);
  const u = await p.evaluate(`(async () => { await document.fonts.load('700 40px Poppins'); const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round';
    const g = c.createRadialGradient(1100, 420, 80, 1100, 420, 1250); g.addColorStop(0, '#ffd98a'); g.addColorStop(.55, '#f0a04a'); g.addColorStop(1, '#b8552e'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    const man = official('thumbman', 1400, 1470, 1270, -1); man.pose(-1, 'stand', { hands: { L: [-.3, .4] } }).face(-1, 'angry').look(-1, [-.75, .5]).grip(-1, 99, 'R', () => [1010, 560], .01); holdStamp(man, 260); man.draw(c, 1);
    const bx = bix({ x: 480, y: 1172, s: 790, flip: 1, autoTurn: false, turn: .4, shadow: false }); bx.pose(-1, 'stand').face(-1, 'scared').look(-1, [.95, -.45]); bx.draw(c, 1);
    c.fillStyle = '#5fb3aa'; c.fillRect(-20, 812, 1960, 110); c.fillStyle = '#2f8f88'; c.fillRect(-20, 922, 1960, 200); c.fillStyle = 'rgba(20,50,60,.25)'; for (let x = 0; x < 1920; x += 160) c.fillRect(x, 922, 80, 200); line(c, -20, 812, 1940, 812, 13); line(c, -20, 922, 1940, 922, 9);
    const Y = 1040, T = [[225, i => { c.scale(1.6, 1.6); ellipse(c, 0, -2, 116, 18); fillStroke(c, '#efe6d6', 7); c.beginPath(); c.arc(84, -82, 36, -1.3, 1.6); c.lineWidth = 24; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#fffaf0'; c.stroke(); cup(c, 0, -14, 88); }], [690, () => breadBag(c, 0, 0, 1.75)], [1165, () => football(c, 0, -122, 126, .3)], [1560, () => wreath(c, 0, -140, 112)]];
    for (const [x, f] of T) { ellipse(c, x + 10, Y + 6, 210, 26); c.fillStyle = 'rgba(20,20,40,.3)'; c.fill(); c.save(); c.translate(x, Y); f(); c.restore(); }
    c.translate(500, 150); c.rotate(-.04); c.font = '700 215px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [w, k] of [[62, INK], [42, '#fff']]) { c.lineWidth = w; c.strokeStyle = k; c.strokeText('ILLEGAL?', 0, 0); } c.fillStyle = '#5b32d6'; c.fillText('ILLEGAL?', 0, 0); return cv.toDataURL('image/jpeg', .93); })()`);
  fs.writeFileSync(process.argv[2], Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
