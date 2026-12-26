# Shot list v2: "How People Survived the Coldest Winter in 500 Years" (16:9, 2D core, Bix as the hired hand)

Rewritten 26 December 2026 after three outside reviews of v1 (publisher, editor, designer). Answers to every note: `PLAN_REVIEW.md`.
`[L]` = line in `script.json`. Sizes: **XW** tiny figures, **W** full set, **M** waist up, **C** face or hands, **I** insert, **O** from above, **U** under or inside something.

## The rule that makes this film ours: colour lives only where there is warmth
The world is ink blue. Colour appears only inside the reach of something warm: a fire, a cow, a person, at the end a field. Nobody explains it; the film uses it.
- **It is the clock.** The pool of firelight shrinks: 100% (feast) > 70% (bedtime) > 45% (three in the morning) > 8% (red dot) > bursts open.
- **It can be given.** A shared blanket joins the glows. Grandfather's bread passes to Jeanne and a little of his glow goes with it.
- **It tells the turn.** After the thaw the days are bright but still colourless: now the missing warmth is food.
- **It comes back from the ground.** Each barley seed is a gold dot; in summer the whole land has colour.
- **It tells the ending.** Five glows and one blue cup.

How it is drawn: the scene once in colour and once in blue; a wobbling pool in three hard-edged bands decides which one shows. One light per shot. Faces get a warm
edge on the fire side; shadows are single hard shapes, thrown huge on the wall. Outside the pool limbs get a thin `#8FB3D9` edge so black arms never vanish. Every
costume keeps at least 40% of its colour so the cast stays readable. Thick outline on the subject, half on the set, none on the background. Cold is straight, sharp,
still (frost ferns grow in from the frame edges); warmth is round and moves. Indoors: crowded and low. Outdoors: tiny people, huge sky.

| Section | Colours |
|---|---|
| Feast | `#F6C667 #C9793A #6B3B24` |
| Night, in the pool / outside it | `#FFD27A #F08A33 #8E3F22` / `#101B33 #243B63 #8FB3D9 #E8F4FF` |
| Palace | `#D8B45A`, but blue owns 70% of the frame |
| Dawn / dead field | `#DCE7EE #A9BCCB` / `#8C8F8A #4A4C4B #1C1B1D` |
| Barley | `#7FA04A` to `#EDB93C` |
| Last feast | `#B9793F #4A2D25`, and the blue cup |

**Words on screen** use two materials only: **chalk** for people and places, **scratched frost** for dates and numbers. No white pills, no cards. At least 72 px.

## Motion graphics, mixed with the scenes (rules: `EDITING.md` section 8)
Shots marked **MG** need no character. They are drawn from the film's own materials (embers, frost, wood, ash, seeds) on ink blue, so they belong to the same world and obey the
colour rule. Scenes carry what people feel; graphics carry numbers, places, causes and words. Words build as they are spoken, numbers count and land, nothing stands still.

**Two graphics keep coming back,** each hiding something:
- **Six flames in a row** (8, 75, 103, 107): one for each person. "Who will wake up?" is asked over six. At the end the sixth is only smoke.
- **The three killers** (76, 88, 101, 102): three tall shapes in frost. The first is clear, COLD. The other two are taller and frosted over: we see that they are bigger, not what they are. HUNGER clears in 88, FEVER in 101; in 102 all three stand to scale, 100,000, 200,000, 300,000 (S4).

## Cast: always in this order in bed, wall to edge (six people, FIVE nightcaps and one curl)
| Who | Shape | Colour |
|---|---|---|
| Grandfather | long cap flopping to the wall, wedge beard, bent back, stick, **the blue cup** | cap and cup `#5B7EA6`, beard `#8F97A3` |
| Mother | wide frilled bonnet | cream `#F3E9D2`, wine `#8C2F3B` |
| Jeanne, 5 | pompom, two plaits straight out | rose `#D9798B`, head .62 |
| Luc, 9 | cap over one eye, straw hair | green `#6E8F3C`, head .75 |
| Father | flat cap, square beard, heavy brows, broad | brown `#6B4630`, head 1.12 |
| Bix | bare head, curl, scarf over the blanket | locked |

