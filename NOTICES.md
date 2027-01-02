# Notices

The code of Daily sail is under the [MIT License](LICENSE). These parts come from others and keep their own licenses. The app shows the same credits on its page “How this was built”.

## In this repository

| Part | From | License |
| --- | --- | --- |
| `game/nalu/` | [nalu.js](https://github.com/kylemcdonald/nalu.js), © 2026 Kyle McDonald. Changed: see [CHANGES.md](game/nalu/CHANGES.md) | MIT, in [LICENSE.txt](game/nalu/LICENSE.txt) |
| `game/blood/sgl-gpu.js`, and the driver inside `game/blood/sea.wasm` | [SGL for Blood](https://github.com/stevepryde/sgl-blood), © 2026 Stephen Pryde | MIT, in [LICENSE.txt](game/blood/LICENSE.txt) |
| The runtime inside `game/blood/sea.wasm` | [Blood](https://github.com/anomalyco/blood), © 2026 Anomaly, with parts of musl and FDLIBM | MIT and the notices in [LICENSE.txt](game/blood/LICENSE.txt) |
| `game/sounds/` | Made with [blood-sound](https://github.com/anomalyco/blood-sound), © 2026 Anomaly. Nothing in them is recorded | MIT, in [LICENSE.txt](game/sounds/LICENSE.txt) |
| `shore/` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), by way of [geo-maps](https://github.com/simonepri/geo-maps) | [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| `test/harbors/` | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) | [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| `game/bay.js` | Simplified from [GSHHG](https://www.soest.hawaii.edu/pwessel/gshhg/) 2.3 by Paul Wessel and Walter H. F. Smith | GNU Lesser General Public License, [version 3](licenses/LGPL-3.0.txt) or later, which adds to the [GPL](licenses/GPL-3.0.txt) |
| `app/fonts/` | Barlow, © 2017 The Barlow Project Authors. Oranienbaum, © 2012 Oleg Pospelov and Jovanny Lemonad | SIL Open Font License 1.1, in [OFL.txt](app/fonts/OFL.txt) |
| The voices in `game/voices/` | Made once with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0 through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), and the radio around them with [blood-sound](https://github.com/anomalyco/blood-sound), © 2026 Anomaly. Neither is in this repository: see [make.py](tools/voices/make.py) | Apache 2.0, MIT and MIT |
| Some of the design rules, and values in `bench/worst.js` | [emilkowalski/skills](https://github.com/emilkowalski/skills), © 2026 Emil Kowalski. Rewritten | MIT, in [THIRD-PARTY.md](.claude/skills/product-design/THIRD-PARTY.md) |

`game/bay.js` is a file of its own that holds only that shoreline. You can change it or put another one in its place, and the rest of the game goes on working.

## Asked while you play

The server asks these services, and nothing of theirs is kept in this repository. If you run your own copy, their terms are yours to keep.

- **Wind and weather alerts:** the US [National Weather Service](https://www.weather.gov/), public domain. Based on data from [MET Norway](https://developer.yr.no/), by way of Yr, for the Nordic countries, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), free for uses that aren't commercial.
- **Tide and current:** [NOAA](https://tidesandcurrents.noaa.gov/), public domain, and Open-Meteo.
- **Harbors:** [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License.
- **Place names:** [GeoNames](https://www.geonames.org/), CC BY 4.0, through Open-Meteo.
- **Real boats:** [Open Waters AIS](https://openwaters.io/ais/) and the sources it gathers from. Its own volunteers are under the Open Database License, and the app names the others when their boats show.
