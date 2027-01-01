---
name: product-design
description: The design rules for Daily sail. Load before changing or reviewing anything a person sees, reads, hears or presses in the app - screens, controls, words, the 3D picture, the chart, and what a screen says while something loads, fails, is empty or is old. Not for server code, tests, builds or docs that change nothing on a screen.
---

# Product design for Daily sail

Daily sail is a small daily sailing game, played for two minutes on a phone in the hand, by people who may never have sailed.

## Do this

1. Read `references/rules.md`. It's short, and it holds for every screen.
2. Read only the other files your change touches:

| You change | Read |
| --- | --- |
| a screen, a panel, a small game, the first screen, sizes or colors | `references/screens.md` |
| anything you tap, hold, scroll or type in | `references/phone.md` |
| anything that comes from a service, another phone or the device | `references/states.md` |
| anything that shows a name, a number or a list | `references/worst-data.md` |
| steering, looking around, trimming, mistakes, keys, sound | `references/water.md` |
| the 3D picture, the light, night | `references/picture.md` |
| places, shores, other boats, harbors, how far a sail goes | `references/places.md` |
| the crew, the live race, points, badges, Brack, the reminder | `references/people.md` |

3. Before you build, write down each state the screen can be in (`states.md`), and what the change replaces (R11). Look in `references/gaps.md` for what's wrong there already.
4. Check it as `references/checks.md` says: the tests, the walk, and your own eyes on every screen that changed, narrow and wide.
5. If somebody would notice the change, add its entry at the top of `game/news.js` (R18). If it changes what “How this was built” says or credits, change that page too.
6. In the pull request, name the rules you leaned on, and any you had to bend and why.

A change that a visitor would notice waits for the maintainer's yes. If two rules pull apart, say so and ask. Don't settle it quietly. Rules with an E are borrowed from Emil Kowalski (`THIRD-PARTY.md`): where one differs from an R, the R wins.

## When somebody corrects a screen

1. Fix what they pointed at. A bug, or words for one screen only, ends here.
2. Find the rule it belongs to in `rules.md`. Broken although it stood there? Make it stricter: a number, a name, “never”. Don't add a second one.
3. No rule fits, and the same thing comes up again? Then it becomes a rule, as narrow as it can be and still have saved the next, different screen. **If code can catch it, write a test** that fails on what they saw, and name it under “Caught by”. If code can't, write a good and a bad example, and “Caught by: nobody but you”.
4. When a rule changes, rewrite it. Two rules never say opposite things, and a rule says what holds, not what it was before.

Each rule stands in one place. Point to it by its number instead of saying it again. `test/design.test.ts` keeps this file short, checks that every rule is whole, and that every test it names is there and runs.
