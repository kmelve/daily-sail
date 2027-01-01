# Crew, race, points, the pelican and the reminder

## You and your crew

- One button on the first screen, over the water at the top right: “Start or join a crew”, “You’re invited”, or your name. Nothing else on the page leads there.
- Behind it, each way in has a heading that says who it’s for: start a crew, join someone’s, back into one you’ve been in, or just you. “Start a crew” comes first, because everyone else has a link or a passkey.
- Starting one takes a first name and the phone’s own question for a face, a finger or a screen lock. No code and no password. Only a yes there makes the crew, so nobody ends up with one they can’t get back into.
- Nobody starts an empty crew by mistake. The screen says what a new crew has in it. On a phone that was in a crew, or has an invite, the way back is the main button and the other one says “Start a new, empty crew”. Someone who did it anyway can still go on to the real crew, and takes along what they sailed.
- A profile is a first name. It stays on the phone until you join a crew. No email, no password.
- An invite is a link or a square to scan. It says whose it is before anyone joins, and a code for another phone asks “Is this you?” first. Looking uses nothing up.
- The name and the join button stand on one screen. Right after, once, the app offers to save your place with a passkey, unless you have one.
- On an iPhone in Safari, the Home Screen comes first and the invite goes along (`app/manifest.mjs`). The letters are shown too, in case it doesn’t.
- An app that connects opens a page of ours (`server/lib/oauth.ts`). It says which app asks, what it can read and that it can’t change anything, and takes the sign-in you have: one tap where you’re signed in, else your passkey, and a code as the last way. Each connection stands in the crew screen, with the way to end it beside it.
- One job, one button: invite someone, add a phone of yours, connect an app. A code for one is never explained as a code for another.
- A lost phone is signed out from another one, and every connected app with it, on a screen of its own that says first what will happen. It takes a passkey: that keeps out whoever found the phone, and nobody can shut themselves out. The phone it's done on stays in. Laps that wait on a phone that was signed out aren't lost, and the first screen there says how many wait.
- At a second address (`OLD_ORIGIN`) nobody is signed out. A browser is taken on to the first by itself, asked once about the log and once “Is this you?”. An app on a Home Screen shows one line on the page and a screen with the steps. At the first address nothing speaks of the second. A passkey belongs to the address it was made at, so a phone that came over is offered a new one.
- The square is made on the phone (`app/qr.js`), dark on white, also at night.

## The live race

Two people in one crew sail today's course at the same moment, each on their own phone. `game/live.js` has the rules, `app/wire.js` the line between a phone and the room, and `server/lib/race.ts` the room.

- It's the fourth way to sail on the first screen, and always there. Without a crew, or alone in one, it says what's missing and the main button leads there. When someone from your crew is at the start, a button on the first screen says who.
- One line says where things stand, and one button does the next thing: “I’m ready”, “Sail on”, “Race again”. Ten seconds after both are ready, both start.
- Each phone sails its own boat, so a bad signal never slows you, stops you or costs you time. It only makes the other boat faint, and a line says so in words.
- The boats pass through each other, so a wrong picture of the other one never stops you. A touch costs whoever had to keep clear a full circle, and only when both phones saw it at the same moment. The room decides once, for both (`ruling` in `live.js`). No signal, old news, a pause or the first 8 seconds: then there was no touch. A ruling that comes later than 4 seconds costs nothing.
- The other one is blue, with a name, on the chart, the bay map and the water. Color never says it alone. It's always drawn where it is, also when it lies under yours: then the two do touch.
- The clock runs on when you pause, take a call or close the app. The pause screen says so. Come back within half an hour and your boat is where you left her.
- The two starts lie ten meters apart, as far from the first mark, and you swap sides each time. Mishaps count only when both have them on.
- The end compares times in one sentence, and Brack grumbles about the wind and the fish, never about who was faster. A race counts in the log like a daily course, for both.
- Nothing calls you to a race. “Ask them to come” opens the phone's own share sheet with words you can change.

## A dare

