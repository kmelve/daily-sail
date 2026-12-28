# Daily sail: design rules

The private page and the app share one set of source files in `site/`, so these rules hold for both.

## One grid
Everything on the water sits in `#hud`, a grid with named slots. A slot pushes its neighbours and never covers them.

| Slot | Holds | When it's empty |
| --- | --- | --- |
| `bar` | leg, clock, speed, buttons | always there |
| `task` | what this step asks for; sideways it stands inside the bar | takes no room |
| `mini`, `dial` | bay map left, wind dial right | the water gets the room |
| `open` | free water, and the big word when you tack | grows to fill |
| `tip` | one line: a note from the app, or else the coach | takes no room |
| `call` / `acts` | Ready about?, reef, jib | takes no room |
| `tiller`, `sheet` | the two controls | the sheet leaves when the crew has it |

Upright, sideways and wide screens only change `grid-template-areas`. The parts stay the same.

## Rules
1. Nothing in `#hud` gets `position: absolute` or a top, bottom, left or right. Only a drawing inside a control may, such as the knob on the tiller.
2. A slot shows one message at a time. A note replaces the coach.
3. The canvas never guesses the size of the instruments. It measures the free water (`measure()` in `app.js`) and keeps the boat in the middle of it.
4. Hide a part with `display: none`, together with its wrapper, so that no empty box keeps a place.
5. Words may wrap. A slot grows with its text and never has a fixed height, only a minimum.
6. Buttons are at least 44 by 44 px.
7. A new part needs a slot in all three layouts and a state in `layout-check.js`.

## Tokens
Set on `#stage`: space `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16; corners `--r2` 14, `--r3` 20; text `--t1` 13, `--t2` 15, `--t3` 17; `--tap` 44; `--dialsize`, `--ctl`, `--rope` for the instruments; `--glass`, `--edge`, `--text`, `--dim` for the panel style. Colours for wind, marks and good trim are on `:root`.

Every panel uses the one glass style: `--glass`, a 1 px `--edge` line and the same blur. No coloured side borders.

## The check
`layout-check.js` steps through 108 sailing states and the three sheets, with the longest texts, and measures the real boxes. It fails when two panels overlap, a panel leaves the screen, text is cut off or a button is under 44 px.

Run it at 320×548, 375×553, 390×664, 402×874, 430×932, 667×330, 852×340 and 1280×720. Only a real browser gives a true answer. Pictures from other tools don't count as a check, and a layout is called checked only after this ran in a browser.

## The test bench and the app
- `testbench/` opens any mix of sizes side by side in a real browser and runs the check on each. The private test copy on Vercel holds only its loader page.
- Sideways the task stands inside the bar, between the facts (190 px at most) and the buttons (130 px at most). The check measures those two instead of the bar there.
- 3D needs a real phone or computer. The cloud browser can't draw it.
- `app/` builds from `site/`, so both share every rule here. Run `node scripts/build-web.mjs`, then the tests in `app/test`, then `phone.mjs` for two phones against a running app.

## Putting a new version of the app online
Address: https://daily-sail.vercel.app, project `daily-sail` on Knut's personal Vercel, private Blob store `daily-sail-log`.
1. In `app/`: build the web files, run the tests, `vercel build --prod`, then `finish-build.mjs` and `flatten.mjs`. Pack `.vercel/output` as `builds/app.tgz`.
2. Upload it once on the hand-in page (a preview deployment, sign-in only). It lands in the private store under its checksum.
3. Put that checksum in `app/scripts/unpack.mjs` and make a production deployment of `package.json` (only `@vercel/blob`), `vercel.json` (`framework` null, build command `node unpack.mjs`) and `unpack.mjs`.
4. Open phones pick up the new version by themselves the next time the menu shows.
