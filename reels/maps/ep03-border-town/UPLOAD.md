# Maps ep. 3: This Library Is in 2 Countries (upload sheet)

**Look:** the stick-figure style, made entirely in code (three.js 3D sets, our own characters, a painterly filter on the world, no AI images).
**File:** `ep03_border_town.mp4`: 1080×1920, 30 fps, 2,399 frames, 80.0 s, mixed to -14 LUFS. Not in git (re-render with the commands at the bottom).
**Cover frame:** 0:01.8 (the kid smiling under the CANADA and USA flags, caption "BETWEEN 2 COUNTRIES"); `cover.png` is that frame. Pick it in the Shorts cover picker. Final file: 1080×1920, 2,399 frames, 80.0 s, 129.9 MB, -14.1 LUFS (fifth cut: arms and held things kept out of heads and bodies, the sip placed by rule, Canadian door brown).
**Captions:** upload `subtitles.srt` as English (40 cues, the script's spelling on the voice's timing).

## Title
This Library Is in 2 Countries

Line 1 ("You can walk between 2 countries in this library. So why did Canadians lose the front door?") confirms the title inside 5.3 s.

## Description
```
The Haskell Free Library and Opera House sits right on the US–Canada border: a black line crosses its floor, the books and the stage are in Canada, and the front door is in America. Here's how that happened, and why Canadians lost the front door in 2025.

Sources
- The library and opera house: built 1901–1905 on the border on purpose by Canadian-born Martha Stewart Haskell and her son Horace; library and stage in Stanstead, Quebec, main entrance in Derby Line, Vermont; the black line on the floor; Canadians could use the front door without reporting to customs if they went straight back; from 1 October 2025 they had to pass US customs first; a fundraiser asked for CA$100,000 and raised CA$170,000 within a week; the temporary entrance up three flights, through the opera house and down three; the permanent Canadian entrance, opened 2026 (Wikipedia, "Haskell Free Library and Opera House")
- Canusa Street, the street itself in Canada with US driveways opening onto it; Derby Line's water from Canadian wells (Wikipedia, "Stanstead, Quebec"; "Derby Line, Vermont")
- The border north of the 45th parallel after an 18th-century survey, kept by the 1842 Webster–Ashburton Treaty (Wikipedia, "Derby Line, Vermont")

Animation made in code. Textures: Poly Haven (CC0). Sound effects: Mixkit. Fonts: Anton and Montserrat (SIL OFL).
Voice: synthetic (AI text-to-speech).

#shorts #geography #maps #canada #usa
```

## Tags
geography, maps, us canada border, haskell free library, derby line, stanstead, border town, canusa street, 45th parallel, geography facts, library on the border

## Settings
- Made for kids: No. Altered or synthetic content: No. [Likely] YouTube's label targets realistic depictions; this is plainly a cartoon, and the voice is not presented as a real person.
- Category: Education. Language: English. Captions: English (upload the .srt).

## EDITING.md §5 audit
- Hook spoken at 0.0 s; line 1 passed the hook gate at 67 (`hooks_report.txt`), 5.3 s spoken. Research gate: three references over 1M views analysed (`REFERENCES.md`, `SCRIPT.md`).
- 30 shots in 80 s, with a new framing inside most shots on the key words (punch-ins, orbits, low angles, overheads, tilted horizons, the tilt up the library, the building rising, the cutaway of the stairs), 12 whip pans with motion blur, a shake on every impact, handheld drift throughout (`stick/camera.js`, `stick/STYLE.md`).
- Sound: 86 cues, 13 in the first 20 s (target 8–13); a town bed outside, room tone inside; whooshes on the cuts after the opening; doors, water, surveyor's tape, construction, coins, cheering, steps. Mixed to -14 LUFS.
- Every number and claim traced in `SOURCES.md`. Line 3 says the border runs "along" Canusa Street, since the street itself is in Canada. Left out because the sources disagree or don't support them: "drunk surveyors", the seat count, the new entrance's cost.
- No logos, insignia or brands: the official's uniform is plain grey; the two national flags appear only as country badges. The library's look beyond its granite walls and three floors (roof, tower, porch) is stylized, not a survey of the real building.
- Real people: Martha Stewart Haskell is a generic stick figure in period dress, with no invented likeness or quote. The surveyors, the official and the townsfolk are generic characters.

## Layout gate (`stick/check.mjs`)

First render (14 Dec): about 25 overlap faults found on review: the yellow border painted over people and walls, flags and stamps on
heads, labels off the frame or behind the caption, the camera inside a maple crown, faces cut by the frame. Re-cut: the border is now
a 3D line on the ground, overlays fit themselves to the frame, every flagged shot re-framed. Gate on the re-render: **0 errors,
17 warnings**, each judged on a still (pointer over the kid's coat, tricorn tips at the top edge, the near surveyor under the caption
for 0.3 s while the camera rises, the floor-level line shot, dashed routes behind the walker).

Second re-cut (14 Dec): the maples stood in the houses' porches. Trees are now placed by a clearance rule against every house box, and
the gate tests scenery on every frame: scenery inside scenery, a person inside a wall, step or trunk, feet floating or sunk, set pieces
in the air, a tree on a road, pavement or driveway. It caught and the cut fixes: Ami floating 0.2 m at the door (shot 3), the neighbour
sunk into the kerb (18 s), and the stair cutaway walking through end walls, the stage and the seats over gaps between treads. The
library now has real doors in its east and upper walls, solid treads and landings, and the walk is timed to "crossed" and "came".
Every standing character is settled onto what is under them each frame (`stick/ground.js`). Gate: **0 errors, 17 warnings** judged
on stills; `gate_pass.json` stamps this version and the renderer refuses a video of any other.

Third re-cut (14 Dec), flicker and layout:
- **Flicker (Z-FIGHT gate check):** the new Canadian door sat on a window; window glass and frames were 1 cm apart or flush with the
  walls; the opera floor sat on the ceiling slab; the front door was flush inside its frame; chair backs met the seats; Canusa Street
  and the side street overlapped. All now 2 cm or more apart; the gate draws the world twice in opposite orders and fails any overlap.
- **Library on the street (ON-ROAD check):** Canusa Street ran under the library and the side street clipped the tower. Canusa now
  ends at the side street, 10 m short of the library; the side street moved 3 m east.
- **Last shot:** the camera goes round to the real Canadian door; each door label shows only while its door is in view.
- **Flashing on fast moves (STROBE check):** the motion blur now follows the picture's whole motion (pan, zoom and roll) and is a
  smooth two-pass streak, so bricks, shelves and seats no longer jump as separate copies. Chair legs thickened to 8 cm.

## Render
```
SIZE=1080x1920 RANGE=0:600 node reels/howto/moneylook/render2d.mjs /maps/ep03-border-town/film.html video part_0.mp4 30   (and 600:1200, 1200:1800, 1800:2399)
python3 reels/maps/ep03-border-town/tools_sound.py   # writes audio/mix.wav (cut times from shots.json)
ffmpeg -f concat ... -c copy joined.mp4; mux with audio/mix.wav, loudnorm I=-14:TP=-1.5:LRA=11, AAC 192k
```
Assets: `python3 reels/maps/fetch_assets.py` (Poly Haven textures, gitignored). The voice: `tools_voice.py` (Chatterbox, George reference), `tools_assemble.py` at tempo 1.12, `tools_words.py`.
