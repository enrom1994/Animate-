# Maps channel: style rulebook (pilot, December 2026)

English geography Shorts, 9:16, 40–60 s. One surprising fact about one place, then why it is true.
Research: `reels/research/2026-12-13_NEW_CHANNEL_NICHES.md`. Pieces borrowed from the "Viral Shorts Machine" package: the
niche guide's script formula and fact rule, and the idea of its `mapa-historico` style (an animated map whose borders change), rebuilt
on our own code with public-domain data (its border data is GPL, so not used).

## What the references do (studied 14 December 2026 from their first frames; YouTube blocks downloading the videos here)
Trebbie ("Pakistan is WAY Bigger Than You Think" 5.1M, "Why Does Switzerland Have No Capital?" 1.2M, "Why Does South Africa
Have 3 Capitals?" 907K, "Why Bosnia Has a TINY Coastline" 333K), Data World ("Countries with the Most Mosques" 3.5M):
- Frame 0 is the country itself, big and centred, filled with its flag or one strong colour, on a real backdrop (satellite
  view or a city photo), with a huge number or word in sticker type (white or colour, thick black outline).
- The title is a "why does [place] [odd thing]?" or "[place] is WAY bigger/smaller than you think".
- Satellite imagery under flat, saturated country shapes; a thick outline on each shape.
**Do not copy:** Trebbie's countryball faces and crown, any channel's sticker layout, Google Earth imagery (not ours to use).

## Our look
| Property | Choice |
|---|---|
| Backdrop | NASA Blue Marble shaded relief and bathymetry (GIBS tiles, NASA imagery: no copyright), slightly darkened so shapes pop |
| Borders | Natural Earth 10 m (public domain) |
| Country shapes | flat fill in one strong colour per side, a white paper-cut edge 6 px, and a soft drop shadow so the shape lifts off the globe |
| Camera | a Web Mercator map camera that always travels: push, drift, or a fly-to that zooms out and back in (never a cut between two places) |
| Depth | front: the label and number cards; middle: the lifted shapes; back: the satellite map, darkened toward the edges |
| Type | Montserrat 800 for words, Anton for big numbers; white with a dark outline; one accent colour (yellow #FFD23F) per beat |
| Labels | on the map at the place (city dot + name), never in a corner |
| Frame 0 | the hook as big type over the subject already on screen |
| Sound | a low pulse bed, a whoosh on each fly-to, a hit on each number (real recorded sounds, `real-sfx`) |
| Voice | Chatterbox, George reference (as One Bad Day) for the pilot |

## Script pattern (from the package's niche guide, plus EDITING.md)
1. Hook (≤ 5.5 s, gate ≥ 60): the impossible-sounding fact, said to *you*, with a question left open.
2. The fact on the map with its number.
3. The why: history or interest, the map changes on screen.
4. Our rule of thumb by the middle, repeated at the end.
5. The consequence today + the ironic last detail. Always say the year. Every number in `SOURCES.md`.
