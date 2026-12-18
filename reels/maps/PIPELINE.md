# The production pipeline (stick-figure geography Shorts)

Every new film in `reels/maps/` is made by this crew, in this order. Each role leaves a written handoff in the film's folder,
and a check stands between the roles, so no step can be skipped. One person (Claude) plays most roles from the handoffs; the
fresh-eyes reviewer is a separate agent that sees only the stills and the script, because the maker explains away what the
reviewer would catch (ep. 3 shipped trees in porches, a blue door no source named and a hand inside a head).

A film is a pipeline film once its folder has `SHOTLIST.md`; the gate then fails LIFELESS, BARE-SET and SAME-SHOT as errors.

| # | Role | Writes | Checked by |
|---|------|--------|-----------|
| 1 | Producer | `BRIEF.md` | the research gate (`tools_research.py`, `REFERENCES.md` says "Enough to write the script") |
| 2 | Researcher | `SOURCES.md` | every number and claim marked with its source; conflicts written down and not used |
| 3 | Writer | `hooks.txt`, `script.json` | the hook gate (`reels/hookgate.py`) |
| 4 | Director | `SHOTLIST.md`, shot meta in the page | each shot has a change inside it, a feeling, and a size/angle that differs from the shot before; shots tagged `stake`/`kind`/`change` for `reels/scrollstop.py` (`reels/SCROLL_STOP.md`) |
| 5 | Production designer | `SETS.md` | the gate's BARE-SET: 3+ props on screen in 2+ depth layers; props from `stick/props.js`, placed by rule |
| 6 | Costume and make-up | `CAST.md` | one look per character for the whole film; nothing on a real person's likeness; no brand or military markings |
| 7 | Blocking and acting | the "Life" column of `SHOTLIST.md` | the gate's LIFELESS: 3+ things move in every second (`stick/life.js`) |
| 8 | Camera (DP) | the "Camera" column of `SHOTLIST.md` | the gate's SAME-SHOT; STYLE.md's camera rules |
| 9 | Builder | `film.html`, the sets | the gate (`stick/check.mjs`): 0 errors |
| 10 | Editor and sound | timing, captions, `audio/mix.wav` | `EDITING.md` section 5 |
| 11 | Fresh-eyes reviewer | `REVIEW.md` | every fault answered (fixed, or why not) before the full render |
| 12 | Producer | `UPLOAD.md` | the render's frame count, length, loudness, true peak (-1 dBTP or lower) and joins checked; `reels/scrollstop.py` PASS |

## 1. Producer: `BRIEF.md`
The topic and why it can win (the research numbers), the length (55-80 s), the question the title raises and where the film
answers it, the deliverables (film, cover, captions, upload sheet), and what is out of scope.

## 4. Director: `SHOTLIST.md`
**One set** (see `stick/STYLE.md`): the whole film happens in one place round the presenter; the past, the crowd, the event all come to
it. Name the set and the presenter's mark at the top, and the world-clock rate of every shot (normal by default; slow only on action beats; rewind or time-lapse as transitions).

One row per shot, timed to the script's words:

| Shot | Words | We see | What changes inside it | Feeling | Camera | Life |
|------|-------|--------|------------------------|---------|--------|------|

- **What changes inside it**: something must change in every shot (a door opens, a boat arrives, a number counts, a face turns).
  A held picture is a dead picture.
- **Camera**: size (wide / medium / close), angle (high / eye / low), side, and the move (push, orbit, whip, crane, tilt). No two
  shots in a row share size, angle and side. Over a film, use every size and at least three angles.
- **Life**: who and what moves besides the speaker: extras with a job (a boatman poling, a cyclist, a fisherman), wind (trees,
  flags, reeds, washing on a line), animals (ducks, birds, a cat), smoke, water. At least two of these in every scene shot.

## 5. Production designer: `SETS.md`
Each set: where it is, the time of day and the weather, the light, and its props in three depth layers (front of the subject,
around them, behind them). Every prop comes from `stick/props.js` (a new kind is added there first and checked on
`stick/props.html` beside a 1.75 m person), carries `userData.prop`, and is placed by rule with a clearance test, never by typed
coordinates. Real places are dressed with what is really there (the sources say so), and nothing invented is presented as fact.

## 6. Costume and make-up: `CAST.md`
Each character: role, coat, hat, scarf, colours, face set (eyes, mouth, brows at rest). The same in every shot. Extras get a look
too, so a crowd reads as people, not clones.

## 11. Fresh-eyes reviewer: `REVIEW.md`
Run after the gate passes and before the full render:
1. `node reels/maps/tools_stills.mjs /maps/<film>/film.html` writes three stills per shot (just after the cut, the middle, just
   before the next cut) and contact sheets into `<film>/review/`.
2. Start a separate agent with `reels/maps/REVIEWER.md` as its brief. It gets the contact sheets, the stills, `script.json` and
   `SOURCES.md`, and nothing else: not the shot list, not the code, not the maker's notes.
3. Its fault list goes into `REVIEW.md`. Every fault gets an answer: fixed (and how), or not fixed (and why). A fault that the gate
   could have caught becomes a new gate check, so it never needs a reviewer again.

## Shared tools
- `stick/life.js`: wind on trees, reeds, flags and washing; flying birds; swimming ducks; chimney smoke; boats and bikes on paths;
  extras who walk, pole, fish, chat. All of it a function of time only (frames render in any order and in parallel parts).
- `stick/props.js`: the stick look's prop library, each prop in real metres, tagged `userData.prop`, with a solid box for the
  clearance test.
- `stick/check.mjs`: the gate (every check is listed at its top).
- `tools_stills.mjs`: the stills and contact sheets for the reviewer and for the maker's own look before the render.
