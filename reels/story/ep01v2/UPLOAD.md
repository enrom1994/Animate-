# One Bad Day, film 1 (v2, look A): Anna Bågenholm: upload sheet

**File:** `reels/story/ep01v2/ep01v2_bagenholm_upload.mp4` (1920×1080, 30 fps, 6:48, 12,238 frames, loudness -14.1 LUFS; an 8 Mbps copy of the 2.3 GB master `ep01v2_bagenholm.mp4`). Not in git; render with the
commands at the bottom.
**Cover:** `cover_ep01v2.png` (1280×720): the opening frame, 3.4 s in. The two friends kneel at the hole, gripping the skis, against the low sun.
**Subtitles:** upload `subtitles.srt` as English captions (125 cues, timed to the final voice).
**This replaces v1** (`reels/story/ep01-bagenholm/`). Upload only one of the two.

## Before you press publish
1. **Watch the CNN (2009) and BBC interviews** and check two paraphrases against them. Both are narrated, not voiced as quotes:
   - Line 56: Gilbert's description of her on arrival (ashen, ice cold, looked absolutely dead).
   - Line 75: Anna later telling them she's sorry, and that she's very happy to be alive.

   If either is wrong, change the line in `lines.json`, delete its wav in `audio/lines/`, run `tools_voice.py`, then
   `tools_assemble.py`, `tools_sound.py` and `tools_srt.py`, and re-render.
2. The day's details rest on English Wikipedia and the BBC, CNN, Lancet and Proto reports it cites. The two medical papers are
   primary sources. The step 1 viewing is the real check. See `../ep01-bagenholm/SOURCES.md` and the checks at the end of
   `SCRIPT.md`.

## Title
Trapped Under the Ice for 80 Minutes

It raises the question; it doesn't answer it. The film opens on the friends holding the skis and gives the first answer, her
heart beating again, at 4:44. The second answer, whether she wakes, comes at 5:10. See `../ep01-bagenholm/OPENING.md`.

## Description
```
Two doctors kneel on a frozen mountain stream in northern Norway, holding on to a pair of skis. Their friend is under the ice. This is the true story of 20 May 1999, told minute by minute.

0:00 The ice
1:06 One more run
2:02 The air pocket
3:03 The shovel
3:51 Warm and dead
4:59 Ten days
5:46 Why she lived

Sources
- Gilbert M, Busund R, Skagseth A, Nilsen PA, Solbø JP. Resuscitation from accidental hypothermia of 13.7 °C with circulatory arrest. The Lancet 2000;355(9201):375–6. doi:10.1016/S0140-6736(00)01021-7
- Hilmo J, Naesheim T, Gilbert M. "Nobody is dead until warm and dead": prolonged resuscitation is warranted in arrested hypothermic victims also in remote areas. Resuscitation 2014;85(9):1204–11. doi:10.1016/j.resuscitation.2014.04.029 (1999–2013: 9 of 24 patients survived)
- English Wikipedia, "Anna Bågenholm", and the BBC News and CNN reports it cites

This is an animated retelling. The people are drawn as silhouettes, not likenesses, and no words are put in anyone's mouth.

Credits
3D models (Sketchfab): Mannequin Female by sketchpunk (CC BY 4.0); Westland Sea King by mgg8 (CC0, repainted plain yellow, markings removed).
Textures and sky: Poly Haven (CC0). Sound effects: Mixkit (Mixkit Sound Effects Free License).
```

## Tags
Anna Bågenholm, hypothermia, survival story, Norway, frozen, under the ice, cardiac arrest, Tromsø, Narvik, true story, One Bad Day

## Settings
- Altered or synthetic content: **No** [Likely]. YouTube asks for this label when realistic-looking footage shows something
  that didn't happen. This film is plainly animated, and the events are real. The narration is a synthetic voice, which YouTube
  does not ask to be labelled when it isn't made to sound like a real person.
- Made for kids: No. Category: Education. End screen: 6:34 to 6:48 (the last card holds 14 s for it).

## Audit (EDITING.md §5, with the long-film rules in §4 and CLAUDE.md), 9 December 2026
| Chapter | Starts | Shots | Average shot | Longest shot |
|---|---|---|---|---|
| The ice | 0:00 | 19 | 3.5 s | 6.2 s |
| One more run | 1:06 | 11 | 5.1 s | 7.8 s |
| The air pocket | 2:02 | 17 | 3.6 s | 6.1 s |
| The shovel | 3:03 | 17 | 2.8 s | 5.0 s |
| Warm and dead | 3:51 | 15 | 4.5 s | 12.6 s |
| Ten days | 4:59 | 11 | 4.3 s | 8.5 s |
| Why she lived | 5:46 | 13 | 4.7 s | 19.3 s |

- 103 shots, 4.0 s average. Long film: no hook gate and no cue count for the first 20 s (CLAUDE.md, EDITING.md §4).
- Shots over 7 s, each with something moving or changing inside it:
  - 1:06 (7.8 s): the date card over the ravine, the camera craning in.
  - 1:20 (7.1 s) and 1:31 (7.7 s): the three skiers getting ready, the camera tracking.
  - 4:08 (12.6 s): the thermometer, falling from 98.6 to 56.7 while the line is spoken.
  - 5:31 (8.5 s): Anna walking the corridor toward the team.
  - 6:29 (19.3 s): the closing rule card, then the end screen.
- Three shots of about 1 s on "Ten minutes. Twenty. Forty." (0:30–0:33): a deliberate quick run of time passing.
- Sound: places set the bed (wind and stream, water under the ice, rotor, room tone and machines), about 18 dB under the voice.
  Hits only on the turns (the ice giving way, the spade going through, the first heartbeat). Silence under "Her heart stops",
  "Nothing", "angry that they saved her" and "They didn't".
- Voice: every sentence checked by speech recognition against the script. Four failed and were re-voiced until they passed.
- Not measured by a tool: how far the subject jumps between neighbouring shots. It was checked by eye on stills of every shot.

## Render
```
F=/story/ep01v2/film.html
for r in 0:3060 3060:6120 6120:9180 9180:12239; do
  SIZE=1920x1080 GL=swiftshader RANGE=$r node reels/howto/moneylook/render2d.mjs $F video part_${r%%:*}.mp4 30 &
done; wait
# concatenate the parts, then add the sound at -14 LUFS
ffmpeg -f concat -safe 0 -i parts.txt -i reels/story/ep01v2/audio/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest ep01v2_bagenholm.mp4
```
