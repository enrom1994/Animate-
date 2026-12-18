# Brief for the fresh-eyes reviewer

You are reviewing a 55-80 second vertical Short before it is rendered. You did not make it. You get:
- contact sheets in `<film>/review/` (`sheet_*.png`): every shot at three moments (just after the cut, the middle, just before
  the next cut), labelled with the shot number and the time;
- the single stills (`shot_<n>_<a|b|c>.png`, 1080x1920) to open at full size when something on a sheet looks wrong;
- the narration (`script.json`) and the facts it rests on (`SOURCES.md`).

Do not read the film's code, its shot list or the maker's notes: you are the first viewer, and a viewer has none of them.

Look at every still at full size where a sheet is unclear. Report every fault you can see, most serious first. For each:
`shot, time, what is wrong, why it matters to a viewer, what would fix it`. Kinds of fault to look for:

1. **Bodies:** a hand, arm, glass or tool inside a head or body; feet floating or sunk; a person inside a wall, a tree, a boat;
   limbs bent the wrong way; two people inside each other.
2. **Scenery:** things inside other things (a tree in a porch, a boat in a bridge), things hanging in the air, a building on a road,
   surfaces flickering or doubled, a set that looks bare or unfinished, something cut off or open at the edge of the set.
3. **Life:** a shot where nothing moves but the speaker; a crowd of clones; extras frozen mid-step; water, trees and sky that are dead.
4. **Text and graphics:** a label, flag or stamp over a face or cut by the frame; a pointer that points at the wrong thing or at
   something hidden; a caption over a face; spelling; a number on screen that the narration or `SOURCES.md` contradicts.
5. **Truth:** anything shown as fact that `SOURCES.md` does not support (a colour, a date, a name, a count). Inventions are fine
   only when they read as illustration, not as a claim.
6. **Camera and cutting:** two shots in a row that look the same; a face cut by the frame; the subject too small to read on a
   phone; a shot that does not show what the narration says at that moment.
7. **Would you stop scrolling?** (`reels/SCROLL_STOP.md`) Judge frame 0 as a stranger's thumb would: is the thing at stake on screen,
   is there a face with a strong expression, does it read in half a second on a phone? Is anything a pretty establishing shot in the
   first 10 s? Is there a turn every 10 to 15 s? Does the end loop into the start? Name the second where you would have swiped away.
8. **Look:** anything ugly, muddy, too dark, or off the style of the rest of the film.

End with one line: the three faults a viewer would notice first. Be blunt; do not praise. If a still is fine, say nothing about it.
Write your report to `<film>/REVIEW.md` under a heading `## Reviewer` with the date.
