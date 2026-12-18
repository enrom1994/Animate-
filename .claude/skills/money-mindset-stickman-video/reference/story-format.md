# Story format (JSON)

```json
{
  "stage": "street | houses | plain",
  "music": "calm | hopeful | tense | none",
  "voice": "none | free | elevenlabs | openrouter | files",
  "narrator": {"free": "en-US-GuyNeural", "elevenlabs": "<voice id>", "openrouter": "george", "speed": 1.0},
  "captions": true,
  "handle": "@yourhandle",
  "cast": {"left": {...side...}, "right": {...side...}},
  "beats": [ {...beat...}, ... ]
}
```

## A side (person + props): `left` or `right`
| Field | Meaning | Default |
|---|---|---|
| `x` | where the person stands (0-1080) | left 290, right 790 |
| `face` | 1 = looks right, -1 = looks left | left 1, right -1 |
| `pose` | stand, give, toss, dance, walk, plant, tend, sad, cheer, think, phone, beg, carry | stand |
| `tone` | white or gray (any colour name or #hex) | white |
| `show` | false hides the person (props still show) | true |
| `flow` | coins that move this beat: `payday` (fall into the hand), `save` (hand → pile / jar / pot), `spend` (fly up and vanish), `harvest` (tree → pile), `none` | none |
| `rate` | seconds between coins | 0.5 |
| `sign` | small label under the person ("SAVED FIRST") | "" |
| `signc` | sign colour | left red, right gold |
| `props` | see below | {} |
| `at` | move a prop: `{"tree": -150}` = 150 px behind the person (sign follows `face`) | built-in |

### Props (numbers glide from the last beat to the new one)
| Prop | Value | Notes |
|---|---|---|
| `tree` | 0-1 size | below 0.12 = a sprout in a pot |
| `fruit` | number of coins on the tree | |
| `pile` | number of coins (more than 60 becomes gold bars) | |
| `bars` | number of gold bars | |
| `jar` | 0-1 fill | |
| `debt` | 0-1.6 size of the red DEBT bag | |
| `bills` | number of bills floating above | |
| `bags` | number of shopping bags | |
| `tv`, `car`, `phone` | 1 = show | `car: "owned"` = lighter colour |
| `hammock` | 1 = the person relaxes in a hammock tied to the tree | needs a tree |

## A beat
| Field | Meaning |
|---|---|
| `dur` | seconds (3-4.5 is a good rhythm) |
| `label` | top label: "PAYDAY", "YEAR 5" |
| `tag` | small chip above the title |
| `title` | list of 1-2 lines: `["SAME PAY.", "*TRIPS* VS ^SAVINGS^"]` |
| `quote` | big italic line(s) below the stage, `\n` for 2 lines; `quote_y` moves it |
| `say` | voice-over line (spoken when `voice` is not none; shown as a caption if `captions` is true) |
| `lights` | `{"lamp":1, "disco":1, "spot":1, "spotL":1, "spotR":1, "moon":0.6}` (0-1, glide between beats) |
| `crowd` | number of gray party people around the left person |
| `storm` | 0-1 rain cloud over the left side; `lightning: true` adds a flash + thunder |
| `sfx` | extra sounds at the start: coin, cash, whoosh, pop, sparkle, thunder, sad, rise, tick |
| `ease` | seconds for the change to glide in (default 1.1) |
| `left`, `right` | changes to each side (only what changes) |

Everything you don't repeat stays the same in the next beat.

## Lights per stage
- `street`: lamp, disco (left party lights), spot (left), spotR, moon.
- `houses`: spotL, spotR (ceiling bulbs), disco (inside the left house).
- `plain`: spot.

## Coloured words
In `title` and `quote`: `*red*`, `^gold^`, `_green_`, `~blue~`.

## Layout tips
- The stage floor is at y = 1240. The quote sits at y = 1420 (below the floor) so it never covers the tree.
- In `houses`, keep props between x 70-510 (left house) and 570-1010 (right house).
- Check overlaps with `--still` at 2-3 moments before the full render.
