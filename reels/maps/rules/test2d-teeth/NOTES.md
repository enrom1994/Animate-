# Flat 2D test: the tooth film's first 17.6 s (2026-12-18)

Built on the repo's 2D stick-figure engine (`.claude/skills/stick-figure/engine`), with the tooth film's own voice and word timings.
New props in `web/env2.js` (tooth, hen, coop, flags, country badge, name tag, $5 bill, coin, mouse, bedroom, pillow, globe, yard).

- **Build time:** about 14 minutes by the machine clock (08:33 to 08:47), stills, two fix rounds and three renders included.
  The 3D version of the same film took days of work over several sessions.
- **Render:** 7 shots, 528 frames, about 2 minutes with 4 workers.
- **Sound:** -14.5 LUFS, peak -1.5 dBFS, synthesised effects and music from the engine.
- **Motion (scroll-stop measure):** first 3 s 5.32 (the check needs 5.0), whole clip 4.37 (the 3D film: 5.66).
- **Not run:** the stick gate (3D only), scrollstop.py (needs shots.json and a full film), a fresh-eyes review.

Render: `CHROME=/opt/pw-browsers/chromium NODE_PATH=.claude/kit/node_modules`, then from this folder `python3 audio.py`,
`node <engine>/tools/render.js segments <ids>`, concat, and mux with loudnorm I=-14 (see `make.sh`; its voice and align steps
need the kit's voice venv, which is not set up here, so the voice comes from `ep01-teeth/audio/voice.wav`).
