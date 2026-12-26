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

## Adding a lesson
New emails, videos or retention graphs go here as a rule with the source and a way to check it. A lesson that repeats a rule we have is not added.
