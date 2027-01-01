#!/usr/bin/env bash
# Makes the files in game/sounds/ and bench/sounds/ again, each from its name and seed. Give it an empty folder to work in.
#   BLOOD_BIN=/path/to/blood tools/sounds/make.sh /tmp/sounds
# It needs Blood 0.0.30 (the 3D view in blood/ is built with another version, so keep them apart), clang, lld, git and ffmpeg.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; repo="$(cd "$here/../.." && pwd)"; work="${1:?a folder to work in}"; mkdir -p "$work/raw"; work="$(cd "$work" && pwd)"
[[ -d "$work/blood-sound" ]] || git clone -q https://github.com/anomalyco/blood-sound "$work/blood-sound"
export BLOOD_DB="$work/db"; mkdir -p "$BLOOD_DB"
cd "$work/blood-sound"; git checkout -q b7840fcd1deeb9f53a4afe86058187c212bd5c28
# Three that its own command line has.
./scripts/sounds sfx seagull_cry "$work/raw/seagull_cry-1.wav" --seed 1
./scripts/sounds sfx distant_foghorn "$work/raw/distant_foghorn-1.wav" --seed 1
./scripts/sounds sfx thunder_far "$work/raw/thunder_far-1.wav" --seed 1
# And four that it leaves out, because its makers aren't done with them: daily_sail.blood asks for those.
cp "$here/daily_sail.blood" examples/sfx/; "$BLOOD_BIN" build sounds_examples.daily_sail.main -o target/daily_sail; ./target/daily_sail "$work/raw"
small() { ffmpeg -hide_banner -loglevel error -y -i "$work/raw/$1.wav" -ac 1 -ar "$3" -c:a libmp3lame -b:a "$4" -map_metadata -1 -write_xing 0 -id3v2_version 0 "$repo/$2.mp3"; }
small ship_hull_groan-1 game/sounds/hull-1 24000 32k
small ship_hull_groan-2 game/sounds/hull-2 24000 32k
small seagull_cry-1 game/sounds/gull 32000 40k
small distant_foghorn-1 game/sounds/foghorn 24000 32k
small thunder_far-1 game/sounds/thunder 24000 32k
small ship_bell-1 bench/sounds/bell 32000 40k
small anchor_chain-1 bench/sounds/chain 32000 48k
small drawbridge_winch-1 bench/sounds/winch 32000 48k
