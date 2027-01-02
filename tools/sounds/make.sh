#!/usr/bin/env bash
# Makes the files in game/sounds/ and bench/sounds/ again, each from its name and seed. Give it an empty folder to work in.
#   BLOOD_BIN=/path/to/blood tools/sounds/make.sh /tmp/sounds
# It needs Blood 0.0.30 (the 3D view in blood/ is built with another version, so keep them apart), clang, lld, git and ffmpeg.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; repo="$(cd "$here/../.." && pwd)"; work="${1:?a folder to work in}"; mkdir -p "$work/raw"; work="$(cd "$work" && pwd)"
[[ -d "$work/blood-sound" ]] || git clone -q https://github.com/anomalyco/blood-sound "$work/blood-sound"
export BLOOD_DB="$work/db"; mkdir -p "$BLOOD_DB"
cd "$work/blood-sound"; git checkout -q b7840fcd1deeb9f53a4afe86058187c212bd5c28
# What you hear far off, as blood-sound has it.
for f in seagull_cry distant_foghorn thunder_far; do ./scripts/sounds sfx $f "$work/raw/$f-1.wav" --seed 1; done
# The sail, the rope and the boom are our own: sail.blood makes them out of short impacts.
cp "$here/sail.blood" examples/sfx/; "$BLOOD_BIN" build sounds_examples.sail.main -o target/sail; ./target/sail "$work/raw"
far() { ffmpeg -hide_banner -loglevel error -y -i "$work/raw/$1.wav" -ac 1 -ar "$3" -c:a libmp3lame -b:a "$4" -map_metadata -1 -write_xing 0 -id3v2_version 0 "$repo/game/sounds/$2.mp3"; }
far seagull_cry-1 gull 32000 40k; far distant_foghorn-1 foghorn 24000 32k; far thunder_far-1 thunder 24000 32k
# What starts at once isn't pressed into an MP3: that puts a breath of noise in front of it.
near() { ffmpeg -hide_banner -loglevel error -y -i "$work/raw/$1.wav" -ac 1 -ar "$3" -c:a pcm_s16le -map_metadata -1 -fflags +bitexact -flags +bitexact "$repo/$2.wav"; }
pick=a   # which of the three sails the game has. The preview's page has all of them.
mkdir -p "$repo/bench/sounds"
for i in 1 2 3 4; do for k in tick crack; do near $pick-$k-$i game/sounds/$k-$i 32000; for s in a b c; do near $s-$k-$i bench/sounds/$s-$k-$i 32000; done; done; done
for i in 1 2 3; do near line-$i game/sounds/line-$i 24000; done
near boom-1 game/sounds/boom-1 24000; near boom-2 game/sounds/boom-2 24000
