# Story playbook: how every script holds a viewer

Status: advice from one creator (Kallaway), read from public transcripts on 2026-12-26. It is **not proven on our channel**. When our own
retention graph disagrees with a rule here, the graph wins and the rule changes. Short-form hook rules stay in `SCROLL_STOP.md` and `hookgate.py`.

Sources: [How to Master Storytelling](https://sozai.app/transcript/master-storytelling-beginner-advanced/),
[How to create hooks better than 99% of people](https://sozai.app/transcript/create-hooks-better-than-99-percent-people/) (transcripts by SozAI; videos by Kallaway).

| # | Rule | In practice | Checked by |
|---|---|---|---|
| 1 | **Say what and why first, when and where last** | Line 1 is the strange thing, not the date or the place | `storycheck.py` (warning) |
| 2 | **The hook has three steps**: context, a stop word ("but"), a turn the viewer did not expect | Topic clear in line 1; long films have 1-2 minutes, Shorts about 4 s | writer, `hookgate.py` |
| 3 | **Picture, voice, text and sound say the same thing** in the hook | Choose the key picture first, then write the line to it. Words that fight the picture lose the viewer | yt-review |
| 4 | **The dance**: join beats with "but" or "therefore", never "and then" | If two beats only join with "and then", cut one or find the cause | `storycheck.py` (warning) |
| 5 | **The loop**: stakes, big question, head fake, rehook | The viewer must be able to guess before the reveal. The answer is unexpected but makes sense at once | writer |
| 6 | **Rehook: never close a question without another one open** | "All six wake up. But the biggest killer has not come yet." | `storycheck.py` (**error** over 15 s) |
| 7 | **Many peaks, not one arc**: open high, first conflict inside 2 minutes, then a peak every 2-5 minutes | Mark the peaks in `loops.json` | `storycheck.py` (**error**) |
| 8 | **A villain** | It can be the cold, a rule or an office. It does something on screen | writer, yt-review |
| 9 | **Someone to root for** | One named person who wants one clear thing | writer, yt-review |
| 10 | **One sentence a friend can repeat** | Write it at the top of `loops.json` as `retell` | `storycheck.py` (**error** if missing or over 14 words) |
| 11 | **Rhythm**: mix short, medium and long sentences; keep the hook short | Four sentences of the same length in a row sound flat | `storycheck.py` (warning) |
| 12 | **Write the last line early**, then build toward it | The end answers the first question | writer |

## The check
Write `<film>/loops.json`, then run `python3 reels/storycheck.py <film>` before any voice. Each loop quotes the start of the line that opens its
question and the line that answers it. Mark a question that runs under most of the film `"big": true`: it cannot hide a slow stretch. The tool measures times from the word count, so it finds gaps, not quality: a boring question still passes.
A person has to judge whether each question is worth asking.

## Choosing, testing and repeating (Kallaway's email series, welcome to Day 7, sent in by the owner 2026-12-26)

Written for business owners making short videos to win clients. Ours is an ad-paid channel (his games 1 and 2), so these parts are **left out**:
comment-for-a-link funnels, email capture, lead magnets, and "never chase views". Also left out: "85% watch without sound" (no source, and not about YouTube).

| # | Rule | In practice | Checked by |
|---|---|---|---|
| 13 | **Remix, don't invent**: a video is 11 parts (format; topic, seed, substance; text, visual and spoken hook; structure; request; layout; editing). Keep most of what works, change one to three | A `## Parts` table in `PLAN.md`: kept or changed, and from which reference. Structure only, never their words, pictures or story | writer |
| 14 | **The seed**: one line with a take most people have not heard | If the seed is only the topic ("winter in history"), there is no video yet | writer, yt-review |
| 15 | **Where ideas come from, best first**: our own winners; rivals' winners; winners in long video, podcasts and articles; news; rivals' good ideas done badly; our own hunches | A winner beats its channel's usual views 5 times or more | `tools_research.py`, `yt-viral` |
| 16 | **Text, picture, voice**, in that order: people read before they hear. All three say one thing | Shorts: `# text:` in hooks.txt. Long films: title, thumbnail and first shot agree | `hookgate.py`, yt-review |
| 17 | **Each video tests one thing**, written down before it is made | A row in `reels/RESULTS.md` | writer |
| 18 | **Judge in batches of 10**, not the day after. Change one thing for the next batch | Compare the best and worst with the 11 parts | `reels/RESULTS.md` |
| 19 | **When one wins big (10 times our usual), make 3 to 5 more like it at once** | Same format, hook and look; new seed or facts | `reels/RESULTS.md` |
| 20 | **Publish steadily**: he says at least 3 short videos a week and that skill settles near video 50 | Long films cannot reach that pace, and that is accepted: **Bix Back Then is long films only, no Shorts** (owner, 2 January 2027: "its either long form or shorts only.. not a mix") | owner |

**His timeline (Day 7; for short videos by business owners, his claims, not our forecast):** at 4-5 videos a week, months 1-3 (about 50 videos) are for learning,
5,000-10,000 views each by video 50; months 4-6 (50 more) are for finding 2-3 formulas that win and repeating them, 10,000-20,000 each; months 7-12
(about 100 more) compound, 25,000-50,000 and up. At 2 a week the first six months take about 16. What we take from it: **do not judge the channel, or change its
direction, on the first few videos**, and feedback on each video is what shortens the road (our `yt-review` before upload, `RESULTS.md` after).
Left out: his coaching (USD 1,500 a month), which by his own list is for people selling an offer where "leads = revenue".

## Nine ways to a million views (Kallaway Short, sent in 26 December 2026; his claims, not proven for us)
Usable for a faceless story channel: **insanely different visuals for the category** (5), **a new visual format** (8), **a one-of-one character** (9), a series built around one big outcome (4),
a tense moment that takes a while to resolve (3). Not for us now: news the moment it drops (1), reacting to viral videos (2), a one-of-one achievement (6), celebrities (7).
His order runs from easy to rare. Our bet is on 5, 8 and 9: the colour-is-warmth look, scenes mixed with graphics, and Bix. How he edits: `EDITING.md` section 8.

## Staying a real channel (owner's decision, 26 December 2026)
Checked against YouTube's own pages: [monetization policies](https://support.google.com/youtube/answer/1311392?hl=en) and
[AI disclosure](https://support.google.com/youtube/answer/14328491?hl=en). YouTube reviews the **whole channel** and does not pay for videos that feel
"interchangeable", or that put a character "in the same situation over and over again with the same outcome". That is the trap for Bix.

| # | Rule | In practice | Checked by |
|---|---|---|---|
| 21 | **No two videos in a row share a structure, an opening or an ending** | `PLAN.md` names all three next to the previous video's. Bix does not always suffer a rule and win | writer, yt-review |
| 22 | **Every description is written fresh** | Only the credit lines may repeat | writer |
| 23 | **One real opinion from the owner in each script** | Ask the owner before the script is locked. Never invent one or write it for them | owner |
| 24 | **The owner answers the comments** | Never automated | owner |
| 25 | **Disclosure:** clearly drawn films do not need the AI label. Realistic AI pictures or footage do | Settings in `UPLOAD.md` | yt-review |

Left out from the post that started this (author unknown): "never more than one upload a day", "change the upload hour" and "voices under 50,000 uses". None is in YouTube's policy.

## The story voice (long films only, 30 December 2026)
Source: two films by "ends", measured beside ours (`reels/research/2026-12-30_ENDS_CHANNEL.md`). Theirs: 13 to 14 words a sentence, "you" 5 to 7 times per 100 words,
5 to 6 joining words a minute. Ours: 8 words, 1.5 and 2.4, which sounds choppy. Two films from one channel are an example, not proof; our own retention graphs decide.
Take the method, never their topics, lines, jokes or look.

| # | Rule | Checked by |
|---|---|---|
| 26 | **One question carries the whole film.** Asked in the first 20 seconds, answered in the last minute | writer, `loops.json` |
| 27 | **The viewer is the main character.** "You" want something, try, fail for a reason, and try again. 3 or more "you" per 100 words | `storycheck.py` |
| 28 | **Real history is what happens to you or proves you wrong**, never a list of facts. Invented parts must be obvious; every real claim keeps its source | writer, `SOURCES.md` |
| 29 | **Each section breaks the last answer** ("unfortunately", "but", "so") | `storycheck.py` counts joining words |
| 30 | **A turn halfway**: the viewer changes sides or finds the question was wrong | writer, plan review |
| 31 | **Plant and return.** Three small things from the first half come back changed | `loops.json` `plants` |
| 32 | **Talk, don't announce.** 10 to 15 words a sentence on average, 32 at most, and a short hit after a long build. The joke sits on the last words | `storycheck.py` |
| 33 | **End on a small scene, not a summary** | writer |

## Adding a lesson
New emails, videos or retention graphs go here as a rule with the source and a way to check it. A lesson that repeats a rule we have is not added.
