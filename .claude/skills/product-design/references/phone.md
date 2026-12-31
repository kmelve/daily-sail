# At home on a phone

These rules are Emil Kowalski's, not Knut's: adapted from `mobile-native` (MIT, see `THIRD-PARTY.md`). Knut asked for them on December 30, 2026: “Add them to both”. Where one of them differs from `rules.md`, Knut's rule wins. Each has a number with an E, so nobody takes it for one of Knut's.

A desktop browser made narrow is not a phone. Most of what's here can't be seen in one.

## E1. Hover is for a mouse

- **Why:** a phone has no hover, so the browser makes one up: the first tap turns it on, and it stays until you tap somewhere else.
- **Good:** every `:hover` stands inside `@media(hover:hover) and (pointer:fine)`, as the key labels do.
- **Bad:** a button that stays lit after a tap. Something you can only reach by hovering.
- **Caught by:** `test/phone.test.ts`.

## E2. A press shows at once

- **Why:** a real button answers when the finger lands. One that only reacts when it lifts feels slow, however fast it is.
- **Good:** an `:active` look, at most 160 ms on its way in. The gray flash (`-webkit-tap-highlight-color`) goes away only where there is an `:active` look instead. What counts on the water acts on `pointerdown` (`press` in `app.js`).
- **Bad:** the flash switched off and nothing in its place.
- **Caught by:** `test/phone.test.ts`. Today this is a known gap: `no-press`.

## E3. Heights know about the browser's own bars

- **Why:** `100vh` is the height with the bars away. When the page opens they're there, and the button at the bottom is under them.
- **Good:** `svh` for the first screen, which never jumps, and `dvh` for a screen in the frame, which follows the bars. A `vh` only as the line before, for old browsers.
- **Bad:** `height: 100vh`.
- **Caught by:** `test/phone.test.ts`.

## E4. A field never zooms the page

- **Why:** an iPhone zooms in on a field with letters under 16 px, and doesn't zoom out again.
- **Good:** 16 px or more in everything you type or pick in.
- **Bad:** `maximum-scale=1` or `user-scalable=no`. They stop the zoom for people who need it.
- **Caught by:** `test/phone.test.ts`.

## E5. The first tap counts

- **Why:** the browser may wait after a tap to see if a second one comes, because two mean zoom.
- **Good:** `touch-action: manipulation` on whatever you tap: buttons, links, the tiles you choose from, what folds open.
- **Bad:** two quick taps on a tile that zoom the page.
- **Caught by:** `test/phone.test.ts`. Today this is a known gap: `double-tap`.

## E6. A scroll stays where it started

- **Why:** at the end of a list the page behind starts to move, or the browser loads the page again.
- **Good:** `overscroll-behavior: contain` on everything that scrolls inside the page, and `none` while you sail. On the page itself pulling down to refresh stays, because people use it.
- **Bad:** stopping `touchmove` in code on a page that scrolls. Only the water does it, while you sail.
- **Caught by:** `test/phone.test.ts`.

## E7. Clear of the notch and the bar at the bottom

- **Why:** the picture may go to the edge. Words and buttons may not.
- **Good:** `viewport-fit=cover`, and the variables `--st`, `--sb`, `--sl` and `--sr`, which are read from the phone in one place. Sideways the notch is on the left or the right.
- **Bad:** `env(safe-area-inset-top)` written anywhere else, or a guess in pixels.
- **Caught by:** `test/phone.test.ts` for the variables, and `&st=62` on the bench for the look. How the strip at the top is painted is Knut's R15.

## E8. A drag says which way it goes

- **Why:** the browser doesn't know if a finger on a slider means the slider or the page, and guesses.
- **Good:** the tide lets the page scroll up and down (`touch-action: pan-y`) and takes the way across. The tiller, the sheet and a rope you tie take every way (`none`).
- **Bad:** `none` on something people have to scroll past.
- **Caught by:** `test/phone.test.ts` looks that nothing on the page itself takes every way. Text that gets selected on a control is Knut's R15.

## E9. The browser's bar belongs to the page

- **Why:** one color is wrong in light or in dark.
- **Good:** a `theme-color` for each, the same as what's at the very top of the page.
- **Bad:** the brand's color, whatever stands under it.
- **Caught by:** `test/phone.test.ts`. Today this is a known gap: `bar-color`. In the app on the Home Screen, R15 decides.

## E10. The keyboard fits the question

- **Why:** the right keyboard saves a tap, and the word on its big key says what happens next.
- **Good:** `inputmode` for numbers (an iPhone's number keys have no big key), `enterkeyhint` for the word, `autocapitalize` for names and codes, and no spelling help on either.
- **Bad:** “return” on a field that searches.
- **Caught by:** `test/phone.test.ts`.

## E11. Letters keep their size when the phone turns

- **Why:** an iPhone on its side makes some letters larger by itself, and boxes that fitted don't.
- **Good:** `-webkit-text-size-adjust: 100%` on `html`. People can still make letters larger themselves.
- **Bad:** finding out on somebody's phone.
- **Caught by:** `test/phone.test.ts`. Today this is a known gap: `turned-letters`.

## E12. Only a phone can say it's right

- **Why:** a hover that sticks, a slow tap, the bars, the zoom, the notch and the keyboard don't happen in a desktop browser.
- **Good:** the pull request says what was tried on a phone, and what still has to be.
- **Bad:** “fixed”, after a look in a narrow window.
- **Caught by:** nobody but you.
