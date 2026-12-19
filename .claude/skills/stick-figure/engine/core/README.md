# core/: the shared 2D engine

Every new 2D film loads these files; none copies them. Start a film with `engine/new2d.sh <film_dir> [9:16|16:9]`,
which writes `web/index.html` pointing here and a stub `web/shots.js`. A fix made here reaches every film.
(Films made before 2026-12-19 keep their own copies of the old engine and still render as they are.)

| File | What it holds |
|---|---|
| `lib.js` | canvas size, easing, shapes, text, puffs, bursts, stars, sweat |
| `rig.js` | the stick figure: skeleton, IK, styles, `POSES`, `CYCLES`, `MOODS`, hats, faces |
| `tl.js` | `track`, `actor`, `camera`, `cue` |
| `main.js` | the compositor: shots, cuts, whips (left/right/up/down), captions, title, grade |
| `probe2d.js` | lists faces, labels and captions per frame for `reels/maps/stick2d/check2d.mjs` |

## Actors
```js
const dez = actor({ name: 'dez', style: 'classic', s: 560, x: -250, y: FLOOR, cols: ['#4fa84a', '#4fa84a'], hat: 'beanie', hatCol: '#f07a1e' });
dez.pose(2, 'walk').move(2, 3.6, 520, null, 'out')      // walk in; feet phased by distance (no sliding)
   .pose(3.6, 'stand', { blend: .3 })                     // blend into a pose over 0.3 s
   .pose(3.95, 'wave').face(3.9, 'happy').say(4.1, 4.9)   // wave, smile, talk
   .jump(6, 6.6, 760, 260)                                // crouch, leap 260 px high, land with a squash
   .grip(8, 10, 'R', t => [x, y])                         // the right hand holds a world point (a wheel, a rung)
   .flip(7, -1).look(7, [.6, 0]).turn(7, -.3).alpha(9, 0) // face left, glance, turn the face, fade out
// in a shot:  dez.draw(ctx, t)
```
- `style`: `'classic'` (big white head, bean torso in `cols`, ink limbs) or `'trait'` (one colour `col`, small head).
- `s`: pixels per body unit (a classic figure is about 0.95 s tall).
- Pose overrides per key: `.pose(t, 'point', { hands: { R: [.9, -.2] }, lean: .1 })` (hands from the shoulder in arm lengths, feet from the hip in leg lengths).
- `blend` is the transition time into the key; arms overshoot slightly (`arms: 'back'|'soft'|'inout'`), the head arrives 0.06 s later.
- Automatic: breathing, seeded blinks, talking mouth during `say`, a forward tip when a walk stops, hands kept out of the head.

**POSES:** stand, relaxed, handsHips, armsCrossed, cheer, point, pointUp, think, shrug, facepalm, scared, flex, yawn, reachUp,
push, pull, carry, punch, crouch, jumpCrouch, jumpAir, kneel, sit, sitChair, slump, tired, lieBack, lieFront.
**CYCLES:** walk and run (phased by distance), climb (by height), tread, swim, cheerJump, wave, explain, pound, shiver (by time; `rate` overrides).
**MOODS:** calm, happy, laugh, grin, smirk, proud, sad, cry, angry, shout, shock, scared, tired, sleep, out, determined, crazy, disgust, bored
(numeric, so they blend; `.face(t, 'sad', { set: { tear: 1 } })` adjusts one).
**Hats:** beanie, cap, hair, hood, headband (`hat`, `hatCol`).

## Camera
```js
const cam = camera([[0, { x: 540, y: 1000, z: 1 }], [2, { x: 420, y: 900, z: 1.4 }, 'inout']], { drift: 1 }).hit(1.65, 22);
// in a shot: cam.apply(ctx, t)  -> (x, y) is the world point at the frame centre; hit() shakes on impact
```
## Shots
`SHOTS = [{ start, end, tr: 'cut'|'whip', dir: 'left'|'right'|'up'|'down', meta: { stake, kind, change }, draw(ctx, localT, t) }]`.
Optional globals: `WORDS` (captions), `TITLE` (held title card). `cue(t, 'splash')` records a sound cue in `window.CUES`.

## Check the rig
`core_demo/` renders the pose sheet (0.5 s), the mood sheet (1.5 s) and an acting test (2–14.6 s):
`cd engine/core_demo && node ../tools/render.js stills 0.5,1.5`. Look at both sheets after any change to `rig.js`.
