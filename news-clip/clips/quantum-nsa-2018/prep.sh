#!/bin/sh
# Re-create src/pqall.mp4 + src/pqall.txt.json (run from news-clip/). Source: archive.org/details/youtube-ZCmnQR3_qWg (35C3, CC BY 4.0)
U="https://archive.org/download/youtube-ZCmnQR3_qWg/35C3_-_The_year_in_post-quantum_crypto-ZCmnQR3_qWg.mp4"
/usr/bin/ffmpeg -y -t 240 -i "$U" -c copy src/pq.mp4
/usr/bin/ffmpeg -y -ss 3780 -t 120 -i "$U" -c copy src/pqqa.mp4
for x in pq pqqa; do /usr/bin/ffmpeg -y -i src/$x.mp4 -ac 1 -ar 16000 src/$x.wav && python3 transcribe.py src/$x.wav src/$x.txt base.en; done
# Lange on camera (crop pans left with her), her slide fitted on ink, Bernstein on camera (crop avoids lower third + stage logo)
/usr/bin/ffmpeg -y -i src/pq.mp4 -i src/pqqa.mp4 -filter_complex "
[0:v]trim=176.80:186.55,setpts=PTS-STARTPTS,crop=659:720:'max(0,310-120*t)':0,scale=1080:1180,setsar=1,fps=30[a];
[0:v]trim=186.55:196.95,setpts=PTS-STARTPTS,scale=1080:-2,pad=1080:1180:0:(oh-ih)/2:color=0x0B0E11,setsar=1,fps=30[b];
[1:v]trim=81.50:96.25,setpts=PTS-STARTPTS,crop=480:525:620:105,scale=1080:1180,setsar=1,fps=30[c];
[0:a]atrim=176.80:196.95,asetpts=PTS-STARTPTS[a1];[1:a]atrim=81.50:96.25,asetpts=PTS-STARTPTS[a2];
[a][b][c]concat=n=3:v=1:a=0[v];[a1][a2]concat=n=2:v=0:a=1[au]" -map "[v]" -map "[au]" -c:v libx264 -crf 14 -preset veryfast -c:a aac -b:a 192k src/pqall.mp4
# Transcript: words from pq 176.80-196.95 (offset 0) + pqqa 81.50-96.25 (offset 20.15); word fixes then/he/nice/calling/all ->
# Dan/here/now/coming/oh, ; drop the stutter "There's" at pqqa 85.38; merge "-quantum" tokens into "post". Saved as src/pqall.txt.json.
