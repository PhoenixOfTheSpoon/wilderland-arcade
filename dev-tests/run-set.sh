#!/bin/bash
# usage: dev-tests/run-set.sh out.txt test1 test2 ...   (runs each test once; prints "name pass fail" + FAIL lines)
out=$1; shift; : > "$out"
pgrep -f "http.server 8770" >/dev/null || (cd "$(dirname "$0")/.." && python3 -m http.server 8770 >/dev/null 2>&1 &)
for t in "$@"; do r=$(timeout 200 node "$(dirname "$0")/$t.js" 2>&1); echo "## $t pass=$(echo "$r" | grep -c '^PASS') fail=$(echo "$r" | grep -c '^FAIL') err=$(echo "$r" | grep -c 'Error')" >> "$out"; echo "$r" | grep '^FAIL\|Error' | cut -c1-260 >> "$out"; done; echo done >> "$out"
