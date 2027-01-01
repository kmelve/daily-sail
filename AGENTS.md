# For agents

`README.md` says what's where and how to run it, and `docs/how-it-runs.md` how a change goes live. Use pnpm.

## Before you touch anything a person sees

Load the `product-design` skill: read `.claude/skills/product-design/SKILL.md` before you plan the change, not after.

- **Applies to:** `game/`, the screens in `app/` and `scripts/build-web.mjs`, and any words the server sends to a phone. A bug fix that changes a word, a size or a wait counts.
- **Skip it for:** server code, tests, builds and docs that change nothing on a screen.
