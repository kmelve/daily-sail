# Daily sail

A small daily sailing game for two, on the water off Richmond, California. It runs as an app on the phone's Home Screen, works with no signal, and shares one log between the two phones. Claude can read the log over MCP, and only read.

Live at https://daily-sail.vercel.app. Not for navigation.

## What's where

- `game/`: the game itself, plain JavaScript with no build step. The private page in Claude uses the same files.
- `app/`: what only the app has: the shared log and sign-in on the phone, the service worker, the fonts.
- `agent/`: the server, on [eve](https://vercel.com/docs): the log, the wind, sign-in and the MCP tools.
- `scripts/build.mjs`: the whole build. Vercel runs it, and so can you.
- `bench/`: a page that shows the app in frames of any size and runs the layout check. Only previews have it.
- `test/`, `tools/`: tests, two simulated phones, a robot that sails every lesson, and pictures of the 3D view.
- `DESIGN.md`: the design rules. Read it before you change how anything looks.

## How a change goes live

1. Make a branch and open a pull request. Vercel builds a preview, open only to the owner's Vercel account.
2. Look at the changed screens on `/bench.html` of that preview, for example `/bench.html?s=402x874,375x667&check=1&ls.who="knut"`.
3. Merge to `main`. That goes live, and phones pick up the new version the next time their menu shows.

A preview keeps its own log, under `preview/` in the store, so it never touches the real one. Its first codes are `PREVIEW-KNUT` and `PREVIEW-OLGA`, and they work nowhere else.

## On your own computer

```sh
npm ci
npm test && npm run typecheck
npm run build
sh scripts/two-phones.sh
```

## Settings

They live in Vercel, never here: `CREW_CODE_KNUT` and `CREW_CODE_OLGA` hold the SHA-256 of each person's first code (`scripts/new-codes.mjs` makes them), and the private Blob store is linked to the project. The signing secret is made by the server and stays in the store. `ACCUWEATHER_API_KEY` is optional: without it the wind comes from the US National Weather Service.

## Licenses

The water is [nalu.js](https://github.com/kylemcdonald/nalu.js) by Kyle McDonald, MIT, changed for this game: see `game/nalu/LICENSE.txt` and `game/nalu/CHANGES.md`. The Barlow fonts are under the SIL Open Font License: see `app/fonts/OFL.txt`. The shoreline on the small map is simplified from GSHHG by Wessel and Smith, under the LGPL.
