# Script and hook review: *This Baby Tooth Could Get You a Chicken* (18 Dec 2026)

Why the middle of this film loses people, measured against the three references, the fresh-eyes review (REVIEW.md: "I would
have swiped away at about 18 s") and `reels/SCROLL_STOP.md`. The fixes to the writing process are in section 3; the proposed
new script is in section 4.

## 1. The hook: mostly sound

"You lose 20 baby teeth. In Mali, one could get you a chicken. But how?" passes all four S's and scored 74, the top of nine.
Two weaknesses:
- **It was written without its picture.** The gate scored the words; nobody said what frame 0 shows. The first cut opened on a
  grinning kid with the tooth stuck to his head and the chicken cut off by the corner (REVIEW.md 1). A hook is a line *and* a frame.
- **"But how?" promises a method, and the film delivers it 52 seconds later with nothing in between that moves toward it.**

## 2. The script: a list, not a story

| Fault | Evidence | What it cost |
|---|---|---|
| **No through-line.** Nine countries, each a new place with a new act, joined by nothing. The 6.6M-view reference has one idea that every country serves ("an old tooth for a stronger one") and a story arc (the old deal, then the fairy arrives with cash, then she takes over, then some places hold out) | REFERENCES.md; REVIEW.md "it feels like a list read over the same picture" | after the third country nothing is new but the flag |
| **A detour in the middle.** Line 5 (1894, a writer, an eight-year-old king) stops the list for 6 s to set up a fact that only pays off at 61 s | REVIEW.md: the swipe-away second is 18 s, the 1894 bed shot | the weakest 10 s of the film |
| **The same fact twice.** 1894 is said in line 5 and again in line 14 | script.json | |
| **Too slow.** 2.84 words a second overall, 3.04 while speaking. The references run 3.58 and 4.56 | words.json, REFERENCES.md | 73 s for a story the reference tells in 42 s |
| **Lines with nothing to show.** "a writer made up his story", "the tooth fairy pays", "sky", "five dollars" had no picture of their noun on the word | REVIEW.md 8 | on mute (most of the feed) those beats are empty |
| **The end does not loop.** "Where did yours go?" shares one word with the hook | REFERENCES.md loop measure | a weaker second view |

The sources hold the through-line we were missing: most of the customs are **a trade**. The Spanish mouse "will exchange it for a
small payment or gift"; the South African Tooth Mouse "can replace the teeth with money"; a magpie that finds it "will bring good
luck"; in Japan "the idea is that incoming teeth will grow in straight"; in Mali kids throw it "to receive a chicken the following
day" (Wikipedia, *Tooth fairy* and *Ratoncito Pérez*, quoted in SOURCES.md). So the film can be a price list: *what does a baby
tooth get you?* Money, more money, luck, straight teeth, nothing (the dog), and finally a chicken.

## 3. What changes in how we write (now in the rules)

1. **A through-line before the script.** `hooks.txt` declares it in a `# through-line:` line, one sentence that every beat answers
   (a price list, a countdown, a ranking, a before-and-after). `hookgate.py` fails without it. A beat that does not answer it is cut
   or moved to the twist.
2. **Frame 0 is written with the hook.** `hooks.txt` declares `# frame0:` (what is on screen at 0.0 s: the face and the stake).
   `hookgate.py` fails without it; `scrollstop.py` checks the stake tag on the finished film.
3. **No detours.** A fact that only sets up a later beat is told at that beat, once.
4. **Every line names something the camera can show on its word** (the mute test). The shot list gives the noun and the picture
   side by side.
5. **Pace: 3.3 words a second or more** across the voiced span (the references run 3.6 to 4.6). `film.json` sets the tempo;
   `scrollstop.py` fails a slower film (WORD-RATE).
6. **The last line loops:** it reuses the hook's key words, so the second view starts without a seam, and asks a question the
   viewer can answer in a comment.

## 4. Proposed script (needs approval before any voice)

Changes from the voiced script: lines 2, 3, 4, 7, 9, 14 and 15 are re-voiced, line 5 is cut, the rest stay as they are.
Every new claim is in SOURCES.md. Tempo 1.15 brings the pace to about 3.3 words a second; the film drops from 73 s to about 58 s.

| # | Line | Through-line (what the tooth gets you) | On screen on the key word |
|---|---|---|---|
| 1 | You lose 20 baby teeth. In Mali, one could get you a chicken. But how? *(kept)* | the question | Tam holding a tooth up, the hen beside him |
| 2 | What your tooth gets you depends on where you live. | the price list opens | flags fan round Tam |
| 3 | In America, the tooth fairy pays about five dollars. | money | the fairy swaps the tooth for a coin under the pillow |
| 4 | In Spain, a mouse called Ratoncito Pérez pays instead. | money, from a mouse | the mouse, facing us, carries the tooth off the pillow |
| 5 | France has a mouse too. La Petite Souris. *(kept)* | | the second mouse |
| 6 | In South Africa, kids leave it in a shoe. The Tooth Mouse swaps it for money. | money, in a shoe | tooth into the shoe, coin out |
| 7 | In Korea, kids threw it up onto the roof. If a magpie found it, that meant good luck. *(kept)* | luck | the magpie takes it |
| 8 | In Japan, kids threw upper teeth down and lower teeth up. The hope: new teeth grow in straight. | straight teeth | the throw down, the throw up, Tam's straight grin |
| 9 | In Iraq, Jordan, Egypt and Sudan, kids throw it up into the sky, to the sun. *(kept)* | an offering | the tooth crossing the sun |
| 10 | In Mongolia, it might go to the dog. *(kept)* | nothing at all | the dog gulps it |
| 11 | And in Mali, kids throw it into the chicken coop. They hope for a chicken the next day. *(kept)* | a chicken: the answer | the toss, night, the hen |
| 12 | But here's the twist. The tooth fairy is the new one. *(kept)* | | the freeze |
| 13 | A writer gave the mouse his story in 1894. The oldest record of her? 1908. | | the storybook, the newspaper |
| 14 | Money, luck, straight teeth, or a chicken. What did yours get you? | the list, back to the hook's "get you" | the four prizes round Tam, then frame 0's framing |
