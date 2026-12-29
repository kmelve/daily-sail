# Daily sail

A small daily sailing game for two, on the water off Richmond, California. It runs as an app on the phone's Home Screen, works with no signal, and shares one log between the two phones. Claude can read the log over MCP, and only read.

Live at https://daily-sail.vercel.app. Not for navigation.

## What's where

- `game/`: the game itself, plain JavaScript with no build step. The private page in Claude uses the same files.
- `app/`: what only the app has: the shared log and sign-in on the phone, the daily reminder's switch, the service worker, the fonts.
- `agent/`: the server, on [eve](https://vercel.com/docs): the log, the wind, sign-in and the MCP tools.
- `scripts/build.mjs`: the whole build. Vercel runs it, and so can you.
- `bench/`: a page that shows the app in frames of any size and runs the layout check. Only previews have it.
- `test/`: the tests. They cover the log, two phones saving at once, sign-in, opening with no signal, the daily reminder, and the sound.
- `tools/`: a walk through every screen in Chrome, a robot that sails every lesson, two simulated phones, the sound as numbers, and pictures of the 3D view.
- `.github/`: the checks that run on every pull request.
- `DESIGN.md`: the design rules. Read it before you change how anything looks.

## How a change goes live

1. Make a branch and open a pull request. Vercel builds a preview, open only to the owner's Vercel account.
2. Wait for the two checks. `tests` runs the tests, the types and the whole build. `walk` opens every panel, answers every question at 11 screen sizes and again with larger letters, and fails when something is cut off or covered. It can't draw the 3D view, and it isn't an iPhone.
3. Look at the changed screens on `/bench.html` of that preview, for example `/bench.html?s=402x874,375x667&check=1&ls.who="knut"`.
4. Merge to `main`. That goes live, and phones pick up the new version the next time their menu shows.

If something breaks, open the last good deployment in Vercel and choose Instant Rollback, then fix it in a new pull request. Vercel keeps new merges off the live address until you undo the rollback.

A preview keeps its own log, under `preview/` in the store, so it never touches the real one. Its first codes are `PREVIEW-KNUT` and `PREVIEW-OLGA`. They work on every preview, more than once, and nowhere else.

## The daily reminder

`agent/schedules/reminders.ts` runs every 15 minutes on [Vercel Schedules](https://vercel.com/docs/schedules), in a function with no address, so only Vercel's own timer can start it. `agent/lib/reminders.ts` picks the phones whose hour it is, skips whoever has already logged something that day, and `agent/lib/push.ts` seals and signs the message with nothing but Node.

- The signing key and the phones' push addresses are in a file of their own in the private store. The MCP tools don't open it, and the server never writes an address in its logs.
- A preview's timer is off, and a preview has its own key and its own list of phones, so it can't reach a real phone.
- If the store loses that file, everyone turns the reminder on again. Nothing else is lost.

## Limits on calls

`agent/lib/limit.ts` counts calls per address and per signed-in person, in the server's memory, for ten minutes at a time: ten codes typed, and more for the rest. Over that, the server answers 429 and the game goes on: entries wait on the phone, the last wind stays, and the lessons need no server at all. Each server that Vercel runs has its own count, so this stops a loop or a script. Against a flood, add a rate limit rule in Vercel's firewall, which costs $0.50 per million allowed calls, and a spending limit for the account.

## On your own computer

```sh
npm ci
npm test && npm run typecheck
npm run web && npm run local   # the app on http://localhost:3000, without the server
npm run walk                   # every screen in Chrome, a few minutes
npm run build                  # the whole build, as Vercel runs it
```

You need Node 24. `scripts/two-phones.sh` plays two phones against the real server on your computer. It also needs `jsdom` and `@napi-rs/canvas` in a folder that `LAB` names, because the app itself uses neither.

## Settings

They live in Vercel, never here: `CREW_CODE_KNUT` and `CREW_CODE_OLGA` hold the SHA-256 of each person's first code (`scripts/new-codes.mjs` makes them), and the private Blob store is linked to the project. The signing secret is made by the server and stays in the store. `ACCUWEATHER_API_KEY` is optional: without it the wind comes from the US National Weather Service.

## Licenses

The water is [nalu.js](https://github.com/kylemcdonald/nalu.js) by Kyle McDonald, MIT, changed for this game: see `game/nalu/LICENSE.txt` and `game/nalu/CHANGES.md`. The Barlow fonts are under the SIL Open Font License: see `app/fonts/OFL.txt`. The shoreline on the small map is simplified from GSHHG by Wessel and Smith, under the LGPL.