**Duchess the cow:** a loaf on four absurdly short legs, cream `#F1E2C4`, one brown patch over one eye, muzzle wider than her skull, one crooked horn, ears straight out,
half-shut eyes, an oversized **bell**. Chews sideways, slightly too slowly. **She never reacts.** She looks into the lens twice only (7 and 60).
Others: a pig, three hens; the king's sister-in-law, the king, two king's men, a merchant, a priest, a duke, farmers (generic, all in action, no likeness).

## Threads (plant, then pay)
| Thread | Planted | Paid |
|---|---|---|
| Grandfather gives his share to Jeanne | 14 cup, 47 blanket, 54 the child in 1694 | 88 bread, 98 barley, 107 the cup |
| The bell | 9, 28 | 70 it guides Bix home |
| Bix gets the edge | 47, 48 | 63 he is chosen, 75 asleep on the cow |
| The forked knot in the last log | 2, 50 | 61 |
| The flame that leans | 20 | 56 the palace |
| The frost line in the ground | 22 | 86 |
| Notches on the beam | 77 (17 of them) | 105 still there a year later |

## How it is built
In parts, each with its own clock and voice silences (`tools/parts.json`): `python3 tools/part_audio.py <part>`, `PART=<part> node <engine>/tools/render.js segments ...`,
`python3 tools/part_mix.py <part>`. Done so far: `open` (shots 1-9), `wood` (shots 61-72). `web/night.js` holds what the parts share.

## Shots

### Cold open (L1-8). Set A at 45%. No music until 5
1. [1] W **Frame 0 is the finished picture and the thumbnail:** six people in one bed, the whole cow standing at the bed's edge on straw, her head level with Bix, her horned shadow on the wall, one low flame on the floor hearth, frost. The cold ones shiver until she breathes. She breathes out; all six lean into it. Hold 1 s, then push in.
2. [2] I The last log, a forked knot in it, a small flame. The pool's edge creeps in.
3. [3] C The bucket: a drip hangs frozen from the rim. Frost clicks across the wood.
4. [4] XW Outside, black and still: an oak splits from top to bottom, both halves standing. Shake.
5. [5] O **MG** Up through the roof with the smoke. The farm is one orange dot among hundreds of hearths; frost draws the real outline of France around them. FRANCE, JANUARY 1709 scratched in the frost.
6. [6] M Six pairs of eyes are open. Father leans out of bed to the wood basket: empty.
7. [7] I A hand turns a modern heating dial. Slide sideways: the cow. She looks at us, chewing.
8. [8] C Slow push along the six faces; eyes close one by one, Jeanne's last. The fire breaks into **six small flames in a row** on black (MG). Title.

### Three in the afternoon (L9-22). Sets B, A at 100%. A thin blue line sits on the horizon and is nearer in every outside shot
9. [9] C **Match cut on the cow's face,** blue to gold; pull back, she is outside, bell ringing. The night runs backwards behind her: ice melts, the oak closes, the log grows whole. 12 HOURS EARLIER.
10. [10] W Bix hops from puddle to puddle, scarf loose, and loses a shoe in the mud.
11. [11] XW The river, a ferry with MÂCON chalked on its side; pan to the farm. The blue line is there.
12. [12] W The family squeezes into the doorway. Chalk on the beam: INVENTED FAMILY. Frost writes REAL WINTER over it.
13. [13] M Each does one telling thing as they are named: Mother slaps Luc's hand off the cake, Father counts logs, Jeanne climbs for it.
14. [13] C Grandfather pours half his blue cup into Jeanne's bowl. Nobody comments.
15. [14] M Bix, arms full, opens the door with his hip and stops: he has seen the blue line.
16. [15] O The cake lands; six pairs of hands. (Camera move repeated in 105.)
17. [16] U Inside the cake: the bean, waiting. A knife comes down beside it.
18. [17] C Jeanne bites. Everything stops. Crunch.
19. [18] W Crown on. Her first order: she points at Grandfather's knee, and sits there. Everyone bows, Bix lowest.
20. [19] C The candle leans over. One second of silence. The shutter bangs.
21. [20] M A man in Mâcon at a desk looks at his clock, writes; the ink trembles as his window blows in.
22. [21] XW **MG** The blue line hits the farm and wipes the colour out left to right; below ground a frost line sinks past the roots. 3 FEET.

