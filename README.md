# Daily sail

A small daily sailing game, on the water off Richmond, California, or wherever you are. It runs as an app on the phone's Home Screen and works with no signal and no sign-in. A crew shares one log between its phones. Claude and other apps can read that crew's log over MCP and hear about new results, and only that.

Live at https://dailysail.app, on [Cloudflare Workers](https://developers.cloudflare.com/workers/). Not for navigation.

## What's where

- `game/`: the game itself, plain JavaScript with no build step. The private page in Claude uses the same files.
- `app/`: what only the app has: the shared log and sign-in on the phone, the daily reminder's switch, the service worker, the fonts.
- `server/`: the server: the log, the wind, sign-in, the reminder, and what Claude and other apps read and hear. `worker.ts` is the door, and `routes.ts` has every address.
- `wrangler.jsonc`: how it runs on Cloudflare. `APP_ORIGIN` there is the one place that holds the app's address, and `scripts/address.mjs` reads it for the build.
- `scripts/build.mjs`: the whole build. Cloudflare runs it, and so can you.
- `bench/`: a page that shows the app in frames of any size and runs the layout check, and `/two`, which lets two phones race each other. Only previews have it.
- `test/`: the tests. They cover the log, two phones saving at once, sign-in, opening with no signal, the daily reminder, and the sound.
- `tools/`: a walk through every screen in Chrome, a robot that sails every lesson, two simulated phones, the sound as numbers, and pictures of the 3D view.
- `.github/`: the checks that run on every pull request.
- `.claude/skills/product-design/`: the design rules, split so that you read only what a change needs. `DESIGN.md` is their table of contents. Read them before you change how anything looks.
- `AGENTS.md`: what an agent has to load first. `CLAUDE.md` points to it.

## How a change goes live

1. Make a branch and open a pull request. Cloudflare builds a preview at `https://<branch>-daily-sail.knutmelvaer.workers.dev`, which opens for anyone, with no key and no sign-in.
2. Wait for the three checks. `phones` runs the real server and lets five Chromes start a crew, join by a link, come back with a passkey, and leave a crew that was started by mistake. `tests` runs the tests, the types and the whole build. `walk` opens every panel, answers every question at 11 screen sizes and again with larger letters, and fails when something is cut off or covered. Then it opens the screens once more with a server that is slow, fails, has nothing or has only something old, and fails when they don't say so (`bench/states.js`, or `/bench?states=1` on a preview). Last, it tries the least kind data that's still real, such as one knot of wind or a year of sailing for eight people (`bench/worst.js`, or `/bench?worst=1`). It can't draw the 3D view, and it isn't an iPhone.
3. Look at the changed screens on `/bench` of that preview, for example `/bench?s=402x874,375x667&check=1&ls.who="knut"`.
4. After a change to the live race, `PREVIEW=yes pnpm build && node tools/race.mjs lie:20:ada ram:20:bo` lets two robots race and touch on your own computer. Then let two phones race on the preview itself: `/two?go=1&b=https://<another address of the preview>`. `bench/two.js` says how to add a lost signal, a pause or a closed app. Cloudflare gives every push an address of its own, and its comment on the pull request has the newest.
5. If people would notice it, its entry stands at the top of `game/news.js`, with the day it goes in. That is what “What’s new” shows.
6. Merge to `main`. That goes live, and phones pick up the new version the next time their menu shows.

If something breaks, open the Worker in Cloudflare, go to Deployments and roll back to the last good version, then fix it in a new pull request. The next merge goes live again. A rollback changes the code and never the logs.

A preview is open, so it holds nothing real. It has a database of its own, no timer and no secrets, and it never touches the real log or a real phone. Its first codes are `PREVIEW-ADA` and `PREVIEW-BO`. They work on every preview, more than once, and nowhere else.

## Crews

Nobody needs a sign-in to sail: the log stays on the phone. A crew is for sharing one. `server/lib/crews.ts` keeps each crew in files of its own, `crews/<id>/crew` with the names and `crews/<id>/log`, and `server/lib/passkey.ts` checks passkeys without a library.

