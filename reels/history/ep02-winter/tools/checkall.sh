# The 2D check on every part, 4 at a time. From the film folder: bash tools/checkall.sh <log folder>. Prints every error
L=$1; mkdir -p $L; cd ../../..; export CHROME=/opt/pw-browsers/chromium NODE_PATH=$PWD/.claude/kit/node_modules
for p in open day heat bed palace wood morning hunger seed year; do E=$(python3 -c "import re;print(float(re.search(r'PART_END = ([\d.]+)',open('reels/history/ep02-winter/web/${p}_timing.js').read()).group(1))-.05)"); python3 -c "
e=$E;n=max(1,round(e/28));print('\n'.join(f'$p {e*i/n:.2f} {e*(i+1)/n:.2f}' for i in range(n)))"; done | xargs -P 4 -L 1 bash -c 'PART=$0 T0=$1 T1=$2 node reels/maps/stick2d/check2d.mjs reels/history/ep02-winter > '$L'/$0_$1.log 2>&1'
grep -H "ERROR\|check2d" $L/*.log | grep -v spot | grep "ERROR\|errors" | sed "s#$L/##"
