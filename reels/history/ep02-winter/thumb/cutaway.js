// Winter thumbnail example D: the farmhouse cut open in the storm, six in one bed, the cow as the heater. node thumb/cutaway.js <out.jpg>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); p.on('pageerror', e => console.log('page', e.message));
  await p.goto('file://' + path.resolve(__dirname, 'web/index.html')); await p.waitForTimeout(1500);
  const u = await p.evaluate(`(async () => { await document.fonts.load('700 40px Poppins'); const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; const R = rng(4);
    let g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#0b1a3c'); g.addColorStop(1, '#3c74b4'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 90; i++) { const x = R() * 2100 - 100, y = R() * 900, l = 60 + R() * 150; line(c, x, y, x + l, y + l * .28, 3 + R() * 5, 'rgba(225,242,255,' + (.25 + R() * .4) + ')'); }
    const inside = () => { c.beginPath(); c.moveTo(190, 830); c.lineTo(190, 330); c.lineTo(960, 84); c.lineTo(1750, 330); c.lineTo(1750, 830); c.closePath(); };
    inside(); c.save(); c.clip(); g = c.createRadialGradient(1330, 560, 60, 1100, 560, 1000); g.addColorStop(0, '#ffcf66'); g.addColorStop(.5, '#ec8a35'); g.addColorStop(1, '#8a3b22'); c.fillStyle = g; c.fillRect(0, 0, 1920, 900); for (const y of [330]) line(c, 190, y, 1750, y, 26, '#5b3219'); for (const x of [560, 960, 1360]) line(c, x, 330, 960 + (x - 960) * .1, 90, 16, '#5b3219');
    rrect(c, 1500, 560, 700, 500, 170); fillStroke(c, C.cow, 15); 
    rrect(c, 222, 470, 60, 400, 16); fillStroke(c, '#6b3d22', 12); rrect(c, 250, 520, 880, 240, 30); fillStroke(c, '#7b4728', 12);
    [['jeanne', 652, 140], ['luc', 782, 148], ['grandpa', 345, 170], ['mother', 498, 168], ['father', 918, 180], ['bix', 1085, 210]].forEach(([w, x, d], i) => bust(c, w, x, 640 - d * .42, d, { mood: i === 5 ? 'shock' : ['scared', 'scared', 'scared', 'scared', 'scared'][i], turn: i === 5 ? .7 : .15, look: [1, .05], chatter: i < 5 ? 1 : 0, set: { eye: 1.3 } }));
    for (const [w, k] of [[58, INK], [38, '#ffc21a']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(1022, 662); c.quadraticCurveTo(1085, 690, 1148, 662); c.stroke(); }
    const cols = ['#c8432f', '#2f8f86', '#e6a93a', '#4a62b0', '#8a3f66', '#e0703a']; for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = cols[(i * 2 + j * 3) % 6]; c.fillRect(262 + i * 116, 672 + j * 90, 116, 90); } c.lineWidth = 12; c.strokeStyle = INK; c.strokeRect(262, 672, 928, 200); c.fillStyle = '#f7ead0'; c.fillRect(256, 662, 940, 36); c.lineWidth = 9; c.strokeRect(256, 662, 940, 36);
    cowHead(c, 1470, 560, 430, { look: [-1, .05], rot: -.05, chew: 0, light: 1 });
    for (const [x, y, r, a] of [[1225, 640, 26, .95], [1195, 606, 34, .8]]) puff(c, x, y, r, a, '#fff6e6');
    c.restore(); inside(); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); inside(); c.lineWidth = 14; c.strokeStyle = '#b9a58c'; c.stroke();
    c.beginPath(); c.moveTo(70, 372); c.lineTo(960, 84); c.lineTo(1870, 372); c.lineTo(1870, 320); c.quadraticCurveTo(1500, 120, 960, -12); c.quadraticCurveTo(430, 120, 70, 320); c.closePath(); fillStroke(c, '#f2faff', 14);
    for (let x = 110; x < 1860; x += 74) { const q = x < 960 ? 372 - (x - 70) * .3236 : 84 + (x - 960) * .3165, l = 34 + R() * 56; if (q < 130) continue; c.beginPath(); c.moveTo(x - 17, q); c.lineTo(x + 17, q); c.lineTo(x, q + l); c.closePath(); fillStroke(c, '#cfeaff', 7); }
    c.beginPath(); c.moveTo(-20, 860); c.quadraticCurveTo(300, 800, 700, 836); c.quadraticCurveTo(1300, 870, 1940, 810); c.lineTo(1940, 1100); c.lineTo(-20, 1100); c.closePath(); fillStroke(c, '#e9f6ff', 13);
    for (const [w, k] of [[46, INK], [26, '#ef3b2d']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(1120, 985); c.quadraticCurveTo(1370, 1010, 1440, 860); c.stroke(); c.beginPath(); c.moveTo(1375, 888); c.lineTo(1447, 832); c.lineTo(1490, 912); c.stroke(); }
    c.translate(640, 960); c.rotate(-.03); c.font = '700 210px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [w, k] of [[46, INK]]) { c.lineWidth = w; c.strokeStyle = k; c.strokeText('HEATER?', 0, 0); } c.fillStyle = '#ffd21f'; c.fillText('HEATER?', 0, 0); return cv.toDataURL('image/jpeg', .93); })()`);
  fs.writeFileSync(process.argv[2], Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
