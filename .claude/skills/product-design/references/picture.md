# The 3D picture and the light

## The 3D picture

- It loads when the app opens, and a still picture of it shows until then: six in `game/still`, tall and wide, by day, at dusk and at night, drawn in Blood with `tools/blood-picture.mjs`: `WHOLE=1 SHARE=1 SMALL=0`, and for tall ones `CW=590.8 CH=844 DPR=1.7062 TOP=12 BOT=224`, for wide ones `CW=1440 CH=900 DPR=1 TOP=12 BOT=128 LEFT=476`, so that the boat stands where the moving one will. Draw them again when the boat or the sea changes its looks.
- A wait at “Cast off” shows on the button, never as a tip, and you can start on the chart. After 12 seconds the sail starts by itself, and the 3D view comes in when it's ready, unless you picked the chart.
- A start that never drew for a moment is counted (`tries3d`), because a page that the phone threw away can't say so. Leaving while it loads doesn't count. After three in a row the opening says so, with a button to try again.
- Sharpness comes first. It aims for half of the screen's lines or more. It goes lower, down to three in ten, only on a phone that couldn't keep 30 pictures a second otherwise, because a softer sea is better than one that stutters. It doesn't judge speed while it warms up, and it goes back up when there's room.
- Ashore the picture moves at half pace, and stands still 25 seconds after the last touch, behind a small game and when it's scrolled away. Then the page looks four times a second whether something moves again, and a touch wakes it at once. Whatever changes the picture without a touch calls `look()`.
- A lesson never runs on an empty view. `deck.blank()` looks at what was really drawn, and the game goes to the chart and says why.
- Look at a before and an after at a phone's real size (`tools/3d-picture.mjs`) before a 3D change goes out.
- **3D in harbors.** Before a change to the land, the docks, the boat or the camera is merged, look at the three real harbors in `test/harbors` with `tools/harbors.mjs`: chase and cockpit, sailing in, beside a breakwater and tied up. `test/harbor3d.test.ts` checks what a machine can: land lies on land and stays low by the water, and a docked boat stands upright with her sails down.
- Land, Richmond's too, comes from the shore line alone (`game/nalu/ground.js`): how high it stands depends on how far it is from the water, and a bank is never deeper than half the land behind it. Never draw a shore as a strip of a fixed depth: in a narrow marina it reaches over the water on the other side.
- Richmond has four hills on top (`HILLS` in `geo.js`), and they stay inside the shore. `test/boats.test.ts` looks for land over the water.
- A real ship is put where it floats (`afloat` in `traffic.js`), and it has a tag only while you can see it over the land.
- A moving mesh keeps the same number of points whatever the sails do. Hide a part by folding it up, not by leaving it out, or the picture stands still without a word.

## Two views, one sail

