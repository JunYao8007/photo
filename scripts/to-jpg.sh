#!/bin/bash
set -e
cd "$(dirname "$0")/../photos"

for f in *.HEIC *.heic; do
  [ -e "$f" ] || continue
  out="${f%.*}.jpg"
  sips -Z 2000 -s format jpeg -s formatOptions 84 "$f" --out "$out" >/dev/null
  echo "$f -> $out"
done

python3 ../scripts/gen-exif.py
