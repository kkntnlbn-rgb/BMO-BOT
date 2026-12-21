#!/bin/bash
# Disney-style silent story: 6 shots (Canva images) -> 20s 1080x1920 with slow camera moves + crossfades.
set -e
D=${D:-/tmp/claude-0/s/591312275611/scratchpad/teddy}; OUT=${OUT:-$(dirname $0)/teddy_disney_20s.mp4}
python3 $(dirname $0)/sfx_teddy.py $D/music.wav
IMGS=(p1 p2 p3 p4 p5 p1); DUR=(3.6 3.6 3.8 3.6 3.9 4.0)
# zoom styles: in, slow push on face, in, out, in, gentle out
for i in 0 1 2 3 4 5; do
  fr=$(python3 -c "print(int(${DUR[$i]}*30))")
  case $i in
    0) z="1.0+0.10*on/$fr"; x="iw/2-(iw/zoom/2)"; y="ih/2-(ih/zoom/2)";;
    1) z="1.08+0.14*on/$fr"; x="iw/2-(iw/zoom/2)"; y="ih*0.42-(ih/zoom/2)";;
    2) z="1.05+0.12*on/$fr"; x="iw/2-(iw/zoom/2)"; y="ih*0.45-(ih/zoom/2)";;
    3) z="1.18-0.12*on/$fr"; x="iw/2-(iw/zoom/2)"; y="ih*0.4-(ih/zoom/2)";;
    4) z="1.0+0.10*on/$fr"; x="iw*0.48-(iw/zoom/2)+20*on/$fr"; y="ih/2-(ih/zoom/2)";;
    5) z="1.15-0.13*on/$fr"; x="iw/2-(iw/zoom/2)"; y="ih/2-(ih/zoom/2)";;
  esac
  ffmpeg -y -v error -loop 1 -i $D/${IMGS[$i]}.jpg -vf "scale=2160:3840,zoompan=z='$z':x='$x':y='$y':d=$fr:s=1080x1920:fps=30,eq=saturation=1.05,format=yuv420p" -frames:v $fr -c:v libx264 -crf 17 $D/c$i.mp4
done
ffmpeg -y -v error -i $D/c0.mp4 -i $D/c1.mp4 -i $D/c2.mp4 -i $D/c3.mp4 -i $D/c4.mp4 -i $D/c5.mp4 -i $D/music.wav -filter_complex "\
[0][1]xfade=transition=fade:duration=0.5:offset=3.1[a];\
[a][2]xfade=transition=fade:duration=0.5:offset=6.2[b];\
[b][3]xfade=transition=fadeblack:duration=0.5:offset=9.5[c];\
[c][4]xfade=transition=fade:duration=0.5:offset=12.6[d];\
[d][5]xfade=transition=fadewhite:duration=0.6:offset=16.0,fade=t=in:d=0.4,fade=t=out:st=19.2:d=0.8[v]" \
 -map "[v]" -map 6:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -t 20 -movflags +faststart "$OUT"
echo done $OUT