- **Starting one:** a first name and a passkey, in one call. The server picks the ids and signs them into the question, so nobody chooses their own, and without a yes on the phone nothing is made. It works without a passkey too, on a browser that can’t keep one.
- **In:** an invite is for somebody new (12 letters, once, three days). A code is for another phone of yours, or for Claude (8 letters, once, ten minutes). A passkey brings you back when your phone is gone. No emails, no passwords. Both codes travel as `/#join=CODE`, in a link or a square to scan, and `/api/join` with `look` says whose it is without using it up.
- **Out, everywhere else:** `/api/passkey` with `out`, for a lost phone. Every sign-in carries a mark of its person (`mark` in `server/lib/crew.ts`), and this gives them a new one (`newMark`), so all their phones, their open codes and invites, and whatever they connected are out at once. The phone that asks gets a new sign-in. It takes a passkey of theirs, and passkeys saved after that one go. Nothing in the log changes. A phone that's out keeps what it had, and what it hadn't sent yet goes to the log when the same person signs in there again.
- **From one into another:** somebody alone in a crew can go on to another one with an invite, a code or a passkey. What they logged comes along, never replaces what is there, and the empty crew closes. With anyone else in it, they have to sign out first. Nobody can leave the first crew this way.
- **Limits:** eight people a crew, a log of 1.5 MB (3.5 MB for the first crew; old tracks go first), three new crews a day from one address, 30 from one IPv6 network, 200 a day and 2,000 in all. A crew of one with nothing in its log goes when nobody has opened it for a week. Crews younger than a month stop saving at half the room, so they can't take the room of the others. A sign-in lasts a year from the last time the app was opened. A crew nobody opens for a year gets a warning in the app, and is deleted 60 days later.
- **Your own data:** everyone can rename themselves, save a copy, and delete themselves with all they logged. Tap “Your crew” on the first screen.
- **Strangers:** anyone can start a crew. Take `NEW_CREWS` out of `wrangler.jsonc` and only invites lead in; the crews that are there stay. Everything crews share has an end to it, and the first crew keeps its own part: past 700 MB in all, only the first crew still saves, reminders go to the first crew first and to 40 others a quarter of an hour, 300 crews at most have an app that listens by webhook, and a race room stops at 100,000 messages a day for one crew and 800,000 for all but the first. `test/strangers.test.ts` tries it all on the built server.
- **What a limit can't do:** the free plan counts every call to the server, also one that gets a no, and stops at 100,000 a day until midnight UTC. Then the game still opens, and what you log waits on the phone.
- **The first crew** is the one from before there were crews. Its people have first codes, and it never runs out.

## Claude and other apps

`/mcp` speaks MCP, the newest protocol (2026-07-28) and the ones before it. It has three tools that read, and two events.

**Connecting.** Add `https://dailysail.app/mcp` in the app. It opens a page of ours, `/oauth/authorize`, where somebody in a crew says yes with one tap if they're signed in there, else with their passkey, else with a code from “Connect an app”. Only Claude, ChatGPT and apps on the same computer get an answer (`allowedRedirect` in `server/lib/oauth.ts`). Each yes is a connection of its own, eight at most for a person (`server/lib/links.ts`). It stands in the crew screen, and “Disconnect” ends it at once. So does leaving the crew. A connection made with a code before this goes on working, and gets its line in the list when its app next renews the sign-in, within an hour of use.

