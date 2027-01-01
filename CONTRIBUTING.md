# Contributing

Thanks for wanting to help. Small, focused changes are the easiest to take in. For something bigger, open an issue first, so you don't spend an evening on something that won't fit.

## Before you start

- Use Node 24 and pnpm, not npm. `pnpm install && pnpm local` starts the whole app.
- Changing a screen, a word or a sound? Read the [design rules](DESIGN.md) first. They're short, and split so that you read only what you need.
- Adding a library? The game itself has none, and the server has few. Say in the pull request why it's worth it.
- Borrowing code, pictures or data? Say where it's from and under which license, in [NOTICES.md](NOTICES.md) and on “How this was built” in the app.

## Before you open a pull request

```sh
pnpm test && pnpm typecheck
pnpm build && pnpm test:live
pnpm web && pnpm walk
```

- A bug fix comes with a test that fails without it.
- If people who play would notice the change, add an entry to the top of `game/news.js`.
- Say what somebody sees before and after. A picture helps.

The same checks run on GitHub. They simulate phones and can't tell whether something feels right in your hand, so say which phone or browser you tried it on.

## Sailing

Is something wrong about how a boat behaves, or about a rule of the road? That's a bug too. Open an issue, with a source if you have one.

By contributing you agree that your work is under the [MIT License](LICENSE), as the rest of the code.
