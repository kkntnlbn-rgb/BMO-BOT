#!/bin/bash
# Full code-only pipeline: draw+animate frames (Chromium canvas) -> ASMR audio (numpy) -> mp4.
set -e
H=$(cd "$(dirname "$0")" && pwd); S=${S:-/tmp/claude-0/s/591312275611/scratchpad}
OUT=${OUT:-$H/../honey_pancakes_asmr_30s.mp4}
[ "$SKIP_FRAMES" = 1 ] || (cd "$H/.." && node cook/render.js frames $S/cookf 30)
python3 $H/sfx.py $S/cook_audio.wav
ffmpeg -y -v error -framerate 30 -i $S/cookf/f_%04d.jpg -i $S/cook_audio.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
echo "$OUT"
