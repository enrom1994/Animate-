# The stick-figure look: rules

Made in code only: three.js sets, our own characters (`stickman.js`), a painterly filter on the world, crisp characters on top. No AI images.

## Camera (from the reference ad, measured frame by frame)
The camera is never still, and the framing changes every 0.7–1.5 s. Every Short uses `camera.js`; a shot that is one slow glide
between two positions is a fault.

- **A new framing on every key word.** Within a shot, `move()` beats tied to word times (`Wd()`): wide → medium → close-up, often
  as a `snap` punch-in (0.2–0.25 s, slight overshoot) on the word that matters.
- **Mix the angles.** In every 20 s, use at least one of each: a low hero angle (`orbit` with elevation below 0), an `overhead`
  (straight down, with a slow spin), a tilted horizon (roll 0.08–0.2), a tilt-up or tilt-down reveal, and an orbit round the speaker.
- **Whip pans between set-ups:** list the shot in `WHIP` in the film; the camera swings 0.75 rad out of one shot and into the next
  over 0.16 s, with heavy motion blur. About one cut in three.
- **A shake on every impact** (`shake`): stamps, a barrier landing, the ice cracking.
- **Handheld drift under everything** (`handheld`); a third of it on aerials, more at water level.
- **Motion blur** comes from the camera's own movement: gentle and capped on normal moves, full on whips.
- **Close-up distances for a 9:16 frame** (the width is the limit): a face close-up is about 1.9 m from the head at fov 42, an
  extreme close-up about 1.45 m. Closer than that and only the eyes fit.
- Labels that point at something are shown only while it is in front of the camera (`scr()` returns an in-front flag).

## Acting (`acting.js`)
A character on screen is never frozen. Every rig in a shot goes through `act()`, never a bare `pose()`.

- **A gesture on every key word the character reacts to.** Beats are tied to word times: point at what's named, present ("these
  are..."), shrug on a question, shock or head-grab on a surprise, a fist on the stressed number, reach, stop, wave, cheer, sad, cold.
  Each blends in over about 0.22 s with a little overshoot.
- **The life layer runs under everything:** breathing, a weight shift, a drifting head, small arm sway, a blink about every 3 s.
  Use `energy` 1.2–1.5 for the presenter's big moments and 0.5–0.6 for sad or still moments.
- **Whoever speaks for the narration moves their mouth on every word of the voice** (`talk: true, words`), with a small nod on each word.
- **Walks:** a walk cycle goes in as `base` (legs from the walk, arms mixed with the gesture), so people talk, wave and look
  round while they walk.
- New gestures are checked on `gestures.html` (front and three-quarter) before a film uses them.

## Layout (the gate: `stick/check.mjs`, see CLAUDE.md)

- Labels, stamps and flags place themselves inside the frame and out of the caption band (`fit` in overlay.js); a pointer aims at a
  point of its target that is on screen.
- Nothing printed over a face. In a close-up the head fills the middle third, so labels go at the top (y about 300) or just above the
  caption band, and flags go to the sides.
- Lines on the ground are 3D, so characters stand on them and walls hide them.
- The camera never sits inside a tree crown, a wall or a balcony; hide or move scenery within a few metres of the lens instead.
- Trees and props are placed by a clearance test against the houses and buildings (with their porches and steps), not by hand.

## Scenery checks (every gate run)

