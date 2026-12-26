// thumbnail examples for the owner's ChatGPT version. 0 s = THEIR HEATER, 1 s = 6 PEOPLE. 1 BED.
const SHOTS = [];
function big(ctx, str, x, y, size, col, al = 'left') { ctx.save(); ctx.font = `700 ${size}px Poppins`; ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = size * .2; ctx.strokeStyle = '#140d18'; ctx.strokeText(str, x, y); ctx.fillStyle = col; ctx.fillText(str, x, y); ctx.restore(); }
function room(ctx) { const g = ctx.createLinearGradient(0, 0, 1920, 0); g.addColorStop(0, '#16315e'); g.addColorStop(.36, '#2f5f9c'); g.addColorStop(.52, '#d9822f'); g.addColorStop(1, '#ffb347'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); ctx.save(); ctx.globalAlpha = .25; brush(ctx, 0, 0, 1920, 1080, 70, 5, '#1b1020', .6, 8); ctx.restore();
  for (const [x, y, l, a] of [[-10, 1080, 420, -.9], [-10, 700, 360, -.2], [300, 1100, 300, -1.3]]) frostFern(ctx, x, y, l, a, 1); }
function breath(ctx, x, y) { for (const [a, b, r, q] of [[0, 0, 60, .95], [-90, -14, 84, .85], [-200, 6, 104, .7], [-70, 60, 58, .8], [-170, 84, 70, .6]]) puff(ctx, x + a, y + b, r, q, '#fff3df'); }
SHOTS.push({ start: 0, end: 1, tr: 'cut', meta: {}, draw(ctx) { room(ctx);
  rrect(ctx, 1500, 520, 900, 900, 260); fillStroke(ctx, C.cow, 16); cowHead(ctx, 1370, 560, 960, { look: [-1, -.05], rot: -.05, chew: 0, light: 1 });
  bust(ctx, 'bix', 560, 800, 450, { mood: 'scared', turn: .55, look: [1, -.1], chatter: 1, set: { eye: 1.25 } });
  ctx.save(); ctx.lineCap = 'round'; for (const [w, c] of [[132, INK], [104, '#ffc21a']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(400, 1035); ctx.quadraticCurveTo(560, 1100, 720, 1035); ctx.stroke(); } ctx.restore();
  breath(ctx, 980, 930); big(ctx, 'THEIR', 60, 175, 170, '#ffffff'); big(ctx, 'HEATER', 60, 355, 205, '#ffd21f'); } });
SHOTS.push({ start: 1, end: 2, tr: 'cut', meta: {}, draw(ctx) { room(ctx); const Y = 790;
  rrect(ctx, 1560, 600, 900, 900, 220); fillStroke(ctx, C.cow, 14); cowHead(ctx, 1590, 640, 640, { look: [-1, 0], rot: -.05, chew: 0 });
  rrect(ctx, -60, 500, 1330, 700, 40); fillStroke(ctx, '#5b3a26', 12);
  [['grandpa', 150, 225], ['jeanne', 585, 175], ['luc', 765, 195], ['mother', 385, 220], ['father', 965, 240], ['bix', 1170, 240]].forEach(([w, x, d], i) => bust(ctx, w, x, Y - d * .42, d, { mood: i === 5 ? 'shock' : 'scared', turn: i === 5 ? .7 : .1, look: [1, .1], chatter: i < 5 ? 1 : 0, set: { eye: 1.15 } }));
  const cols = ['#b8452f', '#2f7a72', '#e0a63a', '#4a5f9a', '#7a3b5a', '#d96b3a']; for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = cols[(i * 2 + j * 3) % 6]; ctx.fillRect(-40 + i * 152, Y + j * 160, 152, 160); } ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.strokeRect(-60, Y, 1386, 400); ctx.fillStyle = '#f3e6cc'; ctx.fillRect(-60, Y - 6, 1386, 40); ctx.lineWidth = 10; ctx.strokeRect(-60, Y - 6, 1386, 40);
  big(ctx, '6 PEOPLE.', 60, 210, 200, '#ffffff'); big(ctx, '1 BED.', 60, 410, 210, '#ffd21f'); } });
