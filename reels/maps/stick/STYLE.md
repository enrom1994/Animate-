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
