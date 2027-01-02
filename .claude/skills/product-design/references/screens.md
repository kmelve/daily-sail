# Screens: the grid, the frame and the first screen

## One grid

Everything on the water sits in `#hud`, a grid with named slots. A slot pushes its neighbours and never covers them. Only the open instruments lie over the free water, so that nothing moves when they open.

| Slot | Holds | When it's empty |
| --- | --- | --- |
| `bar` | leg, clock, speed, buttons | always there |
| `task` | what this step asks for, or in a live race how you stand to the other boat; sideways it stands inside the bar | takes no room |
| `gauges` | the instruments, when you open them: six numbers in a panel that hangs from the wind dial | takes no room, and the first lessons have none |
| `mini`, `dial` | bay map left, wind dial right | the water gets the room |
| `open` | free water, and the big word when you tack | grows to fill |
| `tip` | one line: a note from the app, or else the coach | takes no room |
| `call` / `acts` | Ready about?, reef, jib: two lines on their cleats, side by side (`water.md`) | takes no room |
| `tiller`, `sheet` | the two controls | the sheet leaves when the crew has it |

Upright, sideways and wide screens only change `grid-template-areas`. The parts stay the same. From 1000 px wide the controls stand in the two lower corners and only the tip lies between them, so the boat has nearly the whole height.

## Rules for the grid

1. Nothing in `#hud` gets `position: absolute` or a top, bottom, left or right. Only a drawing inside a control may, such as the knob on the tiller.
2. A slot shows one message at a time. A note replaces the coach.
3. The canvas never guesses the size of the instruments. It measures the free water (`measure()` in `app.js`) and keeps the boat in the middle of it.
4. Hide a part with `display: none`, together with its wrapper, so that no empty box keeps a place.
5. Words may wrap. A slot grows with its text and never has a fixed height, only a minimum.
6. Buttons are at least 44 by 44 px. Color never says it alone: a right or wrong answer stands there in words too, and Increase Contrast on the phone gets solid panels and no gray words.
7. A new part needs a slot in all three layouts and a state in `layout-check.js`.
8. The focus ring shows only for a keyboard (`html[data-keys]`). A dialog that opens after a tap draws none.
9. A canvas gets its colors from `colorsOf()` in `colors.js`. Safari hands a canvas `light-dark(…)` as it is written, and the canvas then paints black.
10. On an upright phone, a sheet is part of the page and never scrolls inside itself. The main button sticks to the bottom, above the safe area.

## How a screen shows what it has

- The start screen ends before the window does, so the next heading shows at the foot and says that the page goes on.
- The main button is always in view, at the bottom, in the same place on every screen.
- A long list may scroll (all lessons, badges, settings). Then “More below” stands at the bottom until you reach the end. `edges.js` puts it there, and nothing else may say so.
- What appears after a tap appears in sight. The reason under an answer scrolls into view by itself.
- The walk fails on content that is cut off with no sign of it, on a main button out of view, on an answer that appears out of sight, and on a framed screen that needs scrolling.

## The frame

Every small game, and every screen that isn't the page or the water, fills the window in one frame. Narrow and wide are the same parts in another order. No game and no screen has a layout of its own: `test/screens.test.ts` fails when one gets one. The rules are under "THE FRAME" in `style.css`, and `screens.js` opens and closes them.

| `data-frame` | For | Parts |
| --- | --- | --- |
| `task` | a small game | `.f-ask` the question, `.f-art` the picture, `.f-say` the answer in words, `.f-keys` what you press |
| `form` | something to type | the same without a picture |
| `page` | a list you browse | `.two`, with `.lead` what it is and what you do, `.rest` the list, `.fine` the small print |

| Room | Task | Page |
| --- | --- | --- |
| Narrow: upright phones and tablets, narrow windows | one column: question, picture, words, then the answers and the main button at the bottom | one column: lead, list, small print |
| Wide: from 800 px, wider than high | the picture on the large side, the question and the answers beside it. Without a picture the question takes the large side | lead on the left, the list on the large side |
| Low: a phone on its side, up to 560 px high | the same two sides, tighter. Answers you didn't pick make room for the reason | the same two sides |

