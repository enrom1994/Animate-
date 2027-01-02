# core/: the shared 2D engine

Every new 2D film loads these files; none copies them. Start a film with `engine/new2d.sh <film_dir> [9:16|16:9]`,
which writes `web/index.html` pointing here and a stub `web/shots.js`. A fix made here reaches every film.
(Films made before 2026-12-19 keep their own copies of the old engine and still render as they are.)

| File | What it holds |
|---|---|
| `lib.js` | canvas size, easing, shapes, text, puffs, bursts, stars, sweat |
| `rig.js` | the stick figure: skeleton, IK, styles, `POSES`, `CYCLES`, `MOODS`, hats, faces |
| `tl.js` | `track`, `actor`, `camera` (follow, shake, punch-in, parallax), `layers`, `cue` |
| `fx.js` | particles and presets (dust, splash, sparks, debris, confetti, smoke, bubbles, drips), water, stream, fire, light shaft, speed lines, motion trail, stamps, counters |
| `sound.py` | the sound library (22 effects and two music beds, made in code) and the mixer |
| `main.js` | the compositor: shots, cuts, whips (left/right/up/down), zoom and flash cuts, captions, title, grade |
| `probe2d.js` | lists faces, limbs, labels and captions per frame for `reels/maps/stick2d/check2d.mjs` |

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
- Automatic: breathing, seeded blinks, talking mouth during `say`, a forward tip when a walk stops, arms kept off the head,
  a contact shadow that shrinks in a jump (none while climbing, swimming or treading; `shadow: false` turns it off), and a smear
  (two faint copies a beat behind) on fast moves (`smear: false` turns it off).
- Looks: `hat`: beanie, cap, hair, hood, headband, long, ponytail (swings), bun, spiky, tophat, helmet (colour `hatCol`).
  `outfit: 'dress'|'skirt'` (colour `dressCol` for the skirt), `pants` (classic legs in that colour), `shoes` (either style).
  Classic arms hang from the edges of the body, never across it; limbs bend in a smooth curve; trait limbs have an ink outline.
  A hat or hair covers the head's outline (it is drawn on top of it); a dress or skirt hides the top of both legs.
- `turn` (or `.turn(t, v)`): 0 faces the camera, .35 three-quarter (default), 1 a full side view with one eye, a nose and the mouth at the front. Walking or running across
  the frame turns the face to the side view by itself and back on stopping (`autoTurn: false` on the actor keeps the typed turn).
- Hands: fist, open (mitten), point and thumb, chosen by the pose (point, wave, cheer, shrug, push, thumbsUp...); override per key
  with `.pose(t, 'carry', { hand: { R: 'open' } })`. **Reactions:** `.emote(t, kind, dur)` pops a symbol by the head:
  `!`, `?`, anger, sweat, love, idea, zzz, stars, sparkle, music, shock. `core_demo/reaction_sheet.jpg` shows them all.
  `core_demo/cast_sheet.jpg` shows every look.

**POSES:** stand, relaxed, handsHips, armsCrossed, cheer, point, pointUp, think, shrug, facepalm, scared, flex, yawn, reachUp,
push, pull, carry, punch, thumbsUp, crouch, jumpCrouch, jumpAir, kneel, sit, sitChair, slump, tired, lieBack, lieFront.
**CYCLES:** walk and run (phased by distance), climb (by height), tread, swim, cheerJump, wave, explain, pound, shiver (by time; `rate` overrides).
**MOODS:** calm, happy, laugh, grin, smirk, proud, sad, cry, angry, shout, shock, scared, tired, sleep, out, determined, crazy, disgust, bored
(numeric, so they blend; `.face(t, 'sad', { set: { tear: 1 } })` adjusts one).
**Hats:** beanie, cap, hair, hood, headband (`hat`, `hatCol`).

### Signature shapes and cast presets

