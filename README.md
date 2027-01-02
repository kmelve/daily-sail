<p align="center"><a href="https://dailysail.app"><img src="docs/social-preview.png" alt="Daily sail: learn to sail, a little every day. A white sailboat on blue water, with a sailor at the tiller." width="800"></a></p>

# Daily sail

Learn to sail, a little every day. Daily sail is a game you play in the browser, on a phone or a computer: 24 short lessons, a daily course, realistic sailing in today's wind, and live races against your own crew.

**[Play it at dailysail.app](https://dailysail.app).** It's free, and you don't sign in. It works with no signal once you've opened it. Not for navigation.

| | |
| --- | --- |
| <img src="docs/tack.webp" alt="A tack seen from the cockpit: the tiller swings, the boom crosses and the boat settles on the other side" width="360"> | <img src="docs/dare.webp" alt="Your boat beside a friend's, drawn in blue, on the same daily course" width="360"> |
| **Tack from the cockpit.** You steer with a tiller and haul a line, as on a small keelboat. | **Race a friend's lap.** Send your lap as a link, and your boat sails beside theirs. |
| <img src="docs/ships.webp" alt="A real tanker and a real cargo ship ahead of the boat, each with its speed" width="360"> | <img src="docs/night.webp" alt="Sailing at night with the boats' lights on. The game says who gives way" width="360"> |
| **Meet real ships.** Those near you right now, from the Open Waters AIS volunteer database, ODbL. | **Know who gives way.** Other boats keep the rules of the road, and at night they show their lights. |

The sea in Daily sail is usually blue. Usually.

## Run it

You need Node 24 and [pnpm](https://pnpm.io). Its version is in `package.json`, and pnpm fetches that one by itself.

```sh
pnpm install
pnpm local
```

That's the whole app on http://localhost:3000, with a database of its own. It needs no keys and no accounts.

```sh
pnpm test && pnpm typecheck
pnpm build && pnpm test:live   # the real server in Cloudflare's engine, with every outside service as a stand-in
pnpm web && pnpm walk          # every screen in Chrome, a few minutes
```

## How it works

- **The sailing** is a small simulation in plain JavaScript (`game/sim.js`): wind, sails, heel, waves, tide and current. The phone runs all of it.
- **The water** is drawn on the graphics chip: in WebGPU by a program written in [Blood](https://github.com/anomalyco/blood), and elsewhere in WebGL by [nalu.js](https://github.com/kylemcdonald/nalu.js). Where neither works you sail on the chart.
- **The server** is one [Cloudflare Worker](https://developers.cloudflare.com/workers/). Each crew has a [Durable Object](https://developers.cloudflare.com/durable-objects/) of its own with its log, its passkeys and its race, so a thousand crews are a thousand small servers.
- **Agents** can read your crew's log and hear about new results over [MCP](https://modelcontextprotocol.io): see [Connect your agent](#connect-your-agent).

[How it runs](docs/how-it-runs.md) has the rest: crews, reminders, the live race, the limits and how a change goes live.

## Connect your agent

The assistant or coding agent you already use can read your crew's log, look up the wind and tell you what's new. It only reads. You need a crew, and a crew of one is fine: start it at [dailysail.app](https://dailysail.app), with a first name. The address is `https://dailysail.app/mcp`.

- **Claude Code:** `claude mcp add --transport http --scope user daily-sail https://dailysail.app/mcp`, then `/mcp` to sign in.
- **Codex:** `codex mcp add daily-sail --url https://dailysail.app/mcp`, then `codex mcp login daily-sail`.
- **opencode:** `opencode mcp add daily-sail --url https://dailysail.app/mcp --global`, then `opencode mcp auth daily-sail`.
- **Claude, ChatGPT, Grok Build (was Cursor) and VS Code:** the steps and the install links are at [dailysail.app/#agents](https://dailysail.app/#agents).

Then ask: “How is my sailing going this week?”

## What's where

- `game/`: the game itself, plain JavaScript with no build step.
- `app/`: what only the app has: the shared log and sign-in on the phone, the daily reminder's switch, the service worker, the fonts.
- `server/`: the server: the log, the wind, sign-in, the reminder, and what Claude and other apps read and hear. `door.ts` is where every call comes in, and `aboard.ts` is one crew's own part. See [Where it’s kept](docs/how-it-runs.md#where-its-kept).
- `wrangler.jsonc`: how it runs on Cloudflare. `APP_ORIGIN` there is the one place that holds the app's address, and `scripts/address.mjs` reads it for the build.
- `scripts/build.mjs`: the whole build. Cloudflare runs it, and so can you.
- `storm/`: [Blood storm](https://dailysail.app/sounds), the page about the sounds that are written in Blood.
- `bench/`: a page that shows the app in frames of any size and runs the layout check, and `/two`, which lets two phones race each other. Only previews have it.
- `test/`: the tests. They cover the log, two phones saving at once, sign-in, opening with no signal, the daily reminder, and the sound.
- `tools/`: a walk through every screen in Chrome, a robot that sails every lesson, two simulated phones, the sound as numbers, and pictures of the 3D view.
- `.github/`: the checks that run on every pull request.
- `docs/`: [how it runs](docs/how-it-runs.md), and the pictures on this page.
- `.claude/skills/product-design/`: the design rules, split so that you read only what a change needs. `DESIGN.md` is their table of contents. Read them before you change how anything looks.
- `AGENTS.md`: what an agent has to load first. `CLAUDE.md` points to it.

## Run your own

It fits Cloudflare's own tools, and a fork needs these changes in `wrangler.jsonc`:

1. Set `APP_ORIGIN` and `OLD_ORIGIN` to your own address, both the same, and `OLD_SENDS_ON` to `no`.
2. Take out `routes`, or put your own domain there.
3. Build and deploy: `pnpm build && pnpm exec wrangler deploy`.

The server makes its own signing key the first time it runs. Please give your copy another name and icon, so nobody takes it for this one.

## Help out

[CONTRIBUTING.md](CONTRIBUTING.md) says how to get a change in, and [SECURITY.md](SECURITY.md) how to tell us about a weakness without telling everyone.

## License

The code is under the [MIT License](LICENSE). Some parts belong to others and keep their own licenses: the map data, the fonts, the water and the 3D driver. [NOTICES.md](NOTICES.md) lists each of them.