Sizes: 16 px at the sides, at most 1180 px of content. The large side is 1.35 times the small one, with a gap of 20 to 72 px. The main button is 54 px high, 46 px on a low phone, and nothing you press is less than 44 px. The question is 25 to 34 px narrow, 23 to 40 px wide, 20 to 28 px low. The picture takes all the room that's left, and upright never less than 22% of the height, or a third with four pictures. The words always get the room they need. On an upright phone up to 660 px high, the reason takes the question's place once you've answered.

- On top: how far along you are, and one way out, the cross. Esc and the phone's Back do the same, and close only the screen on top.
- A task and a form show all of themselves at once. A page scrolls, with "More below" until the end.
- A form stays near the top, because the keyboard covers the bottom.
- A right or wrong answer colors its first word only. The explanation is plain text.
- What you tapped and what the thing is are two sentences: “That's the boom. The mainsail is lit up now.”
- A part is easy to hit at any size. A finger covers 22 px each way, and where two parts meet, the smaller one wins.
- A picture is drawn for the room it has, and again when the phone turns round.

## Tokens

Set on `#stage`: space `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16; corners `--r2` 14, `--r3` 20; text `--t1` 13, `--t2` 15, `--t3` 17; `--tap` 44; `--dialsize`, `--ctl`, `--rope` for the instruments; `--glass`, `--edge`, `--text`, `--dim` for the panel style. Colours for wind, marks and good trim are on `:root`.

Every panel uses the one glass style: `--glass`, a 1 px `--edge` line and the same blur. No coloured side borders.

## The start screen

- It opens on the sea: the 3D view fills the window, under the browser's bars too, with the name, one line on what this is, and two buttons, “Start sailing” and “Start or join a crew” (“Your crew” once you're in one). The words stand at the foot, in white on a shade that is only at the foot. Never a fade at the top.
- Somebody who comes back gets the same sea with their name, their days in a row from two and up, and the name of today's course (`renderHail()` in `game/app.js`). “Cast off” sails it at once, and under it “Other ways to sail” and the crew share a row. Once today's course is sailed, or with a dare in the link, the opening is the one everybody gets. It never mentions days that were missed.
- “Start sailing” leads down to the ways to sail. On an upright phone the sheet slides up over the sea, by the button or by hand, and a strip of sea with the whole boat stays on top (`--pic`). On a wide screen, or sideways, the card takes the place of the words. `rise()` and `toSheet()` in `game/app.js` do both.
- The opening comes once, when the app opens. Back from a sail, after picking a lesson, a place or a day, or with a dare in the link, you're at the sheet. Someone at the start of a live race shows on the opening too.
- On the sheet: the four ways to sail, two by two on a phone, one headline, and one main button that stays in reach. “All lessons” stands beside the lesson's number. Below the sheet is what else there is to do.
- The very first time, the ways to sail say in a few words what they are, and a line says to start with lesson 1. The page below shows as it does for everybody. Points come after the first sail.
- The water is the 3D view for every way to sail, Realistic too. The boat shows whole, from the top of the mast to the wake, in whatever room the words and the sheet leave: `measure()` in `game/app.js` and `fromShore` in `game/deck.js`.
- Realistic says wind, gusts and waves in three big numbers. Its map, north up, with one bold arrow for the wind and small ones for the current, is under “Map, tide and another hour”, with the tide through the day. You pick the hour on the curve, with a finger, the arrow keys or VoiceOver. `game/start.js` draws both.
- Realistic is one way in: “Where to?” is a short, medium or long way round, or a harbor. Whatever you pick, the button says “Cast off”.
- The question “Would you go out in this?” comes right before the button. The sentences and the buttons for the wind are under “Map, tide and another hour”, unless the wind is a guess.
- “Not for navigation” and where the wind comes from are always in sight.
- Signing in has a screen of its own.
- The bottom of the page is the way to everything that isn't sailing: three groups, the game, about it, and who made it. A way in that stands there doesn't stand a second time in the page above. What's only looked up, such as the version, stays under them in smaller letters.
