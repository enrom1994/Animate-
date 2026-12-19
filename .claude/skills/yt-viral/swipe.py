#!/usr/bin/env python3
"""swipe.py - rank collected videos by how far each beat its OWN channel, then name the formula.

    python3 swipe.py collected.json
    python3 swipe.py collected.json --min 2.0 --json

Input is a list you collected - one object per video:

    [{"channel":"Some Channel","title":"...","views":412000,"url":"...","duration":613}, ...]

Raw view counts rank channel size, not ideas. A 400k video on a 2M-subscriber channel is a normal
Tuesday; a 400k video on a channel whose median is 30k is the thing worth studying. So every video
is scored as a MULTIPLE OF ITS OWN CHANNEL'S MEDIAN, which needs at least four videos per channel
to mean anything - the tool says so rather than quietly ranking on noise.

The formula comes from skills/yt-script/hooks.json, matched against the TITLE. It is a judgement
about the words on screen, not a claim about why the video worked.

Likely paid ads are set aside, not ranked (added in this repo: on our own research the top five
"outliers" were Home Depot, Woolmark and Dell ads - a brand pays for views on a channel nobody watches,
so its multiple explodes). A video is set aside when any of these hold; the list is printed so a
person can overrule it, because organic breakouts on small channels look similar:
  - a jump of 500x or more over its channel's median;
  - its channel has 3 or more videos at 50x+ and a median under 30,000 (repeated pushes);
  - its channel signs most titles "| <channel name>" (a brand account) and the video is 20x+;
  - its channel is named in an --exclude file (one channel name per line).
    python3 swipe.py collected.json --exclude brands.txt     --keep-ads turns the filter off
"""
import json, os, re, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FORMULAS = json.load(open(os.path.join(HERE, "..", "yt-script", "hooks.json")))["hooks"]

def classify(title):
    scored = []
    for f in FORMULAS:
        n = sum(1 for p in f["match"] if re.search(p, title, re.I))
        if n: scored.append((n, f["name"]))
    scored.sort(reverse=True)
    return scored[0][1] if scored else "Unclassified"

def main():
    a = sys.argv[1:]
    as_json = "--json" in a; a = [x for x in a if x != "--json"]
    keep_ads = "--keep-ads" in a; a = [x for x in a if x != "--keep-ads"]
    excl = set()
    if "--exclude" in a:
        i = a.index("--exclude"); excl = {l.strip().lower() for l in open(a[i + 1]) if l.strip()}; del a[i:i + 2]
    lo = float(a[a.index("--min") + 1]) if "--min" in a else 1.5
    files = [x for x in a if not x.startswith("--") and not re.match(r"^[\d.]+$", x)]
    if not files or not os.path.exists(files[0]): print(__doc__); sys.exit(1)
    rows = json.load(open(files[0]))
    if isinstance(rows, dict): rows = rows.get("videos", [])
    by = {}
    for r in rows: by.setdefault(r.get("channel", "?"), []).append(r)
    out, thin, ads = [], [], []
    for ch, vids in by.items():
        views = [float(v.get("views", 0) or 0) for v in vids]
        med = statistics.median(views) if views else 0
        if len(vids) < 4:
            thin.append((ch, len(vids)))
            continue
        mult = [(float(v.get("views", 0) or 0) / med) if med else 0 for v in vids]
        pushes = sum(1 for m in mult if m >= 50) >= 3 and med < 30000
        signed = sum(1 for v in vids if re.search(r"\|\s*" + re.escape(ch[:8]), v.get("title", ""), re.I)) * 2 >= len(vids)
        for v, m in zip(vids, mult):
            why = ("excluded channel" if ch.lower() in excl else "jump of 500x+" if m >= 500 else
                   "repeated pushes" if pushes and m >= 50 else "brand account" if signed and m >= 20 else "")
            if why and not keep_ads:
                ads.append({"channel": ch, "title": v.get("title", ""), "views": int(v.get("views", 0) or 0),
                            "multiple": round(m, 2), "why": why}); continue
            out.append({"channel": ch, "title": v.get("title", ""), "views": int(v.get("views", 0) or 0),
                        "median": int(med), "multiple": round(m, 2),
                        "formula": classify(v.get("title", "")), "url": v.get("url", "")})
    out = [r for r in out if r["multiple"] >= lo]
    out.sort(key=lambda r: -r["multiple"])
    ads = [r for r in ads if r["multiple"] >= lo]; ads.sort(key=lambda r: -r["multiple"])
    if as_json: print(json.dumps({"outliers": out, "likely_ads": ads, "skipped_thin_channels": thin}, indent=1)); return
    print(f"\n  {len(rows)} videos across {len(by)} channels, outliers at {lo}x or better\n")
    for r in out[:25]:
        print(f"    {r['multiple']:5.2f}x  {r['views']:>9,}  vs {r['median']:>9,} median   {r['channel'][:22]:<22} {r['title'][:52]}")
        print(f"            {r['formula']}")
    if not out: print("    nothing cleared the threshold - collect more per channel or lower --min")
    if ads:
        print(f"\n  set aside {len(ads)} likely paid ad(s) - check these by eye, a real breakout can look the same:")
        for r in ads[:12]:
            print(f"    {r['multiple']:7.1f}x  {r['channel'][:22]:<22} {r['title'][:44]:<44} ({r['why']})")
    if thin:
        print(f"\n  skipped {len(thin)} channel(s) with under 4 videos collected - a median off one or")
        print( "  two videos is not a median: " + ", ".join(f"{c} ({n})" for c, n in thin[:6]))
    counts = {}
    for r in out: counts[r["formula"]] = counts.get(r["formula"], 0) + 1
    if counts:
        print("\n  formulas among the outliers")
        for f, n in sorted(counts.items(), key=lambda x: -x[1]):
            print(f"    {n:2d}x  {f}")
    print()

if __name__ == "__main__":
    main()