### Shrink the house (L22-32). Set A
23. [22] C Father's breath turns white. He looks at the wood pile, and turns his back on it.
24. [22] W **He makes the house smaller:** he pushes two dark walls in from the edges until the picture is two thirds wide. It stays like this until 28.
25. [23] W Everyone is pushed into the middle by the walls, carrying stools.
26. [24] I Fast: straw, door, blanket, window, four knocks. The window stays covered all night.
27. [25] M Six people on one hearthstone, still shivering. One by one they look at the door.
28. [26] W Duchess fills the door. Her shoulders shove the walls apart; Bix pushes from behind. Colour floods the room. Her name is on the bell.
29. [26] M Four Fathers pile on one end of a plank. She puts one hoof on the other. They leave the frame.
30. [27] XW Night village: three lit doorways, three animal shadows walk in on two-legged errands.
31. [28] M Jeanne offers her a log. She sniffs it, turns away. The family moves in along her side.
32. [29] W Bix with a bucket, at the wrong end of the cow. He looks at us.
33. [30-31] M Hens over his feet, then the pig. He holds his nose; then he feels the warmth, and lets go.
34. [32] W A snore. Everyone looks at the pig. The pig is awake.

### The fire (L33-41). Pool at 70%
35. [33-34] C Father holds a log above the flames. The basket behind it holds three.
36. [34] I **MG** Fire and wood pile as two bars of the same embers: one rises, the other drops. The hand from 35 is still at the edge of the frame.
37. [35] M His thought in the smoke: a spark, straw, a roof. He waves it away.
38. [36] C Hands rake the embers and pull ash over them. The pool closes like an eye, down to glowing letters.
39. [37-38] I **MG** The embers spell COUVRE-FEU. The word opens: COUVRE turns into COVER, FEU into FIRE. Then the letters slide, squeeze and drop out until CURFEW is left.
40. [39] U Inside the ash: one ember, breathing. Outside it, hours pass as moonlight through the door crack.
41. [40] C Frost ferns climb the wall and stop at Father's fingertips.
42. [41] W He hangs the ash shovel back up. The fire stays.

### The bed (L42-51)
43. [42] M Everyone yawns in a chain; it reaches the cow. She does not yawn.
44. [43] W The family guards the bed like treasure. Bix leans on it; six fingers point him off.
45. [44] W **MG** Everything they own drops in as white shapes, pot, table, tools, clothes, and packs into three equal blocks. One block is the bed, alone. Bix's head pops up behind it.
46. [45-46] M Fast: one after another they climb in, each making the bed sag; Mother lifts stones out of the fire.
47. [47-50] O From above: feet first, stones wrapped, caps pop on. Their glows join into one. Grandfather tucks his own blanket edge over Jeanne. Bix's edge is blue.
    - 47a. [48] U Under the blanket: twelve feet find the stones. Toes spread.
48. [51] W He falls out. He climbs back. Nobody opens an eye.

### The middle of the night (L52-59)
49. [52-53] C The night as a band of blue across the frame, two sleeps with a gap of gold between them (**MG**); the gap widens into the room. Moonlight crosses the floor from the door crack; Mother and Father whisper; Jeanne asks something; all sleep.
50. [54] W **The bang of shot 4.** Six heads up at once. The cow turns one ear. The knotted log is the only one left.
51. [55-56] XW The oak, split, frost smoking out of it.
52. [57] C Luc dives under the blanket and hits a cold foot. Beside him Grandfather has not moved.
53. [58] C His eyes, with fire in them. In the reflection the years run backwards, 1709 to 1694, scratched in frost.
54. [58] M 1694, one cold colour: a younger man tips the last of a blue cup into a child's bowl.
55. [59] C Now: the cup in old hands. Silence, 1.5 s after the line.

