# How it runs

The server, the crews, the checks and how a change goes live. For the game itself, start with the [README](../README.md).

## How a change goes live

1. Make a branch and open a pull request. Cloudflare builds a preview at `https://<branch>-daily-sail.knutmelvaer.workers.dev`, which opens for anyone, with no key and no sign-in.
2. Wait for the three checks. `phones` runs the real server and lets five Chromes start a crew, join by a link, come back with a passkey, and leave a crew that was started by mistake. `tests` runs the tests, the types and the whole build. `walk` opens every panel, answers every question at 13 screen sizes and again with larger letters, and fails when something is cut off or covered. Then it opens the screens once more with a server that is slow, fails, has nothing or has only something old, and fails when they don't say so (`bench/states.js`, or `/bench?states=1` on a preview). Last, it tries the least kind data that's still real, such as one knot of wind or a year of sailing for eight people (`bench/worst.js`, or `/bench?worst=1`). It can't draw the 3D view, and it isn't an iPhone.
3. Look at the changed screens on `/bench` of that preview, for example `/bench?s=402x874,375x667&check=1&ls.who="ada"`.
4. After a change to the live race, `PREVIEW=yes pnpm build && node tools/race.mjs lie:20:ada ram:20:bo` lets two robots race and touch on your own computer. Then let two phones race on the preview itself: `/two?go=1&b=https://<another address of the preview>`. `bench/two.js` says how to add a lost signal, a pause or a closed app. Cloudflare gives every push an address of its own, and its comment on the pull request has the newest.
5. If people would notice it, its entry stands at the top of `game/news.js`, with the day it goes in. That is what “What’s new” shows.
6. Merge to `main`. That goes live, and phones pick up the new version the next time their menu shows.

If something breaks, open the Worker in Cloudflare, go to Deployments and roll back to the last good version, then fix it in a new pull request. The next merge goes live again. A rollback changes the code and never the logs. Cloudflare doesn't roll back past a version that added or removed a kind of object (`migrations` in `wrangler.jsonc`), so that goes in first, in a pull request of its own.

A preview is open, so it holds nothing real. It has a database of its own, no timer and no secrets, and it never touches the real log or a real phone. Its first codes are `PREVIEW-ADA` and `PREVIEW-BO`. They work on every preview, more than once, and nowhere else.

## Crews

Nobody needs a sign-in to sail: the log stays on the phone. A crew is for sharing one. `server/lib/crews.ts` keeps each crew in files of its own, in that crew's own database: `crews/<id>/crew` with the names and `crews/<id>/log`, and `server/lib/passkey.ts` checks passkeys without a library.

- **Starting one:** a first name and a passkey, in one call. The server picks the ids and signs them into the question, so nobody chooses their own, and without a yes on the phone nothing is made. It works without a passkey too, on a browser that can’t keep one.
- **In:** an invite is for somebody new (12 letters, once, three days). A code is for another phone of yours, or for Claude (8 letters, once, ten minutes). A passkey brings you back when your phone is gone. No emails, no passwords. Both codes travel as `/#join=CODE`, in a link or a square to scan, and `/api/join` with `look` says whose it is without using it up.
- **Out, everywhere else:** `/api/passkey` with `out`, for a lost phone. Every sign-in carries a mark of its person (`mark` in `server/lib/crew.ts`), and this gives them a new one (`newMark`), so all their phones, their open codes and invites, and whatever they connected are out at once. The phone that asks gets a new sign-in. It takes a passkey of theirs, and passkeys saved after that one go. Nothing in the log changes. A phone that's out keeps what it had, and what it hadn't sent yet goes to the log when the same person signs in there again.
- **From one into another:** somebody alone in a crew can go on to another one with an invite, a code or a passkey. What they logged comes along, never replaces what is there, and the empty crew closes. With anyone else in it, they have to sign out first.
- **Limits:** eight people a crew, a log of 1.5 MB (old tracks go first), three new crews a day from one address and 30 from one network. There's no limit on how many crews there are, only on how fast they can be made: about 3,000 a day. A crew of one with nothing in its log goes when nobody has opened it for a week. A sign-in lasts a year from the last time the app was opened. A crew nobody opens for a year gets a warning in the app, and is deleted 60 days later.
- **Your own data:** everyone can rename themselves, save a copy, and delete themselves with all they logged. Tap “Your crew” on the first screen.
- **Strangers:** anyone can start a crew. Take `NEW_CREWS` out of `wrangler.jsonc` and only invites lead in; the crews that are there stay. Whatever one crew does, it does in its own object, so a busy or a rude one slows down nobody else. A race room stops at 100,000 messages a day. `test/strangers.test.ts` tries it all on the built server.

## Claude and other apps

`/mcp` speaks MCP, the newest protocol (2026-07-28) and the ones before it. It has four tools that read (`sailing_stats`, `sailing_log`, `sailing_wind` and `sailing_news`), and two events. People find the steps for their app at `/#agents`, which `app/agents.js` holds.

