# Animate

Before planning, editing or rendering any video in this repo, read `EDITING.md` (the house editing rulebook) and audit
the film against its section 5 before a full render.

**Long films (over 3 minutes, e.g. One Bad Day in `reels/story/`) open differently: no hook formula and no hook gate.** They open
inside the moment of highest tension, told as a scene, and never give away the outcome in line 1 or the title. The title raises
the question; the film earns the answer. Write `<film>/OPENING.md` before any voice: the opening's first 30 seconds, the question
it leaves the viewer with, and where in the film that question is answered (the later the better).
Then write `<film>/loops.json` (the open questions and the peaks, see `reels/STORY_PLAYBOOK.md`) and run `python3 reels/storycheck.py <film>`: it must
pass before any voice, and every warning is fixed or answered in `OPENING.md`.

**The hook gate, for every new Short, on every channel.** Before any voice is recorded, write at least five
candidate hooks against the 21 formulas in `.claude/skills/yt-script/hooks.json` into `<film>/hooks.txt`, put the chosen one as
line 1 of `<film>/script.json`, and run `python3 reels/hookgate.py <film>`. It must pass (5.5 s or less spoken, score 60 or more, the top scorer or
within 5 points of it) and its `hooks_report.txt` stays with the film. Write the hook and the title as a pair: line 1 confirms
what the title promises. Finished films are not reopened for their hooks; the gate exists so they never need to be.

**The comedy channel (`reels/comedy/`) uses the gag gate instead of the hook gate** (set 2026-12-19): a gag's hook is the absurd act at
frame 0 and the title, not a narrated line. `python3 reels/comedy/gaggate.py <film>` must pass before the render: `film.json` names the title
and the frame-0 act, the first shot is tagged `stake`, the first spoken line starts within 2 s, a line marked `punch` lands by 15 s, the gag runs
35 s or less, and every line keeps the 4 S's line rules. The research gate, the scroll-stop gate and the 2D check still apply.

**The scroll-stop gate, for every Short, on every channel.** `reels/SCROLL_STOP.md` holds every lesson we have on stopping the
scroll (frame 0, the first 3 and 10 seconds, pace, sound, the loop), each with its evidence. The director tags each shot in the page
(`stake: true` when the thing at stake is on screen; `kind: 'wide'|'establish'|'aerial'|'map'`; `change: true`), and after the render
`python3 reels/scrollstop.py <film>` must report PASS on the finished video before it is delivered. Its `scroll_report.txt` stays with the film.
A new lesson (a retention curve, a reference, a fault we shipped) goes into SCROLL_STOP.md with its source, and into the check when it can be measured.

**Two ways of writing, by length (owner's decision, 30 December 2026).** Pick by the film's length, never mix them:

| | Shorts (under 3 minutes) | Long films (over 3 minutes) |
|---|---|---|
| Voice | the 4 S's below: short, punchy | **the story voice**: a person telling you a story |
| Sentences | 16 words at most | 10 to 15 words on average, 32 at most; long builds, then a short hit |
| Joined by | cuts | "but", "so", "because": each line follows from the last |
| Who it is about | the subject | **you**: the viewer is in the story (3 or more "you" per 100 words) |
| Shape | hook, turns, loop | one question for the whole film, tries that fail, a turn halfway, planted things that come back, a last scene |
| Checked by | `hookgate.py` | `storycheck.py` |

Simple words and active voice hold for both. The long-film rules and their evidence are in `reels/STORY_PLAYBOOK.md`, "The story voice".

**The 4 S's, for every hook and every spoken line of a Short** (Subject, Stakes, Simple, Super clear). `hookgate.py` checks all four before any voice:
- **Subject:** the hook's first sentence names what the video is about. `hooks.txt` declares it in a `# subject: word, word` line.
- **Stakes:** the hook gives a reason to keep watching: an outcome the viewer wants, or a pain they have. The STAKES score must be 40 or more.
- **Simple:** third-grade words. A word of four or more syllables fails, except names and numbers.
- **Super clear:** short, punchy and active. A sentence over 16 words fails. Passive voice fails ("it was thrown", "it can be fed"): say who does it ("kids throw it").
A line that has to break Simple or Super clear (a foreign name, say) is kept only with a `# keep N: reason` line in `hooks.txt`.

**The script review, before the owner sees a long script** (set by the owner 2026-12-30): a separate agent who did not write it judges the script against our playbook, our
own results and every reference that worked, by the brief in `.claude/skills/yt-script/REVIEWER.md`. Notes and answers go in `<film>/SCRIPT_REVIEW.md`. No voice before its APPROVE and the owner's yes.

**The plan review, before anything is drawn** (set 2026-12-26, long films): a publisher, an editor and a designer who did not make the plan read the script, the
sources and `SHOTLIST.md`: is a shot bland, does the picture alone show what the line means, what makes this film unlike the others? Their notes and the answers go in
`<film>/PLAN_REVIEW.md`, and the shot list is rewritten before the build starts.

**Staying a real channel** (set 2026-12-26, `reels/STORY_PLAYBOOK.md` rules 21-25): no two videos in a row share a structure, an opening or an ending; every
description is written fresh; each script carries one real opinion from the owner (ask for it, never invent it); the owner answers the comments.

**The finished-film review, before any upload** (set 2026-12-25): run the `yt-review` skill (`.claude/skills/yt-review/`), a video editor and a
graphic designer who did not make the film. Their notes and the answers go in `<film>/EDIT_REVIEW.md`; both must say "publish". Maps are drawn from
real outline data (Natural Earth, see `reels/history/ep01-illegal/tools/make_maps.py`), never by hand.

**The research gate, for every new Short (before the hooks and the script).** Run
`python3 reels/maps/tools_research.py find <film> "<query>" ...` and pick at least three reference Shorts with over 1,000,000 views, uploaded this year (the default; a decade-old video's lifetime views say little about today's Shorts feed).
**The rules channel (`reels/maps/rules/`) has its own bar** (set 2026-12-19, because no topic in that format has three 1M+ Shorts this
year): three references over 300,000 views, uploaded this year, each at 20x or more its own channel's median. `tools_research.py` applies it by folder.
Fetch them as files (YouTube refuses downloads from cloud machines, so this is done on the user's computer or by upload, never by
working round the block), then run `tools_research.py analyze <film> <files>`. `<film>/REFERENCES.md` must say "Enough to write the
script" before any script is written. The script takes their structure (hook, pacing, turns, ending), never their words.
No AI image or video generators anywhere in the pipeline. One exception (2026-12-24): thumbnails the owner makes in ChatGPT; they may only show things that are in the film.

**Thumbnails for Bix Back Then (`reels/history/`)** (set by the owner 2026-12-31): every one follows `reels/history/thumbnails/STYLE.md` and its model picture `reference_film1.jpg`:
one violet stamp-like word, Bix with a big emotion on the left, a much bigger threat on the right, up to four objects in a row, a real place from the past behind them. The owner makes it in ChatGPT from our prompt and an example drawn from the film.

## "Now What, Sam?" films (`reels/howto/`)

- **The gate.** Before any full render, run `GL=swiftshader node reels/howto/engine/check.mjs <film>` from the repo root. It
  must report **0 errors**; open the still of every warning and judge it. It catches the faults we have shipped: camera inside a
  solid, feet floating or sunk, a body inside an object, walks stepped by the clock, code commented out by a mid-line `//`,
  faces cut off or under the captions.
- **Build on the shared code, never copies of it.** `engine/walk.js` (walks and runs stepped by distance), `engine/storybook.js`
  (the look, the cast finish, the palette, the painted cross drawn on top, real windows, trees, paths, ponds, the sun that follows
  the camera). A fix belongs there, so every film gets it.
- **Then the standing checks** in `reels/howto/REGRESSIONS.md`, and a still of every shot looked at full size before the render.
  Clear the stills folder before each contact sheet.

## "Ten Years On" money films (`reels/money/`)

- **Props come from the prop library** (`reels/money/look2/props/`): 3D models in real metres, drawn from the scene's camera, so size
  and angle are right by construction. A new object is added there first and checked on `props/sheet.html` (three angles beside a
  1.75 m person) before it appears in a film. Sizes for anything else come from `look2/scale.js`. Never size a prop by eye.
- **The gate:** `node reels/howto/moneylook/check2d.mjs /money/<scene>.html` must report 0 errors before a render: no label covered
  or cut off by the frame, no character (while he is the shot's subject) too small or cut off.

## Geography Shorts in the stick-figure look (`reels/maps/`, sets and cast in `reels/maps/stick/`)

- **Every new film goes through the crew in `reels/maps/PIPELINE.md`**: producer, researcher, writer, director (`SHOTLIST.md`),
  production designer (`SETS.md`, props from `stick/props.js`), costume (`CAST.md`), blocking (life from `stick/life.js`), camera,
  builder, editor, and a **fresh-eyes reviewer** (a separate agent briefed by `reels/maps/REVIEWER.md`, seeing only the stills from
  `tools_stills.mjs`, the script and the sources) whose `REVIEW.md` is answered before the full render. A film with `SHOTLIST.md` fails
  the gate on LIFELESS (under 3 things moving in a second), BARE-SET (under 3 props in 2 depth layers) and SAME-SHOT (a jump cut).

- **The gate:** `GL=swiftshader node reels/maps/stick/check.mjs /maps/<film>/film.html` must report **0 errors** before a full render
  (it takes about 15 minutes at 4 fps). It catches what ep. 3 shipped with: labels, flags or stamps on a face or off the frame,
  overlay boxes on top of each other or of the caption, pointers aimed off the frame, the camera inside or pressed against a solid,
  faces cut by the frame, and scenery inside scenery (ep. 3's maples stood in the houses' porches). Open a still of every warning
  and judge it.
- **Scenery checks run on every frame, always:** scenery inside scenery, a person inside scenery (a wall, a step, a trunk), feet
  floating above or sunk into the ground, floor, step or porch under them, a held thing or creature sunk into a body (PROP-IN-BODY), a limb through a prop or animal (LIMB-IN-PROP), a creature or held thing inside the scenery (ACTOR-IN-SET), scenery hanging in the air, a tree on a road, pavement or
  driveway. A set tags its hard surfaces `userData.hard`; anything meant to be in the air (a swimmer, a jumper, a bird) sets `userData.air`.
  People stand by rule too: the page calls `settle()` (`stick/ground.js`) on every standing character each frame, so feet land on the
  kerb, step, tread or porch under them; a typed height is only a hint.
- **Flicker and hidden code are gate errors too.** The gate draws the world twice in opposite orders and flags any two surfaces at the
  same depth (Z-FIGHT: ep. 3's new door sat on a window, its window frames were flush with the walls, two streets overlapped), and it
  fails on any line where a mid-line `//` turns code off. Keep layers at least 2 cm apart, or give the top one a polygon offset.
  A label that points at a thing must only show while that thing is in view (ep. 3's "CANADA DOOR" pointed through the building).
- **The renderer enforces the gate.** A pass writes `<film>/gate_pass.json` with a fingerprint of the film's files and `stick/*.js`;
  `render2d.mjs` refuses `video` for a stick film whose fingerprint no longer matches. Change anything it uses and it must pass again.
- **Scenery is placed by rule, never by typed coordinates:** a set tags its solids (`userData.solid`: houses, buildings, trees) and
  places trees and props with a clearance test against them (`placeTrees` in `stick/border.js`); the gate tests the same boxes every frame.
- The page calls `installProbe(ST, CAST)` (`stick/probe.js`) and `resetBoxes()` (`stick/overlay.js`) before drawing the overlay; any
  overlay drawn outside overlay.js registers its box with `markBox()`.
- Lines that lie on the ground (a border, a parallel) are 3D (`groundLine` in `stick/border.js`), never painted on the overlay, so
  people and buildings in front of them cover them.

## Flat 2D stick-figure Shorts (the "rules in other countries" channel, e.g. `reels/maps/rules/ep01-teeth-2d/`)

- Built on the shared 2D core in `.claude/skills/stick-figure/engine/core` (set 2026-12-19): start with `engine/new2d.sh <film>`, write `shots.js` with actors, poses and the camera (`core/README.md`). Never copy core files into a film; a fix goes in core so every film gets it. Check the pose and mood sheets (`engine/core_demo`) after any rig change. Films made before 2026-12-19 keep their old copies. Each shot's `tr` is the
  transition OUT of that shot. Tag shots with `meta: { stake, kind, change }` for the scroll-stop gate.
- **The gate:** load `web/probe2d.js` after `main.js`, then `CHROME=/opt/pw-browsers/chromium node reels/maps/stick2d/check2d.mjs <film>`
  must report **0 errors** (labels off the frame, on a face, on the caption or on each other; a face under the caption; an arm through a head; HAND-OFF: a hand that stops short of what it holds). Draw a held thing in the figure's real hand (`actor.prop`), never as a dot at a typed spot. It also writes
  `shots.json` for `scrollstop.py`. Look at a still of every warning.
