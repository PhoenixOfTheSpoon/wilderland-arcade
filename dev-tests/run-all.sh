#!/bin/bash
# usage: dev-tests/run-all.sh out.txt [first] [count]   runs the dev-tests (alphabetical, slice first..first+count) 3 at a time (6 made timing checks flaky), no server needed.
# One line per test: "name pass fail err" (counts PASS/✓ and FAIL/✗), then its FAIL lines. Helpers (lib, disk-serve) are skipped.
cd "$(dirname "$0")/.."; out=$1; first=${2:-0}; count=${3:-999}; : > "$out"
export NODE_OPTIONS="--require $(pwd)/dev-tests/disk-serve.js"
one() { t=$1; r=$(timeout 240 node "dev-tests/$t.js" 2>&1); p=$(echo "$r" | grep -cE '^\s*(PASS|✓)'); f=$(echo "$r" | grep -cE '^\s*(FAIL|✗)'); e=$(echo "$r" | grep -cE 'Error|^node:'); { echo "## $t pass=$p fail=$f err=$e"; echo "$r" | grep -E '^\s*(FAIL|✗)|Error:' | head -6 | cut -c1-220; } > "/tmp/ra-$t.txt"; }
export -f one
ls dev-tests/*.js | xargs -n1 basename | sed 's/\.js$//' | grep -vE '^(lib|disk-serve)$' | tail -n +$((first+1)) | head -n "$count" > /tmp/ra-list.txt
xargs -P 3 -I{} bash -c 'one {}' < /tmp/ra-list.txt
while read t; do cat "/tmp/ra-$t.txt"; done < /tmp/ra-list.txt >> "$out"
