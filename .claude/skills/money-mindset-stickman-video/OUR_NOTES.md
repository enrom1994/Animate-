# Our notes on this skill (added 2026-12-18)

Source: the user's upload `money-mindset-stickman-video-skill.zip`, made by Habibullah (warmupacc.com), credit kept.
Fonts are under their own free licences (`fonts/OFL.txt`, `fonts/DejaVu-LICENSE.txt`). The zip has no licence for the
code itself, so treat it as for this channel's own use, not for resale or sharing.

What we checked before adding it:
- **Safe to run.** It calls the network only for the voices you choose (Edge, ElevenLabs, OpenRouter), and reads keys from
  environment variables. Never write a key into a file.
- **It works here.** The `plant-vs-spend` example renders in about 70 s (22 s, 1080x1920) with `python3 -I engine/render.py <story>.json`.
- **It is a Short format:** vertical, 16-24 s, silent (music and text) by default, for TikTok, Reels and Shorts.

What it does not meet in our own rules (`reels/SCROLL_STOP.md`, `CLAUDE.md`), measured 2026-12-18:
- **Motion is a tenth of our minimum.** The example's mean frame-to-frame change is 0.47; our tooth film is 5.66 and the
  scroll-stop check needs 5.0 in the first 3 s. A fixed camera on a dark stage, small figures, slow fades.
- **Frame 0 shows no stake:** two stick figures and "PAYDAY". The stake (the tree, the debt) appears seconds later.
- **Silent by default,** so the hook gate's spoken hook and the 3.3 words a second rule cannot apply.
- **The niche is crowded with copies.** A search on 2026-12-18 for "same salary different choices", "two friends same salary",
  "money mindset stickman", "saver vs spender" and similar found 150+ Shorts from this year, none over 1,000,000 views,
  most under 500 (`reels/research/2026-12-18_MONEY_STICKMAN.md`). [Likely] many buyers of the same kit publish the same look.

Any film made with it still goes through the research gate, the hook gate (if it has a voice) and the scroll-stop check.
