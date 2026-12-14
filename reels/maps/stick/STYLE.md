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