- `scarf: '#ffc21a'`, optional `scarfStripe`: a neck wrap and a tail that streams behind with speed (`vx` from the actor) and hangs with a fringe when still.
- `curl: '#3a2618'`: a springy hair curl that sways with speed and bounces on landings (`vy`).
- `CAST_PRESETS` in `rig.js` holds locked looks for recurring characters: `actor({ name: 'bix', ...CAST_PRESETS.bix, ... })`.
  Recurring characters live in `engine/cast/<name>/` with a `CHARACTER.md` bible.
- Emotes above the head lift clear of a curl, top hat or bun.

## Camera
```js
const cam = camera([[0, { x: 540, y: 1000, z: 1 }], [2, { x: 420, y: 900, z: 1.4 }, 'inout']], { drift: 1 }).hit(1.65, 22);
// in a shot: cam.apply(ctx, t)  -> (x, y) is the world point at the frame centre; hit() shakes on impact
cam.punch(t, .25, .3);                                     // a quick punch-in on a beat
camera([[0, { follow: runner, dx: 120, dy: -300, z: 1.2 }]]); // a key can follow an actor (with an offset)
cam.frame(actor, t, { z: 1.5 })                            // a key that frames an actor's head
layers(ctx, cam, t, [{ depth: .25, draw: farHills }, { depth: .6, draw: trees }, { depth: 1, draw: action }, { depth: 1.5, draw: grass }]);
// parallax: depth < 1 moves slower than the action, > 1 faster (foreground)
```
## Effects (`fx.js`)
Every effect is a function of time, so any frame renders on its own (seekable, deterministic).
`particles(ctx, t, { t0, x, y, ...FX.splash })`, or the presets `FX.dust|splash|sparks|debris|confetti|smoke|bubbles|drips`
(set `n`, `s`, `spread`, `floor`, `rate` to taste). `water(ctx, t, { x0, x1, top, bottom })` returns the surface height at x;
`stream`, `fire`, `shaft`, `speedLines`, `trail(ctx, actor, t)`. `stamp(ctx, t, t0, 'ESCAPED', x, y, col)` and
`counter(ctx, x, y, value, max, col, label)` register their boxes for the 2D check.

## Sound
Write `cue(t, 'splash', gain)` where a sound belongs, then from the film folder:
`node <engine>/tools/render.js cues` (writes `cues.json`) and `python3 <engine>/core/sound.py . --mux silent.mp4 out.mp4`.
`film.json` sets the music (`"music": { "style": "tense"|"playful"|"none", "bpm", "gain", "silence": [[t0, t1]] }`) and beds
(`"beds": [{ "name": "water_loop", "t0", "t1", "gain" }]`). Every cut without a sound within 0.1 s gets one (whip: whoosh,
zoom: swish, flash: boom, cut: hit). The mix is lifted to about -14 LUFS. Effects: whoosh, swish, hit, thud, pop, click,
tick, clank, snap, boom, splash, drip, bubble, water_loop, riser, sting, ding, fail, boing, step, crack, cheer.
## Shots
`SHOTS = [{ start, end, tr: 'cut'|'whip'|'zoom'|'flash', dir: 'left'|'right'|'up'|'down', meta: { stake, kind, change }, draw(ctx, localT, t) }]`.
Optional globals: `WORDS` (captions), `TITLE` (held title card). `cue(t, 'splash')` records a sound cue in `window.CUES`.

## Check the rig
The rig keeps both arms off the head by itself (it flips the elbow or swings the hand round the shoulder); a hand gripped
to a point cannot move, so stage the gripped thing where the arm can reach it without crossing the face.
The 2D check now fails on LIMB-IN-HEAD (an arm through any head) and warns on LIMB-ON-BODY and HEADS-OVERLAP.
`core_demo/` renders the pose sheet (0.5 s), the mood sheet (1.5 s), an acting test (2–14.6 s) and the effects (14.6–25.2 s):
`cd engine/core_demo && node ../tools/render.js stills 0.5,1.5`. Look at both sheets after any change to `rig.js`.

