// ---------- comedy ep. 1: Knock knock (Dez, Max) ----------
// idle life: everyone breathes and sways a little, so no frame is ever frozen
const C = (base, extra) => { const o = Object.assign({}, base, extra); const tt = window.__T || 0, ph = (o.x || 0) * .013; if (o.bob == null) o.bob = Math.sin(tt * 2.6 + ph) * .008; if (o.headTilt == null) o.headTilt = Math.sin(tt * 1.7 + ph) * .035; if (o.lean == null) o.lean = Math.sin(tt * 1.3 + ph) * .012; return o; };
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9) => ({ L: [.3 - Math.sin(t * sp) * .35, -.2], R: [.3 + Math.sin(t * sp) * .35, -.2] });
const handheld = (t, a = 1) => ({ x: Math.sin(t * 1.3) * 6 * a + Math.sin(t * 3.1) * 2 * a, y: Math.cos(t * 1.1) * 5 * a, r: Math.sin(t * .9) * .004 * a });
// every knock jolts the camera (the door is right there); the handheld drift never stops
const ALL_KNOCKS = () => KNOCK1.concat(KNOCK_OUT, KNOCK_END);
function jolt(t) { let j = 0; for (const a of ALL_KNOCKS()) { const d = t - a; if (d >= 0 && d < .25) j += Math.sin(d * 70) * Math.exp(-d * 14); } return j; }
const cam = (x, y, z, t, a = 1, r = 0) => { const h = handheld(t, a * 2.4); const j = jolt(t); return { x: x + h.x + j * 24, y: y + h.y + j * 9, z: z * (1 + Math.abs(j) * .02), r: r + h.r }; };
const TITLE = "Checking if anyone's home";

const DEZ = { cols: ['#4fa84a', '#4fa84a'], hat: 'beanie', hatCol: '#f07a1e', belt: false, s: 600 };
const MAX = { cols: ['#7a4fc0', '#7a4fc0'], hat: 'hair', hatCol: '#3a2a24', glasses: true, belt: false, s: 600 };
// mouth open amount for a speaker at film time t (from the word timings)
function talk(who, t) {
  const w = WORDS.find(w => w.who === who && t >= w.s - .03 && t <= w.e + .02); if (!w) return 0;
  return .35 + .65 * Math.abs(Math.sin((t - w.s) * 19 + w.s * 7));
}
const speaking = (who, t) => talk(who, t) > 0;
const blinkAt = (t, at) => clamp(1 - Math.abs(t - at) / .09);
// a fist knocking: knock times -> fist offset 0..1 (1 = touching the door)
function knockK(t, times) { let k = 0; for (const a of times) { const d = t - a; if (d > -.12 && d < .14) k = Math.max(k, d < 0 ? 1 + d / .12 : 1 - d / .14); } return clamp(k); }
const KNOCK1 = [0.05, 0.3, 0.55, 1.15, 1.4];
const KNOCK_OUT = [9.45, 9.7, 9.95];
const KNOCK_END = [18.75, 19.0, 19.25];

const SHOTS = [];
const DX = 345;   // Dez's spot beside the door, inside
const REACH = (DOOR.x - DOOR.w / 2 + 6 - DX) / 600;   // fist on the door's edge, in body units
// Dez at the door knocking (inside); arm R reaches the door edge
function dezKnocking(ctx, t, times, o = {}) {
  const k = knockK(t, times);
  const reach = [lerp(REACH - .1, REACH, k), -.5];
  drawStick(ctx, C(DEZ, Object.assign({ x: DX, y: FLOOR, lean: -.03 * k,
    arms: { L: [.25, -.2], R: { ik: reach, bend: -1 } },
    face: { eyes: 'half', turn: o.turn ?? .55, look: [o.look ?? .8, 0], mouth: o.mouth || 'flat', browUp: o.browUp || 0 } }, o.extra || {})));
  return k;
}

