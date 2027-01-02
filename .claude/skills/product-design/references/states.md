# Every state, not only the good one

The rule is R13 in `rules.md`. This is how to follow it. Stand-ins that only ever answer well hide all of it, so the tests have some that are slow, fail, or have nothing.

## Before you draw the good one

Write down what the screen says in each state, in words, and put the words where the answer would stand.

| State | What the person must be able to tell | Good | Bad |
| --- | --- | --- | --- |
| Loading | that it's coming, and what they can do meanwhile | “Getting today’s wind…”, with the guess dimmed and the main button working | an empty box, or a wait with no end |
| Failed | that it didn't work, whose fault it isn't, and the next thing to try | “The weather service didn’t answer. These numbers are a guess.” and “Try again” | silence, an error code, or yesterday's number as if it were now |
| No signal | the same, and that it's the signal | “You need a signal to search. The places below work without one, once you’ve been there.” | “No harbors here” |
| Empty | that we looked and there is nothing, and where to go next | “The map has no harbor with a name near here. Try another place.” | the same words as for failed |
| Old | how old it is, and that a newer one didn't come | “The weather service didn’t answer. This forecast is from 4 hours ago.”, and no “right now” | an old number under “right now” |

- **Empty and failed are never the same words.** “None near you” is a fact. “We couldn’t look” is not.
- **The newest version comes by itself** (`app/newer.js`). It waits for someone who sails, has a screen open or types, and for nothing else: on an iPhone a choice keeps the focus long after the tap. What you ask for with “Check for a newer one” ends within seconds, in the newer version or in a line that says what helps.
- **A wait ends.** The phone gives up after 15 seconds, and harbors after 32 (`call` in `app/port.js`). Only a code, an invite or a passkey has no limit, because it works once and its answer is worth waiting for.
- **The game goes on.** Lessons need no server, entries wait on the phone, and a guess is called a guess.
- **Never make up a value.** What we don't know is left out, and the page says so.
- **Anything about safety says when it's missing.** No warning is only good news if we could ask.

## What asks for something

A new address or service gets a row here and its states in `bench/states.js`, in the same change. `test/design.test.ts` fails when the row is missing.

| Asks | For | Says it in |
| --- | --- | --- |
| `/api/wind`, `/api/place` | today's wind with its warnings, and the water elsewhere | `#source`, also when there are no warnings or they couldn't be loaded, `#water` with the station it's for, and `#tiles` go dim when it's a guess |
| `/api/day` | the wind of a day that has been, and the water elsewhere | `#daySay`, and `#source` says when a day has no tide or current |
| `/api/find` | towns | `#whereSay` |
| `./shore/` | the shore elsewhere | `#source`, and `#havenSay` for a harbor |
| `/api/harbors` | harbors and their docks | `#havenSay` |
| `/api/boats` | real boats | the Boats line in `#water` |
| `./blood/` | the 3D view for WebGPU | nowhere when it won't start, because the other view opens instead; `#note` when it stops in the middle of a sail |
| `/race#dare=` in the address | a friend's lap | `#rival`, also when the link came apart |
| `/api/log` | the shared log | `#saving` |
| `/api/race` | the live race | `#liveSay` at the start, one line on the water |
| `/api/me`, `/api/passkey` | who you are, a way back in, which apps are connected, and signing out everywhere else | `#keySay`, `#keyNo`, `#appsSay`, `#lostSay` |
| `/api/unlink` | ending a connection | `#appsSay` |
| `/api/me`, `/api/passkey` on the page an app opens | who says yes | `#look`, `#why`, `#keyNo` in `server/lib/oauth.ts` |
| `/api/join`, `/api/crew` | getting into a crew | `#askWhy`, `#askSay`, `#crewSay`, `#startSay` (also when too many were started today) |
| `/api/invite`, `/api/code` | an invite, a code | the box under the button, and `#moveSay` when the app has moved |
| the first address, from the second one | whether the app answers there, before anyone is taken along (`app/move.js`) | `#moveWhy` while it asks, with a way to stay. When it doesn't answer, the game opens as always, and `#moveSay` says so if you asked for it |
| `/api/name`, `/api/export`, `/api/leave`, `/api/forget` | your own data | `#nameNew`, `#dataSay` |
| `/api/remind` | the daily reminder | `#remindSay` |

What isn't right yet stands in `gaps.md`.
