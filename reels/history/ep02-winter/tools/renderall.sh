# Re-render every shot of every part from the current code, 4 at a time, into fresh files, then join. From the film folder: bash tools/renderall.sh
export CHROME=/opt/pw-browsers/chromium NODE_PATH=$(cd ../../..; pwd)/.claude/kit/node_modules E=$(cd ../../..; pwd)/.claude/skills/stick-figure/engine
for p in open day heat bed palace wood morning hunger seed year; do mkdir -p seg/$p; n=$(ls seg/$p/shot_??.mp4 | wc -l); m=$(grep -o "add(" web/$p.js | wc -l); [ $m -gt $n ] && n=$m; rm -f seg/$p/shot_??.mp4; for k in 0 1; do echo $p $(python3 -c "print(','.join(str(i) for i in range($k,$n,2)))"); done; done | xargs -P 4 -L 1 bash -c 'PART=$0 node $E/tools/render.js segments $1 > /dev/null 2>&1 || echo FAILED $0 $1'
python3 tools/assemble.py video
