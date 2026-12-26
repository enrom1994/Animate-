# Editing rulebook

House rules for every video made in this repo, whatever the channel or style. They come from two references studied
in November 2026 (a walkthrough of a code-made 3D Short that copies a viral format, and a "sneaky editing tricks"
breakdown of large YouTube channels) and from our own review of the first Overpass film. Each rule has a number you
can measure, so a film can be audited before it is rendered in full.

## 1. Process

1. **Study, then write it down.** For a new style or channel, collect 5–10 reference videos, go through them from
   stills (camera, cuts, colour, light, type, script pattern) and save the findings as a rulebook next to the style.
   Never guess a style from its name.
2. **One still first.** Rebuild one reference frame side by side until composition, outline, shading and palette match.
3. **Then five seconds.** A 5 s moving test at low resolution, checked against the rules below, before any full build.
4. **Then the hook.** Build and review the first 30–45 s on its own. If the hook is weak the rest is not worth rendering.
5. **Say the look in full.** List every property (3D or 2D, outlines, camera, depth layers, focus). Anything left
   unsaid comes back generic.
6. **Stills of every shot before a full render.** A full render is the last step, not a way to look at the work.
7. **Rendering.** Cloud sessions have no GPU; long 3D renders belong on a local machine with one when available.

## 2. Script

- **Every Short also follows `reels/SCROLL_STOP.md`** (frame 0, the first 3 and 10 seconds, pace, sound, the loop) and passes
  `python3 reels/scrollstop.py <film>` on the finished video.

- **Every script follows `reels/STORY_PLAYBOOK.md`** (what and why first, but/therefore, rehooks, peaks, a villain, one line a friend can
  repeat). Long films also pass `python3 reels/storycheck.py <film>` before any voice.

- **The hook gate comes first.** Five or more candidate hooks against the 21 formulas (`.claude/skills/yt-script/hooks.json`),
  scored by `python3 reels/hookgate.py <film>` before the voice is recorded; the chosen line needs 60+. A flat fact scores about
  35: it gives the viewer nothing to stay for. The first line says *you*, names what it costs, and leaves a question open.
- **Frame 0 carries the hook on screen.** A Short is judged before a word is heard: the first frame shows the question or the
  fact as big text, and the thing at stake, never an empty or quiet frame with the card popping in later. (Ten Years On ep. 1
  opened on a bill with no question on screen: 62% of the Shorts feed swiped away.)
