# Where the app falls short today

Found by going through every screen on December 30, 2026, the most noticeable first. A visitor would notice each fix, so each one waits for Knut. When one is fixed, take it off here. A name in code letters is also in a check, which fails until the two agree.

| Gap | What happens | Rule |
| --- | --- | --- |
| `old-wind` | Wind up to 8 hours old stands under “right now”. When a newer one loads, fails or has no signal, only a small clock time tells its age. | R13 |
| `no-press` | A button gives no sign when a finger lands on it. In the game the browser's own flash is off, and nothing took its place. | E2 |
| weather warnings | When the warnings for Richmond can't be fetched, nothing says so (`askNws` in `server/lib/wind.ts`). Elsewhere there are none at all, and “You could go” doesn't mention it. | R13 |
| `boats-offline` | With no signal the page says “No boat near you sends a signal right now”. We didn't look. | R13 |
| `one-knot` | “1 knots” and “1 miles”. | E15 |
| `held-text` | A long press on a button on the crew, places, points and settings screens can select its words. Only the water, the small games and the list of lessons are safe. | R15 |
| `double-tap` | Two quick taps on a choice such as “Daily course”, on a link or on something that folds open can zoom the page. | E5 |
| `passkey-unknown` | Until the server has answered, “You and your crew” offers to save a passkey, also to someone who has one. | R13 |
| “Ask them to come” | Where the browser can't copy, the button does nothing (`liveToo` in `game/app.js`). | R13 |
| `turned-letters` | On an iPhone on its side some letters may grow by themselves. Not seen yet: it takes a phone. | E11 |
| `bar-color` | The browser's bar is one blue in light and in dark, and not the blue at the top of the page. | E9 |
