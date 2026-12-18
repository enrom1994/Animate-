# Rules ep. 1: This Baby Tooth Could Get You a Chicken (upload sheet)

**Channel:** the new "rules in other countries" Shorts channel. First episode.
**Look:** the stick-figure style, made entirely in code (three.js 3D set, our own characters, no AI images or video). One set, the
Tooth Yard: a small house with an open bedroom, roof, front step, kennel, chicken coop, washing line and apple tree. One presenter,
Tam, tries every custom himself; each country is a flag badge, with no national costumes or caricatures. Slow motion only on the throws.
**Script:** v3 (18 Dec), 14 lines on one through-line, "what does a baby tooth get you?": money, luck, straight teeth, or a chicken.
**File:** `ep01_teeth.mp4`: 1080×1920, 30 fps, 1,693 frames, 56.4 s, -14.2 LUFS, true peak -2.1 dBTP.
**Cover frame:** 0:00.3 (Tam grinning with the tooth held up and the red hen beside him); `cover.png` is that frame. Pick it in the Shorts cover picker.
**Captions:** upload `subtitles.srt` as English (25 cues, one sentence each).

## Title
This Baby Tooth Could Get You a Chicken

Line 1 ("You lose 20 baby teeth. In Mali, one could get you a chicken. But how?") confirms the title inside the first 5 s, the hen is
on screen from frame 0, and the chicken is paid off at 0:42.

## Description
```
What does a lost baby tooth get you? In America, about five dollars from the tooth fairy. In Spain and France, a visit from a mouse. In South Africa, money left in a shoe. In Korea, good luck if a magpie finds it on the roof. In Japan, straight new teeth. In Iraq, Jordan, Egypt and Sudan, a throw to the sun. In Mongolia, it might go to the dog. And in Mali, kids hope for a chicken. The twist: the tooth fairy is the newcomer.

Sources
- A full set of baby teeth is 20 (Wikipedia, "Deciduous teeth")
- Mali's chicken coop; the US tooth fairy and the 2025 average of about $5 (Delta Dental via Axios); La Petite Souris; the South African Tooth Mouse and the shoe; Korea's roof and the magpie; Japan's upper teeth down and lower teeth up, so new teeth grow in straight; Iraq, Jordan, Egypt and Sudan throwing it to the sun; the tooth fairy's oldest known record, a 1908 "Household Hints" item in the Chicago Daily Tribune (Wikipedia, "Tooth fairy")
- Ratoncito Pérez and Luis Coloma's 1894 tale (Wikipedia, "Ratoncito Pérez")
- Mongolia feeding the tooth to a dog (Parsons et al., 2021, "The Meaning and Purpose of Primary Tooth Disposal Rituals", Frontiers in Dental Medicine)

Animation made in code. Sound effects: Mixkit. Fonts: Anton and Montserrat (SIL OFL).
Voice: synthetic (AI text-to-speech).

#shorts #babyteeth #toothfairy #traditions #aroundtheworld
```

## Tags
baby teeth, tooth fairy, lost tooth traditions, ratoncito perez, la petite souris, tooth mouse, around the world, customs in other countries, traditions, kids around the world, fun facts

## Settings
- Made for kids: **No.** [Likely] The topic is child-friendly, but the channel is made for a general audience; marking it "for kids" turns off comments and personalised ads. Decide this once for the whole channel.
- Altered or synthetic content: No. [Likely] YouTube's label targets realistic depictions; this is plainly a cartoon, and the voice is not presented as a real person.
- Category: Education. Language: English. Captions: English (upload the .srt).

## Gates this cut passed
- **Hook gate** (`hooks_report.txt`): 74, the top scorer, 4.3 s spoken, all four S's, with the `# through-line:` and `# frame0:` lines.
- **Research gate** (`REFERENCES.md`): three references over 1M views analysed.
- **Layout gate** (`stick/check.mjs`): 0 errors. The warnings, each judged on a still: BLOCKED on the intended close-ups (pillow, mouse, shoes, dog); Z-FIGHT between two leaf clumps of the same apple tree (about 20 px of the same green); HEAD-CUT on punch-ins with 88-91% of the head in frame. `gate_pass.json` stamps this version, and the renderer refuses a video of any other.
- **Scroll-stop gate** (`scroll_report.txt`): PASS on all 18 points: the stake on frame 0, first cut at 2.0 s, no establishing shot before 10 s, 30 shots averaging 1.9 s, nothing near-still for 1.2 s, 72% of cuts on a sound onset, 3.3 words a second, the last frame loops into the first.
- **Fresh-eyes review** (`REVIEW.md`): 25 points, each answered under "Answers". Not fixed: the same yard in every country (sets kept by choice), the chicken-wire moiré, the magpie's wing shape, and low-sun shadows on the wall.
- **Facts:** every custom and number is in `SOURCES.md`. King Alfonso XIII is named only there, never drawn; the 1894 writer is shown as a quill.

## Render
```
GL=swiftshader node reels/maps/stick/check.mjs /maps/rules/ep01-teeth/film.html          # must report 0 errors
SIZE=1080x1920 node reels/howto/moneylook/render2d.mjs /maps/rules/ep01-teeth/film.html shots > reels/maps/rules/ep01-teeth/shots.json
python3 reels/maps/rules/ep01-teeth/tools_sound.py      # audio/mix.wav from the cut times
RANGE=a:b SIZE=1080x1920 node reels/howto/moneylook/render2d.mjs /maps/rules/ep01-teeth/film.html video part_a.mp4 30   (four parts, to 1693)
ffmpeg -f concat ... -c copy joined.mp4; mux with audio/mix.wav, loudnorm I=-14:TP=-2:LRA=11 then alimiter, AAC 192k 48 kHz
python3 reels/scrollstop.py reels/maps/rules/ep01-teeth  # must PASS before delivery
```
Sounds: `python3 .claude/kit/sfx/fetch.py` (Mixkit, gitignored). The voice: `tools_voice.py` (Chatterbox, George reference), `tools_assemble.py`, `tools_words.py`.