- **The first ten seconds, from Ten Years On's retention curves** (ep. 1 fell from about 110% to 60% between 3 and 8 s; ep. 2,
  built the other way, held above 80% to the end):
  - the spoken hook lasts **about 5 s at most** (ep. 1's ran 7.2 s); `reels/hookgate.py` voices the hook and fails it over 5.5 s;
  - **no travel or establishing shot in the first 10 s** (a drift over a town, a pull-out to show the place): the pretty move is
    where people leave;
  - **the stakes are on screen by about 3 s**: a moving number, or the people facing the choice, not scenery.
- **At least one desire hook among the candidates:** the outcome the viewer wants, tied to a character ("Here's how Theo paid a
  $600 repair without a cent of interest"), beside the warning and fact hooks; the scorer picks. Track which type holds viewers.
- **A stated rule of our own by the middle of the film** (money and how-to films; a fact Short like the tooth film has no stance to give), not only in the last line: a stance the viewer can use ("an emergency
  fund is the cheapest loan you'll ever take"), sourced and labelled a rule of thumb, then repeated at the end. Facts alone are
  what every channel says; the usable take is what makes ours worth following.
- **One through-line, not a list.** Before the script, write one sentence every beat answers (`# through-line:` in hooks.txt:
  a price list, a countdown, a ranking, a before-and-after). Every item pays something new toward it; a beat that does not is cut
  or moved. No detour that only sets up a later fact: tell it there, once. (The tooth film was nine countries joined by nothing,
  with a 1894 detour in the middle; the reviewer swiped at 18 s.)
- **The hook is a line, a frame and a text:** `# frame0:` in hooks.txt says what is on screen at 0.0 s, `# text:` the words on it (7 at most,
  naming the subject). All three say the same thing; `hookgate.py` checks the text.
- **Pace: 3.3 words a second or more** across the voiced span (references 3.6 to 4.6); set the tempo in `film.json`.
- **The mute test:** every line names something the camera can show on its word, and the shot list says what that is.
- **The last line loops:** it reuses the hook's key words and asks a question the viewer answers in a comment.
- **Open on the impossible-sounding fact**, in the first sentence, then explain why it is true. No scene-setting first. The
  fact can live on screen (a card over the first shot) while the voice carries the hook.
- State the stakes (who loses what) inside the first 15 s, and the question the video answers inside 30 s.
- One idea per sentence. A new picture for every sentence.
- Every number is sourced; both sides of a dispute are stated in their own terms.

## 3. Picture

| Rule | Target |
|---|---|
| Shot length | **Shorts:** 3 s average or less, none over 5 s (7 s when something inside the shot changes), a new picture by 2.5 s. **Long films:** 3–5 s average, 7 s ceiling unless something inside the shot changes (a count, a fill, a reveal) |
| Camera | never static: every shot travels (push, crane, orbit, track). A hold is a choice, used once or twice a film |
| Depth | three layers in frame where the shot type allows: something in front, the subject, a background; background softer than the subject |
| Subject position | the thing to look at sits within about 10% of where the last shot's subject was. Centre-frame through the first 30 s; break it on purpose afterwards |
| Labels | live in the scene where possible (on the terrain, on the map, on the object), not floating over it. Overlay text stays near the subject, never at the far side of the frame |
| Emphasis | one word or number per beat gets the accent: colour change, underline stroke or highlight bar. Never the whole line |
| One look | one palette, one light direction, one type system per film |
| Comparisons | slide the second picture in from the side while the first shifts over; do not cut to a split screen |
| Titles | arrive with a move (slide down, push), eased, not a fade on a dark card |

## 4. Sound

- **Loudness and peaks.** Mix to -14 LUFS with true peaks at -1 dBTP or lower. loudnorm alone does not hold the peak, so the final mux
  runs `loudnorm=I=-14:TP=-2:LRA=11,alimiter=limit=0.7:attack=1:release=50:level=false,aresample=48000`, and the producer measures
  both numbers (`ebur128=peak=true`) on the finished file. The tooth film shipped at +1.1 dBFS before this rule.
- **Creative sound design is planned, not sprinkled.** Risers lead up to a reveal, whooshes ride camera moves and
  transitions, hits land after the important sentence, drones hold tension under a problem.
- **Long films (over 3 minutes, e.g. One Bad Day) are scored like a documentary, not a Short.** No whoosh per cut and no cue
  count for the first 20 s. Sound comes from the place: wind, water, ice, breath, rotor, monitors. It changes when the place
  changes (above or under the ice, outdoors or indoors). Hits are kept for the few lines that turn the story, and silence is used
  on purpose under the heaviest lines. Approved on the look A test of One Bad Day film 1 (December 2026).
- **Cuts land on a sound:** at least 35% of cuts within 80 ms of an onset (a spoken word, a hit, a whoosh's attack). Stick films snap
  shot boundaries to word starts (`SNAP` in the page). Measured by `reels/scrollstop.py` (CUT-SYNC).
- Target: 8–13 cues in the first 20 s, then at least one cue per cut or reveal. Every cut that moves gets a whoosh;
  every number that lands gets a hit.
- Real recorded sounds only (see the `real-sfx` skill). The cue list is written with the shot list.
- **A sound that stands out (bell, chime, sting) needs a cause on screen and rings only when the story needs it:** at most twice in a film, never over the end
  card. The winter film rang the cow's bell 19 times, four of them over the end card; the owner heard it "unnecessarily" (26 December 2026). Before the mix, list every
  such sound with its line and its reason; no reason, no sound.
- Narration: trim silences; let the next line's sound start under the end of the previous picture (J-cut) and the
  picture change before the line ends (L-cut) so cuts never sit on dead air. No gap over 0.6 s inside the hook.

## 5. Audit before render

Measure and write down, per chapter: number of shots and average length; longest static stretch; cues in the first
20 s; largest jump of the subject between neighbouring shots; seconds until the hook fact is spoken. A film that
misses the targets in §3 and §4 goes back to the edit, not to the renderer.

- **Pace check for long films** (added 2026-12-23): run `python3 reels/tools/cinetic/tempo.py <film>.mp4 --out <film>/pace.json --tail <end card s>` on the finished video. Every *quiet* passage over 3 s other than the end card is watched muted and either earns its stillness or gets motion.

## 6. What transfers to a new channel

The rules above are style-free. A new channel ("how to", "what if this happened to you", "did you know") needs its own
style rulebook (§1.1) on top: character design, set-building, palette, script pattern. The repo already has the parts:
`zach-d-films` (three.js 3D sets, depth of field, bloom, camera moves), `stick-figure` (2D characters, word-timed
captions), `real-sfx` (sound design), `lemo-opuscar` (data and archive films). Flat 2D characters standing in a toon-shaded
3D set with ink outlines is those first two combined plus an outline pass; design our own characters, never copy a
channel's.

## 7. `motionmaxxing` (added November 2026)

A third-party skill (Tejas Makwana, Apache 2.0; bundles GSAP under GreenSock's own no-charge licence and three.js under MIT)
installed at `.claude/skills/motionmaxxing`, without its 20 MB of README media. Upstream: github.com/Tejashmakwana/motionmaxxing.

**Use it for** anything that is a motion graphic in its own right: a channel intro sting or end card, a channel trailer, a
promo or launch film, kinetic type, a product or UI demo, a call to action, and the animated pieces of a new "how to" or
"did you know" channel. It brings a brand-capture step, measured timing curves, a GSAP runtime where every frame is a
function of time, and two scripted checks: `scripts/look.py` (does the render exist, move, avoid empty frames, end without
a long held card, carry sound) and `scripts/lint.mjs` (page-chrome and slide-layout patterns in an HTML film).

**Do not apply it wholesale to the documentaries.** Its "never ship" list is written for brand films: it bans corner
labels, source lines, stat slides and tracked-caps captions, which a sourced documentary needs. Take from it the laws that
transfer (cut on motion, entries decelerate and exits accelerate, almost nothing fades, no dead frame, one focal point,
end card under 1.4 s) and run `look.py` on every finished film as a second audit beside section 5.

Reading `look.py` on a documentary: its "end hold" and "static-ish" counts treat any change under 0.35/255 per frame as
held, so a slow push or a pull-out on a dark globe registers as frozen even when it is plainly moving. When it flags a
stretch, measure the change across 2 s (mean absolute luma difference); about 5/255 or more is a visible move, and the
flag can be ignored. Long-form YouTube films keep a moving, resolved end of 5–20 s on purpose, because end-screen
elements need it, so G3 fails by design there. The rule for them is that the end keeps moving, not that it is under 1.4 s.

Voice, music and sound effects in its pipeline need an ElevenLabs key, and image plates need the Codex CLI; without them it
builds silent films from code and captured assets. Our own voice and `real-sfx` tools still apply.

## 8. Motion graphics mixed with character scenes (added 26 December 2026)

Source: a Kallaway Short sent in by the owner ("9 ways to get a million views", 115 s), transcribed and watched frame by frame. What we measured: 4.0 spoken words
a second; he is in every frame; for about 80% of the time he sits in a strip at the bottom with graphics above him, and for about 20% he fills the frame (seven times,
1.5-5 s each), mostly when he gives a reason or an opinion, not a fact. His view numbers are his own claims. It shows how he edits, not that each trick causes views.

**Which to use.** A person decides, wants, fears or loses something: characters. A number, a place, a date, a cause, a comparison or a word: a graphic. Never a graphic on
an emotional beat. In a story film up to about a quarter of the shots (winter film: 17 of 114), never more than three in a row, and each one leads into or out of a scene (same object, same
place on screen).

**The moves worth taking**
1. **The blurred list.** All nine items are on screen from the first second, but the ones to come are blurred. The viewer sees that more is coming and cannot read it. Our version: show the shape of the answer, hide the answer.
2. **One graphic that keeps coming back.** Before every item the same line of nine dots returns, one more dot red, and the camera pushes in to the new one. The viewer always knows where they are.
3. **Words appear as they are spoken,** one at a time, a colour box sliding in behind the words that matter. Never a finished text block.
4. **Slides with weight.** Old thing out and new thing in, in one move of about 0.4 s: fast with motion blur, then a long soft landing. The heading stays where it is, so the eye has an anchor.
5. **Nothing stands still.** After landing, everything keeps drifting or growing slightly.
6. **Numbers count up,** about 1.5 s, landing on the spoken number, with one pulse as it lands.
7. **One thing at a time, one accent colour,** empty dark space around it.
8. **Change of size as punctuation:** graphic, graphic, then a full-frame face for the point.

**Not to copy:** his small text (much of it is unreadable on a phone; ours is 72 px or more at 1080p), black boxes and red glow (his look, not ours), and 4 words a second (a story needs its silences).

