# Bix — the channel's recurring lead

Bix is the face of every video: the same look, the same moves, the same reactions, every time.
Status: approved by the channel owner on 2026-12-19 (look, moves and walk).

A viewer should know it is our channel from one frame, even as a black silhouette.

## Look (locked; use `CAST_PRESETS.bix` in `core/rig.js`, never retype the colours)

| Part | Colour | Why |
|---|---|---|
| Body | teal `#1fa3a0` | rare among stickman channels (most are white, black or primary red/blue) |
| Scarf | yellow `#ffc21a`, coral stripe `#ff5a3c`, fringe at the end | the signature shape: streams behind when he moves, hangs at his side when still |
| Hair curl | dark brown `#3a2618` | one springy curl on top; bounces when he jumps or stops |
| Trousers | slate `#2e3a4f` | |
| Shoes | coral `#ff5a3c` | ties to the scarf stripe |

Style: classic (big white head). The two shapes that pass the silhouette test are the **curl** and the **scarf**;
never cover them (no hats, no hood, no coat over the scarf).

```js
const bix = actor({ name: 'bix', ...CAST_PRESETS.bix, x: 300, y: 1500, s: 520 });
```

## Personality

Curious and quick. He notices the odd thing, wonders about it, and then gets it, out loud, with his whole body.
He is never mean and never the butt of the joke; the world surprises him, he doesn't fail.

## Signature moves (use at least one per video)

1. **The idea hop:** `?` emote with the `think` pose and a `calm` face, a beat, then grin + `idea` emote + `pointUp` + a small jump (about 70 px).
   This is his catchphrase in motion: the moment the answer lands.
2. **The scarf dash:** he runs off frame with the scarf streaming flat behind him (exits and whip cuts).
3. **The curl bounce:** every landing and sudden stop makes the curl spring.

## Reactions

| Moment | Emote | Face |
|---|---|---|
| wondering | `?` | `calm` + `think` pose |
| getting it | `idea` | `grin` |
| shocked by a fact | `!` or `shock` | `shock` |
| something gross or unfair | `sweat` | `disgust` or `scared` |

## Do / don't

- Do: keep him on screen in the first frame of every video (he is the hook as much as the line is).
- Do: give him the idea hop on the video's main reveal.
- Don't: change his colours, add outfits, or give him a second signature.
- Don't: draw real people as Bix; he is a guide, not a reenactment of anyone.
- Don't: use the name in titles yet — "Bix" also appears on a tiny unrelated kids channel (The Boltkin Family, under 100 views) [Certain, YouTube search 2026-12-19]. Check for trademarks before it goes in a channel name.

## Files

- `turnaround_sheet.jpg`: front, three-quarter, side, back-turn and the silhouette test.
- `expression_sheet.jpg`: nine expressions with their emotes.
- `motion_sheet.jpg`: the think beat, the idea hop, the scarf dash.
- `web/shots.js`: the sheet film; `bix_sheet.mp4` is rendered from it (not in git).

Exception (owner, 2026-12-30): in the third act of history film 1 (v3) Bix wears the Stamp Man's hat. It sits on his head, across the forehead, with the curl through the top.