### The palace (L60-68). Set D
56. [60-61] C **Match cut: blue cup to gold goblet.** Pull back, and back: one tiny figure in a giant hall. The gold drains to blue as we go. The candles lean as in 20.
57. [62] XW Curtains stand straight out from the windows. A servant chases a hat.
58. [63] M "This is a duchess": the lady, slow blink. "Not the cow": same pose, same blink, the horns where the curls were. Back to the lady, insulted.
59. [64-65] W She drags her chair to the fire, again, again; fur, more fur, the bearskin; then close: the pen falls from her fingers.
    - 59a. [66] I A tipped bottle gives nothing. Ice clinks into a glass.
60. [67-68] XW Hold her tiny and blue in the hall. Cut on "A cow": Duchess, full frame, golden. She breathes on the lens and it fogs.

### The wood run (L69-79). About 44 s with the silences. Out is left to right, home is right to left
61. [69] I Real speed: the knotted log snaps. The room drops a shade.
62. [70] U Through the door crack: forty steps of black, the pile a speck. A gust slams the door at us.
63. [71] W Five heads turn. Bix looks behind him for someone else. The cow is looking at him too. Hold 1 s.
64. [72] XW He goes. Two seconds of wind, no voice: a tiny figure, a black field, one gold doorway behind him.
65. [73] C His lashes whiten. With every breath a colour leaves him, until only the scarf is yellow.
66. [74] I Boots and fence posts; every stride is shorter.
67. [75] W He kicks the pile and bounces off. Again, seen from low behind the logs.
68. [76] C **The film's only slow motion, about 1 s:** a log tears free, ice splinters hang in the air. Snap back to speed: three logs.
69. [77] C **The black hole where the log was becomes the hearth with a red dot, same place on screen.**
    - 69a. XW Outside, the gold doorway goes dark. He turns round, and the house is gone.
70. [78] C On Jeanne's fingers. *One:* Mother blows, the dot dims. *Two:* Bix spins, lost. Inside, Duchess lifts her head, and **the bell rings.** He turns to it. *Three:* the door bursts open.
71. [79] C Bark on the dot. Black. No sound for 1.5 s.
72. [79] M It catches. Colour crosses each face in bed order and ends on Bix in the doorway, white with frost.

### Morning (L80-93)
73. [80] W White dawn. Frost on the blanket. Nobody moves.
74. [81] C Mother's hand goes from head to head; the fifth is her own. The edge is empty. Silence, 1.5 s.
75. [82-83] M Tilt down: Bix asleep against the cow. The bed erupts. Six flames, all lit, for one second.
76. [84] XW Joy through the open door; the camera backs away until the farm is small. The music drops out. **MG** Out of the dark: three shapes in frost, COLD readable, two taller ones frosted over.
77. [85-87] XW **MG after the first house. One long sideways journey, no hard cuts until 82.** The next house sits in the same place on screen: no smoke. A neighbour takes off a hat at its door. Nothing more. Up: the hearths of shot 5, many hundreds; a small key, 1 LIGHT = 10,000 PEOPLE. Ten go out.
78. [88] I **MG** Down again to a beam: notches cut themselves, days flicker past, the count lands on 17.
79. [89] M A freezer stands in a frozen Paris street. Bix opens it and warms his hands. -18 °C.
80. [90] W He leads Duchess over a frozen river; her four legs go four ways. A loaded cart overtakes them.
81. [91] W The king at a tall door: one foot out, one foot back.
82. [92] XW Rain. The ice breaks with a groan.
83. [93] W The family steps out blinking. Bix does the scarf dash, past Grandfather, who has stopped and is staring at the field.

### The real killer (L94-103). Bright, and still no colour
84. [94-95] XW Everyone celebrates in front; far behind, Grandfather kneels alone. The laughter thins out.
85. [96] C His hand opens: a black plant.
86. [97] U **MG** How it happened, as a cut through the ground: green shoots in meltwater; the frost line returns; ice snaps shut; black. Pull out: the whole field.
87. [98] W Black field and family table in one frame, the field where the bread should be.
88. [98] C Mother cuts the last loaf in six thin slices. Grandfather slides his to Jeanne and lifts his empty cup as if it were full. Some of his glow goes with the bread. Behind them the second shape clears: HUNGER.
89. [99] I **MG** One sack, one coin. The sack stays the same; coins stack beside it, one per beat, to six. Father's hand comes in with one coin, and goes out again.
90. [100-101] M The priest at his desk; at the farm Mother pulls a fern leaf out of the loaf she is chewing. Luc cracks an acorn.
91. [102] I **MG** Only the list and the pen's nib: names run upward, every fifth is struck, faster than we can read.
92. [103] W A crowd stops a grain cart. The driver raises his hands. The horse does not care.

