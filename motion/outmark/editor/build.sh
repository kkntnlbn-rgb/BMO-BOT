#!/bin/bash
# Builds the control panel into editor/dist: the bundled app, the page and the film's files.
set -e
cd "$(dirname "$0")"
OUT=dist; rm -rf $OUT; mkdir -p $OUT/media $OUT/sfx
P=../public
# files the film uses (the render's raw voice-over becomes an mp3 for the browser)
cp -r $P/fonts $P/logo $P/team-src $OUT/
mkdir -p $OUT/y26 && for d in s1 s3 s4 s5 general; do cp -r $P/y26/$d $OUT/y26/; done
rm -f $OUT/y26/s5/06-sheep.wav
for f in click pop swoosh thunk tick whoosh growl; do cp $P/sfx/$f.wav $OUT/sfx/; done
cp $P/media/think.mp4 $P/media/shock.mp4 $P/media/monkey.mp4 $OUT/media/
ffmpeg -y -v error -i $P/media/vo-y26.wav -ac 1 -b:a 96k $OUT/media/vo-y26.mp3
python3 - <<'PY'
import os, json
root='dist'; media=[]
for d in ['y26','team-src','media']:
    for dp,_,fs in os.walk(os.path.join(root,d)):
        for f in sorted(fs):
            if f.endswith(('.jpg','.png','.mp4')): media.append(os.path.relpath(os.path.join(dp,f),root))
logos=sorted(f[:-4] for f in os.listdir('dist/logo') if f.endswith('.png'))
sounds=['sfx/'+f for f in sorted(os.listdir('dist/sfx'))]+['y26/s5/06-sheep-baa.wav']
open('manifest.ts','w').write('export const MEDIA: string[] = %s;\nexport const LOGOS: string[] = %s;\nexport const SOUNDS: string[] = %s;\n' % (json.dumps(sorted(media)), json.dumps(logos), json.dumps(sounds)))
PY
cp index.html $OUT/
node build.mjs
du -sh $OUT; find $OUT -type f | wc -l
