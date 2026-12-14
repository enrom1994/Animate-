# Changes to the kit
- `kit/film-render.js`: `PW_CHROMIUM=<path>` launches that browser (the cloud machine's preinstalled Chromium,
  `/opt/pw-browsers/chromium-*/chrome-linux64/chrome`), because the kit's Playwright 1.63 does not ship one here.
- `kit/film-render.js`: `FILM_DIR=<film folder>` serves that folder first (its film.js, data.js) and falls back to the kit; stills, board, checks, parts and final.mp4 go to the film folder.
