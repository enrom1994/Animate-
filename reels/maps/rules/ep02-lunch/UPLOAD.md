# Rules ep. 2 (2D): In America, Pizza Counts as a Vegetable (upload sheet)

**Channel:** the "rules in other countries" Shorts channel. Second episode, in the flat 2D look.
**Look:** flat 2D stick figures, made entirely in code (the stick-figure engine in `.claude/skills/stick-figure`, no AI images or video).
Each country is a flag badge and a set (cafeteria colours, a classroom, a snowy window), with no national costumes or caricatures.
The white coats and caps in Japan are the subject of the line, not a costume. No real people, logos, seals or buildings: the "food office"
is a plain desk and Congress is a generic domed hall.
**Script:** v2 (18 Dec), built on one spine, America's pizza rule, with France, Japan and Finland as contrasts.
**File:** `ep02_lunch.mp4`: 1080×1920, 30 fps, 1,655 frames, 55.2 s, -14.6 LUFS, true peak -3.2 dBTP.
**Checks:** 2D gate (`reels/maps/stick2d/check2d.mjs`) 0 errors, 7 warnings (see below); scroll-stop gate PASS on all 18 points (`scroll_report.txt`); motion 5.9, first 3 s 5.8; last frame matches frame 0 (correlation 0.89) so it loops.
**Cover frame:** 0:00.0 (the kid with the slice landing on his tray under "VEGETABLE?"); `cover.jpg` is that frame. Pick it in the Shorts cover picker.
**Captions:** upload `subtitles.srt` as English.

## Title
In America, Pizza Counts as a Vegetable

Line 1 ("You never chose your school lunch. In America, a rule lets pizza count as a vegetable. How?") confirms the title inside the first 5 s,
the slice and the "VEGETABLE?" tag are on screen from frame 0, and "How?" is answered at 0:05 ("It's the sauce").

## Description
```
Why does pizza count as a vegetable in American school lunches? It's the sauce: the rule counts tomato paste as the fresh tomatoes that went into it, so two tablespoons on a slice count as a serving of veggies. In 2011 the USDA tried to change that, and Congress stopped it. The same year, France went the other way: four or five courses, and cheese at least 8 days out of 20. In 1981 a plan tried to make pickle relish a vegetable, until an uproar killed it. In Japan, kids serve lunch to their own class in white coats. And in Finland, school lunch has been free since 1948.

Sources
- Tomato paste credited as whole tomatoes, still in use: Hawaii Child Nutrition Programs, "Crediting Vegetables" (2024); Missouri crediting guidance (2026); USDA Food Buying Guide
- Two tablespoons of paste counting as a vegetable serving; the 2011 USDA proposal and Congress blocking it: NPR (15 Nov 2011); Education Week (Nov 2011); PolitiFact (22 Nov 2011); Reason
- Tomato paste as the only puree credited this way: Talking Points Memo (2011), quoting a USDA spokesperson
- France, four or five courses and cheese in at least 8 of 20 meals: decree 2011-1227 of 30 Sept 2011; Connexion France; EU JRC school food policy factsheet, France
- The 1981 pickle relish plan, withdrawn: Wikipedia, "Ketchup as a vegetable"
- Japan, kids serving lunch in white coats: Kids Web Japan (Japanese government); Global Voices (2015)
- Finland, free school lunch since 1948: Finnish Food Authority, "School meals in Finland"; City of Espoo

Animation made in code. Sound effects and music: made in code. Fonts: Poppins and Lora (SIL OFL).
Voice: synthetic (AI text-to-speech).

#shorts #schoollunch #pizza #aroundtheworld #didyouknow
```

## Tags
school lunch, pizza vegetable, school lunch around the world, tomato paste vegetable, school lunch in france, school lunch in japan, school lunch in finland, rules in other countries, usda, fun facts

## Settings
- Made for kids: **No.** [Likely] Same call as episode 1: a general audience; "for kids" turns off comments and personalised ads.
- Altered or synthetic content: No. [Likely] Plainly a cartoon; the voice is not presented as a real person.
- Category: Education. Language: English. Captions: English (upload the .srt).

## Gates this cut passed
- **Hook gate** (`hooks_report.txt`): 62 (WORKABLE, "The Question"), hook spoken in 4.8 s, all four S's, with `# subject`, `# through-line` and `# frame0` lines. Weaker than ep. 1's 74: the stake rests on "never". Under the scorer fixed on 19 Dec (sentence-initial capitals like "In" and "How" no longer count as names), this hook scores 57 and would fail the gate; the film is finished and, by CLAUDE.md, not reopened for its hook. Its retention after upload is the real test.
- **Research gate** (`REFERENCES.md`): three references over 1M views analysed (upload dates not confirmed).
- **2D gate** (`check2d_report.txt`): 0 errors. 7 warnings, each judged on a frame: six are people walking in or out at the frame edge (the server entering at 32 s, the classmates' line at 35 s, the Finnish line at 46 s, the kid passing the FREE sign at 48-50 s); at 49.0 s the caption touches the passing kid's cheek for one sample, not his eyes or mouth.
- **Scroll-stop gate** (`scroll_report.txt`): PASS. Stake on frame 0, first cut at 1.72 s, 24 shots averaging 2.3 s, nothing near-still for 1.2 s, 43% of cuts on a sound onset, 3.35 words a second, -14.6 LUFS, the last frame loops into the first.
- **Fresh-eyes review:** not run on this cut.
- **Facts:** every claim is in `SOURCES.md`, with what was left out and why. No real person, logo, seal or building is drawn.
- **Weak spots:** the "TODAY" tag shows for about 0.4 s before the whip at 40.8 s; the jar shelf at 42.6 s opens wide, so the jar labels are small until the push-in.

## Render
```
python3 reels/hookgate.py reels/maps/rules/ep02-lunch                                   # hook gate (passed at 62)
CHROME=/opt/pw-browsers/chromium node reels/maps/stick2d/check2d.mjs reels/maps/rules/ep02-lunch   # 2D gate, also writes shots.json
cd reels/maps/rules/ep02-lunch && python3 audio.py                                       # audio/mix.wav from the CUES block in web/shots.js
CHROME=... NODE_PATH=.claude/kit/node_modules node .claude/skills/stick-figure/engine/tools/render.js segments <ids>   # per shot, from the film folder
ffmpeg -f concat -safe 0 -i seg/list.txt -c copy silent.mp4; mux with audio/mix.wav (alimiter, loudnorm I=-14 TP=-3, alimiter), AAC 192k 48 kHz
python3 reels/scrollstop.py reels/maps/rules/ep02-lunch                                  # must PASS before delivery
```
The voice: `tools_voice.py` (Chatterbox, George reference), `tools_assemble.py` (tempo 1.4), `tools_words.py`.