The gate (`check.mjs`) tests every frame for: scenery inside scenery (CLASH), a person inside scenery (PERSON-IN, tested in each
mesh's own frame so a rotated building is not over-sized), the lowest foot more than 0.1 m above or 0.08 m into the surface under it
(FLOAT / SUNK), a set piece hanging over 0.15 m above what is under it (FLOATING), and a tree on a surface tagged `userData.hard`
(TREE-ROAD). A pass writes `gate_pass.json`; render2d refuses a video without a matching one. Each check was proved by sabotage
(the kid lifted 0.5 m, a maple lifted 1 m, a maple moved onto Canusa Street, the kid put inside a house): each one fired.

## One set (the user's rule, from the reference ad, Dec 2026)

**A film is one set.** The reference ad spends about 31 of its 37 s on one village road at a border crossing; it leaves only twice,
for a one-word joke ("Anywhere": a ship, a train) and for a joke about other tools (a grey test room), and comes straight back.
So: one place, dressed densely, with the presenter on his mark in it. Everything the script needs **comes to that place**: boats
pass, a film crew sets up beside him, the crowd fills the path, cards and numbers drop in front of it. Change the *time* of the
place (the past is the same spot rewound and stripped, an old photo is the same spot in sepia), never the place. The camera does
the cutting: orbits, low angles, push-ins, crane ups and whips round the one set. No map cards, no interiors elsewhere, no second
location, unless it is a one-beat joke that returns at once. The last shot returns to the first frame (the loop).

The world clock is in every stick film page: `RATE` keys and `TW(t)` (see ep. 4). **It runs at normal speed (rate 1) by default.**
Slow motion is for action beats only (the user's rule, 2026-12-15): a punt clearing a bridge, a throw, a fall, a splash, an impact,
about 0.4-1.5 s each, ramped in and out (full speed, slow, snap back), never held through talking or a whole scene. A rewind is a
transition device, not a mood. When slowed, the world rate stays at 0.08 or more, never 0, so the gate's LIFELESS check still sees things
move. Positions on the world clock are written relative to a shot's start (`TW(t) - TW(t0)`), so the clock can change without
moving the set.

## Time control (from reference ad 2, 37 s, studied 2026-12-14)

The ad's one big device is that **the scene's clock and the camera's clock are separate**. The voice and the camera run in real
time; the world (people, smoke, debris, leaves) runs on its own clock that the film can stop, slow, rewind or switch off gravity on.
Its on-screen chip shows the world clock: RUNNING 0.00-0.62 s in the first 0.75 s, then STOPPED at 0.68 s for 6 s while the camera
keeps moving, REWIND 0.70 -> 0.08 in 0.75 s, gravity off for 2 s, and at the end SLIPPING 0.58 -> 0.64 s across 3.5 s (about 1/60
speed). What that gives on screen:

- **Freeze with the camera still moving (bullet time).** An explosion, smoke and flying leaves and stones hang in the air while
  the camera orbits, pushes in and whips between set-ups. The frozen debris in the foreground gives depth to every move.
- **A shockwave on the freeze:** a clear ring that sweeps out from the character on the word that stops time.
- **Slow motion as a ramp,** never a constant: full speed, then a near-stop on the key moment, then a snap back. Only on action beats.
- **Rewind:** the world plays backwards quickly (an explosion sucks back into the shell) while the camera keeps going forward.
- **One world, many set-ups:** about 30 framings in 37 s, 4 hard cuts. Low, wide-lens angles from the ground with the character
  filling half the frame, the background soft (strong depth of field); whip pans with heavy directional blur join the set-ups.
- **The character acts on every word:** a new face (smirk, shock, grin) and gesture every second or so.
- **Captions:** one or two words at a time, mid-frame, white with a black outline; the key word in yellow.
- **Numbers as objects:** huge numbers counting up (164 -> 200+), with cards flying through the frame.
- **The script loops:** it opens on "Freeze!" and ends on "before time starts again", then a white flash.

Planned for this engine (shared code, not per film): a world clock `wt(t)` per shot (freeze, ramp, rewind) that actors, particles
and water use while the camera keeps `t`; frozen debris (leaves, snow, spray, dust) hung in the air for depth; the shockwave ring.

## Fast moves and flashing (Dec 2026, ep. 3)

A swing inside a shot can move the picture 60 to 3,000 px a frame. With the old 45 px smear cap, bricks, bookshelves and chair legs
jumped frame to frame and read as flashing. Now the smear is the whole picture's motion over half a frame (`imageFlow` in camera.js,
a 180-degree shutter), up to 520 px; the gate's STROBE check fails a frame that moves over 60 px with too little smear. Thin parts
(chair legs, rails) are at least 8 cm thick, or they shimmer as the camera drifts. Averaging extra views of the frame was tried and
only turned a jump into ghost copies. The smear covers zoom and roll too (a punch-in moves the picture outward in every direction,
so a shift-only smear is about zero), and it is drawn in two passes, n samples into a spare canvas and that n times across the move,
so its samples are never more than ~1.5 px apart. With single-pass samples 8-16 px apart, a long smear was a row of separate copies
of the red seats and bookshelves, and those copies jumped every frame: the flashing in ep. 3's library walk.

## Hands, heads and held things (Dec 2026, ep. 3)

No arm, mitt or held prop goes inside its own character's head or coat. `rig.pose` (stickman.js) clears it on every frame: the
forearm keeps 0.30 m from the head's centre, the mitt and anything held in it 0.34 m (they may touch the head, never sink in), and
the gate fails ARM-IN-BODY if the resolver could not clear it. A hand that must reach a place on the body (a glass to the mouth, a hand
on the head) is placed by `rig.reach(arm, target, point)` with the target from `rig.mouth()` and the like, never by typed angles:
ep. 3's neighbour drank with the hand and glass inside his head because the sip was typed as angles.

## Boats, bridges and seated people (Dec 2026, ep. 4 set test)
- **Seated riders** (`L.extra(rig, { job: 'sit', ride })`) carry `userData.seated`: the page does not settle them (they are placed by
  `rideAt` with the hips on the bench); the gate still checks their feet reach the floor (FLOAT over 0.2 m, SUNK under -0.08 m) and
  skips only the body-in-scenery test, since a seated body touches its seat. A sitting leg is `[hip, knee]` with both positive:
  `[1.45, 1.45]` puts the thigh forward and the shin straight down. A negative knee folds the shin up (the gate caught boots in the air).
- **Bridges** carry `userData.span`: the gate checks that both ends rest on a bank instead of testing the middle (which is over water),
  and does not count a bridge landing on a path as a building on a road.
- **Water is matte** (Lambert): a shiny sheet mirrors the bright sky and reads white at low camera angles.

## Explosions, fire and smoke (`boom.js`, Dec 2026)

- **Use `boom(ST, [x, y, z], { seed, scale, ground, smoke })`**, or `blast(parent, P, { ST, seed, scale })` for the full kit (boom's
  fire and smoke plus rocks, leaves and the shock ring). Then call `.at(a, { grav })` every frame with `a` = seconds since the burst on
  the WORLD clock, so freeze, rewind and gravity-off work for free. Hide the whole effect with `.group.visible = false`.
- **What it does:** a white-yellow flash and core, fire billows that race out and stop, cool yellow → orange → red and turn into
  grey-brown smoke (never a dark red ball), a rising smoke column, a dust skirt along the ground, sparks, a fading point light.
- **How it is drawn:** soft billboard cards in the stage's fx pass (after the painted world and the cast). Each card is depth-tested
  as the front of a ball, so billows behind a wall go behind it without a straight cut line. Edges are a fixed pixel width, so a
  billow stays crisp when the camera is close.
- **Tune it in `boomlab.html`** (three views: low front, over the shoulder, high side): stills at 0.15, 0.35, 0.7, 1.2, 2, 3.2, 5 s.
- **Known limit:** fire is shaded but flat-coloured inside a billow; no flame tongues or licks. The old faceted puffs remain in
  `blast()` without `ST`, for films made before this.
