# Places, land, boats and harbors

## Sail anywhere

- Only Realistic moves. Daily course and the lessons stay off Richmond, California, so laps compare. That’s everyone’s water and nobody’s home: say where it is, and never that it’s yours.
- The places in `places.js` are good water for anybody, spread over the world, and a test sails each one. Where someone has been stays on their phone and comes first in the list.
- The phone does the geography: it fetches one piece of `shore/` (a 5 by 5 degree square), finds the nearest water with room (`world.js`), and turns it the way `spotFor()` does for Richmond. Anything that draws or steers by the shore handles both, by `spot.world`.
- Never make up a shore, a depth or a hill. What we don't know is left out, and the page says so.
- A position leaves the phone rounded to a tenth of a degree, in the body of a request, and only for the weather. It's never in an address, a log line, an error or the shared log. `test/places.test.ts` watches this.
- Which warnings we have depends on the country: the US ones, and none elsewhere. The page says which, so no warning never looks like good news.
- A tide or a current from a station says which one and how far away it is.
- Place names, weather and shore each have a credit in the "Where do you want to sail?" window.

## Land stops you

- No part of the boat ever lies on land you can see, on the chart or in 3D, near the lap or far from it. What's drawn and what stops you come from the same lines (`blocked` in `game/geo.js`). Draw new land there, or nobody bumps into it.
- After touching the shore the boat lies where she has room to turn, and pointing away. `test/ashore.test.ts` sails into the shore in four places.

## How far a Realistic sail goes

- You choose: Short (3 marks), Medium (5) or Long (8). The phone remembers it, and Medium is where it starts. The screen says how many marks, how many nautical miles and about how many minutes.
- The time decides the distance. Light wind gives shorter legs, so Long is around ten minutes on any day and nobody drifts for half an hour.
- `routes.js` puts the marks out for today's wind, each leg on another point of sail, clear of land with room to tack. A robot sails it first, and that's also the time to beat. Where a longer one doesn't fit, the screen says so.
- A mark can be out of sight. The leg then shows how far there's left, and the chart has an arrow at its edge.
- A longer sail gives 5 or 10 points more. One Realistic sail a day stays in the log: the one worth most.
- The other boats come along, or a long sail gets lonely.

## Other boats

- Only in Realistic. A lesson shows only the boats it is about, so its course is never `real`. Made-up boats (`traffic.js`) are always there, also offline. They keep the rules of the road, stay off land and look out for each other, and the same day gives everyone the same ones.
- What you hear is the rule and what to do about it, for the boat that matters most. Everyone has to avoid a collision, also the one with right of way.
- Two hulls never lie in each other (`contact.js`). Touching one takes most of your speed, and whoever had to keep clear sails a full circle: one tack and one jibe, the same way round. Until it's done no mark counts. Made-up boats do it too when it was their job. Racers turn twice ([rule 44](https://www.ussailing.org/wp-content/uploads/2024/12/44.1.pdf)), and the end of a sail says so.
- What looks like a touch is one, and nothing else is. Each kind has one outline (`outline` in `fleet.js`): the chart draws it and `contact.js` judges by it. As two boats come close on the chart they shrink to their real size, with at least 10 points of water between them or all there is, and the chart comes in so that yours stays 36 points long. It's the hulls that count: a sail may swing over the other boat. `test/contact.test.ts` holds it, by what the chart really draws.
- Turning right in front of somebody makes it yours, whatever the rule was before. With “Mistakes have consequences” off a touch only costs speed. A ship doesn't move for you, and a real boat never does anything here.
- The radio is quiet, as it is for a small sailboat (`radio.js`). Small boats never call about who gives way, and a turn in time means that nobody says a word. A big made-up one sounds five short blasts ([rule 34](https://www.law.cornell.edu/cfr/text/33/83.34)) when you go on right at it. Only a ship calls first, once in a sail at most, on 16, where a small boat listens. For somebody who never looks that's one sail in ten with a call and one in five with a horn, and `test/radio.test.ts` holds it there. One day in three the big one passes right by the marks. Only made-up boats speak. A real one, a friend's boat or a person never says a word.
- People may use these words at sea. So what the radio says was read at the US Coast Guard, the UK and Ireland, and when to use it at the UK's note on the radio and collisions (MGN 324) and in what sailors on the bay tell each other, with the links in `radio.js` and on “Using a real radio”. Don't change an order, a channel or one of the three words without reading them again, and move the date when you do. Where countries differ, it says so. The card on the water and the lessons both say that nothing is sent.
- The kinds are one table, `fleet.js`: how big, what it's called, whether you keep clear of it, and where its lamps sit. The rules, the chart, both 3D views and the server's list of real boats read it, and `test/fleet.test.ts` holds the shapes in `nalu/fleet.js` against it. A new kind goes in there first.
- Each one is as big as a real one of its kind, and on the chart you know it by what it carries: containers, pipes, a net, a pool. Small ones are drawn larger on the chart, or you wouldn't see them, until two of them come close. No real ship's name, colors or mark is copied.
- You keep clear of the big ones. A fishing boat with its net out comes before a sailboat ([rule 18](https://navcen.uscg.gov/navigation-rules-amalgamated)), and behind a tug there may be a long line.
- Real boats show for right now only. The phone asks our own server, for a place rounded like the weather. The server asks Open Waters at most once in two minutes for one area, keeps the answer in memory and writes nothing down.
- A real boat is a name, a kind, a place to the nearest 50 meters, a way and a speed. Never a number, a time or a track. One that sends no name shows its kind, and one that doesn’t say what it is shows as “Boat” while it moves. Navy, patrol, rescue and pilot boats say what to know near them (`NEAR` in `traffic.js`), each from its official source. They borrow the nearest hull until they have one of their own, and no real service’s emblem goes on them.
- The name is a stranger’s words, so `nameOf` in `server/lib/boats.ts` lets through letters, digits and a few signs, 20 at most, and the page sets it as text.
- Each boat has a tag with its name, what it is and how fast it goes: under it on the chart, and over it in the 3D view. The real ones stand under Pause too, with how far off they are and which way. “Real” stands in their tags, never in a made-up one’s, and no made-up name goes on a real boat. The nearest gets its tag first, and a tag that would lie on another, on your boat or on an instrument stays out.
- Open Waters gets its boats ([their notice](https://openwaters.io/updates/ais-coverage-is-changing/)) from the coast services of Norway and Finland and people who listen with a radio of their own. So on many coasts there are none, and the Boats line says that somebody nearby has to listen and share.
- Only sources whose terms let an app show their boats are used (`sourceOf` in `server/lib/boats.ts`), each with its credit under Pause and on the water. A new source stays out until somebody has read its terms.
- The page always says which kind you're looking at, that not every boat is shown, and that it's never for navigation. No answer means made-up boats only, and it says so.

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

## The daily course

- It comes from the date alone (`makeCourse` in `game/sim.js`), so everybody gets the same one, offline too. The weekday gives the drill. The date gives how the marks lie, the wind (5 to 18 knots) and one twist: puffs, shifts, a current, a longer lap, or none.
- A course never changes once its day has come, because laps, links and the log carry the date and nothing else. A new way to make courses gets a day of its own to start from (`NEW_DAYS`), a few days after it goes in, so that phones have the new version by then.
- `test/days.test.ts` sails every day of a year. Each lap has to finish within the time to beat, clear of the shore.
- On a preview, `/days` lists three weeks of courses with a link to each.
