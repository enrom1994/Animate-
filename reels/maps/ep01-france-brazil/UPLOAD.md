# Maps pilot 1: Why Does France Border Brazil? (upload sheet)

**File:** `ep01_france_brazil.mp4`: 1080×1920, 30 fps, 67.1 s, 2,012 frames, -14.3 LUFS, 47 MB. Not in git (re-render with the commands at the bottom).
**Cover frame:** about 0:17.5 (French Guiana in the flag, "IT IS FRANCE"); `cover.png` is that frame. Pick it in the Shorts cover picker.
**Captions:** upload `subtitles.srt` as English (32 cues, timed to the voice).

## Title
Why Does France Border Brazil?

Line 1 ("You can fly 7,000 km from Paris and never leave France. But why?") delivers what the title asks inside 5 s.

## Description
```
France's longest land border isn't with Spain. It's with Brazil, through the rainforest. Here's why France keeps a piece of South America, and what it does there.

Sources
- French Guiana: French department since 19 March 1946; EU outermost region (European Parliament factsheet on the outermost regions; European Commission regional fiche, French Guiana)
- Brazil–France border, about 730 km (Wikipedia, "Brazil–France border"; CNES Géoimage)
- Kourou, 5°3' N (ESA, "Europe's Spaceport"); equator spin speed about 460 m/s at Kourou
- Oyapock bridge: finished 2011, opened March 2017 (Wikipedia, "Franco-Brazilian Binational Bridge")
- Paris to Cayenne: 7,078 km great-circle distance

Map imagery: NASA Blue Marble (via NASA GIBS). Borders: Natural Earth (public domain). Sound effects: Mixkit. Font: Anton (SIL OFL).
Voice: synthetic (AI text-to-speech).

#shorts #geography #maps #france #brazil
```

## Tags
geography, maps, france, brazil, french guiana, borders, kourou, ariane, europe spaceport, geography facts

## Settings
- Made for kids: No. Altered or synthetic content: No (the map is real imagery and the voice is not presented as a real person). [Likely] YouTube's label targets realistic depictions of real people or events, which this isn't.
- Category: Education. Language: English. Captions: English (upload the .srt).

## EDITING.md §5 audit
- Hook spoken at 0.0 s; line 1 passed the hook gate at 71 (`hooks_report.txt`), 4.4 s spoken.
- 13 shots in 67 s, average 5.2 s: slightly over the 3–5 s target. Every shot has motion inside it (camera fly-to, counters, cut-outs lifting, labels), none is a held still.
- Sound: 35 cues, 12 in the first 20 s (target 8–13). Mixed to -14.3 LUFS integrated.
- Every number traced in `SOURCES.md`. No logos or brands. Joins between the four render parts checked frame by frame (502/503, 1005/1006, 1508/1509).

## Render
```
SIZE=1080x1920 RANGE=0:503 node reels/howto/moneylook/render2d.mjs /maps/ep01-france-brazil/film.html video part_0.mp4 30   (and 503:1006, 1006:1509, 1509:2012)
python3 reels/maps/ep01-france-brazil/tools_sound.py   # writes audio/mix.wav
ffmpeg -f concat ... -c copy joined.mp4; mux with audio/mix.wav, loudnorm I=-14:TP=-1.5:LRA=11, AAC 192k
```
Assets: `python3 reels/maps/fetch_assets.py` (NASA tiles and Natural Earth, gitignored).