- After Daily course, “Send your lap” is the main button. It sends a picture of the lap (`game/lapcard.js`) and a link with the lap in it (`game/dare.js`). The picture has the line you sailed, your time, the wind, the course and the app's address, and never a name, a crew or anyone else's lap. A phone sends both through its own share sheet, and a computer has both to copy. Whoever opens it sails the same course, that day's or an older one, with your boat beside them in blue. No account, no name asked, and nothing on a server: the lap stands after the # in the address.
- It carries the first name you gave the game, if you gave one, and nothing else about you. What comes out of a link is checked before it's shown: a name is letters only, and a lap that came apart says so.
- A dare is always in daylight, whenever it's opened, because it's the first many see of the game. A lap on another day's course counts for the dare and not for today's log.
- What a message shows with a link is made in `scripts/build-web.mjs`, one card for each kind: the game at `/`, a dare at `/race`, an invite at `/crew`. The path is all a chat app sees. The lap or the invite stays after the #, so a card never says whose it is.
- The video on it is six silent seconds that come round without a seam, drawn by the game: `MOVIE=6` with `tools/blood-picture.mjs`. Its first picture is the card's picture. No words in either, because they're shown at any size.
- The message is theirs to send. The game only opens the phone's own share sheet, or copies the link.

## Points

- Points say what you did today. They never judge: no lives, no guilt, no nagging, nothing to buy, and nothing is locked.
- They're counted from the log, in `game/points.js`, by the app and by what Claude reads. Nothing is stored beside the log, so old laps count, both phones agree, and one thing can't count twice.
- One missed day in any seven keeps the days in a row. Travel days count too: a small game or something off the screen is enough.
- Each picks a goal for the day. It can change at any time, on any phone.
- The finish counts the points up. With reduced motion they just stand there, and the sound follows the sound switch.
- Someone in the water is never a joke, and neither is anything else about safety.

## Badges and the week

- A badge is for something you can do on a real boat. It never comes from luck, from days in a row or from beating somebody, and once you have it, it stays. `game/ranks.js` counts them from the log, for the app and for Claude.
- Each badge flies the real signal flag of its first letter (`flags.js`). One you don't have is shown gray with the way to earn it, never as a lock.
- Badges stand in the open: a flag for each under “Your log”, in its colors once you have it. A press says what it takes. Under them stands one to aim for, the nearest that's at least half done, with how far you are. When none is near, it says so and names an easy one. Only your own badges stand there. “Points and badges” is also at the bottom of the page and on the strip over the ways to sail, and a new badge after a sail opens them all.
- The jokes are about wind, gear and sailors in general. Getting someone out of the water has no joke in it.
- The week's goal is shared by whoever is in the log: five days at the goal each picked. Alone it's your own.
- Points, days in a row and badges are all the scoring there is. While you sail there's one number more: at each mark, the gap to the time to beat, for three seconds. It gives no points and isn't kept. The log still keeps how well a lap went as `pennants`, 1 to 3, because old laps have it and the points come from it. The page never says the word.
- Names and the number of people come from the log.

## The pelican

- Tapping it gives another line. Five taps in a row turn the sea to blood, and five more turn it back. On the water five quick taps on the clock do the same. It changes only how things look, never wind, boats or time. A nightly picture from it doesn't count for a badge about sailing in the dark.
- People may find it, and it should be fun to. So the pelican gives it away by warning against it, after the third sail and once more after the tenth, and a red drop falls from the clock now and then, from the second sail on. Nothing explains it: no help text, no button, no entry in What's new.
- The hints stay out of lessons, a live race, a dare and a sail where something went wrong, and a landing keeps the pelican's last word. They stop for good on a phone where the sea has turned once.
- A tap on the clock wobbles and reddens it, a little more each time, so people see that they're on to something. The taps may come a second and a half apart. With less motion it only reddens, and the drop hangs still.
- What it says has to be true of this sail and of how it ended. Each subject in `about()` rests on something the sail measured, and in a harbor the landing gets the last word. A line that names a cause (a gust, a call, a flutter) needs a fact for that cause.
- It's ours: drawn in `pelican.js` in the app's own line and colors, and not a likeness of any known pelican. Its name stands in one place.
- It speaks once after a sail, about what really happened, and once more if you tap it. Never in the middle of sailing, never in a reminder.
- It grumbles about the wind, the fish and the gear. Never about who sailed, days that were missed, or how two people compare.
- After someone was in the water, a boom that came over by itself or a boat that rounded up, it drops the jokes and says what helps.
- Praise is rare, so it means something. A line waits as long as there's something else to say about the sail.
- A switch in Settings keeps it quiet. With reduced motion it sits still.

## The daily reminder

- Off until someone turns it on, on that phone, at an hour they pick. Turning it off takes one tap, right beside.
- It says what today's course is. No places, no streaks, no scores, no names, no guilt: it stands on a lock screen.
- One a day at most, and none on a day with something logged.
- A tap opens today's course. It never reloads a game that's under way.
- iOS sends only to the app on the Home Screen, and shows its question only straight after a tap. The page says so before it asks. Whether it really arrives, only a phone can tell: that's what Send a test is for.
