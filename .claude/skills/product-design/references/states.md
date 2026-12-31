# Every state, not only the good one

The rule is R13 in `rules.md`. This is how to follow it. On December 30, 2026 the wind, other places, boats and harbors all failed at once after a move. The tests were green, because their stand-ins only ever answered well.

## Before you draw the good one

Write down what the screen says in each state, in words, and put the words where the answer would stand.

| State | What the person must be able to tell | Good | Bad |
| --- | --- | --- | --- |
| Loading | that it's coming, and what they can do meanwhile | “Getting today’s wind…”, with the guess dimmed and the main button working | an empty box, or a wait with no end |
| Failed | that it didn't work, whose fault it isn't, and the next thing to try | “The weather service didn’t answer. These numbers are a guess.” and “Try again” | silence, an error code, or yesterday's number as if it were now |
| No signal | the same, and that it's the signal | “You need a signal to search. The places below work without one, once you’ve been there.” | “No harbors here” |
| Empty | that we looked and there is nothing, and where to go next | “The map has no harbor with a name near here. Try another place.” | the same words as for failed |
| Old | how old it is, and that a newer one didn't come | “From 4 hours ago. A newer one didn’t load.” | an old number under “right now” |

- **Empty and failed are never the same words.** “None near you” is a fact. “We couldn’t look” is not.
- **A wait ends.** The phone gives up after 15 seconds, and harbors after 32 (`call` in `app/port.js`). Only a code, an invite or a passkey has no limit, because it works once and its answer is worth waiting for.
- **The game goes on.** Lessons need no server, entries wait on the phone, and a guess is called a guess.
- **Never make up a value.** What we don't know is left out, and the page says so.
- **Anything about safety says when it's missing.** No warning is only good news if we could ask.

## What asks for something

A new address or service gets a row here and its states in `bench/states.js`, in the same change. `test/design.test.ts` fails when the row is missing.

| Asks | For | Says it in |
| --- | --- | --- |
| `/api/wind`, `/api/place` | today's wind, here or elsewhere | `#source`, and `#tiles` go dim when it's a guess |
| `/api/find` | towns | `#whereSay` |
| `./shore/` | the shore elsewhere | `#source`, and `#havenSay` for a harbor |
| `/api/harbors` | harbors and their docks | `#havenSay` |
| `/api/boats` | real boats | the Boats line in `#water` |
| `/api/log` | the shared log | `#saving` |
| `/api/race` | the live race | `#liveSay` at the start, one line on the water |
| `/api/me`, `/api/passkey` | who you are, and a way back in | `#keySay`, `#keyNo` |
| `/api/join`, `/api/crew` | getting into a crew | `#askWhy`, `#askSay`, `#crewSay`, `#startSay` |
| `/api/invite`, `/api/code` | an invite, a code | the box under the button |
| `/api/name`, `/api/export`, `/api/leave`, `/api/forget` | your own data | `#nameNew`, `#dataSay` |
| `/api/remind` | the daily reminder | `#remindSay` |

## Not there yet

Found by going through every screen on December 30, 2026. A visitor would notice the fix, so each one waits for Knut. Take it off here, and in `bench/states.js` where it has a name, once it's fixed.

- **`old-wind`**: a forecast stays in use for up to 8 hours. While a newer one loads, fails or has no signal, the screen says “right now” and only a small clock time tells its age.
- **`boats-offline`**: with no signal the page says “No boat near you sends a signal right now”. We didn't look.
- **`passkey-unknown`**: until the server has answered, “You and your crew” offers to save a passkey, also to someone who has one.
- **Weather warnings**: when the warnings for Richmond can't be fetched, the forecast comes without them and nothing says so (`askNws` in `server/lib/wind.ts`). Elsewhere we have no warnings at all, and “You could go” doesn't mention it.
- **“Ask them to come”**: where the browser can't copy, the button does nothing (`game/app.js`, `liveToo`).