// 1. frame 0: Dez knocks on his own front door from the inside; Max walks in
SHOTS.push({ start: 0, end: 2.45, tr: 'cut', meta: { stake: true }, draw(ctx, lt, t) {
  drawHallway(ctx, cam(lerp(520, 425, easeOut(clamp(lt / 1.2))), 1000, lerp(1.62, 1.27, easeOut(clamp(lt / 1.2))) + lt * .015, t), t);
  const mx = lerp(-200, 118, easeOut(clamp(lt / .95)));
  const walking = lt < .95;
  drawStick(ctx, C(MAX, { x: mx, y: FLOOR, legs: walking ? walkLegs(t, 11, .5) : { L: [.12, -.05], R: [.12, -.05] }, bob: walking ? -Math.abs(Math.sin(t * 11)) * .012 : 0,
    arms: walking ? walkArms(t, 11) : { L: [.3, -.15], R: [.3, -.15] },
    face: { eyes: 'normal', turn: .4, look: [.7, 0], mouth: speaking('max', t) ? 'talk' : 'flat', open: talk('max', t), browUp: lt > 1.0 ? .5 : 0 } }));
  const k = dezKnocking(ctx, t, KNOCK1, { turn: lt > 1.9 ? -.3 : .55, look: lt > 1.9 ? -.8 : .8 });
  knockFx(ctx, DOOR.x - DOOR.w / 2 + 6, 1080, KNOCK1.map(a => (t - a) / .3).find(v => v > 0 && v < 1) || 0, -1);
} });
// 2. Dez, calm: "Checking if anyone's home."
SHOTS.push({ start: 2.45, end: 4.42, tr: 'cut', meta: {}, draw(ctx, lt, t) {
  drawHallway(ctx, cam(DX + 90, 985, lerp(2.1, 2.3, lt / 1.97), t, .6), t);
  drawStick(ctx, C(DEZ, { x: DX, y: FLOOR, arms: { L: [.25, -.2], R: { ik: [REACH, -.5], bend: -1 } }, headTilt: Math.sin(lt * 2) * .03,
    face: { eyes: 'half', turn: lerp(-.1, 0, clamp(lt * 3)), look: [0, 0], mouth: speaking('dez', t) ? 'talk' : 'smirk', open: talk('dez', t) } }));
} });
// 3. Max, flat: "You're home."
SHOTS.push({ start: 4.42, end: 5.95, tr: 'cut', meta: {}, draw(ctx, lt, t) {
  drawHallway(ctx, cam(158, 985, lerp(2.2, 2.4, lt / 1.5), t, .5), t);
  drawStick(ctx, C(MAX, { x: 118, y: FLOOR, arms: { L: [.15, -.1], R: [.15, -.1] },
    face: { eyes: 'normal', blink: blinkAt(lt, 1.15), turn: .3, look: [.6, 0], mouth: speaking('max', t) ? 'talk' : 'flat', open: talk('max', t), browAng: -.25 } }));
} });
// 4. Dez, slow blink, then the first punch: "Then why is nobody answering?"
SHOTS.push({ start: 5.95, end: 7.95, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  const z = lerp(2.55, 2.7, lt / 1.6) + (lt > 1.65 ? easeOut(clamp((lt - 1.65) / .15)) * .35 : 0);
  drawHallway(ctx, cam(DX + 40, 975, z, t, .5, -.035), t);
  const bl = lt < .45 ? Math.sin(clamp(lt / .45) * Math.PI) : 0;
  const up = clamp((lt - .5) / .3);
  drawStick(ctx, C(DEZ, { x: DX, y: FLOOR, arms: { L: { ik: [lerp(-.2, -.3, up), lerp(-.35, -.55, up)], bend: 1 }, R: { ik: [REACH, -.5], bend: -1 } }, headTilt: -.06 * up,
    face: { eyes: 'half', blink: bl, turn: lerp(0, .25, up), look: [lerp(0, .7, up), -.2 * up], mouth: speaking('dez', t) ? 'talk' : 'flat', open: talk('dez', t), browUp: up * 1.2 } }));
} });
// 5. he goes out the door, shuts it, and knocks from outside
SHOTS.push({ start: 7.95, end: 10.12, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  const open = lt < .35 ? ease(lt / .35) : lt < 1.0 ? 1 : 1 - ease(clamp((lt - 1.0) / .25));
  const dx = lt < .3 ? DX : lerp(DX, DOOR.x + 40, ease(clamp((lt - .3) / .65)));
  const shakeD = KNOCK_OUT.reduce((a, k) => a + (t >= k && t < k + .12 ? Math.sin((t - k) * 90) * 6 : 0), 0);
  const c = cam(455, 1000, 1.22, t, .7);
  const walking = lt > .3 && lt < .95;
  const dezO = C(DEZ, { x: dx, y: FLOOR, legs: walking ? walkLegs(t, 10, .45) : { L: [.12, -.05], R: [.12, -.05] }, arms: lt < .35 ? { L: [.25, -.2], R: { ik: [.33, -.55], bend: -1 } } : walkArms(t, 10),
    face: { eyes: 'half', turn: .6, look: [.8, 0], mouth: 'smile' } });
  const behind = dx > DOOR.x - DOOR.w / 2 + 60 ? () => drawStick(ctx, dezO) : null;
  ctx.save(); ctx.translate(0, 0);
  drawHallway(ctx, { x: c.x - shakeD * 0, y: c.y, z: c.z, r: c.r }, t, { open, behind });
  ctx.restore();
  if (!behind) drawStick(ctx, dezO);
  if (shakeD) { applyCam(ctx, c, 1); ctx.save(); ctx.translate(shakeD, 0); doorLeaf(ctx, DOOR.x - DOOR.w / 2, FLOOR - DOOR.h, DOOR.w, DOOR.h, 0, 'in'); ctx.restore(); }
  applyCam(ctx, c, 1);
  knockFx(ctx, DOOR.x, 1010, KNOCK_OUT.map(a => (t - a) / .3).find(v => v > 0 && v < 1) || 0, 1);
  knockFx(ctx, DOOR.x, 1010, KNOCK_OUT.map(a => (t - a) / .3).find(v => v > 0 && v < 1) || 0, -1);
  const look = lt > 1.2 ? (lt > 1.9 ? -.2 : .8) : .6;
  drawStick(ctx, C(MAX, { x: 118, y: FLOOR, arms: lt > 1.9 ? { L: { ik: [-.2, -.42], bend: 1 }, R: { ik: [.2, -.42], bend: -1 } } : { L: [.15, -.1], R: [.15, -.1] },
    face: { eyes: lt > 1.25 && lt < 1.9 ? 'wide' : 'normal', turn: lt > 1.9 ? 0 : .45, look: [look, 0], mouth: lt > 1.9 ? 'flat' : 'o', browAng: lt > 1.9 ? -.3 : 0 } }));
} });
// 6. outside: Max opens; Dez, delighted: "Oh, hi! Is Dez home?"
SHOTS.push({ start: 10.12, end: 13.62, tr: 'cut', meta: {}, draw(ctx, lt, t) {
  const open = ease(clamp(lt / .25));
  const z = lerp(1.25, 1.5, ease(lt / 3.5)) + (t > 12.3 ? easeOut(clamp((t - 12.3) / .2)) * .14 : 0);
  const c = cam(lerp(600, 540, ease(lt / 3.5)), 1000, z, t, .9);
  const maxO = C(MAX, { x: DOOR.x + 30, y: FLOOR, arms: { L: { ik: [-.27, -.52], bend: 1 }, R: [.15, -.1] },
    face: { eyes: 'normal', turn: -.4, look: [-.7, 0], mouth: speaking('max', t) ? 'talk' : 'flat', open: talk('max', t), browAng: -.2 } });
  drawPorch(ctx, c, t, { open, behind: () => drawStick(ctx, maxO) });
  applyCam(ctx, c, 1);
  const wave = t > 11.05 && t < 12.3;
  drawStick(ctx, C(DEZ, { x: 390, y: FLOOR + 30, arms: { L: [.25, -.2], R: wave ? { ik: [.28 + Math.sin(t * 16) * .05, -.98], bend: -1 } : [.3, -.15] }, bob: -Math.abs(Math.sin(t * (wave ? 8 : 5))) * (wave ? .012 : .02), lean: Math.sin(t * 5) * .03,
    face: { eyes: t > 11.05 && t < 12.2 ? 'happy' : 'half', turn: .45, look: [.8, 0], mouth: speaking('dez', t) ? 'talk' : 'grin', open: talk('dez', t), browUp: .6 } }));
} });
// 7. Max, a long flat stare: "No."
SHOTS.push({ start: 13.62, end: 15.0, tr: 'cut', meta: {}, draw(ctx, lt, t) {
  const c = cam(DOOR.x + 30, 975, lerp(2.3, 2.5, lt / 1.4), t, .4);
  const maxO = C(MAX, { x: DOOR.x + 30, y: FLOOR, arms: { L: { ik: [-.27, -.52], bend: 1 }, R: [.15, -.1] },
    face: { eyes: 'normal', blink: blinkAt(lt, .35), turn: -.15, look: [-.4, 0], mouth: speaking('max', t) ? 'talk' : 'flat', open: talk('max', t), browAng: -.3 } });
  drawPorch(ctx, c, t, { open: 1, behind: () => drawStick(ctx, maxO) });
} });
// 8. Dez, the second punch: "Cool. Tell him I stopped by." and he strolls off
SHOTS.push({ start: 15.0, end: 17.95, tr: 'cut', meta: {}, draw(ctx, lt, t) {
  const c = cam(470, 990, lerp(1.75, 1.85, lt / 2.9), t, .6);
  drawPorch(ctx, c, t, { open: 1, behind: () => drawStick(ctx, C(MAX, { x: DOOR.x + 30, y: FLOOR, face: { eyes: 'normal', turn: -.4, look: [-.8, 0], mouth: 'flat', browAng: -.3 } })) });
  applyCam(ctx, c, 1);
  const leave = clamp((t - 17.3) / .65);
  const x = lerp(390, 60, ease(leave));
  const gun = t > 15.0 && t < 16.0;
  drawStick(ctx, C(DEZ, { x, y: FLOOR + 30, flip: leave > 0 ? -1 : 1, legs: leave > 0 ? walkLegs(t, 9, .45) : { L: [.12, -.05], R: [.12, -.05] },
    arms: leave > 0 ? walkArms(t, 9) : gun ? { L: [.25, -.2], R: { ik: [.2, -.74 - Math.max(0, Math.sin((t - 15.3) * 20)) * .04], bend: -1 } } : { L: [.25, -.2], R: [.3, -.15] },
    face: { eyes: 'half', turn: leave > 0 ? .3 : .2, look: [.5, 0], mouth: speaking('dez', t) ? 'talk' : 'smile', open: talk('dez', t), browUp: .4 } }));
} });
// 9. inside: Max shuts the door, turns... and Dez is knocking on it again (loops to frame 0)
SHOTS.push({ start: 17.95, end: 19.6, tr: 'cut', meta: { change: true }, draw(ctx, lt, t) {
  const open = 1 - ease(clamp(lt / .3));
  const c = cam(600, 1000, lerp(1.3, 1.22, ease(lt / 1.65)), t, .6);
  drawHallway(ctx, c, t, { open });
  applyCam(ctx, c, 1);
  const turned = lt > .45;
  drawStick(ctx, C(MAX, { x: lerp(DOOR.x + 10, 900, ease(clamp((lt - .3) / .4))), y: FLOOR, flip: 1, legs: lt > .3 && lt < .7 ? walkLegs(t, 11, .45) : undefined,
    arms: lt < .3 ? { L: [.25, -.2], R: { ik: [.3, -.55], bend: -1 } } : { L: [.15, -.1], R: [.15, -.1] },
    face: { eyes: lt > .85 ? 'wide' : 'normal', turn: turned ? -.55 : .5, look: [turned ? -.9 : .8, 0], mouth: lt > .85 ? 'o' : 'flat', browUp: lt > .85 ? 1.2 : 0 } }));
  if (lt > .55) dezKnocking(ctx, t, KNOCK_END, { turn: .55, look: .8 });
  applyCam(ctx, c, 1);
  knockFx(ctx, DOOR.x - DOOR.w / 2 + 6, 1080, KNOCK_END.map(a => (t - a) / .3).find(v => v > 0 && v < 1) || 0, -1);
} });

// sound cues: [time, kind, gain]
const CUES = [
  [0.05, 'knock', 1.0], [0.3, 'knock', 0.9], [0.55, 'knock', 1.0], [1.15, 'knock', 0.8], [1.4, 'knock', 0.85],
  [0.0, 'steps', 0.5],
  [6.0, 'blink', 0.6], [7.8, 'sting', 0.8],
  [7.95, 'latch', 0.9], [8.05, 'creak', 0.7], [8.3, 'steps', 0.45], [8.95, 'slam', 0.8],
  [9.45, 'knock', 1.0], [9.7, 'knock', 0.95], [9.95, 'knock', 1.0],
  [10.12, 'creak', 0.7], [11.08, 'pop', 0.5], [12.3, 'whooshS', 0.35],
  [14.2, 'boing', 0.25], [17.6, 'sting', 0.8], [17.3, 'steps', 0.5],
  [17.95, 'slam', 0.7], [18.85, 'boing', 0.5],
  [18.75, 'knock', 1.0], [19.0, 'knock', 0.9], [19.25, 'knock', 1.0],
];
