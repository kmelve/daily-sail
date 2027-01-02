# On the water: looking around, two sheets, mistakes, keys and sound

## Looking around

- In 3D you drag the open water or the sky, with a finger or the mouse, and the view turns. Let go, and after 0.8 seconds it swings back ahead by itself. With reduced motion it's simply ahead again, with no sweep. The rules are in `game/gaze.js`.
- In the cockpit you turn your head: 170 degrees to either side, so over the shoulder too, 38 up the mast and 34 down. From behind, the view goes all the way round the boat, from just above the water to nearly overhead. It never dips under the docks, and it moves in closer when there's land where it would stand.
- Steering stays the boat's. The tiller, the sheet and the water within 52 px of them never turn the view, and a second finger can steer while the first one looks. On the chart all the water still steers and trims.
- Q and E look to port and starboard for as long as you hold them, because you need that while you sail. There are no other keys for it.
- The gesture is explained once, in a quiet moment. Brack has a kind word when you look round before "Ready about".
- The look check in the walk does it with two fingers. Before the camera, the land or the docks change, look to the side and astern in the three harbors as well: `VIEWS=chase@90,chase@180,helm@-90,helm@160`.
- Docks in a marina float half a meter above the water, and only a pier on its own stands on legs (`afloat` in `harbor.js`), so from the cockpit you look down on the dock you're tied to.

## Instruments

- The wind dial in the upper right corner is the button. A press opens one panel in place: it comes out from under the dial, to the left and down, and the dial turns into the one at the top of a mast, with six numbers beside it. Another press folds it back, and so does Escape while the dial has the focus. Nothing else on the screen moves, the bay map least of all. With less motion it's simply there.
- It stays as you left it. The first lessons have none, and there's no key for it. What says that it opens is the small corner at the dial's edge, and one line in a quiet moment. Where the open panel reaches past the middle, the boat keeps clear below it. On a small phone only the first numbers stay while there's something you have to do.
- The solid needle, A, is the wind you feel on board. The hollow one, T, is the true wind. Both point to where the wind comes from, with the bow up. Red and green mark close-hauled on port and starboard.
- Everything comes from the boat in `sim.js`, through `readings` in `gauges.js`. What the game doesn't know isn't shown and isn't guessed, so there is no depth.
- Headings and bearings are true. Where the water moves, the speed shows through the water and over the ground.
- At each mark the clock gives its place to the gap to the time to beat for three seconds: “4 s ahead”, “12 s behind” or “Even” (`game/gap.js`). It's one number, it takes no new room, and it never stands there while you sail between marks. The time to beat is the steady helmsman's, or your friend's in a dare. It's never somebody in your crew. Lessons, harbors and a live race have none.
- The speed is only a number. A tap on it counts towards blood mode, like one on the clock beside it.

## Two sheets

The first lessons have one sheet, and the jib follows the mainsail. “Trim two sails” gives the jib a sheet of its own, and “Trim both sails” in Settings does the same for Daily course and Realistic. It's off until someone picks it. There's still one rope on the screen: the switch above it says which sail it moves, and a thin line shows where the other one stands. Two sails that are both right are as fast as one sheet, so times compare. A lap with both sails is marked in the log.

## Lines on their cleats

Whatever a crew does with a line looks and moves like one. `game/lines.js` draws them, and holds the sums.

- **“Ready about?”** is the jib sheet in its cam cleat. It comes off the cleat the moment you touch it, follows your finger, and falls back into the cleat when the call has run out. That's what the crew does on a real boat: they make the sheet ready, and let go as the bow turns. A jib you leave made fast stays in its cleat, also when you call.
- **The reef** is a line you haul down through its cleat, down like the mainsheet hauls in. Past halfway it stays, and a green mark on the line comes out of the cleat, as sailors mark a real one. With a full mainsail it jams, and a note says to let the sheet out first.
- In Realistic the reef line always shows, also in light wind, because a real boat always has one. The daily course has it on the days it blows, and the lessons where it's taught.
- The reef always says whether it's time for it. “No need yet” in light wind, “Let out first” when it blows and the sail is full, and “Reef now” in green, with moving arrows, when a haul works. `reefWord()` in `sim.js` goes by the wind of the last few seconds, so one puff doesn't call for a reef.
- **“Leave the jib”** is the same jib sheet on a horn cleat: one turn, or crossed over and made fast.
- One tap, the key and a screen reader still do the whole job. A pull is a nicer way, never the only one.
- The jib sheet has a blue fleck and the reef line a red one, as real lines have colors to tell them apart. The words stand there too.
- Help on the way into a harbor stands in the same place, but it's no line, so it's a plain button.

## Mistakes have consequences

