#!/bin/sh
# MakeHuman'ning CC0 litsenziyali tana modeli, skeleti va shakl fayllarini raw/ ga yuklaydi
set -e
cd "$(dirname "$0")"; mkdir -p raw
B=https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data
curl -fsS -o raw/base.obj $B/3dobjs/base.obj
curl -fsS -o raw/default.mhskel $B/rigs/default.mhskel
curl -fsS -o raw/default_weights.mhw $B/rigs/default_weights.mhw
while read -r t; do curl -fsS -o "raw/$(echo "$t" | tr / _).target" "$B/targets/$t.target"; done < targets.txt
