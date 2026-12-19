# Stopping the scroll: every lesson we have, in one place

A Short lives or dies in its first three seconds. The viewer's thumb is already moving; the film has to give it a reason to stop,
then a reason to stay, then a reason to watch again. Every rule below comes from something we measured, a reference we studied
frame by frame, or a fault we shipped. Each says where it came from, so a rule can be dropped when the evidence says so.

**Gates:** `python3 reels/hookgate.py <film>` before any voice (the words), `GL=swiftshader node reels/maps/stick/check.mjs` before
the render (the picture), and **`python3 reels/scrollstop.py <film>` on the finished video before it is delivered** (this file).
The fresh-eyes reviewer (`reels/maps/REVIEWER.md`) judges the rules no script can measure.

## 1. Frame 0: the thumb is still moving

| Rule | Where it came from | Checked by |
|---|---|---|
| Frame 0 shows **the thing at stake** (the chicken, the money, the danger), not only the presenter or the place | Ten Years On ep. 1 opened on a bill with no question on screen: 62% of the Shorts feed swiped away | `FRAME0-STAKE` (shot meta `stake: true`) |
| Frame 0 carries **words**: the hook's first words as captions, or the fact as big text | same; EDITING.md §2 | `FRAME0-WORDS` |
| Frame 0 **reads at a glance**: bright, high contrast, one subject, no dark or flat frame, no fade-in | reference ads 1 and 2 open on a full, bright, busy frame | `FRAME0-READS`, reviewer |
| **A face looking at the lens** with a strong expression (a grin, shock), close enough to read on a phone | both reference ads; our best covers | reviewer |
| **Something is already moving** on frame 0 (a tooth flying, a hen turning, the camera pushing) | reference ad 2 opens mid-action ("Freeze!") | `OPEN-MOTION` |

## 2. The first 3 seconds: a reason to stop

| Rule | Where it came from | Checked by |
|---|---|---|
| **The 4 S's** in the hook: Subject named in the first sentence, Stakes (a reason to keep watching), Simple (third-grade words), Super clear (16 words or fewer, active voice) | kallawaymarketing's hook lesson (transcribed Dec 2026); CLAUDE.md | `hookgate.py` |
| Spoken hook **5.5 s at most**, no silence over 0.6 s inside it | Ten Years On ep. 1's 7.2 s hook lost 50 points of retention between 3 and 8 s | `hookgate.py`, `HOOK-LENGTH`, `HOOK-GAP` |
| **Open on the impossible-sounding fact**, then a question ("…could get you a chicken. But how?") | EDITING.md §2; all three tooth references opened on the oddity | `hookgate.py` score, reviewer |
| **The stakes on screen by 3 s** | Ten Years On ep. 1 vs ep. 2 retention curves | `STAKE-BY-3S` |
| **A new picture by 2.5 s** | reference ads: a new framing about every second | `FIRST-CUT` |
| **Title and line 1 are a pair:** the line confirms what the title promised, in other words | CLAUDE.md hook gate | `hookgate.py`, reviewer |
| **The hook is written with its frame:** `# frame0:` in hooks.txt says what is on screen at 0.0 s | the tooth film's first cut: right words, a frame with no stake | `hookgate.py` |
| **At least one desire hook among the candidates** (an outcome the viewer wants) beside the fact and warning hooks | EDITING.md §2 | `hookgate.py` report |

## 3. The first 10 seconds: a reason to stay

| Rule | Where it came from | Checked by |
|---|---|---|
| **No establishing, travel, aerial or map shot before 10 s.** Show the place later, or inside a close shot (flags round the presenter, not a crane over the yard) | Ten Years On ep. 1: the pretty move was where people left; the tooth film's 5.5 s crane (fixed Dec 2026) | `NO-ESTABLISH` (shot meta `kind`) |
| **The question the film answers is asked inside 10 s** and answered at the end, not before | EDITING.md §2; One Bad Day's opening rule | reviewer |
| **Keep the subject where the eye already is**: within about 10% of the last shot's subject, centre-frame through the first 30 s | EDITING.md §3 | reviewer |

## 4. Every second after: no reason to leave

