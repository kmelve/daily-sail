# How a screen is checked

## The walk

- Before every merge, walk through it all: `bench.html?walk=1&app=1` at each size, and once more with `&text=1.3`. GitHub does this on every pull request (`tools/walk.mjs`), and you can do it on a preview. `game/walk.js` opens every panel, answers every question wrongly and then rightly, reads every step and tip on the water, and fails when words or buttons are cut off, covered, lie on each other or can't be scrolled to and pressed. A new panel or question goes into the walk in the same change.
- Before you show anyone a preview, run `node tools/opens.mjs`, then open the preview at its own address on a phone-sized window and use what changed. The script sees that the game fills the page, as a preview and live, and that a newer version comes to a phone. GitHub runs it too.
- `app=1` matters. The app on the Home Screen has its own rules (`display-mode: standalone`), and an ordinary window never shows them. A fixed height there once hid the last answers.
- What the walk can't tell: Safari's own drawing, the real 3D, the iPhone keyboard, and whether it looks good. Those need a phone and eyes.

## The states

`/bench?states=1` on a preview opens the screens with a server that is slow, fails, has nothing to give or gave its answer hours ago, and reads what they say (`bench/states.js`). GitHub does it on every pull request, right after the walk. A known gap is listed and doesn't fail. Once it's fixed the check fails until it's off the list (`gaps.md`).

## Unkind data

`/bench?worst=1` on a preview opens the screens with the least kind data that's still real, at three sizes (`bench/worst.js`, `worst-data.md`). GitHub does this too, last of all.

## The layout check

`game/layout-check.js` steps through every sailing state and every sheet, closed and with everything open, using the longest texts, and measures the real boxes. It fails when panels overlap, edges don't line up, something leaves the screen, text is cut off or a button is under 44 px. With `?check` on the address it also opens the lesson book and every small game, and reads the rope's colors back from the canvas.

Only a real browser gives a true answer. A layout is called checked only after this ran in one, and after someone looked at every screen that changed. The check can't see ugly.

Every preview has `/bench`, which shows the app in frames of any size:
- `/bench?ls.who="knut"&check=1&scale=.22&s=320x548,375x553,390x664,402x874,430x932,667x330,740x360,852x340,768x1024,1024x700,1280x720,1680x950`
- `&st=62` adds an iPhone's clock area, `&theme=dark` the dark colors, and steps open any screen: see the top of `bench/bench.js`.

3D needs a real phone or computer. The cloud browser can't draw it. `&water=1` puts a flat stand-in on the same canvas, so loading, showing and falling back can still be tested. Do that for every change near `loadWater()`: once the canvas stayed hidden, and a lesson ran on an empty view.

How a change goes live is in `docs/how-it-runs.md`.
