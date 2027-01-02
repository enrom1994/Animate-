> **REPLACED, do not upload.** This sheet belongs to the old 9:25 cut. The film to upload is in `v2/`, with its files in `v2/upload_pack/`.

# Everyday Life in History, ep. 2: the winter of 1709: upload sheet

**File:** `ep02_winter_upload.mp4` (1920×1080, 30 fps, 9:25). Not in git. Rebuild: `bash tools/renderall.sh`, then the encode line at the bottom.
**Subtitles:** `subtitles.srt`, English. **Thumbnail:** `thumb/thumbnail_final.jpg` (2 January 2027), made by the owner in ChatGPT from `thumb/PROMPT.md`. It may only show things that are in the film.

## Before you press publish
1. **Listen once, start to finish.** Voice, music and effects were checked by measurement and speech recognition, not by ear. Listen for the French names: Mâcon, Jeanne, Luc, couvre-feu.
2. **Keep the music credits in the description.** Two tracks are CC BY 4.0 and require them.
3. The owner's opinion line (playbook rule 23) is **not in the film yet**: the owner will give it after watching the finished cut (2026-12-26).
4. The film ends by pointing at film 1, now called "Could You Get Through One Day Without Breaking the Law?" (https://youtu.be/A6GD0PjhFpA, uploaded by 2 January 2027). Check that it is Public, then link it in the end screen.

## Title
How People Survived the Coldest Winter in 500 Years

## Description
```
France, January 1709. The last log is burning, the bucket by the fire has frozen solid, and six people share one bed with a cow standing beside it. This is one night on one small farm, and the year that came after it.

Watch next: Could You Get Through One Day Without Breaking the Law? https://youtu.be/A6GD0PjhFpA

The family is invented. The cold, the prices, the banned seed and the numbers come from the sources below.

0:00 Three in the morning
0:37 Twelve hours earlier
1:37 One room, one fire, one cow
2:25 Burn the wood or save it
3:01 Six people in one bed
4:15 The palace of Versailles
4:53 Forty steps to the wood pile
5:44 Dawn
6:44 The black wheat
7:25 The forbidden seed
8:26 One year later

Sources
- National Geographic History: Europe's winter of 1709 https://www.nationalgeographic.com/history/history-magazine/article/1709-deep-freeze-europe-winter
- Météo-France, interview with Emmanuel Le Roy Ladurie (death toll, after Marcel Lachiver) https://meteofrance.com/meteo-a-z/le-grand-hiver-1709
- Météo-Paris (temperatures) https://www.meteo-paris.com/actualites/le-grand-hiver-de-1709-en-france-et-en-europe
- Bénet of Mâcon, quoted in "Grand hiver de 1709", French Wikipedia
- Saint-Simon, Mémoires (the barley ban, the ice in the glasses)
- Parish register of Colombier-en-Brionnais https://clio-texte.clionautes.org/grand-hyver-1709.html
- A. Roger Ekirch, At Day's Close (beds, animals and sleep at night)
- Merriam-Webster, "curfew"

Death tolls for 1709 are estimates. Historians have given figures from about 200,000 to 800,000. The film uses Lachiver's.

Music
'Awakening' by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au
'Eidolon' by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au
J.S. Bach, Goldberg Variations: Aria and Aria da capo, played by Kimiko Ishizaka (Open Goldberg Variations, CC0)
```

## Tags
great frost of 1709, winter of 1709, coldest winter in history, how people survived winter, life in the 1700s, everyday life in history, Versailles, Louis XIV, famine, curfew, history explained, animated history

## Settings
- Altered or synthetic content: **No** [Likely]: plainly drawn, and the narration is a synthetic voice that imitates nobody.
- Made for kids: No. Category: Education. Over 8 minutes, so mid-roll ads can run. Place them at 3:01 and 6:00, never inside 8:33-8:49.
- End screen: from **9:13** to the end (about 11 s). Place the video element exactly over the ONCE ILLEGAL sign (x 1084-1756, y 138-520).

## Rebuild
`bash tools/renderall.sh`; then
`ffmpeg -i ep02_winter.mp4 -c:v libx264 -b:v 5000k -maxrate 7000k -bufsize 12000k -preset medium -c:a copy -movflags +faststart ep02_winter_upload.mp4`

## Final cut, 26 December 2026
`ep02_winter_upload.mp4`: 9:25.2, 16,956 frames, 369 MB, -14.3 LUFS, peak -1.0 dB. 2D check 0 errors. Editor: publish. Designer: publish once the sowers stand on soil (done and checked on
the finished frames). Waiting for: the owner's full listen, the owner's opinion line (one new voiced line, so one more cut), the thumbnail, and film 1 being public first.
**Sound fix, 26 December (owner's note: the bell rings for no reason):** 19 bell cues cut to 2: when the cow is introduced (1:56) and when her bell guides Bix home in the storm (5:35).
The glassy ting on each price step (6:57 on) is now a soft thud. Checked with `tools/bellfind.py` on the finished file. Picture identical. Now -14.3 LUFS, peak -1.4 dB.

**Approved by the owner, 27 December 2026** ("good in my opinion... basically ready for uploading"). It waits for film 1 to be public. No opinion line was given, so none is in the film.
