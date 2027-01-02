#!/usr/bin/env bash
# Makes the files in game/sounds/ again, each from its name and seed. Give it an empty folder to work in.
#   BLOOD_BIN=/path/to/blood tools/sounds/make.sh /tmp/sounds
# It needs Blood 0.0.30 (the 3D view in blood/ is built with another version, so keep them apart), clang, lld, git and ffmpeg.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; repo="$(cd "$here/../.." && pwd)"; work="${1:?a folder to work in}"; mkdir -p "$work/raw"; work="$(cd "$work" && pwd)"
[[ -d "$work/blood-sound" ]] || git clone -q https://github.com/anomalyco/blood-sound "$work/blood-sound"
export BLOOD_DB="$work/db"; mkdir -p "$BLOOD_DB"
cd "$work/blood-sound"; git checkout -q b7840fcd1deeb9f53a4afe86058187c212bd5c28
# What you hear far off, as blood-sound has it.
for f in seagull_cry distant_foghorn thunder_far; do ./scripts/sounds sfx $f "$work/raw/$f-1.wav" --seed 1; done
# The rain, with settings of our own.
cp "$here/rain.blood" examples/sfx/; "$BLOOD_BIN" build sounds_examples.rain.main -o target/rain; ./target/rain "$work/raw"
# put <from> <to> <samples a second> <bits a second> [dB louder]
put() { ffmpeg -hide_banner -loglevel error -y -i "$work/raw/$1.wav" -af "volume=${5:-0}dB" -ac 1 -ar "$3" -c:a libmp3lame -b:a "$4" -map_metadata -1 -write_xing 0 -id3v2_version 0 "$repo/game/sounds/$2.mp3"; }
put seagull_cry-1 gull 32000 40k; put distant_foghorn-1 foghorn 24000 32k; put thunder_far-1 thunder 24000 32k
put rain-deck rain-deck 32000 48k 19; put rain-sea rain-sea 32000 48k 16
