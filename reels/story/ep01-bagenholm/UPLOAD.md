# One Bad Day, film 1: Anna Bågenholm: upload sheet

**File:** `reels/story/ep01-bagenholm/ep01_bagenholm.mp4` (1920×1080, 30 fps, 5:36, loudness -14 LUFS). Not in git; render with the
commands at the bottom.
**Cover:** `cover_ep01.png` (the two friends at the hole, the clock reading 2:35:00 NO HEARTBEAT).
**Subtitles:** upload `subtitles.srt` as English captions. They are timed to the final voice.

## Before you press publish
1. **Watch the CNN (2009) and BBC interviews** and check two paraphrases against them. Both are narrated, not voiced as quotes:
   - Gilbert's description of her on arrival (ashen, ice cold, looked dead).
   - Anna's later apology ("she is very happy to be alive").

   If either is wrong, change the line in `script.json`, re-voice that line, and re-render.
2. Most of the day's details are cited through English Wikipedia, which in turn cites BBC, CNN, The Lancet and Proto. The two
   medical papers are primary sources. Everything else rests on Wikipedia's sources, so the step 1 viewing is the real check.

## Title
She Lived 2 Hours Without a Heartbeat

The voice confirms it in the first 5.3 seconds: "Before you call someone dead in the cold, hear how Anna lived 2 hours without
a heartbeat." Hook gate: 69 (The Warning), see `hooks_report.txt`.

## Description
```
In May 1999, a young doctor fell through the ice of a frozen stream in northern Norway. Her heart stopped for 2 hours and 35 minutes. Her body cooled to 56.7 °F (13.7 °C), colder than anyone had ever survived. This is how she came back.

0:00 Two skis in the ice
0:23 20 May 1999
1:29 The call
1:52 Under the ice
2:16 Cutting through
2:45 The flight
3:14 Colder than anyone had survived
3:51 Her heart beats again
4:18 Ten days later
4:54 What her case changed

Sources
- Gilbert M, Busund R, Skagseth A, Nilsen PA, Solbø JP. Resuscitation from accidental hypothermia of 13.7 °C with circulatory arrest. The Lancet 2000;355(9201):375–6. doi:10.1016/S0140-6736(00)01021-7
- Hilmo J, Naesheim T, Gilbert M. "Nobody is dead until warm and dead": prolonged resuscitation is warranted in arrested hypothermic victims also in remote areas. Resuscitation 2014;85(9):1204–11. doi:10.1016/j.resuscitation.2014.04.029
- English Wikipedia, "Anna Bågenholm", and the BBC News and CNN reports it cites

This is an animated retelling. The people are drawn figures, not likenesses, and no words are put in anyone's mouth.

Credits
3D models (Sketchfab): Westland Sea King by mgg8 (CC0, repainted plain yellow, markings removed); Operating Table by shashkinv1ad, Heartlung Machine by kevingille, Bed Curtain and Vital Signs Monitor by EDIIIC, Medical Console by OliverTriplett (all CC BY 4.0).
Map data: Natural Earth (public domain). Textures and sky: Poly Haven (CC0). Sound effects: Mixkit (Mixkit Sound Effects Free License).
```

## Tags
Anna Bågenholm, hypothermia, survival story, Norway, frozen, cardiac arrest, Tromsø, Narvik, true story, One Bad Day

## Settings
- Altered or synthetic content: **No** [Likely]. YouTube asks for this label when realistic-looking footage shows something
  that didn't happen. This film is plainly animated, and the events are real.
- Made for kids: No. Category: Education. End screen: 5:22 to 5:36 (the last shot runs 17 s for it).

## Audit (EDITING.md §5), 8 December 2026
| Chapter | Starts | Shots | Average shot | Longest shot | Cues |
|---|---|---|---|---|---|
| Two skis in the ice | 0:00 | 6 | 3.9 s | 5.8 s | 10 |
| 20 May 1999 | 0:23 | 18 | 3.7 s | 5.9 s | 23 |
| The call | 1:29 | 7 | 3.6 s | 5.1 s | 12 |
| Under the ice | 1:52 | 6 | 3.5 s | 4.6 s | 7 |
| Cutting through | 2:16 | 8 | 3.7 s | 5.0 s | 12 |
| The flight | 2:45 | 7 | 4.2 s | 5.8 s | 8 |
| Colder than anyone had survived | 3:14 | 8 | 4.8 s | 10.5 s | 9 |
| Her heart beats again | 3:51 | 6 | 4.1 s | 5.2 s | 12 |
| Ten days later | 4:18 | 8 | 4.5 s | 6.5 s | 7 |
| What her case changed | 4:54 | 5 | 8.3 s | 17.2 s | 6 |

- 79 shots, 4.25 s average. Cues in the first 20 s: 10 (target 8–13). The hook fact ("2 hours without a heartbeat") is spoken by 5.3 s.
- Shots over 7 s, each with something changing inside it:
  - 3:15 (10.5 s): the thermometer fills from 98.6 to 56.7.
  - 4:54 (7.2 s): Anna walks the corridor and The Lancet stamp lands.
  - 5:01 (8.0 s): the "0" lands on "not one", with a hit.
  - 5:18 (17.2 s): the closing rule card, then the end screen; the camera cranes the whole time.
- Two deliberately quiet cuts (4:24 and 4:30, "angry that they saved her" and "a life without dignity"). Every other cut has a cue.
- Gate (`reels/why/check.mjs`, every 0.25 s): 0 label, caption or lint faults. It reported 3 "frame draws slowly" errors
  (5.5–6.7 s at 3:27, 4:16 and 4:18), but those ran while the sound was being remixed on the same CPUs. Timed alone, the same
  frames draw in 1.5, 1.6 and 4.2 s, all under the 5 s limit.
- Not measured by a tool: how far the subject jumps between neighbouring shots. It was checked by eye on the stills of every shot.

## Render
```
F=/story/ep01-bagenholm/film.html
for r in 0:2520 2520:5040 5040:7560 7560:10080; do
  SIZE=1920x1080 GL=swiftshader RANGE=$r node reels/howto/moneylook/render2d.mjs $F video part_${r%%:*}.mp4 30 &
done; wait
# concatenate the parts, then add the sound at -14 LUFS
ffmpeg -f concat -safe 0 -i parts.txt -i audio/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest ep01_bagenholm.mp4
```