**Listening.** The [Events extension](https://modelcontextprotocol.io/extensions/events/overview), in all three ways: webhook, open line and asking.

| Event | When | What it holds |
| --- | --- | --- |
| `crew.result` | somebody in your crew hands in a sail, a lesson or a small game, or a better one. `who: "everyone"` counts your own too, and `what` picks the kinds | the kind, the day, the first name, the time or score, and whether it's the fastest that day |
| `game.updated` | `game/news.js` has a new entry | its title, words and day. The same for everybody |

- `server/lib/events.ts` reads both from what is kept anyway, from a cursor. Nothing is queued, and somebody who was away gets up to 14 days.
- Names and entries are other people's words. The descriptions say so, and so does a `note` in each result.
- Before each message the server looks whether the connection is still there and the person still in the crew. If not, it says `terminated` and stops.
- A webhook has to answer a challenge first. Only https, only a name that leads to the open internet, never a redirect, signed as Standard Webhooks has it. Five tries in eight minutes, then that one is given up. After three of those it rests until the app subscribes again (`server/lib/listen.ts`, `server/lib/outside.ts`). A Worker can't choose the address it connects to, so the check of the name and the call are two steps. Cloudflare's network doesn't lead to anybody's private one.
- **What it costs of the free plan's 100,000 calls a day:** a webhook about one a day and one for each result. An open line one each time it opens, and nothing while it's quiet, because `server/lib/door.ts` holds it while the server sleeps. Asking, about 300 a day. An app that asks more often than it's told runs into the limit for `/mcp`.
- **Limits:** six webhooks and three open lines for a connection, 16 and 12 for a crew, a hundred messages a day for each webhook.

To hear it in Claude Code, which has this in beta (2.1.345 or newer, in a terminal, on a Pro, Max or Ultra plan):

```sh
claude mcp add --transport http daily-sail https://dailysail.app/mcp
CLAUDE_CODE_EXPERIMENTAL_MCP_EVENTS=1 claude
```

Type `/mcp` to sign in, and ask: “Tell me when somebody in my crew finishes a sail, or when the game gets something new.”

## The live race

`server/lib/race.ts` is one room for each crew, in the same server and behind the same sign-in. Phones talk to it over a line that stays open (a WebSocket) at `/api/race`. The room says who's at the start, gives both the same start, passes on where each boat is four times a second, and keeps the two times until the next race. It sails nothing: each phone sails its own boat.

- An idle line costs nothing: the server sleeps while it's open. A phone that sends too much is closed, and there's a cap for each day.
- `RACE=off` switches it off. The fourth choice then leaves the first screen.

## Where it's kept

The server is one [Durable Object](https://developers.cloudflare.com/durable-objects/): a small program with a database that only it can open. There is one of it, so two phones never write at the same moment and calls are counted in one place. `server/lib/store.ts` keeps small files in that database. Cloudflare can put the database back to any moment in the last 30 days.

## The daily reminder

Cloudflare's own timer starts `server/timer.ts` every 15 minutes. No address leads to it, so nobody else can. `server/lib/reminders.ts` picks the phones whose hour it is, skips whoever has already logged something that day, and `server/lib/push.ts` seals and signs the message with nothing but Node.

- The signing key and the phones' push addresses are in a file of their own in the database. The MCP tools don't open it, and the server never writes an address in its logs.
- A preview has no timer, a key of its own and its own list of phones, so it can't reach a real phone.
- If that file is lost, everyone turns the reminder on again. Nothing else is lost.

## Limits on calls

`server/lib/limit.ts` counts calls per address and per signed-in person, in the server's memory, for ten minutes at a time: ten codes typed, and more for the rest. Over that, the server answers 429 and the game goes on: entries wait on the phone, the last wind stays, and the lessons need no server at all. The free plan allows 100,000 calls a day, and Cloudflare turns floods away before they count. When the day's calls run out, the game itself still opens.

## On your own computer

```sh
pnpm install
pnpm test && pnpm typecheck
pnpm local                  # the whole app on http://localhost:3000, with a database of its own
pnpm build && pnpm test:live   # the real server in Cloudflare's engine, a real MCP client, and every outside service as a stand-in
pnpm web && pnpm walk    # every screen in Chrome, a few minutes
```

You need Node 24 and [pnpm](https://pnpm.io). Its version is in `package.json`, and pnpm fetches that one by itself.

## Settings

`wrangler.jsonc` holds the ones that are no secret. The server makes its own signing secret on its first run and keeps it in the database. These are optional, and go into the Worker's own settings in Cloudflare, never here:

- `CREW_CODE_<NAME>`: the SHA-256 of a new first code for somebody in the first crew. `scripts/new-codes.mjs` makes one. It signs that person out everywhere.
- `OLD_SENDS_ON`: `yes` takes people from the old address to the new one. See “The move to dailysail.app”.
- `NEW_CREWS`: `open` lets anyone start a crew. It stands in `wrangler.jsonc`.
- `RACE`: `off` switches the live race off.
- `ACCUWEATHER_API_KEY`: without it the wind comes from the US National Weather Service.

## The move to dailysail.app

The app has two addresses: `APP_ORIGIN`, and `OLD_ORIGIN`, where it was until it got a domain of its own. Both are the same app with the same database, so crews, logs, invites and codes hold at both. What belongs to one address is a sign-in, a passkey, an icon on a Home Screen, a reminder and a connected app. So the old address goes on working, and **has to stay**: for somebody whose only way in is a passkey from before, it's the way back.

- **`OLD_SENDS_ON`** in `wrangler.jsonc` is the switch. With `no`, the two stand side by side and nobody notices. With `yes`, the old one takes a browser on to the new one, with what the phone keeps and a code that signs in the same person (`app/move.js`, `app/bring.js`). It asks first whether our app answers there, and stays where it is if not.
- **An app on a Home Screen** can't be sent on. It keeps working, with one line on the page that leads to the steps.
- **A passkey** says which address it was made at (`at`, in `server/lib/passkey.ts`), and only those from here count here. So somebody who came over is offered a new one. Under “Use my passkey” a link leads to the old address for one from before.
- **A connected app** goes on at the old `/mcp`. A new connection gets the new one.
- **To try it on a preview:** open `/old?log=3` on the address Cloudflare gives a single push. That one then plays the old address, and the branch's own address the new one. `/old?off=1` ends it.
- **Going back:** set `OLD_SENDS_ON` to `no` and merge. Whoever has moved stays signed in at the new address, and the old one opens again as before. Don't roll back to a version from before the move once people have: that one knows only the old address, and nobody could sign in at the new one.

Before December 30, 2026 the app ran at daily-sail.vercel.app. That address shows a page with a link that has the phone's own log in it, to the old address here, and that takes it along.

## Licenses

The water is [nalu.js](https://github.com/kylemcdonald/nalu.js) by Kyle McDonald, MIT, changed for this game: see `game/nalu/LICENSE.txt` and `game/nalu/CHANGES.md`. The view for browsers with WebGPU is written in [Blood](https://github.com/anomalyco/blood) with the WebGPU driver from [SGL](https://github.com/stevepryde/sgl-blood), both MIT: see `blood/README.md` and `game/blood/LICENSE.txt`. The app credits all of it on “How this was built” (`#built` in `game/index.html`), with the wind, the tide, the shores and the boats. A new source goes there too. The Barlow and Oranienbaum fonts are under the SIL Open Font License: see `app/fonts/OFL.txt`. The shoreline on the small map is simplified from GSHHG by Wessel and Smith, under the LGPL.
