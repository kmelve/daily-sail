# Daily sail: design rules

The private page and the app share one set of source files in `game/`, so these rules hold for both.

## One grid
Everything on the water sits in `#hud`, a grid with named slots. A slot pushes its neighbours and never covers them.

| Slot | Holds | When it's empty |
| --- | --- | --- |
| `bar` | leg, clock, speed, buttons | always there |
| `task` | what this step asks for, or in a live race how you stand to the other boat; sideways it stands inside the bar | takes no room |
| `mini`, `dial` | bay map left, wind dial right | the water gets the room |
| `open` | free water, and the big word when you tack | grows to fill |
| `tip` | one line: a note from the app, or else the coach | takes no room |
| `call` / `acts` | Ready about?, reef, jib | takes no room |
| `tiller`, `sheet` | the two controls | the sheet leaves when the crew has it |

Upright, sideways and wide screens only change `grid-template-areas`. The parts stay the same.

## Rules
1. Nothing in `#hud` gets `position: absolute` or a top, bottom, left or right. Only a drawing inside a control may, such as the knob on the tiller.
2. A slot shows one message at a time. A note replaces the coach.
3. The canvas never guesses the size of the instruments. It measures the free water (`measure()` in `app.js`) and keeps the boat in the middle of it.
4. Hide a part with `display: none`, together with its wrapper, so that no empty box keeps a place.
5. Words may wrap. A slot grows with its text and never has a fixed height, only a minimum.
6. Buttons are at least 44 by 44 px. Color never says it alone: a right or wrong answer stands there in words too, and Increase Contrast on the phone gets solid panels and no gray words.
7. A new part needs a slot in all three layouts and a state in `layout-check.js`.
8. **Everything lines up.** A panel fills its slot, so its edges are the bar's edges, or the edge beside the mainsheet. Sideways, the tip and the buttons share one center. A part that is narrower than its slot is a bug.
9. **No fade at the top.** iOS blurs the top of a Home Screen app down to about 105 px. It paints a solid strip instead when the page has no `black-translucent` tag and `#lid`, a fixed, full-width, opaque box over 10 px tall, is the top thing on the page. Never put anything fixed above `#lid`. The tag is read when the app is installed, so a copy from before that keeps the fade: there `--st` is 62 and `--air` keeps everything you read below it. [Why, and how it was found](https://github.com/rexdotsh/ios-pwa-top-blur).
10. The focus ring shows only for a keyboard (`html[data-keys]`). A dialog that opens after a tap draws none.
11. A canvas gets its colors from `colorsOf()` in `colors.js`. Safari hands a canvas `light-dark(…)` as it is written, and the canvas then paints black.
12. On an upright phone, a sheet is part of the page and never scrolls inside itself. The main button sticks to the bottom, above the safe area.

## One thing per screen

- Nothing hides below the edge. What you have to see or press fits without scrolling. Two things that don't fit together become two steps, as after a sail: what you got, then the quick question, then how it went.
- **Fold away only what is long and seldom needed:** the full list of ideas, the explanations, the tide by the hour. What there is to do stands in the open, on a first visit too. One clear place to start comes from one main button and a line that says so, never from hiding the rest.
- The start screen ends before the window does, so the next heading shows at the foot and says that the page goes on.
- The main button is always in view, at the bottom, in the same place on every screen.
- A long list may scroll (all lessons, badges, settings). Then “More below” stands at the bottom until you reach the end. `edges.js` puts it there, and nothing else may say so.
- What appears after a tap appears in sight. The reason under an answer scrolls into view by itself.
- The walk fails on content that is cut off with no sign of it, on a main button out of view, on an answer that appears out of sight, and on a framed screen that needs scrolling.
- A question from Brack says what it asks for and why, and its box has a label. Brack grumbles around a question, never in place of it.

## The frame

Every small game, and every screen that isn't the page or the water, fills the window in one frame. Narrow and wide are the same parts in another order. No game and no screen has a layout of its own: `test/screens.test.ts` fails when one gets one. The rules are under "THE FRAME" in `style.css`, and `screens.js` opens and closes them.

| `data-frame` | For | Parts |
| --- | --- | --- |
| `task` | a small game | `.f-ask` the question, `.f-art` the picture, `.f-say` the answer in words, `.f-keys` what you press |
| `form` | something to type | the same without a picture |
| `page` | a list you browse | `.two`, with `.lead` what it is and what you do, `.rest` the list, `.fine` the small print |

| Room | Task | Page |
| --- | --- | --- |
| Narrow: upright phones and tablets, narrow windows | one column: question, picture, words, then the answers and the main button at the bottom | one column: lead, list, small print |
| Wide: from 800 px, wider than high | the picture on the large side, the question and the answers beside it. Without a picture the question takes the large side | lead on the left, the list on the large side |
| Low: a phone on its side, up to 560 px high | the same two sides, tighter. Answers you didn't pick make room for the reason | the same two sides |

Sizes: 16 px at the sides, at most 1180 px of content. The large side is 1.35 times the small one, with a gap of 20 to 72 px. The main button is 54 px high, 46 px on a low phone, and nothing you press is less than 44 px. The question is 25 to 34 px narrow, 23 to 40 px wide, 20 to 28 px low. The picture takes all the room that's left, and upright never less than 22% of the height, or a third with four pictures. The words always get the room they need. On an upright phone up to 660 px high, the reason takes the question's place once you've answered.

- On top: how far along you are, and one way out, the cross. Esc and the phone's Back do the same, and close only the screen on top.
- A task and a form show all of themselves at once. A page scrolls, with "More below" until the end.
- A form stays near the top, because the keyboard covers the bottom.
- A right or wrong answer colors its first word only. The explanation is plain text.
- What you tapped and what the thing is are two sentences: “That's the boom. The mainsail is lit up now.”
- A part is easy to hit at any size. A finger covers 22 px each way, and where two parts meet, the smaller one wins.
- A picture is drawn for the room it has, and again when the phone turns round.

## Modals

There are none. A box floating over the page is a small window on a small screen, with two things to scroll and a way out in the corner. Something new is a screen in the frame, a step, or part of the page you're on. Pause is a sheet over the water, because you stop for a moment and the boat waits behind it. “Sign out here?” and “Delete for good?” are the phone's own question: rare, and they should stop you.

**One place for each thing.** Settings are one screen, opened from the page and from Pause, and a switch stands nowhere else. Pause itself has only the ways on: sail on, settings, help and back to the dock. A switch earns its place when people really differ on it. Ideas for off the screen are one part of the page.

**Written for anyone.** Nothing on a screen, in a reminder or in what Claude reads assumes who somebody is: no names, no school, no class, no trips, no home town and no number of people. `test/screens.test.ts` looks for the words we once had.

## Tokens
Set on `#stage`: space `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16; corners `--r2` 14, `--r3` 20; text `--t1` 13, `--t2` 15, `--t3` 17; `--tap` 44; `--dialsize`, `--ctl`, `--rope` for the instruments; `--glass`, `--edge`, `--text`, `--dim` for the panel style. Colours for wind, marks and good trim are on `:root`.

Every panel uses the one glass style: `--glass`, a 1 px `--edge` line and the same blur. No coloured side borders.

## The 3D picture
- It loads behind the start screen, so a lesson can open in it. A wait shows on the button, never as a tip, and after 12 seconds you can start on the chart.
- Sharpness comes first. It never draws less than half of the screen's real pixels, it doesn't judge speed while it warms up, and it goes back up when there's room.
- Before every merge, walk through it all: `bench.html?walk=1&app=1` at each size, and once more with `&text=1.3`. GitHub does this on every pull request (`tools/walk.mjs`), and you can do it on a preview. `game/walk.js` opens every panel, answers every question wrongly and then rightly, reads every step and tip on the water, and fails when words or buttons are cut off, covered, lie on each other or can't be scrolled to and pressed. A new panel or question goes into the walk in the same change.
- `app=1` matters. The app on the Home Screen has its own rules (`display-mode: standalone`), and an ordinary window never shows them. A fixed height there once hid the last answers.
- What the walk can't tell: Safari's own drawing, the real 3D, the iPhone keyboard, and whether it looks good. Those need a phone and eyes.
- Ashore the picture moves at half pace, and stands still 25 seconds after the last touch, behind a small game and when it's scrolled away. Whatever changes the picture without a touch calls `look()`.
- A lesson never runs on an empty view. `deck.blank()` looks at what was really drawn, and the game goes to the chart and says why.
- Look at a before and an after at a phone's real size (`tools/3d-picture.mjs`) before a 3D change goes out.
- **3D in harbors.** Before a change to the land, the docks, the boat or the camera is merged, look at the three real harbors in `test/harbors` with `tools/harbors.mjs`: chase and cockpit, sailing in, beside a breakwater and tied up. `test/harbor3d.test.ts` checks what a machine can: land lies on land and stays low by the water, and a docked boat stands upright with her sails down.
- Land abroad comes from the shore line alone (`game/nalu/ground.js`): how high it stands depends on how far it is from the water, and a bank is never deeper than half the land behind it. Never draw a shore as a strip of a fixed depth: in a narrow marina it reaches over the water on the other side.
- A moving mesh keeps the same number of points whatever the sails do. Hide a part by folding it up, not by leaving it out, or the picture stands still without a word.

## Looking around

- In 3D you drag the open water or the sky, with a finger or the mouse, and the view turns. Let go, and after 0.8 seconds it swings back ahead by itself. With reduced motion it's simply ahead again, with no sweep. The rules are in `game/gaze.js`.
- In the cockpit you turn your head: 170 degrees to either side, so over the shoulder too, 38 up the mast and 34 down. From behind, the view goes all the way round the boat, from just above the water to nearly overhead. It never dips under the docks, and it moves in closer when there's land where it would stand.
- Steering stays the boat's. The tiller, the sheet and the water within 52 px of them never turn the view, and a second finger can steer while the first one looks. On the chart all the water still steers and trims.
- Q and E look to port and starboard for as long as you hold them, because you need that while you sail. There are no other keys for it.
- The gesture is explained once, in a quiet moment. Brack has a kind word when you look round before "Ready about".
- The look check in the walk does it with two fingers. Before the camera, the land or the docks change, look to the side and astern in the three harbors as well: `VIEWS=chase@90,chase@180,helm@-90,helm@160`.
- Docks in a marina float half a meter above the water, and only a pier on its own stands on legs (`afloat` in `harbor.js`), so from the cockpit you look down on the dock you're tied to.

## Every control shows

If a control changes the boat, the picture changes with it: in 3D (`rigOf` in `deck.js`, drawn by `sailsFor` in `nalu/sails.js`), on the chart (`boatShape` in `chart.js`), in the control's own words, and in the sound where the real thing makes one. A reef lowers the mainsail over a few seconds, with the cloth gathered on the boom. A jib that stays cleated keeps its angle while the main goes out. `test/drawn.test.ts` uses each control and fails when either picture stays the same, or when a lesson offers a control the test doesn't know.

## Two sheets

The first lessons have one sheet, and the jib follows the mainsail. “Trim two sails” gives the jib a sheet of its own, and “Trim both sails” in Settings does the same for Daily course and Realistic. It's off until someone picks it. There's still one rope on the screen: the switch above it says which sail it moves, and a thin line shows where the other one stands. Two sails that are both right are as fast as one sheet, so times compare. A lap with both sails is marked in the log.

## Mistakes have consequences

- A lesson talks only about what's on the screen. Where the crew has the sail, they haul in for a jibe, and no message or pelican blames you for it.
- Only in Daily course and Realistic, and only while "Mistakes have consequences" is on. Lessons stay gentle. `risks()`, `unready()` and `trouble()` in `sim.js` hold all of it.
- Always a sign first, in words, sound and color. Turning without a call lights up "Ready about?" while there's still time. The first missed call is a warning. Heel puts the rail in the water, with foam and noise, at least 3 seconds before the rudder lets go.
- Always a way back. Someone in the water becomes the recovery from the lesson, and after two and a half minutes another boat picks them up. A keelboat always comes up again.
- The date throws the dice, so both sailors face the same luck on the same day.
- Serious, never graphic. The person floats and waves. Nobody is shown hurt.
- What's true: tacks and jibes play a part in 30% of keelboat injuries ([a survey of 1,860 sailors](https://journals.sagepub.com/doi/full/10.1016/j.wem.2010.06.006)), and too much heel makes the rudder lose its grip, so the boat turns into the wind ([Practical Boat Owner](https://www.pbo.co.uk/seamanship/broaching-on-a-boat-and-how-to-prevent-it-87340)). How often it happens here is made up, and the page says so.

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

## Sail anywhere

- Only Realistic moves. Daily course and the lessons stay off Richmond, California, so laps compare. That’s everyone’s water and nobody’s home: say where it is, and never that it’s yours.
- The places in `places.js` are good water for anybody, spread over the world, and a test sails each one. Where someone has been stays on their phone and comes first in the list.
- The phone does the geography: it fetches one piece of `shore/` (a 5 by 5 degree square), finds the nearest water with room (`world.js`), and turns it the way `spotFor()` does for Richmond. Anything that draws or steers by the shore handles both, by `spot.world`.
- Never make up a shore, a depth or a hill. What we don't know is left out, and the page says so.
- A position leaves the phone rounded to a tenth of a degree, in the body of a request, and only for the weather. It's never in an address, a log line, an error or the shared log. `test/places.test.ts` watches this.
- Place names, weather and shore each have a credit in the "Where do you want to sail?" window.

## Land stops you

- No part of the boat ever lies on land you can see, on the chart or in 3D, near the lap or far from it. What's drawn and what stops you come from the same lines (`blocked` in `game/geo.js`). Draw new land there, or nobody bumps into it.
- After touching the shore the boat lies where she has room to turn, and pointing away. `test/ashore.test.ts` sails into the shore in four places.

## Few keys

- Keys are for sailing: steer, trim the main, trim the jib, both sheets with Shift, "Ready about?", reef, pause and the view. Besides those there's Enter for the main button, Esc for the way back, digits for the answers in a quiz, and `?` for the list. `game/keys.js` has all of them.
- Nothing else gets a key. A new button gets one only if you'd press it while you sail. Everything can still be reached with Tab and Enter.
- W and S are the main, I and K are the jib, whichever sail the rope on the screen shows. Keys that are held work together, so you can steer and trim both.
- Only letters, digits, Space, Enter, Esc, the arrows and `?`. Signs like `/` and `;` sit elsewhere on a Norwegian keyboard. Letters go by what the key says.
- Never a key together with Command, Control or Option: those belong to the browser and VoiceOver. No key works while someone types in a field. "Letters and numbers work as shortcuts" in the list turns them off, for people who dictate.
- A key's label is small and quiet, only while you sail, only on a computer, and gone after four uses.
- The walk presses every sailing key with one sheet and with two, alone and together. `test/keys.test.ts` tries both keyboards and that no two clash.

## The check
`game/layout-check.js` steps through every sailing state and every sheet, closed and with everything open, using the longest texts, and measures the real boxes. It fails when panels overlap, edges don't line up, something leaves the screen, text is cut off or a button is under 44 px. With `?check` on the address it also opens the lesson book and every small game, and reads the rope's colors back from the canvas.

Only a real browser gives a true answer. A layout is called checked only after this ran in one, and after someone looked at every screen that changed. The check can't see ugly.

Every preview has `/bench`, which shows the app in frames of any size:
- `/bench?ls.who="knut"&check=1&scale=.22&s=320x548,375x553,390x664,402x874,430x932,667x330,740x360,852x340,768x1024,1024x700,1280x720,1680x950`
- `&st=62` adds an iPhone's clock area, `&theme=dark` the dark colors, and steps open any screen: see the top of `bench/bench.js`.

3D needs a real phone or computer. The cloud browser can't draw it. `&water=1` puts a flat stand-in on the same canvas, so loading, showing and falling back can still be tested. Do that for every change near `loadWater()`: once the canvas stayed hidden, and a lesson ran on an empty view.

How a change goes live is in the README.

## The start screen

- One picture on top, one headline, one main button, and Start stays in reach. Beside it stand the other ways in, and below it what else there is to do.
- The very first time, a line says what this is and where to start, and the four ways to sail say in a few words what they are. The page below shows as it does for everybody. Points come after the first sail. Hiding the rest behind “Show me everything” was tried, and it left people wondering what the app holds.
- Realistic: a north-up map with one bold arrow for the wind and small ones for the current, and three big numbers. The tide through the day is under “Tide, current and another hour”. You pick the hour on the curve, with a finger, the arrow keys or VoiceOver. `game/start.js` draws both in the screen's own points.
- Lessons and Daily course: the 3D picture shows the whole boat from the side, from the top of the mast to the wake, in whatever room the panel leaves. `fromShore` in `game/deck.js` works out the view from that room.
- Realistic is one way in: “Where to?” is a short, medium or long way round, or a harbor. Whatever you pick, the button says “Cast off”.
- The question “Would you go out in this?” comes right before the button. The sentences and the buttons for the wind are under “Tide, current and another hour”, unless the wind is a guess.
- “Not for navigation” and where the wind comes from are always in sight.
- Signing in has a screen of its own.

## You and your crew
- One button on the first screen, over the water at the top right: “Join a crew”, “You’re invited”, or your name. Nothing else on the page leads there.
- A profile is a first name. It stays on the phone until you join a crew. No email, no password.
- An invite is a link or a square to scan. It says whose it is before anyone joins, and a code for another phone asks “Is this you?” first. Looking uses nothing up.
- The name and the join button stand on one screen. Right after, once, the app offers to save your place with a passkey.
- On an iPhone in Safari, the Home Screen comes first and the invite goes along (`app/manifest.mjs`). The letters are shown too, in case it doesn’t.
- One job, one button: invite someone, add a phone of yours, connect Claude. A code for one is never explained as a code for another.
- The square is made on the phone (`app/qr.js`), dark on white, also at night.

## The live race
Two people in one crew sail today's course at the same moment, each on their own phone. `game/live.js` has the rules, `app/wire.js` the line between a phone and the room, and `server/lib/race.ts` the room.

- It's the fourth way to sail on the first screen, and always there. Without a crew, or alone in one, it says what's missing and the main button leads there. When someone from your crew is at the start, a button on the first screen says who.
- One line says where things stand, and one button does the next thing: “I’m ready”, “Sail on”, “Race again”. Ten seconds after both are ready, both start.
- Each phone sails its own boat, so a bad signal never slows you, stops you or costs you time. It only makes the other boat faint, and a line says so in words.
- The boats pass through each other. The other one is blue, with a name, on the chart, the bay map and the water. Color never says it alone. On the chart boats are drawn far larger than they are, so when the two are close the other one is drawn beside yours, on its own side, and never under it.
- The clock runs on when you pause, take a call or close the app. The pause screen says so. Come back within half an hour and your boat is where you left her.
- The two starts lie ten meters apart, as far from the first mark, and you swap sides each time. Mishaps count only when both have them on.
- The end compares times in one sentence, and Brack grumbles about the wind and the fish, never about who was faster. A race counts in the log like a daily course, for both.
- Nothing calls you to a race. “Ask them to come” opens the phone's own share sheet with words you can change.

## Sound

- `game/sound.js` makes every sound from noise and tones, so there are no files, no licences and nothing to load.
- The sound teaches. Wind follows the wind over the deck, water follows the boat's speed, and the sail flutters at the front edge, flogs when it's far out, and goes quiet when it's trimmed. The winch clicks while you haul in.
- Sound never tells anything alone. What it signals also stands on the screen.
- It starts after a tap, plays only while you sail or answer, and sleeps under Pause, in the background and ashore. One switch, in Settings, is remembered.
- It asks iOS for the `ambient` kind: Silent Mode mutes it, and the person's own music plays on. A web page can't see that switch, so the page says so in words. [What WebKit says](https://bugs.webkit.org/show_bug.cgi?id=237322).
- Play in Silent Mode is a switch of its own, off until they turn it on, and only where the phone has `navigator.audioSession`. It asks for the `playback` kind, which stops their music, so the game asks for it only when a sound is due and goes back to `ambient` when it sleeps.
- After a change, run `tools/sound-check.mjs`. It plays every sound into numbers: a trimmed boat shows no beats, a fluttering edge shows about ten a second, and nothing goes over 0 dB. It can't say whether it sounds good. That takes ears.

## Points

- Points say what you did today. They never judge: no lives, no guilt, no nagging, nothing to buy, and nothing is locked.
- They're counted from the log, in `game/points.js`, by the app and by what Claude reads. Nothing is stored beside the log, so old laps count, both phones agree, and one thing can't count twice.
- One missed day in any seven keeps the days in a row. Travel days count too: a small game or something off the screen is enough.
- Each picks a goal for the day. It can change at any time, on any phone.
- The finish counts the points up. With reduced motion they just stand there, and the sound follows the sound switch.
- Someone in the water is never a joke, and neither is anything else about safety.

## Other boats

- Only in Realistic. A lesson shows only the boats it is about, so its course is never `real`. Made-up boats (`traffic.js`) are always there, also offline. They keep the rules of the road, stay off land and look out for each other, and the same day gives everyone the same ones.
- What you hear is the rule and what to do about it, for the boat that matters most. Everyone has to avoid a collision, also the one with right of way.
- Real boats show for right now only. The phone asks our own server, for a place rounded like the weather. The server asks Open Waters at most once in two minutes for one area, keeps the answer in memory and writes nothing down.
- A real boat is a kind, a place to the nearest 50 meters, a way and a speed. Never a name, a number, a time or a track. Navy, police, rescue and boats that say nothing about themselves stay out.
- Only sources whose terms let an app show their boats are used (`sourceOf` in `server/lib/boats.ts`), each with its credit under Pause and on the water. A new source stays out until somebody has read its terms.
- The page always says which kind you're looking at, that not every boat is shown, and that it's never for navigation. No answer means made-up boats only, and it says so.

## How far a Realistic sail goes

- You choose: Short (3 marks), Medium (5) or Long (8). The phone remembers it, and Medium is where it starts. The screen says how many marks, how many nautical miles and about how many minutes.
- The time decides the distance. Light wind gives shorter legs, so Long is around ten minutes on any day and nobody drifts for half an hour.
- `routes.js` puts the marks out for today's wind, each leg on another point of sail, clear of land with room to tack. A robot sails it first, and that's also the time to beat. Where a longer one doesn't fit, the screen says so.
- A mark can be out of sight. The leg then shows how far there's left, and the chart has an arrow at its edge.
- A longer sail gives 5 or 10 points more. One Realistic sail a day stays in the log: the one worth most.
- The other boats come along, or a long sail gets lonely.

## Docks and harbors

- `dock.js` knows what a dock does to a boat, and nothing about where docks are. A wall is a line with a width, and its kind: pontoon, pier, quay, rock, or an entrance light.
- Up to about 1 knot straight into a dock is what fenders are for. Faster counts as a bump and takes most of your speed. No gore, no broken boats: it's a repair, and you try again.
- Close to a dock the chart comes in and the boats shrink to their real size, so what you see is what you'd touch. 3D has always been at real size.
- Practice comes in four lessons, in the order a keelboat course teaches it: a mooring, coming alongside, leaving, and an entrance with a ferry on its way out. Nothing here has a button or a key of its own: you do it all with the sheet and the tiller.
- Real harbors are in Realistic only, as the fourth choice under “Where to?”. Their shores and docks come from OpenStreetMap, credited where you pick one. The phone sends a rounded place to get the list, and then the harbor's own place, never its own.
- The way in and the berth are worked out on the phone, from what's on the map and today's wind. If no way in is wide enough to sail, the app says so and doesn't pretend.
- What the map doesn't know, we say: no depths, no other boats, and docks that may have changed.
- A landing has an ending. Within 12 m of the berth, slow and roughly along the dock, the crew throws a line and pulls the boat in, and the app says “You’re docked”. You never have to lie exactly right yourself.
- Near the berth only the landing tips speak. A tip about being stuck into the wind is wrong there, since stopping into the wind is how you land.
- The crew rolls up the jib near the berth, so the boat goes at a walk downwind too.
- Whoever gets into trouble gets help, never a dead end: “Land again” from a little way back (20 seconds), or “Take a tow” when the wind won’t let you in (a minute, and no points for a clean landing). Both are under Pause as well.
- A berth is drawn as an orange edge on the dock and a dashed boat beside it, with its name on the clear side. No buoy and no ring, since those stand where the boat has to go.
- Arrows drawn on the water move with the water, never with the clock or the zoom, so they can’t jump when you steer.
- A robot that sails perfectly proves little. `bench/harbor-person.js` steers late and unevenly, and has to get in from every wind.

## The quick question

After a sail comes one question. Every question the app has comes round once before any comes back, on every course, between visits and offline. Only one you missed is back early, after three others (`game/ask.js`).

## The pelican

- What it says has to be true of this sail and of how it ended. Each subject in `about()` rests on something the sail measured, and in a harbor the landing gets the last word. A line that names a cause (a gust, a call, a flutter) needs a fact for that cause.
- It's ours: drawn in `pelican.js` in the app's own line and colors, and not a likeness of any known pelican. Its name stands in one place.
- It speaks once after a sail, about what really happened, and once more if you tap it. Never in the middle of sailing, never in a reminder.
- It grumbles about the wind, the fish and the gear. Never about who sailed, days that were missed, or how two people compare.
- After someone was in the water, a boom that came over by itself or a boat that rounded up, it drops the jokes and says what helps.
- Praise is rare, so it means something. A line waits as long as there's something else to say about the sail.
- A switch in Settings keeps it quiet. With reduced motion it sits still.

## Badges and the week

- A badge is for something you can do on a real boat. It never comes from luck, from days in a row or from beating somebody, and once you have it, it stays. `game/ranks.js` counts them from the log, for the app and for Claude.
- Each badge flies the real signal flag of its first letter (`flags.js`). One you don't have is shown gray with the way to earn it, never as a lock.
- The jokes are about wind, gear and sailors in general. Getting someone out of the water has no joke in it.
- The week's goal is shared by whoever is in the log: five days at the goal each picked. Alone it's your own.
- Points, days in a row and badges are all the scoring there is. The log still keeps how well a lap went as `pennants`, 1 to 3, because old laps have it and the points come from it. The page never says the word.
- Names and the number of people come from the log.

## The daily reminder

- Off until someone turns it on, on that phone, at an hour they pick. Turning it off takes one tap, right beside.
- It says what today's course is. No places, no streaks, no scores, no names, no guilt: it stands on a lock screen.
- One a day at most, and none on a day with something logged.
- A tap opens today's course. It never reloads a game that's under way.
- iOS sends only to the app on the Home Screen, and shows its question only straight after a tap. The page says so before it asks. Whether it really arrives, only a phone can tell: that's what Send a test is for.
