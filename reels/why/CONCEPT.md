# Road Reasons: concept

One everyday road mystery per Short: the real reason, sourced, in under a minute. Trucks, roads, signs, the things a driver
passes every day without knowing why they are like that. Faceless, made in code, US audience, American spelling.
Replaces Ten Years On (closed 3 December 2026 after four episodes: reach of 20 to 50 feed views each, 8% to 70% stayed).

## Why this format (research, `reels/research/2026-12-02_SHORTS_TRENDS.md`)
- Small channels with this shape have big medians: Things Explained, 12K subscribers, 366K views on a typical Short
  ("Why Truck Carrying Car Backwards", "Why Pothole Always Coming Back").
- The winners name one concrete thing the viewer has seen ("why X"), never a story about invented characters.
- Topics none of the ten leading "why/how" vehicle channels has done, with proven demand elsewhere, are listed there.

## The look (decided 2 December 2026)
Real downloaded 3D models (Sketchfab, CC BY: credited in every description; `CREDITS.md`) at real size, under a real sky,
built and timed in code (`look/stage.js`, `look/rig.js`, `look/models.js`). Clean flat type (`look/ui.js`), Montserrat 800,
white cards, red for the problem, green for the answer. No AI image or video generators.

## The formula (35–55 s; story episodes run longer, like the reference Short's 55 s)
1. **Frame 0:** the strange thing itself, big, with the question on a card ("4 TIRES IN THE AIR?"). Never an app screen,
   invoice or "pay" button.
2. **Hook** through `reels/hookgate.py`: 5.5 s or less spoken, score 60+.
3. What it is (a label on the part) → the rule or force behind it, with the real number → the payoff for the trucker or driver.
4. **Our rule of thumb by the middle**, said as ours, repeated as the last line ("Wheels down, it's heavy. Wheels up, it's empty").
5. Every number in `SOURCES.md`; anything without a source is left out (the per-axle toll claim in pilot 1 was).

## Rules
- The Why gate: `GL=swiftshader node reels/why/check.mjs /why/<film>/film.html` must report 0 errors before a render.
- New container? `python3 reels/why/fetch_assets.py` (the environment's setup script runs it already).
- Never copy a competitor's video: take the topic (facts are free), never the script, look or edit. Skip topics a leading
  channel has already made its top video (the car carrier test was dropped for that reason).
- Real brands: none on screen; check each model's textures for badges.
- Each episode adds at least one new thing (a model, a place, a device) and reuses the rest.

## Next topics (from the gap research)
1. ~~Why some trucks drive with wheels in the air (lift axles)~~: pilot, made.
2. ~~Why highways have runaway truck ramps~~: ep. 2, made (the first story episode: Hank, Dot, the mountain set, motion blur).
3. Why highway signs are green.
4. Why trucks make the "psst" sound (air brakes).
5. Why school buses are yellow (needs a bus model).
6. Why truckers leave engines running all night.

## Upload log
- Pilot: not yet uploaded.