**Connecting.** Add `https://dailysail.app/mcp` in the app. It opens a page of ours, `/oauth/authorize`, where somebody in a crew says yes with one tap if they're signed in there, else with their passkey, else with a code from “Connect an app”. Any app may ask (`server/lib/clients.ts`). The page names it by the address the answer goes to, because an app can call itself anything. That address is on the open internet or on the same device, and matches what the app registered to the letter. Each yes is a connection of its own, eight at most for a person (`server/lib/links.ts`). It stands in the crew screen, and “Disconnect” ends it at once. So does leaving the crew.

**Finding it.** An agent that knows only the domain reads `/.well-known/ai-catalog.json`, which leads to a [server card](https://modelcontextprotocol.io/seps/2127-mcp-server-cards) at `/mcp/server-card` (`server/lib/card.ts`). An app says who it is in one of two ways: it registers at `/oauth/register`, or its id is the address of a description of itself ([Client ID Metadata Documents](https://modelcontextprotocol.io/specification/latest/basic/authorization)). We read that one with the same care as a webhook's address, and keep it for five minutes to a day.

**Listening.** The [Events extension](https://modelcontextprotocol.io/extensions/events/overview), in all three ways: webhook, open line and asking.

| Event | When | What it holds |
| --- | --- | --- |
| `crew.result` | somebody in your crew hands in a sail, a lesson or a small game, or a better one. `who: "everyone"` counts your own too, and `what` picks the kinds | the kind, the day, the first name, the time or score, and whether it's the fastest that day |
| `game.updated` | `game/news.js` has a new entry | its title, words and day. The same for everybody |

- `server/lib/events.ts` reads both from what is kept anyway, from a cursor. Nothing is queued, and somebody who was away gets up to 14 days.
- Names and entries are other people's words. The descriptions say so, and so does a `note` in each result.
- Before each message the server looks whether the connection is still there and the person still in the crew. If not, it says `terminated` and stops.
- A webhook has to answer a challenge first. Only https, only a name that leads to the open internet, never a redirect, signed as Standard Webhooks has it. Five tries in eight minutes, then that one is given up. After three of those it rests until the app subscribes again (`server/lib/listen.ts`, `server/lib/outside.ts`). A Worker can't choose the address it connects to, so the check of the name and the call are two steps. Cloudflare's network doesn't lead to anybody's private one.
- **What it costs:** a webhook about one call a day and one for each result. An open line one each time it opens, and nothing while it's quiet, because `server/lib/hold.ts` holds it while the crew's object sleeps. Asking, about 300 a day. An app that asks more often than it's told runs into the limit for `/mcp`.
- **Limits:** six webhooks and three open lines for a connection, 16 and 12 for a crew, a hundred messages a day for each webhook.

To hear it in Claude Code, which has this in beta (2.1.345 or newer, in a terminal, on a Pro, Max or Ultra plan):

```sh
claude mcp add --transport http daily-sail https://dailysail.app/mcp
CLAUDE_CODE_EXPERIMENTAL_MCP_EVENTS=1 claude
```

Type `/mcp` to sign in, and ask: “Subscribe to crew.result and game.updated.” Claude Code asks for your yes, and listens until you close it.

An app that can't listen, or a Claude Code started without that setting, checks now and then instead. `sailing_log` and `sailing_news` are made for that: each answer has a `latest`, and with that as `after` the next answer holds only what's new. Their descriptions say how often is enough: every 15 minutes for the log, once a day for the news.

## The live race

`server/lib/race.ts` is the crew's room, in the crew's own object and behind the same sign-in. Phones talk to it over a line that stays open (a WebSocket) at `/api/race`. The room says who's at the start, gives both the same start, passes on where each boat is four times a second, and keeps the two times until the next race. It sails nothing: each phone sails its own boat.

- An idle line costs nothing: the server sleeps while it's open. A phone that sends too much is closed, and there's a cap for each day.
- `RACE=off` switches it off. The fourth choice then leaves the first screen.

## Where it's kept

Everything that's remembered is in [Durable Objects](https://developers.cloudflare.com/durable-objects/): small programs, each with a database that only it can open. They sleep until somebody calls. `server/lib/here.ts` lists the four kinds and what each can be asked:

| Object | How many | What it has |
| --- | --- | --- |
| `Crew` | one for each crew | the names, the log, the passkeys, open codes, reminders, connected apps, and the live race |
| `Desk` | 16 for codes, 16 for new crews | which crew a typed code belongs to, and how many crews an address started today |
| `Outside` | one for each service | the latest wind, tide, boats and harbors, and how often we asked, so we stay below what the service allows |
| `App` | one | the signing key. Each crew asks for it once and keeps it |

A call comes in at `server/door.ts`, which runs wherever the phone is. It finds out which crew the call is for and hands it on. Most calls touch that one crew's object and nothing else, so a thousand crews are a thousand small servers, and not one busy one. Somebody without a crew wakes no object at all. Weather goes through Cloudflare's cache first, so a question many phones ask reaches the service once.

`server/lib/store.ts` keeps small files in an object's database. Two phones never write to a crew at the same moment, because there's only one of it. Cloudflare can put a database back to any moment in the last 30 days.

**Whose weather it is** (`server/lib/ask.ts`). The US National Weather Service comes first, with its alerts on land and at sea. It answers for the US and its islands. In the Nordic countries it's Yr, from MET Norway (`server/lib/yr.ts`). Where neither has a forecast, or is down, Open-Meteo has the wind, and the page says that there are no warnings. Tide comes from NOAA's nearest station within 15 km and current from one within 8 km (`server/lib/tides.ts`), and from Open-Meteo's sea model where there's none that near. Past days are always Open-Meteo's. The sea model is asked every time, because only it has the waves and the swell. That has an hourly limit of its own, so it never costs a place its wind.

**What still has an end to it** is what other services allow: Open-Meteo 10,000 calls a day for everyone together, Yr 20 calls a second and none for a place before its last answer has run out, and the boats and the harbors 12 new areas a minute each. `server/lib/places.ts`, `yr.ts`, `boats.ts` and `harbors.ts` stay below that, and say so on the phone when it's used up.

## The daily reminder

Each crew's object sets its own alarm for the next hour one of its phones asked for, to the quarter of an hour. `server/lib/reminders.ts` picks the phones whose hour it is, skips whoever has already logged something that day, and `server/lib/push.ts` seals and signs the message with nothing but Node.

- The phones' push addresses are in a file of their own in the crew's database. The MCP tools don't open it, and the server never writes an address in its logs.
- A preview has databases and a key of its own, so it knows no real phone.
- If that file is lost, everyone turns the reminder on again. Nothing else is lost.

## What is counted

How often Daily sail is opened, and which sails are started and finished. `app/tally.js` sends one word about it, `server/lib/tally.ts` checks it against a list, and Cloudflare's [Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/) keeps it for three months. Nothing says who it was: no cookie goes along, no id, no address, no place, and nothing that ties two of them together. The address is only used to stop a flood of calls, as everywhere else, and isn't written down.

| `blob1` | When | What goes with it |
| --- | --- | --- |
| `open` | the page or the app comes into view, once a day for each time it's loaded | `blob4` from the Home Screen, `blob5` phone, tablet or computer, `blob6` whether anything was logged here on an earlier day |
| `view` | the 3D view is there, or can't be drawn | `blob2`: `blood`, `webgl` or `chart` |
| `start` | a sail, a lesson or a small game begins | `blob2`: `daily`, `realistic`, `past`, `harbor`, `race`, `dare`, `lesson-…` or `game-…`. `blob3`: whether it's the first since the page was loaded |
| `finish` | it's done | `blob2`, as above |

It counts openings and sails, not people: somebody who opens it on two devices counts twice. What happens without a signal isn't counted. Neither is a browser that asks not to be tracked (Global Privacy Control or Do Not Track), a script, a preview or a copy on your own computer. A fork counts into its own Cloudflare account.

A day at a glance, in California time, with Cloudflare's [SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/). `SUM(_sample_interval)` is the count, also when Cloudflare keeps only some of very many lines:

```sql
SELECT blob1 AS did, blob2 AS what, SUM(_sample_interval) AS times,
  SUM(IF(blob3 = 'yes', _sample_interval, 0)) AS first_of_a_visit
FROM daily_sail
WHERE formatDateTime(timestamp, '%Y-%m-%d', 'America/Los_Angeles') = formatDateTime(NOW(), '%Y-%m-%d', 'America/Los_Angeles')
GROUP BY did, what ORDER BY did, times DESC
```

`open` is how many times it was opened, and `first_of_a_visit`, added up over `start`, in how many of those somebody began something. For the openings themselves, group by `blob4`, `blob5` or `blob6` where `blob1 = 'open'`.

## Limits on calls

There are two counts. Cloudflare counts calls a minute from one address, in each of its places (`ratelimits` in `wrangler.jsonc`): 12 that type a code or start something, 240 in all. The crew's object counts each person for ten minutes at a time (`server/lib/limit.ts`), wherever they call from. Over that, the server answers 429 and the game goes on: entries wait on the phone, the last wind stays, and the lessons need no server at all.

## Settings

`wrangler.jsonc` holds the ones that are no secret. The server makes its own signing secret on its first run and keeps it in the `App` object. These are optional, and go into the Worker's own settings in Cloudflare, never here:

- `CREW_CODE_<NAME>`: for a crew that is there from the start, the SHA-256 of a first code for each person in it. `scripts/new-codes.mjs` makes one. A new one signs that person out everywhere.
- `OLD_ORIGIN` and `OLD_SENDS_ON`: a second address for the same app and the same database, and whether it takes a browser on to the first. Passkeys, reminders and connected apps belong to the address they were made at, so each works at its own.
- `NEW_CREWS`: `open` lets anyone start a crew. It stands in `wrangler.jsonc`.
- `RACE`: `off` switches the live race off.
- `ACCUWEATHER_API_KEY`: without it the wind comes from the US National Weather Service.
