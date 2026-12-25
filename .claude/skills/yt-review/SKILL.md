---
name: yt-review
description: Review a FINISHED YouTube video before upload, as a video editor and a graphic designer who did not make it. Finds pacing drops, bad cuts, weak shots, drawing faults, unreadable text, picture and words that disagree, and thumbnail problems, each with a timestamp and a fix, then gives a publish / don't publish verdict. Use for "review the edit", "check the video before upload", "editor review", "is this ready to publish", or a finished mp4.
---

# yt-review

`yt-edit` cuts raw recordings and `yt-audit` looks at a whole channel. This one reviews one finished film.

## 1. Prepare

    python3 .claude/skills/yt-review/prep.py <video.mp4> <new folder> --srt <subtitles.srt> --cues <cues.json>

Our own films have `cues.json`; leave it out for any other video. Without it cuts are
found in the picture, which misses whip pans and soft cuts (11 found in our 24-shot lunch Short), so don't trust that count. Also run the pace check for long films
(`reels/tools/cinetic/tempo.py`) or `reels/scrollstop.py` for Shorts, and measure loudness.

## 2. Two reviewers, not the maker

When the user asks for a review, start two separate agents. Give each the prep folder, the script, the sources and the
thumbnails, but not the maker's opinion of the film. They look at every sheet, and pull full-size frames of anything suspect.

- **Video editor:** the first 30 seconds, pace, cuts and transitions, shots that outstay their line, jumps in place or
  position, picture against words (years, names, counts), repeated shots, where sounds land, the ending.
- **Graphic designer:** drawing faults (limbs through things, floating or cut objects), text size and contrast at phone size,
  labels covering things, colour, consistency of characters and props, maps, thumbnail against title.

## 3. What each one returns

- **Must fix / should fix / minor**, each with a timestamp, what is wrong, and the specific fix.
- **Drop-off table** (editor): timestamp, what happens, why viewers leave, the fix. Three to six rows, no padding.
- **Open loops** (editor): each question the film raises, and the time it is answered, or DROPPED.
- **What works:** two to four moments, so a fix does not break them.
- **The one change** that would help most.
- **Verdict:** publish, or don't publish yet.

Every note points at something visible in a frame or present in the script. No general advice.

## 4. After

The maker checks each note against the film before acting, fixes it or writes down why not, and sends the new cut back to the
SAME two reviewers. Keep it all in `<film>/EDIT_REVIEW.md`.

## Limits, say them every time

- Nobody here can hear. Loudness and timing are measured; the user must listen once through.
- The drop-off table is a prediction. Once the film is up, `yt-retention` reads the real curve; trust that over this.

The drop-off table and open-loop check are adapted from claude-watch by Alex Larcheveque (MIT licence).