- A browser with WebGPU gets the view written in Blood (`game/blood`, its code in `blood/`), every other one the view on WebGL (`game/nalu`). `game/seas.js` picks. The boat, the wind, the course and the clock are the same code for both, so a time means the same on every phone.
- Blood is the default. nalu takes over where there's no WebGPU, and where Blood fails, stops, takes over 20 seconds to start or draws too slowly. One such stumble is ordinary, so Blood gets another try the next time the app opens. After a second one within two weeks it waits a day, and after a third two weeks, so a phone that can't run it isn't held up every time. The chart is the last resort. A pick in Settings always holds.
- The new one has to earn its place on each phone: 60 frames a second at half the screen's real pixels or more. If it won't start, is too slow, stops or comes out black, the other one opens by itself, and the sail goes on by the chart meanwhile.
- A phone takes the drawing memory back while you're in another app. That says nothing about the phone, so the same view starts again when you return: Blood twice in a visit, nalu three times.
- Speed is judged by the screen's own beat (`game/beat.js`). A phone that saves power asks for 30 pictures a second, and that isn't slowness. A picture always stands for a whole number of beats, so a 90 screen gets 45 and not 60 with a stutter.
- Settings has the pick and says what runs and why (`game/runs.js`). There you can also show it over the water, or with `?debug` on the address. `?view=blood` and `?view=webgl` pick one for a single visit.
- "Copy technical details" at the bottom of the page and "Copy the details" in Settings copy the same text: what draws and why, the chip, how long the pictures took, the last errors, and what was on the screen, or the last sail's when you're ashore. Nothing is sent. Names, crews, codes, the log and the place stay out, and a position is in meters on the course.
- While the sea is blood it's a night of its own, whatever the hour: a low red moon to windward, red haze on the horizon, nearly black water. The lamps are torches in their own colors, so a boat still shows which side you see, and another boat's still go out where its lamp would. With less motion the flames stand still and there are no embers. Both views draw it, and the chart goes as dark.
- No wave stands higher than the wind and the boat can make it. The wake is drawn on a strip along her way, and on the inside of a sharp turn that strip folds over itself, so its waves end where the room does. Where she crosses her own wake they add up to 40 cm and no more. `test/wake.test.ts` sails the sharpest turns and measures it.
- The sea turns in one move from 0 to 1 (`game/turning.js`): blood runs from the hull to the horizon, the daylight drains, the lamps go out, the other sky takes over where it's darkest, the torches catch from near to far and the moon comes up. Turning back is the same move backwards. The sail goes on all the while. Light goes down once and comes up once, so nothing flashes, and with less motion the water only fades to dark and back.
- A phone that doesn't draw with it never downloads anything under `blood/`. One that does keeps it, so the game still opens with no signal.
- New things to look at go into Blood only. The view on WebGL is for browsers without WebGPU, and gets bug fixes. `fine` in `game/nalu/sails.js` marks what only Blood shows, like the long tiller you see from the cockpit.
- Somebody holds the tiller (`game/blood/sailor.js`): a lifejacket, a cap, dark glasses and gloves, and nobody in particular. Never make them look like a real person. From the cockpit that's you, so there you see only your own arm, and the picture moves up so that the hand stays above the controls on a phone. The hand never leaves the tiller, and on a tack they duck under the boom to the other side. Look at them from behind, from the cockpit on both sides and by night before a change goes out.
- What you need to sail shows in both: your sails and your course, other boats, marks, land, docks and lights. Look at both before a change to those goes out: `tools/blood-picture.mjs` draws the one in Blood without a browser, also in the three harbors (`HARBOR=marina`).

## The weather

- A Realistic sail has the forecast's own sky: its words say clouds, gray, rain, snow or thunder, and its visibility says how far you see (`game/weather.js`). Lessons, the daily course, races and the first screen have a fair day, and blood mode has its own night.
- Never draw more than the forecast says. Rain shows from an even chance. Below that the sky is only grayer.
- The weather is a picture. It changes nothing about the wind, the water or a time, and lightning is never something to play with. The advice on the page is what says stay ashore.
- It comes over gradually, from one hour into the next. With less motion nothing falls through the air and nothing flashes. Lightning is one glow on the horizon at a time, never the whole sky.
- You still have to sail by it: under a gray sky the instruments let less through, and a mark shows nearly three times as far through fog as a hull does.
- The older view only gets more clouds and haze. To look at any weather, pick it on a preview, or `SKY=Rain,80,3` for `tools/blood-picture.mjs`: the words, the chance and the miles.

## The light of the hour

- `sky.js` works out where the sun stands, from the clock and the place. Daily course uses now, Realistic the hour you pick, and lessons keep daylight, except “Lights at night”. “Always daylight” in Settings turns it off.
- By day and at dusk the 3D view uses nalu's own sky. After that a true night would show nothing, so the game lights it as if the moon stood high. What you have to read wins over what's true, and the page says so.
- The chart turns dark at dusk by itself. Menus and words keep the phone's own theme.
- Boats show lights from sunset to sunrise, by [rules 20 to 25](https://navcen.uscg.gov/navigation-rules-amalgamated): `lightsOf()` gives the ones you'd see from where you are, and both pictures use the same sectors. The mark you sail for flashes.
- `lamps.js` fills one table with everything that shines: boats, the buoy, the shore, stars and the moon. `nalu/shaders.js` draws each as a small bright core with a soft halo, and the strongest also light the waves. A lamp is never a flat disc, gets smaller and dimmer with distance, and fades over 5 degrees at the edge of its arc.
- A light hangs on what it belongs to. Before the lights are placed, the view in Blood moves the sea on and tells how every boat and buoy will lie in that picture (`float()` in `game/blood/view.js`), so a lamp, a window or a torch goes up, down and over with its own mast. `test/lanterns.test.ts` sails past each of them and allows 2 cm.
- Red, green and white must stay easy to tell apart at phone size. Color alone is never the answer: the lesson's words and where the lights sit say it too.
- The moon and the bright stars are where they really are. The faint stars and which lights are lit on shore are made up, and the page says so. Real light patterns only where a source gives one.
- A phone that can't keep up gets fewer stars, shore lights and lights on the waves, never fewer boat lights.
- "Leave night sailing for later" is advice about the real boat. It never stops a sail here.
