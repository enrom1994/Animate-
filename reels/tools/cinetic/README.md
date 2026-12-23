# Pace check (from cinetic)

`tempo.py` and its helper `study.py` are copied unchanged from cinetic-studio by Leonxlnx
(https://github.com/Leonxlnx/cinetic, commit 3f7836b, MIT licence in `LICENSE`).

    python3 reels/tools/cinetic/tempo.py <film>.mp4 --out <film>/pace.json --tail <end-card seconds>

It compares frames 200 ms apart and lists **quiet** passages (almost nothing changes on screen) and the busiest
moments. For long films it is a standing check before delivery: every quiet passage over 3 s that is not the end card
gets looked at muted and either earns its stillness (a held beat the story needs) or gets motion. It found two bare
card shots in history ep. 1 (4:50 and 6:10) that our own checks missed.
