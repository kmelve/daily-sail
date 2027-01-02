#!/usr/bin/env bash
# Makes the files in game/sounds/ again, each from its name and seed. Give it an empty folder to work in.
#   BLOOD_BIN=/path/to/blood tools/sounds/make.sh /tmp/sounds
# It needs Blood 0.0.30 (the 3D view in blood/ is built with another version, so keep them apart), clang, lld, git and ffmpeg.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; repo="$(cd "$here/../.." && pwd)"; work="${1:?a folder to work in}"; mkdir -p "$work/raw"; work="$(cd "$work" && pwd)"
[[ -d "$work/blood-sound" ]] || git clone -q https://github.com/anomalyco/blood-sound "$work/blood-sound"
export BLOOD_DB="$work/db"; mkdir -p "$BLOOD_DB"
cd "$work/blood-sound"; git checkout -q b7840fcd1deeb9f53a4afe86058187c212bd5c28
# What you hear far off.
./scripts/sounds sfx seagull_cry "$work/raw/seagull_cry-1.wav" --seed 1
./scripts/sounds sfx distant_foghorn "$work/raw/distant_foghorn-1.wav" --seed 1
./scripts/sounds sfx thunder_far "$work/raw/thunder_far-1.wav" --seed 1
# The sail, the rope and the boom: a cape that whips is the nearest it has to a sail that snaps.
sfx() { local name="$1" out="$2"; shift 2; ./scripts/sounds sfx "$name" "$work/raw/$out.wav" "$@"; }
for i in 1 2 3; do
  sfx cape_whip whip-$i --size 1 --vel 1 --seed $i
  sfx cape_whip flick-$i --size .5 --vel .6 --dur .3 --seed $i
done
for i in 1 3; do sfx rope_pull rope-$i --seed $i; done
sfx heavy_thud thud-1 --size .7 --vel .8 --seed 1
sfx wood_heavy wood-1 --size .7 --vel .8 --seed 1
sfx wood_light light-1 --seed 1
sfx whoosh slow-1 --size .8 --vel .7 --dur .7 --seed 1
sfx whoosh fast-1 --size .8 --vel 1 --dur .35 --seed 1
cd "$work/raw"
mix() { local out="$1" how="$2"; shift 2; local in=(); for f in "$@"; do in+=(-i "$f.wav"); done; ffmpeg -hide_banner -loglevel error -y "${in[@]}" -filter_complex "$how" -ac 1 "$out.wav"; }
mono='aformat=channel_layouts=mono:sample_rates=48000'
# A snap is only the moment the cloth goes tight, a few hundredths of a second before it and the ring after. The heavy one is a larger sail: lower, with a thud in it.
for i in 1 2 3; do
  mix crack-$i "[0]$mono,atrim=0.365:0.60,asetpts=PTS-STARTPTS,asetrate=40800,aresample=48000,afade=in:d=0.035,afade=out:st=0.1:d=0.17[a];[1]$mono,volume=0.4,adelay=52[b];[a][b]amix=2:normalize=0,atrim=0:0.3,afade=out:st=0.2:d=0.1" whip-$i thud-1
  mix snap-$i "[0]$mono,atrim=0.165:0.29,asetpts=PTS-STARTPTS,highpass=f=450,afade=in:d=0.02,afade=out:st=0.045:d=0.08" flick-$i
done
# The rope: one of the two pulls in each, without the boom of a thick rope.
mix line-1 "[0]$mono,atrim=0.46:0.70,asetpts=PTS-STARTPTS,highpass=f=300,afade=in:d=0.05,afade=out:st=0.14:d=0.1" rope-1
mix line-2 "[0]$mono,atrim=0.46:0.70,asetpts=PTS-STARTPTS,highpass=f=300,afade=in:d=0.05,afade=out:st=0.14:d=0.1" rope-3
# The boom comes across: air, the blocks, and the sail that fills on the other side. In a crash jibe it's quick, and it hits hard.
mix boom-1 "[0]$mono,volume=0.9[a];[1]$mono,volume=0.5,adelay=430[b];[2]volume=0.55,adelay=440[c];[a][b][c]amix=3:normalize=0,atrim=0.05:0.85,asetpts=PTS-STARTPTS,afade=out:st=0.6:d=0.2" slow-1 light-1 crack-1
mix boom-2 "[0]$mono,volume=0.9[a];[1]$mono,volume=0.9,adelay=235[b];[2]$mono,volume=0.7,adelay=235[c];[3]volume=1,adelay=215[d];[4]$mono,volume=0.45,asplit[e][f];[e]adelay=395[g];[f]adelay=520,volume=0.6[h];[a][b][c][d][g][h]amix=6:normalize=0,atrim=0.05:0.95,asetpts=PTS-STARTPTS,alimiter=limit=0.9:level=0,afade=out:st=0.65:d=0.25" fast-1 wood-1 thud-1 crack-2 light-1
small() { ffmpeg -hide_banner -loglevel error -y -i "$work/raw/$1.wav" -ac 1 -ar "$3" -c:a libmp3lame -b:a "$4" -map_metadata -1 -write_xing 0 -id3v2_version 0 "$repo/$2.mp3"; }
for f in snap-1 snap-2 snap-3 crack-1 crack-2 crack-3 line-1 line-2 boom-1 boom-2; do small $f game/sounds/$f 32000 48k; done
small seagull_cry-1 game/sounds/gull 32000 40k
small distant_foghorn-1 game/sounds/foghorn 24000 32k
small thunder_far-1 game/sounds/thunder 24000 32k
