# The 3D picture and the light

## The 3D picture

- It loads behind the start screen, so a lesson can open in it. A wait shows on the button, never as a tip, and after 12 seconds you can start on the chart.
- Sharpness comes first. It never draws less than half of the screen's real pixels, it doesn't judge speed while it warms up, and it goes back up when there's room.
- Ashore the picture moves at half pace, and stands still 25 seconds after the last touch, behind a small game and when it's scrolled away. Whatever changes the picture without a touch calls `look()`.
- A lesson never runs on an empty view. `deck.blank()` looks at what was really drawn, and the game goes to the chart and says why.
- Look at a before and an after at a phone's real size (`tools/3d-picture.mjs`) before a 3D change goes out.
- **3D in harbors.** Before a change to the land, the docks, the boat or the camera is merged, look at the three real harbors in `test/harbors` with `tools/harbors.mjs`: chase and cockpit, sailing in, beside a breakwater and tied up. `test/harbor3d.test.ts` checks what a machine can: land lies on land and stays low by the water, and a docked boat stands upright with her sails down.
- Land abroad comes from the shore line alone (`game/nalu/ground.js`): how high it stands depends on how far it is from the water, and a bank is never deeper than half the land behind it. Never draw a shore as a strip of a fixed depth: in a narrow marina it reaches over the water on the other side.
- A moving mesh keeps the same number of points whatever the sails do. Hide a part by folding it up, not by leaving it out, or the picture stands still without a word.

## The light of the hour

- `sky.js` works out where the sun stands, from the clock and the place. Daily course uses now, Realistic the hour you pick, and lessons keep daylight, except “Lights at night”. “Always daylight” in Settings turns it off.
- By day and at dusk the 3D view uses nalu's own sky. After that a true night would show nothing, so the game lights it as if the moon stood high. What you have to read wins over what's true, and the page says so.
- The chart turns dark at dusk by itself. Menus and words keep the phone's own theme.
- Boats show lights from sunset to sunrise, by [rules 20 to 25](https://navcen.uscg.gov/navigation-rules-amalgamated): `lightsOf()` gives the ones you'd see from where you are, and both pictures use the same sectors. The mark you sail for flashes.
- `lamps.js` fills one table with everything that shines: boats, the buoy, the shore, stars and the moon. `nalu/shaders.js` draws each as a small bright core with a soft halo, and the strongest also light the waves. A lamp is never a flat disc, gets smaller and dimmer with distance, and fades over 5 degrees at the edge of its arc.
- Red, green and white must stay easy to tell apart at phone size. Color alone is never the answer: the lesson's words and where the lights sit say it too.
- The moon and the bright stars are where they really are. The faint stars and which lights are lit on shore are made up, and the page says so. Real light patterns only where a source gives one.
- A phone that can't keep up gets fewer stars, shore lights and lights on the waves, never fewer boat lights.
- "Leave night sailing for later" is advice about the real boat. It never stops a sail here.