- A step says in plain words what to do and where the wind should be, and then gives the sailor's word for it: “until it comes from a little ahead of your side. That's a close reach.” The first lesson that needs a word explains it. The line above a daily course does the same, and stays short enough for the smallest phone. `test/words.test.ts` reads the first five lessons and every day's line as somebody who has never sailed.
- Every sailing word in a step or a tip has a dotted line under it, and a tap says what it means, in one line in the tip's place (`game/words.js`). The boat waits meanwhile, except in a live race, and whatever you touch next sails on. A new word in a lesson goes in that list.
- A step that asks for an angle to the wind shows it as a band on the dial, on the side you're on: open with a broken edge while you're outside, filled with a tick when the bow is in it. The tip says which way to push, towards the boom or away from it, says so when you turn the wrong way, and never praises the sail while the angle is wrong (`aim()` in `lessons.js`).
- The jib goes with the mainsail. With the wind nearly behind you it hangs in and limp, because the mainsail takes its wind, and the run says that's normal. The chart and both 3D views take the angle and the limpness from `sim.js`, so they can't differ.
- A lesson talks only about what's on the screen. Where the crew has the sail, they haul in for a jibe, and no message or pelican blames you for it.
- Only in Daily course and Realistic, and only while "Mistakes have consequences" is on. Lessons stay gentle. `risks()`, `unready()` and `trouble()` in `sim.js` hold all of it.
- Always a sign first, in words, sound and color. Turning without a call lights up "Ready about?" while there's still time. The first missed call is a warning. Heel puts the rail in the water, with foam and noise, at least 3 seconds before the rudder lets go.
- After a touch the tip says how to get round: away from the wind first, because she's slow. Nobody has to call that turn, and nobody goes overboard in it.
- While the sea is blood, a boat that owes a circle burns until it's sailed, and the fire goes down as she comes round. Nobody is hurt and nothing breaks.
- Always a way back. Someone in the water becomes the recovery from the lesson, and after two and a half minutes another boat picks them up. A keelboat always comes up again.
- The date throws the dice, so both sailors face the same luck on the same day.
- Serious, never graphic. The person floats and waves. Nobody is shown hurt.
- What's true: tacks and jibes play a part in 30% of keelboat injuries ([a survey of 1,860 sailors](https://journals.sagepub.com/doi/full/10.1016/j.wem.2010.06.006)), and too much heel makes the rudder lose its grip, so the boat turns into the wind ([Practical Boat Owner](https://www.pbo.co.uk/seamanship/broaching-on-a-boat-and-how-to-prevent-it-87340)). How often it happens here is made up, and the page says so.

## Keys, in detail

- W and S are the main, I and K are the jib, whichever sail the rope on the screen shows. Keys that are held work together, so you can steer and trim both.
- Only letters, digits, Space, Enter, Esc, the arrows and `?`. Signs like `/` and `;` sit elsewhere on a Norwegian keyboard. Letters go by what the key says.
- Never a key together with Command, Control or Option: those belong to the browser and VoiceOver. No key works while someone types in a field. "Letters and numbers work as shortcuts" in the list turns them off, for people who dictate.
- A key's label is small and quiet, only while you sail, only on a computer, and gone after four uses.
- The walk presses every sailing key with one sheet and with two, alone and together. `test/keys.test.ts` tries both keyboards and that no two clash.

## Sound

- `game/sound.js` makes the wind, the water, the sail and the signals from noise and tones, so they need no files. The rain, and what you hear only now and then (`game/around.js`: a gull, a foghorn, thunder), are in small files made in Blood by `tools/sounds/make.sh`. They load after the sail has begun, and the game is whole without them. Each needs a reason in the boat or the forecast, and one that means something also says so on the screen.
- In Realistic you hear the weather you see, from the same `game/weather.js`: rain on the deck and the water, crests that break as `caps` in `sea.js` has them, fog that takes the high tones of everything further off, thunder far away. It changes slowly and is never louder than a windy fair day. Lessons, the daily course and races have a fair day.
- The sound teaches. Wind follows the wind over the deck, water follows the boat's speed, and the sail flutters at the front edge, flogs when it's far out, and goes quiet the moment it's trimmed. Nothing may ring on after that. The winch clicks while you haul in.
- Sound never tells anything alone. What it signals also stands on the screen.
- It starts after a tap, plays only while you sail or answer, and sleeps under Pause, in the background and ashore. One switch, in Settings, is remembered.
- It asks iOS for the `ambient` kind: Silent Mode mutes it, and the person's own music plays on. A web page can't see that switch, so the page says so in words. [What WebKit says](https://bugs.webkit.org/show_bug.cgi?id=237322).
- Play in Silent Mode is a switch of its own, off until they turn it on, and only where the phone has `navigator.audioSession`. It asks for the `playback` kind, which stops their music, so the game asks for it only when a sound is due and goes back to `ambient` when it sleeps.
- After a change, run `tools/sound-check.mjs`. It plays every sound into numbers: a trimmed boat shows no beats, a fluttering edge shows about ten a second, and nothing goes over 0 dB. It can't say whether it sounds good. That takes ears.
