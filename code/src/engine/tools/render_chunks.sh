#!/usr/bin/env bash
# Resumable render: renders the composition in frame chunks (muted), skips chunks already done,
# renders the audio once, then joins everything. Safe to re-run after a container restart.
# usage: VIDEO=05_lights_out src/engine/tools/render_chunks.sh <comp> <total_frames> <out.mp4> [chunk=150]
# parallel parts: A0=<first frame> A1=<end frame> limit the chunks this run renders; the join runs only once every chunk exists.
set -u
COMP=$1; TOTAL=$2; OUT=$3; CH=${4:-150}
DIR="${OUT%.mp4}_chunks"; mkdir -p "$DIR"
FLAGS="--concurrency=1 --browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing --gl=swangle --timeout=900000"
A0=${A0:-0}; A1=${A1:-$TOTAL}
for ((a = A0; a < A1 && a < TOTAL; a += CH)); do
  b=$((a + CH - 1)); [ $b -ge $TOTAL ] && b=$((TOTAL - 1))
  f=$(printf "%s/c%05d.mp4" "$DIR" $a)
  [ -s "$f" ] && continue
  echo "chunk $a-$b $(date +%T)"
  npx remotion render src/index.ts "$COMP" "$f.part.mp4" --frames=$a-$b --muted --crf=14 $FLAGS > "$DIR/log_$a.txt" 2>&1 \
    && mv "$f.part.mp4" "$f" || { echo "chunk $a FAILED"; tail -5 "$DIR/log_$a.txt"; exit 1; }
done
for ((a = 0; a < TOTAL; a += CH)); do [ -s "$(printf "%s/c%05d.mp4" "$DIR" $a)" ] || { echo "part done (chunks still missing)"; exit 0; }; done
[ -s "$DIR/audio.wav" ] || npx remotion render src/index.ts "$COMP" "$DIR/audio.wav" --codec=wav $FLAGS > "$DIR/log_audio.txt" 2>&1 || { echo "audio FAILED"; exit 1; }
ls "$DIR"/c*.mp4 | sort | sed "s|^|file '$PWD/|; s|$|'|" > "$DIR/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$DIR/list.txt" -i "$DIR/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest "$OUT" && echo "DONE $OUT"
