# Which niche for a new Shorts channel: 13 December 2026

Question: the user wants a new English Shorts channel, borrowing pieces of the "Viral Shorts Machine" package (not
installing it). Which niche, by evidence? Public YouTube listings only.

## Method and its limits
- Two passes of YouTube search (`ytsearch80:<query> #shorts`, kept under 3 minutes): 8 niches × 3–4 queries, then a
  narrower pass on 6 niches. Every channel with a hit over 300K views: its latest 30 Shorts read from the channel's Shorts page
  (yt-dlp no longer returns view counts there). Round 1: 65 channels, 1,711 Shorts. Round 2: 51 channels, 1,320 Shorts.
  Raw data: `2026-12-13_niches_round1.json`, `2026-12-13_niches_round2.json`.
- **The search is polluted.** Adding "#shorts" pulls in news outlets, film studios and brand ads (CNN, Netflix, Sony,
  Woolmark), so the niche-level medians are noise. Read only the channels that actually make the niche, listed below.

## The niche-pure channels that matter
| Niche | Channel | Subscribers | Median (latest 30) | Best Short |
|---|---|---|---|---|
| Geography | Trebbie | ? | 134,000 | Pakistan is WAY Bigger Than You Think (5.1M); Why Does Switzerland Have No Capital? (1.2M) |
| Geography | Data World | 26K | 20,500 | Countries with the Most Mosques (3.5M, 171× its median) |
| Geography | Thomas White | 11.6K | 6,000 | England's Oldest County (1.3M, 217×) |
| Geography | Map animation | ? | 344,000 | map/flag "family" edits |
| Deep sea | ZEENCHU | 482K | 3,450,000 | The Bloop is Back (32M) |
| Deep sea | DeepseaOddities | 326K | 42,000 | real ROV footage (1.5M) |
| Deep sea | OtherWorld_VFX | 85K | 100,500 | SCP-1128 thalassophobia animation (4.8M) |
| Horror | CO2 | ? | 2,650 | The Wendigo, scary short film (1.0M, 377×): live action |
| Animals | Odd Animal Specimens | ? | 9,250,000 | vet procedures, real footage |

Earlier research (2 December) found the same for maps: VeraMellua (33K subs, median 644K), BE KIND PAK (54K, 397K),
Glore (322K, 474K: "Country That Everyone Wants to Leave").

## Reading
- **Geography/maps is the only niche with a repeated signal across three independent reads** (two passes today, one on
  2 December), small channels with big multiples, and titles that name one concrete fact about one place. It is also the
  one we can make entirely in code: maps, borders, scale comparisons, flags; facts are checkable; no characters needed.
- Deep sea is strong but the leaders use real footage or horror VFX; in code it would be our under-ice look, which is
  slower to make and closer to One Bad Day.
- Folklore/cryptids: no niche-pure animated channel with a strong median turned up in either pass.