### The forbidden seed (L104-119)
93. [104-106] C **MG** A farmer's thumb pushes a gold dot in between two black plants. Then another farmer's. In the soil the dots glow; spring to summer passes over them.
94. [107-109] M Two king's men. One nails up an order, DO NOT SOW OVER THE WHEAT, a crossed-out barley ear on it; the other holds a painted green field in front of the black one and beams. The one BANNED stamp lands on the seed sack.
95. [110-111] M Father between the order and Jeanne, whose dress hangs loose. Hold.
96. [112] XW Night, quiet. Father sows; each seed is a gold dot. Bix keeps watch. Grandfather sits at the edge, holding the light.
97. [113] O **MG** Up: gold dots start in field after field, to the horizon. Below, the king's man takes down his own order.
98. [114] W Colour comes out of the ground and crosses the whole land. Jeanne runs through barley taller than she is, to Grandfather. He is thinner. He takes the ear.
99. [115] C A duke at the same kind of desk, one word: SALVATION.
100. [116] O **MG** The view of shot 5 by day: patches of France turn gold, scattered, not all of it.
101. [117] W The bed again. Three of them are ill in it, Luc, Mother and Grandfather. Jeanne brings water. Nothing says who. The third shape clears: FEVER.
102. [118] XW **MG** The hearths of 77, same frame. Twenty more go out for hunger, thirty for fever. They gather into the three shapes, now clear and to scale. The count lands on 600,000.
103. [119] C Barley sways across the lens and hides the house. Through the stalks, six flames; the wind bends them all. Hold.

### One year later (L120-129). Set A, dim
104. [120-121] C **The barley becomes the crust of a barley cake.** JANUARY 1710.
105. [121-122] O The camera move of 16; fewer hands. The 17 notches are on the beam.
106. [122] C The slow push of 8 along the faces. One, two, three, four, five.
107. [123] C The sixth place. The blue cup. Above the table's edge five flames and a thread of smoke. No music, no camera move, 3 s.
108. [124] M Jeanne finds the bean, takes off her crown, sets the bean by the cup. A small warm light touches it.
109. [125-126] XW From outside through the door: room, bed, cow; each warms up as it is named.
110. [127] C The order lies in the mud; barley has grown through it. Two seconds of quiet.
111. [128-129] M Bix at the table sets his own cup down beside the blue one. He turns to us. His is coffee. End card: he walks out along the barley with Duchess, 10-15 s, space for ep. 1.

## Sets
A farm room (4 states of light) · B farmyard, wood pile, oak · C field with the notice post · D palace hall · E one village front and a river bank · F the hearths of France (5, 77, 97, 100, 102) · one writing desk, re-dressed for 21, 90, 91, 99.

## Sound
The fire is the lead instrument and shrinks with the pool; wind; breath; the bell. No music: until 5, in 55, 71, 74, 107, and for 2 s after 110. Hits only on the turns.

## Faults to avoid
- Count: six people. Mother's own head is the fifth in 74. The order in bed never changes.
- The window is covered from 26 on: light and views come through the door crack or the door.
- No snow on the first night (S3). Never say who died. No tears, ghost or caption at the cup.
- Never three shots of the same size in a row; the full-bed view only in 1, 50 and 73.
- After re-rendering a shot, render the shot after it too.

## Build order, with a gate
1. The colour rule in the engine core, the cast line-up in black silhouette, and the cow.
2. **Tests to the owner: shot 1, the line-up, shot 65 (Bix losing his colour), and one moving graphic, 39 (COUVRE-FEU to CURFEW, about 6 s, with the voice). If they do not look clearly different from ep. 1, the look is fixed before anything else is built.**
3. A rough moving version of the wood run (61-72) against the voice. Then the cold open. Then the rest, set by set. Both reviewers see stills before the full render.
