# Maps ep. 4: This Village Has No Roads (upload sheet)

**Look:** the stick-figure style, made entirely in code (three.js 3D sets, our own characters, a painterly filter on the world, no AI images).
One set (the canal at the first bridge, the kid's mark on the quay); the camera moves around it, and the story happens to that spot: the
village lifts away to the peat bog of the past, the trenches flood into lakes, the old boats pass under the bridge, a 1958 film crew
sets up beside him, and the tourists arrive. Slow motion only on the action beats: the punt clearing the bridge, the bread throw, the
wedding petals.
**File:** `ep04_giethoorn.mp4`: 1080×1920, 30 fps, 2,047 frames, 68.2 s, 159.8 MB, -14.2 LUFS (render of 15 Dec, joins checked). Not in git (re-render with the commands at the bottom).
**Cover frame:** 0:07.6 (the kid smiling under the GIETHOORN title); `cover.png` is that frame. Pick it in the Shorts cover picker.
**Captions:** upload `subtitles.srt` as English (the script's spelling on the voice's timing).

## Title
This Village Has No Roads

Line 1 ("You could never drive to your house here. 176 bridges and no roads. Why?") confirms the title inside the first 5 s.

## Description
```
Giethoorn, in the Netherlands, has 176 bridges and no road through its old village: just one footpath and the water. Nobody planned a pretty water village. The canals were dug to carry away peat, and the digging left whole lakes behind. Then a 1958 film brought the tourists.

Sources
- No road through the old village, one cycle and footpath, transport by water; 176 bridges; houses on islands reached by bridges; bridges high so a punter and hay boats pass under (Wikipedia, "Giethoorn", English and Dutch)
- Canals dug to carry away peat; lakes formed by peat digging; punters carried the baker's goods, weddings and funerals (Wikipedia NL, "Giethoorn")
- Peat used as fuel (Wikipedia, "Peat")
- Bert Haanstra's comedy Fanfare filmed there in 1958, tourism grew after it; an estimated 1 to 1.5 million tourists a year (2020 estimate); population under 3,000 (Wikipedia, "Giethoorn", EN and NL)

Animation made in code. Textures: Poly Haven (CC0). Sound effects: Mixkit. Fonts: Anton and Montserrat (SIL OFL).
Voice: synthetic (AI text-to-speech).

#shorts #geography #netherlands #giethoorn #maps
```

## Tags
geography, giethoorn, netherlands, village with no roads, venice of the north, canals, peat, fanfare 1958, dutch village, geography facts, travel facts

## Settings
- Made for kids: No. Altered or synthetic content: No. [Likely] YouTube's label targets realistic depictions; this is plainly a cartoon, and the voice is not presented as a real person.
- Category: Education. Language: English. Captions: English (upload the .srt).

## EDITING.md §5 audit
- Hook spoken at 0.0 s; line 1 passed the hook gate at 69 (`hooks_report.txt`; the two 70s were a false claim and an over-long line). Research gate: three references over 1M views analysed (`REFERENCES.md`).
- 38 shots in 68 s on one set, with a new framing inside most shots (punch-ins, orbits, low angles, overheads, the rewind, crane-ups), whips on the cuts, slow motion only on three action beats.
- Sound: beds per era (river and wind; wind over the bog and rising water; projector hum in 1958; a fair crowd for the tourists), 82 cues, 13 in the first 20 s; no cue on the funeral boat. Mixed to -14 LUFS.
- Every number and claim traced in `SOURCES.md`. 176 bridges (both Wikipedia pages; one reference Short says 167, expect a comment or two). "Fewer than 3,000" covers every population figure. "Hundreds of visitors for every person" follows from 1 million / under 3,000. Left out: the goat-horn name legend, "electric whisper boats", Fanfare's 2.6 million viewers.
- No logos or brands; the no-cars sign is a generic red-ringed disc. Real people: Bert Haanstra and the actors are not drawn; the film crew and bands are generic characters.
- Fresh-eyes review (`REVIEW.md`): 18 points, each answered under "Maker's answers".

## Layout gate (`stick/check.mjs`)
0 errors, 51 warnings, each kind judged on a full-size still: head cuts are crowd extras at the frame edge or one sample during a whip;
captions over faces are brief (the "WHY?" caption sits over a boatman seen as a dot from directly above); the Z-FIGHT warnings are
7-20 px on bridge rail ends. `gate_pass.json` stamps this version and the renderer refuses a video of any other.

## Render
```
SIZE=1080x1920 RANGE=0:512 node reels/howto/moneylook/render2d.mjs /maps/ep04-giethoorn/film.html video part_0.mp4 30   (and 512:1024, 1024:1536, 1536:2047)
python3 reels/maps/ep04-giethoorn/tools_sound.py   # writes audio/mix.wav (cut times from shots.json)
ffmpeg -f concat ... -c copy joined.mp4; mux with audio/mix.wav, loudnorm I=-14:TP=-1.5:LRA=11, AAC 192k
```
Assets: `python3 reels/maps/fetch_assets.py` (Poly Haven textures, gitignored). The voice: `tools_voice.py` (Chatterbox, George reference), `tools_assemble.py`, `tools_words.py`.