Royals and period clothes (all on any actor): `hat: 'crown'` or `'beret'` (a soft medieval cap with a feather), `robe: '#7a1f3a'` (a cape with a fur hem and collar;
`fur: false` for plain cloth), `chain: true` (a gold chain of office), `beard: '#8a5a34'`, `stache: '#4a3a34'` (drawn as part of the face, so it follows every look; never draw one in `wear`), `faceDy: .08` (the face sits lower under a brim). A king in a story is a figure who acts, never a floating crown.

Re-rendering one shot: re-render the shot after it too. Shot times are rounded to frames, so a shot's first frame can still show the one before it
(history ep. 1 kept one frame of an old scene at two joins this way, 2026-12-25).

## warmth.js: colour lives only where there is warmth
`warmth(ctx, t, { pools: [{ x, y, r, ry }], keep, dim, mul, bands, draw(g) })` draws the scene once in colour and once in cold blue; hard-edged, wobbling pools show the colour. Draw frost, breath and anything that keeps its own colour after the call. Also `rimmed`, `silhouette`, `frostFern`, `hearthFlame`.
On an actor: `wear` / `wearBack(ctx, x, y, r, fl)` for a film's own headwear, `frost: 0..1`, `only: 'scarf'` to redraw just the scarf and frost over a recoloured figure.
Cold acting: `A.shiver(t0, t1, amt = 1, ramp = .5)` shakes the body and head in bursts and makes the teeth chatter; `elbow: { L: 1 | -1, R }` holds an arm's bend so it never flips while it shakes.

## Shorter steps, and films in parts
- `A.pose(t, 'walk', { stride: .5 })` takes steps half as long with no foot slide (someone cold, tired or creeping).
- A long film can be built in parts, each with its own clock: `PART=<name>` makes `render.js` and `check2d.mjs` open `web/index.html?part=<name>`,
  and segments go to `seg/<name>/`. See `reels/history/ep02-winter/web/index.html`.
- `outfit: 'dress', gown: .42` makes a floor-length gown; `pattern: (ctx, s, w, top, bot) => {}` prints cloth on any classic body or dress.

## ink.js: one light in a dark room (30 December 2026)
A light can also be a shape, `{ poly: [[x, y], ...], col, k, soft }` (a window, a door, a shaft), and `over(ctx)` draws on top of the light what must stay bright (the scarf with `only: 'scarf'`, printed ink). In daylight use a pale `dark` and `hatch` .10-.15.

Load after `fx.js`. `lit()` draws a scene and lets chosen lamps decide what is seen, with pen hatching in the dark parts; `inked()` shades one figure on the side away from the lamp and gives it a
warm edge on the other; `beam()` is the dusty cone under a lamp. Give every `inked()` figure a `box`, or the render is slow. Three depths per wide shot: dark people close to the lens (`tint`), the action in the light, a dim crowd behind.
Example: `reels/history/ep01-illegal/v3/web/look.js`.

## Body shapes (2 January 2027)
`build: { hip, torso, leg: [a, b], arm: [a, b], headR, headOff, w, sh: [near, far] }` on a classic actor changes its proportions (units = `s`), so one rig makes a giant or a barrel of a man
at the same line weight. `w` is the body's width. `whiskers: '#eee'` draws bushy side whiskers, `patch: '#221c22'` an eye patch; both belong to the face code. Example: Long Tom and One-Eyed George in `reels/history/ep03-sewer/web/base.js`.

`mask: (ctx, x, y, r, flip) => {}` on an actor draws over the face (a scarf pulled up over the nose); `wear` draws under it (hats, beards).

`FX.splash`, `FX.dust` and the others are functions: call `FX.splash(ctx, t, x, y, t0, size, colour)`. Spreading one into `particles({...FX.splash})` draws nothing and gives no error.
