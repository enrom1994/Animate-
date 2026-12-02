# What works on animated, faceless Shorts: 2 December 2026

Why: "Ten Years On" (money Shorts) got 20 to 50 feed views per episode, and ep. 4 kept only 8.3% past the first second.
The question was where to go next. Data: public YouTube listings only (no account), read on 2 December 2026.

## Method
1. YouTube search (Shorts under 4 minutes, US English) for 24 animated niches: 562 Shorts from 498 channels (`yt-dlp`, the
   search page, oEmbed for the channel).
2. Every channel with a Short over 300K views in those searches (83; 78 read): its latest 30 Shorts and their views.
   That's 2,087 Shorts. Each channel's **median** is its normal; a Short's **multiple** over that median is the signal
   (`.claude/skills/yt-viral/swipe.py`). Raw views rank channel size, not ideas.
3. YouTube autocomplete (what people type) for 20 question openings × 5 endings: `2026-12-02_autocomplete.json`.
4. Raw data: `2026-12-02_shorts_collected.json` (channel, title, views, URL).

Limits: one day's snapshot; 30 latest Shorts per channel, so no upload dates; search results lean toward what YouTube
already favours. Treat each number as a direction, not a forecast.

## Small channels with big medians (the strongest signal: the format works without a big audience)

| Channel | Subscribers | Median views (latest 30) | The format, in one line | Doable in our code? |
|---|---|---|---|---|
| Things Explained | 12,300 | 366,000 | "Why [everyday road or vehicle thing]": Why Truck Carrying Car Backwards (4.9M), Why Milk is Fighting Your Truck (7.1M), Why Pothole Always Coming Back (2.6M) | **Yes: our town, cars, roads, real-scale props** |
| History Dude | 165,000 | 2,400,000 | "[Famous person] Was HORRIFYING/WEIRD!": one person, one adjective | Partly: needs many characters |
| VeraMellua | 33,000 | 644,500 | map edits: empires and wars on a map, to music | Yes (maps in code), but music edits, no voice |
| BE KIND PAK | 54,500 | 397,500 | map edits: "Russian Empire GG EZ" | Yes, same |
| Glore | 322,000 | 474,500 | "Country That Everyone Wants to Leave", "Why US Keeps a Plane Always Flying" | Yes: maps + simple objects |
| Monkey Economics | 224,000 | 696,500 | a monkey explains one money idea, as a joke: Money Laundering (5.3M), Tax Write Off (1.6M), Bank vs Credit Union | Yes: one character, one concept |
| Terra Mystica | 403,000 | 3,700,000 | 3D "Raising a [prehistoric animal]" | Hard: 3D creatures |
| Historically | 1,670,000 | 6,250,000 | "Why did soldiers fight in line formations?" history questions | Partly |

## Big outliers on tiny channels (multiple over their own median)

| Multiple | Views | Channel median | Title |
|---|---|---|---|
| 634× | 856,000 | 1,350 | Why You're Broke Explained in 20 Seconds (theglobalfed, finance animation) |
| 513× | 1,000,000 | 1,950 | What Happens Inside Your Body After You Eat? (3D) |
| 459× | 757,000 | 1,650 | How Engineers Build Bridge Pillars 60 Feet Underwater |
| 234× | 1,500,000 | 6,400 | How a Motorcycle Kick-Start Engine Works (3D cutaway) |
| 118× | 4,800,000 | 40,500 | Fake Friend vs Real Friend: Who Falls With You? (stick figures) |

The one thing they share: **the title names one concrete, specific thing the viewer has seen or wondered about** (a truck,
a pothole, a bridge pillar, their own body, their own bank balance), framed as "why" or "how". None is a story about
invented characters making a choice. Our episodes were: two neighbours, a lesson, a rule.

## What people type (autocomplete, US)
- "what would happen if": the sun exploded, the earth stopped spinning, Yellowstone erupted, the moon disappeared.
- "what happens to your body": when you fast, when you stop drinking alcohol, after you die, if you don't sleep.
- "how rich is": Elon Musk, MrBeast, Scrooge McDuck, Batman, Bruce Wayne (fictional wealth is a real search).
- "what if your crush...": huge, but it's romance POV animation, far from what we make.

## Crowded, avoid
- "What if" 3D and stick-figure explainers: the search for them returns mostly *tutorials on making them with AI and
  Claude*. Everyone with our tools is making these right now.
- Personal-finance animation as a niche: the one finance-animation channel in the data has a median of 1,350. Its single
  hit is about the viewer ("Why You're Broke"), not about characters.

## Policy (affects any plan to "recreate" viral videos)
YouTube's July 2026 update to its monetisation rules ("Generic or Repetitive Content", formerly "inauthentic content")
targets template-driven, near-identical videos, including AI-made ones, and enforces mainly by switching off monetisation.
AI use is allowed where each video adds its own value. Copying another channel's videos (script, look, edit) also risks
reused-content and copyright claims. **Take the format and the topic (facts are free), never the video.**
Sources: TechCrunch, 20 July 2026; Tubefilter, 13 July 2026.

## Recommendation
Pilot a "Why [everyday thing]" channel on the engine we already have (the town, roads, cars, trucks, real-scale props,
cutaways): Why trucks carry cars backwards, why potholes come back, why there's a bump before a bridge, why planes land
sideways. Three pilots, our own scripts and sources, judged on the first-second swipe rate before anything else.

## Topic gaps for the "Why" channel (checked 2 December 2026)
Every Short (2,517) of ten "why/how" vehicle and engineering channels (Things Explained, Drawn to Infinity, Mevix lab,
Engineering School, YourEngineeringShorts, Glore, CarGala, A.k invention, Tumblehead, Engineer Explain in hindi), searched
for each topic, then YouTube searched for the topic's own demand. "Covered" was checked by hand where the keyword match was
loose.

| Topic | Covered by those channels? | Top Shorts on it elsewhere | Fits our assets |
|---|---|---|---|
| Why some trucks drive with wheels in the air (lift axles) | no | 1.1M, 540K, 404K | yes: the rig, a lifting axle |
| Why highways have runaway truck ramps | no | 48M, 45M (real footage, not explainers) | yes, plus a mountain road |
| Why highway signs are green | no | 5.9M, 18K | yes: road, one sign |
| Why trucks make the "psst" sound (air brakes) | only inside a generic brakes list | 2.7M | yes: the tractor |
| Why school buses are yellow | no | 2.8M, 1.1M | needs a bus model |
| Why truckers leave engines running all night | no | 355K, 286K | yes |
| Why trucks carry cars backwards | **yes: Things Explained's top Short, 4.9M** | | style test only |
| Why train wheels are cone-shaped | covered widely elsewhere (69M, 52M) | | skip |

## People models
Sketchfab's rigged, animated, commercially licensed characters are a mixed set: a few usable (a cartoon man with an
expressive face; a realistic worker in overalls with a talking animation), most fantasy. Vehicle-led channels (Mevix lab,
Drawn to Infinity) use no people at all. Start without people; add one reacting character once a pilot shows the format works.
