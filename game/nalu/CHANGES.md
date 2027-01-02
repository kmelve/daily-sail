# nalu.js, changed for Daily sail

From https://github.com/kylemcdonald/nalu.js, MIT, Copyright (c) 2026 Kyle McDonald. See LICENSE.txt.

- `sails.js` is new: sails, boom and buoys that move with the game, and the other sailboats and the swimmer in the lessons.
- `fleet.js` is new: the motorboat, fishing boat, tug, ferry, small and big cargo ship, tanker, passenger ship, pilot boat, rescue boat, patrol boat, patrol ship and navy ship, drawn for this game.
- `land.js` is new: rough shores and hills around Richmond.
- `scenes.js`: a scene can carry `voyageAt(seconds)`, the path of a boat that someone steers.
- `ocean.js`: draws those sails, buoys, shores and other boats, and takes a `wakeSize` option for smaller devices. `pose()` tells how the hull rides, for a camera on board.
- `dory.js`: can build the hull without its fixed sails and without the canvas over the cockpit.
- `wake.js`: the wake follows a steered boat, at a size you choose.
- `shaders.js`: whitecaps on wind waves, with `whitecaps`, `capSize` and `capWay` in the scene.
- `shaders.js` and `hulls.js` hold the original `.glsl` and `.json` files as modules.
- `sky-sim.js`: the star catalogue and Milky Way photo are left out.
- shaders.js, ocean.js: finer boat shadows without stripes, softened edges in the final picture, trees and haze on the hills.
- dory.js: light mast and winches, washboards, a teak cockpit floor and non-slip panels.
- The picture can be shifted up or down (`level`), so the boat stays clear of panels. Low shores fade into the haze sooner than hills.
- ocean.js: shaders compile side by side while the start screen shows, the picture is sharpened a little when it's scaled up, and the boat's shadow map is 2048 wide on every device.
- shaders.js: the boat's shadow is read from a weighted 4 by 4 patch, so its edge is soft and has no steps.
- land.js: the training wall is a low heap of rocks.
- shaders.js, ocean.js: a table of lights drawn as soft glows, and lights that shine on the waves and on the boat (`glow`, `sparkAt`, `lampAt`, `spillAt`).
- shaders.js, ocean.js: flames among the lights, and a red night with a low moon (`blood`, `embers`). sails.js: torches where the lamps are.
- shaders.js, ocean.js, sky-link.js: while the sea turns, the blood runs out from the hull over the water (`spill`, `bled`) and the light drains (`dim`).
