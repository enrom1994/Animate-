# Render parts shot by shot, 4 at a time, then join each with its own mix. From v2/: bash tools/renderpart.sh open ball
export CHROME=/opt/pw-browsers/chromium NODE_PATH=$(cd ../../../..; pwd)/.claude/kit/node_modules E=$(cd ../../../..; pwd)/.claude/skills/stick-figure/engine
for p in "$@"; do mkdir -p seg/$p; rm -f seg/$p/shot_??.mp4; n=$(python3 -c "import json;print(len(json.load(open('shots_$p.json'))['shots']))"); for k in 0 1 2 3; do echo $p $(python3 -c "print(','.join(str(i) for i in range($k,$n,4)))"); done; done | xargs -P 4 -L 1 bash -c 'PART=$0 node $E/tools/render.js segments $1 > /dev/null 2>&1 || echo FAILED $0 $1'
for p in "$@"; do ls seg/$p/shot_??.mp4 | sed "s#.*/#file '#; s#\$#'#" > seg/$p/list.txt; ffmpeg -v error -y -f concat -safe 0 -i seg/$p/list.txt -i audio/${p}_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k seg/$p.mp4 && ffprobe -v error -show_entries format=duration -of csv=p=0 seg/$p.mp4; done
echo RENDERED