| Rule | Where it came from | Checked by |
|---|---|---|
| **Nothing freezes for 1.2 s.** Every shot moves: the camera pushes, orbits or creeps (`creep()` in `stick/camera.js` narrows the lens on every shot), people act on every word, life moves behind them | the tooth film's 12 near-still holds (Dec 2026); reference ads | `NO-STILL`, `MOTION` (warn) |
| **Shots average 3 s or less, none over 5 s** (7 s when something changes inside it: a count, a fill, a reveal) | reference ad 2: about 30 framings in 37 s | `SHOT-PACE`, `SHOT-MAX` |
| **A new framing on every key word** inside a shot (wide, medium, close; punch-ins), whip pans between set-ups | reference ad 1, frame by frame | reviewer, `stick/STYLE.md` |
| **One through-line, not a list:** every beat answers the same question (a price list, a countdown, a ranking), declared as `# through-line:` in hooks.txt. No detour that only sets up a later beat | the 6.6M-view tooth reference ("an old tooth for a stronger one"); our tooth film's 1894 detour, where the reviewer would have swiped (Dec 2026) | `hookgate.py`, reviewer |
| **Pace 3.3 words a second or more** over the voiced span | the references run 3.6 to 4.6; our tooth film ran 2.8 | `WORD-RATE` (comedy: 0.9, set 2026-12-19 from its three references at 0 to 0.94 words a second; gags need silent beats) |
| **The mute test:** every line names something the camera shows on its word | REVIEW.md 8 on the tooth film | reviewer |
| **A turn every 10 to 15 s** ("But here's the twist", a new country, a number that lands): a reset that re-earns attention | all three tooth references; reference ad 2's freeze/rewind beats | reviewer |
| **Slow motion and freezes only on action beats**, as a ramp (full speed, near stop, snap back) | the user's rule; reference ad 2 | reviewer |
| **Captions one or two words at a time**, mid-frame, the key word in colour | reference ads 1 and 2 | built into `caption()` |
| **Numbers become objects**: a stamp, a counter, a chip that counts down (TEETH LEFT: 20) | reference ad 2 | reviewer |
| **Cuts land on a sound**: a spoken word, a hit or a whoosh's attack. At least 35% of cuts within 80 ms of an onset; the page snaps shot boundaries to word starts (`SNAP`) | look.py's measure of professional films (about a third); the tooth film's 23% | `CUT-SYNC` |
| **Every number on screen is sourced**; a viewer who catches one false fact stops trusting the rest | CLAUDE.md, SOURCES.md per film | reviewer |

## 5. The end: a reason to watch again

| Rule | Where it came from | Checked by |
|---|---|---|
| **The last line loops into the first** (the same place, face or object), so a second view starts without a seam | reference ad 2 ("Freeze!" … "before time starts again") | `LOOP` (warn), reviewer |
| **End on a question the viewer answers in the comments** ("Where did yours go?") | kallawaymarketing's comment hooks | reviewer |
| **No end card or dead hold** over 1.4 s | look.py G3 | look.py |

## 6. Sound

| Rule | Where it came from | Checked by |
|---|---|---|
| -14 LUFS, **true peak -1 dBTP or lower** (limiter in the final mux) | the tooth film shipped at +1.1 dBFS | `LOUDNESS`, `TRUE-PEAK` |
| 8–13 cues in the first 20 s, then a cue on every cut or reveal | EDITING.md §4 | look.py, reviewer |
| Sound from the place (birds, hens, a room) under every shot; silence only on purpose | EDITING.md §4 | reviewer |

## 7. Before any of it: pick what already stops thumbs

- **The research gate:** three reference Shorts over 1,000,000 views, uploaded this year, studied for structure (hook, pacing, turns,
  ending), never copied word for word. `reels/maps/tools_research.py`; REFERENCES.md must say "Enough to write the script".
  The rules channel: 300,000+ views and 20x+ its channel's median instead of 1M (source: `reels/research/2026-12-19_RULES_COMPETITORS.md`).
- **A topic the viewer already wonders about**, told as a surprise about something ordinary (a baby tooth, a border through a library).
- **Packaging:** the cover is a frame with a face and the stake, three words or fewer on it; the title raises the question the first
  line answers.

## What we do not know yet

None of the new channel's Shorts has been uploaded, so none of these rules has been tested on its audience. [Likely] they hold:
they come from retention curves on our own earlier channel, from references with millions of views, and from a hook lesson. When the
first retention curves arrive (`yt-retention`), each rule that the curve contradicts gets changed here, with the evidence.
