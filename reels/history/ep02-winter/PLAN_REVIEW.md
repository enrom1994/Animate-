# Review of shot plan v1, before anything was drawn (26 December 2026)
Three independent reviewers read the script, sources and plan: a publisher, an editor and a designer. All three: **go with changes.** They judged a plan, not a film; what viewers will do is a guess until ep. 2 is published.

## Taken
| Who | Note | Answer in v2 |
|---|---|---|
| All | The look was ep. 1 with a blue tint | The colour rule: colour only where there is warmth (proposed by publisher and designer separately) |
| All | Shot 1 had seven people in bed; the finished picture came too late | Five caps and one curl; frame 0 is the thumbnail |
| All | Grandfather vanished before his death | Seven small moments (threads table) |
| Editor | The wood run had no way back and no real danger | The house goes dark, he is lost, the cow's bell brings him home. Slow motion moved to the log tearing free |
| Publisher, editor | The facts after the first morning were a slideshow, the likeliest place to leave | One sideways journey with Bix in it (77-82) |
| Publisher, designer | The window is covered, yet later shots looked through it | Door and door crack |
| Editor | The cold open did not join the later night | Same bang (4 and 50), same log, nobody out of bed |
| Editor | "NO SOWING" is not what the order said | DO NOT SOW OVER THE WHEAT (S2) |
| Editor | Split screens break our own rulebook; stiff ink is not in the sources | Both removed |
| Designer, editor | Maps, price board, number rows, labels | Hearths of France, six coins, chalk and frost writing |
| Designer | Six white heads would blur together | Six silhouettes, fixed order, Jeanne in rose |
| Publisher | The last joke stepped on the grief | 2 s of quiet, then Bix's cup beside the blue one |

## Not taken, or changed
- **Publisher: a second oak in the cold open.** The editor's answer is simpler: it is the same bang.
- **Publisher: Grandfather's stick against the sickbed.** It answers "all six?" too early. Three are ill, and nothing says who.
- **Editor: 60 lights in total.** All going out would look like all of France died. Many hundreds of lights, 60 go out.
- **Editor: do not show the cup before the end of the hunger part.** It must be known as his, so it is there in 14, 54, 55 and 88, and gone from 101.
- **Designer: hot water bottle, pews, thermometer.** Dropped or replaced as advised; the empty clogs too, because empty places are saved for the table.
- **Thumbnail words.** THEIR HEATER or 6 PEOPLE. 1 BED. Both get made; not BANNED, which gives the turn away.

## Script
No reviewer asked for a changed line, so the voice recording goes on.

## Look tests (2026-12-26), before anything else is built
Four tests in `tests/` (code in `web/`): shot 1, the cast as black shapes, shot 65, shot 39 with the recorded voice (lines 37-38).
- The colour-is-warmth rule is now shared code: `core/warmth.js` (`warmth`, `rimmed`, `silhouette`, `frostFern`, `hearthFlame`). A film gives its own headwear to the rig with `wear` / `wearBack`; `frost` and `only: 'scarf'` keep frost and the scarf in their own colours over a recoloured figure.
- Beside ep. 1 at 320 px wide the two films do not look alike, and the seven shapes stay apart.
- 2D check on the tests: 0 errors.
- Shot 39 runs 9.3 s, not 6: two spoken lines need it.

**Owner's notes on the tests (2026-12-26), fixed, and rules for the whole film:**
- The cow is always a whole animal standing on a floor when she shares a frame with people; never a giant head on a blank body.
- The bed cover has ONE level hem (`HEM` in `web/sets.js`): it reaches every sleeper to the same height and hangs to one even bottom edge.
- Anyone in the cold shakes: `A.shiver(t0, t1, amt)` (body jitter in bursts, chattering teeth), arms wrapped round the chest, stopped and shoved back by gusts. Nobody walks calmly outside in this film.
