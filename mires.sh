#!/bin/bash
set -e
i=0
for colors in '081632 1640b2 74faff 137dad' '340839 e82c55 ffd589 ff631b' '160847 5932e2 f981ff 680e79' '041c28 057783 aefba8 00979a' '531639 d64934 ffff9f f98a12' '06102e 4647d1 ffc6ee 972fd8'; do
 set -- $colors
 ffmpeg -loglevel error -f lavfi -i "gradients=s=480x270:r=24:d=10:seed=32:x0=180:y0=145:x1=378:y1=74:type=spiral:speed=0.1:n=5:c0=0x$1:c1=0x$2:c2=0x$3:c3=0x$4:c4=0x$1" -vf "drawgrid=w=48:h=45:t=1:c=white@0.12,drawbox=x=iw/2-12:y=ih/2:w=25:h=1:color=white,drawbox=x=iw/2:y=ih/2-12:w=1:h=25:color=white" -pix_fmt yuv420p -c:v libx264 -crf 18 -movflags +faststart public/$i.mp4
 i=$((i+1))
done
