#!/bin/bash
# Builds a 20s 9:16 video: 5 scenes x 4.4s, slow zoom, Arabic captions, 0.5s crossfades, audio
set -e
D=${1:-/tmp/claude-0/s/591312275611/scratchpad/bully}; OUT=${2:-/home/user/BMO-BOT/cartoon/bullying_20s.mp4}
SEG=4.4; FR=132
for i in 1 2 3 4 5; do
  c=$((i-1))
  # alternate zoom-in / zoom-out with a slight pan
  if [ $((i%2)) -eq 1 ]; then Z="1+0.10*on/$FR"; else Z="1.10-0.10*on/$FR"; fi
  ffmpeg -v error -y -loop 1 -t $SEG -i $D/s$i.png -loop 1 -t $SEG -i $D/cap_$c.png -filter_complex \
   "[0]scale=2160:3840,zoompan=z='$Z':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$FR:s=1080x1920:fps=30[v];\
    [1]format=rgba,fade=in:st=0.35:d=0.35:alpha=1,fade=out:st=3.75:d=0.3:alpha=1[c];\
    [v][c]overlay=0:0,format=yuv420p[o]" -map "[o]" -t $SEG -r 30 -c:v libx264 -crf 17 -preset fast $D/clip$i.mp4
done
ffmpeg -v error -y -i $D/clip1.mp4 -i $D/clip2.mp4 -i $D/clip3.mp4 -i $D/clip4.mp4 -i $D/clip5.mp4 -i $D/audio.wav -filter_complex \
 "[0][1]xfade=transition=fade:duration=0.5:offset=3.9[a];[a][2]xfade=transition=slideleft:duration=0.5:offset=7.8[b];\
  [b][3]xfade=transition=fade:duration=0.5:offset=11.7[c];[c][4]xfade=transition=circleopen:duration=0.5:offset=15.6,format=yuv420p[v]" \
 -map "[v]" -map 5:a -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 160k -t 20 -movflags +faststart $OUT
ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT
