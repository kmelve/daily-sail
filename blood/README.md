# The sea in Blood

The 3D view for browsers with WebGPU. The other view, on WebGL, is in `game/nalu/`. Both sail the same boat, wind, course and clock (`game/sim.js`), so times compare.

- `sea.blood`: the waves, three sizes of them, from the wind and the fetch the game gives. `boat.blood`: how the boat rides them, her wake and the spray. `noise.blood`: clouds and foam.
- `view.blood` and `draw.blood`: what the graphics chip is asked to do, through [SGL](https://github.com/stevepryde/sgl-blood)'s WebGPU driver. `main.blood`: what the page can call.
- `game/blood/sea.wgsl` is how it all looks. `game/blood/view.js` hands it the boat, the sails and the shores.
- `game/seas.js` picks the view. Where the new one won't start, is too slow or stops, the phone gets the other one. `?view=blood` and `?view=webgl` on the address try one of them out.

After a change: `blood check`, `blood test --release` and `blood lint` in this folder, then `blood/build.sh`. It needs Blood 0.0.28 and `wasm-ld`. `game/blood/sea.wasm` is kept in the repository, because the place that builds the app has no Blood compiler, and `test/seas.test.ts` fails when it's older than the code.

A picture without a browser: `node tools/blood-picture.mjs out.png`. What it needs stands at its top.
