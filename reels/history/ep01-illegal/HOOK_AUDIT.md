# Hook audit, 24 December 2026 (cut of 23 December)

This is a 16:9 film, so two things do the work a Short's first frame does: the **title and thumbnail** win the click, the
**first 30 seconds** keep it. CLAUDE.md exempts long films from the hook formula, not from the 4 S's.

## The 4 S's
| S | Now | Verdict |
|---|---|---|
| Subject | First words: "Istanbul, 1633. A coffee house, late at night." A place and a time; nothing says "everyday things that were illegal". The hook line says "this cup", never "coffee" | Fails |
| Stakes | "This cup could get you killed" is strong, but starts at 6.6 s and lands on "killed" at about 10 s | Right line, too late |
| Simple | No word of four or more syllables outside names and numbers, in all 90 lines | Passes |
| Super clear | No sentence over 16 words, no passive voice, in all 90 lines | Passes |

## Scroll-stop, first 36 seconds
| Check | Measured | Verdict |
|---|---|---|
| Frame 0 reads at a glance | Brightness 2 of 255: black, a 1.2 s fade-in. Bix is small and calm in a dark room | Fails |
| New picture by 2.5 s | First cut at 6.4 s | Fails |
| Motion in the first 3 s | 1.2 (3-6.4 s: 0.8). The bans montage at 19-28 s: 5.9. The Shorts minimum is 5.0 | Fails |
| Question asked early | "So why would anyone ban..." at 28.7 s (the Shorts rule is 10 s) | Late |
| Pay-off of the title | Title card at 33 s, first ban explained at 36 s | Late |

## Hook lines scored (hookscore.py)
| Score | Line |
|---|---|
| 57 | In 1633, this cup of coffee could get you killed. Why? |
| 52 | This is just coffee. But in 1633, it could get you killed. |
| 50 | You drink coffee every day. In 1633, it could get you killed. |
| 43 | In 1633, this cup could get you killed. (now line 2) |
| 37 | Istanbul, 1633. A coffee house, late at night. (now line 1) |

The scorer did not count "killed", "death", "illegal", "banned" or "jail" as stakes. It does now. It is a word counter, not a predictor.

## Title and thumbnail (title.py, with "BANNED" on the thumbnail)
- "Things You Do Every Day That Used to Be Illegal": 80. A phone feed may cut it to "...That Used to Be...", losing "Illegal".
- "8 Everyday Things That Were Once Illegal": 100. Fits a phone, carries a number (the film's board shows eight bans).
- Thumbnail: "BANNED" and both faces read at phone size, but the brown room is dark.

## Proposed opening (about 25 s to the first ban instead of 36 s)
1. Frame 0: full brightness, close on Bix with the cup at his lips. Voice at 0.2 s: "In 1633, this cup of coffee could get you killed. Why?"
   The door slams open on "killed". "ISTANBUL, 1633" is a tag on screen. The old line 1 goes.
2. The decree, the death order, the five-ban montage: kept, a cut at least every 3 s.
3. "Every one of them, banned." ("Things you now do without a thought" goes.) Then both questions, over the title card.
4. Title: "8 Everyday Things That Were Once Illegal". Thumbnail: same drawing, lit brighter.

**Built on 24 December.** See OPENING.md for the opening as it now is.
