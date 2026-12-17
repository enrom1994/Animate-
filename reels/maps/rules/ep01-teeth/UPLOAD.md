# Rules ep. 1: This Baby Tooth Could Get You a Chicken (upload sheet)

**Channel:** the new "rules in other countries" Shorts channel. First episode.
**Look:** the stick-figure style, made entirely in code (three.js 3D set, our own characters, no AI images or video). One set, the
Tooth Yard: a small house with an open bedroom, roof, front step, kennel, chicken coop, washing line and apple tree. One presenter,
Tam, tries every custom himself; each country is a flag badge, with no national costumes or caricatures. A TEETH LEFT counter drops
from 20 as he loses a tooth per custom. Slow motion only on the four throws; the world freezes once, on "the tooth fairy is the new one".
**File:** `ep01_teeth.mp4`: 1080×1920, 30 fps, 2,183 frames, 72.8 s, 88.4 MB, -14.4 LUFS, true peak -1.9 dBTP (sound re-muxed through a limiter on 17 Dec; picture from the re-render of 17 Dec with the Spain, Ratoncito, Korea, next-day and storybook shots fixed; joins checked frame by frame, whole cut reviewed at 2 fps). Not in git (re-render with the commands at the bottom).
**Cover frame:** 0:01.2 (Tam's gap-toothed grin with the big "20"); `cover.png` is that frame. Pick it in the Shorts cover picker.
**Captions:** upload `subtitles.srt` as English.

## Title
This Baby Tooth Could Get You a Chicken

Line 1 ("You lose 20 baby teeth. In Mali, one could get you a chicken. But how?") confirms the title inside the first 5 s, and the
chicken is paid off at 0:54 before the twist.

## Description
```
Where does a lost baby tooth go? Under a pillow in America, to a mouse in Spain and France, into a shoe in South Africa, onto the roof in Korea, up to the sun in Iraq, Jordan, Egypt and Sudan, to the dog in Mongolia, and into the chicken coop in Mali. And the tooth fairy turns out to be the newcomer.

Sources
- A full set of baby teeth is 20 (Wikipedia, "Deciduous teeth")
- Mali chicken coop; US tooth fairy and the 2025 average of about $5 (Delta Dental via Axios); La Petite Souris; the South African Tooth Mouse and the shoe; Korea's roof and the magpie; Japan's upper teeth down and lower teeth up; Iraq, Jordan, Egypt and Sudan throwing it to the sun; the tooth fairy's earliest known print mention, a 1908 "Household Hints" item in the Chicago Daily Tribune (Wikipedia, "Tooth fairy")
- Ratoncito Pérez and Luis Coloma's 1894 tale for the eight-year-old king (Wikipedia, "Ratoncito Pérez")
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

## EDITING.md §5 audit
- Hook spoken at 0.0 s (5.0 s long); it passed the hook gate at 74 (`hooks_report.txt`). Research gate: three references over 1M views analysed (`REFERENCES.md`).
- 30 shots in 72.8 s on one set, with a new framing inside most shots (punch-ins, orbits, low angles, a top-down, the sun close-up), whips on the cuts after 20 s, slow motion only on four throws, one freeze.
- Sound: garden, bedroom, coop and night beds; 71 cues, 13 in the first 20 s; the freeze drops to a muffled bed and reverses into time stopping. Mixed to -14 LUFS.
- Every custom and number is traced in `SOURCES.md`. Line 3 now says the fairy pays "about five dollars" (W1: $5.01 in 2025), which sets up the closing "five dollars".
- Left out for want of a source: the Sri Lanka squirrel, the go-away bird, the Greek and Turkish crows, the gazelle tooth, Mongolia's reason, Japan's reason.
- Real people: King Alfonso XIII is named only in `SOURCES.md`; on screen he is a crown on a pillow. The 1908 paper is a plain page with no masthead.
- Fresh-eyes review (`REVIEW.md`): 17 points, each answered under "Answers".
- The 4 S's (17 Dec): every line passes Simple and Super clear in `hookgate.py`. Six lines were rewritten from passive voice or long sentences and re-voiced (America, the 1894 king, Japan, Iraq, Mongolia, Mali), and line 14 now reads "The oldest known record of her? 1908." The crown shot was rebuilt: a real crown (band, velvet cap, five points, gems), filmed low on the pillow.

## Layout gate (`stick/check.mjs`)
0 errors, 22 warnings, each judged on a still. The BLOCKED warnings are the intended close-ups (pillow, crown, mouse, shoes, dog). The
Z-FIGHT warnings are two overlapping leaf clumps of the same apple tree, 11-25 px of the same green. The HEAD-CUT warnings are punch-ins
with 87-91% of the head in frame. `gate_pass.json` stamps this version, and the renderer refuses a video of any other.

## Render
```
SIZE=1080x1920 RANGE=0:546 node reels/howto/moneylook/render2d.mjs /maps/rules/ep01-teeth/film.html video part_0.mp4 30   (four parts of 546 frames, to 2183)
python3 reels/maps/rules/ep01-teeth/tools_sound.py   # writes audio/mix.wav (cut times from shots.json)
ffmpeg -f concat ... -c copy joined.mp4; mux with audio/mix.wav, loudnorm I=-14:TP=-1.5:LRA=11, AAC 192k
```
Sounds: `python3 .claude/kit/sfx/fetch.py` (Mixkit, gitignored). The voice: `tools_voice.py` (Chatterbox, George reference), `tools_assemble.py`, `tools_words.py`.
