# Maps pilot 2: The Island That Can See Tomorrow (upload sheet)

**Look:** the new stick-figure style, made entirely in code (three.js 3D sets, our own characters, a painterly filter on the world, no AI images).
**File:** `ep02_diomede.mp4`: 1080×1920, 30 fps, 1,874 frames, 62.5 s, -14.1 LUFS, 91 MB. Not in git (re-render with the commands at the bottom).
**Cover frame:** about 0:22.5 (both islands from the air, the yellow date line between them, YESTERDAY ISLAND and TOMORROW ISLAND labelled); `cover.png` is that frame. Pick it in the Shorts cover picker.
**Captions:** upload `subtitles.srt` as English (34 cues, the script's spelling on the voice's timing).

## Title
The Island That Can See Tomorrow

Line 1 ("You can see tomorrow from America, 4 km away, but never go there. Why?") answers the title's promise inside 5 s.

## Description
```
Two islands, under 4 km apart. One is American, one is Russian, and the International Date Line runs between them, so one is called Yesterday Island and the other Tomorrow Island. Here's why nobody crosses.

Sources
- Diomede Islands: 3.8 km apart; Big Diomede 21 hours ahead of Little Diomede (20 in summer); ice bridge in the right winters; Big Diomede's people relocated to the mainland (Wikipedia, "Diomede Islands")
- "Yesterday Island" and "Tomorrow Island"; crossings until the Soviet Union closed the border in 1948; the "Ice Curtain"; 77 residents in 2023 (Wikipedia, "Little Diomede Island", US Census Bureau estimate)
- Lynne Cox's swim, 7 August 1987, in ice-cold water, about two hours; Big Diomede: no permanent residents, a weather station and a border base (Wikipedia, "Big Diomede")

Animation made in code. Textures: Poly Haven (CC0). Sound effects: Mixkit. Fonts: Anton and Montserrat (SIL OFL).
Voice: synthetic (AI text-to-speech).

#shorts #geography #maps #alaska #russia
```

## Tags
geography, maps, diomede islands, bering strait, international date line, alaska, russia, yesterday island, tomorrow island, ice curtain, lynne cox, geography facts

## Settings
- Made for kids: No. Altered or synthetic content: No. [Likely] YouTube's label targets realistic depictions; this is plainly a cartoon, and the voice is not presented as a real person.
- Category: Education. Language: English. Captions: English (upload the .srt).

## EDITING.md §5 audit
- Hook spoken at 0.0 s; line 1 passed the hook gate at 71 (`hooks_report.txt`), 4.4 s spoken.
- 24 shots in 62.5 s, average 2.6 s, with a new framing inside most shots on the key words (about 60 camera set-ups in all, one every ~1 s): punch-ins, orbits, low angles, overheads, tilted horizons, tilt reveals, 8 whip pans with motion blur, a shake on every impact, handheld drift throughout (`stick/camera.js`, rules in `stick/STYLE.md`).
- Sound: 58 cues, 13 in the first 20 s (target 8–13); wind and sea beds; whooshes on the cuts. Mixed to -14 LUFS.
- Every number and claim traced in `SOURCES.md`. No logos, insignia or brands: the border post and boats are unmarked; the two national flags appear only as country badges.
- Real people: Lynne Cox is shown only as a small swimmer in a yellow cap from a distance, with no invented likeness or quote. The Iñupiat families are generic characters, shown with respect.

## Render
```
SIZE=1080x1920 RANGE=0:470 node reels/howto/moneylook/render2d.mjs /maps/ep02-diomede/film.html video part_0.mp4 30   (and 470:940, 940:1410, 1410:1874)
python3 reels/maps/ep02-diomede/tools_sound.py   # writes audio/mix.wav
ffmpeg -f concat ... -c copy joined.mp4; mux with audio/mix.wav, loudnorm I=-14:TP=-1.5:LRA=11, AAC 192k
```
Assets: `python3 reels/maps/fetch_assets.py` and the story assets (Poly Haven textures), all gitignored.
