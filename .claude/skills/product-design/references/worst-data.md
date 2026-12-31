# The least kind data that's still real

These rules are Emil Kowalski's, not Knut's: adapted from `break-ui` and its catalog (MIT, see `THIRD-PARTY.md`). Where one of them differs from `rules.md`, Knut's rule wins.

A screen is nearly always drawn with kind data: a short name, eleven knots, three harbors. Real people bring the rest. Data that's missing, late or old is `states.md`. This is about data that's there.

## E13. Real, never nonsense

- **Why:** nobody listens to “aaaaaaaa”. “That never happens” is a fair answer to it.
- **Good:** something a person could really bring, or the most that the server lets through. No limit anywhere is a finding too.
- **Bad:** five thousand letters in a name that can have 16.
- **Caught by:** nobody but you, when you pick the data.

## E14. Change the data, not the screen

- **Why:** a screen you've changed by hand proves nothing about the one people get.
- **Good:** the data comes in where the real data does. `bench/worst.js` plays the server and fills the phone's own memory.
- **Bad:** typing a long name into the page with the browser's tools.
- **Caught by:** `bench/worst.js`, which does it at three sizes and looks with the walk's eyes. GitHub runs it on every pull request, and `/bench?worst=1` on a preview does too.

## E15. None, one and very many

- **Why:** long text is the break everyone thinks of. The ones that get out are the count of exactly one, the empty list and the very short name.
- **Good:** “1 day”, “It’s only you in the crew so far.”, a year of sailing that still opens at once.
- **Bad:** “1 knots”.
- **Caught by:** `bench/worst.js` reads every word on the screen for it. `count` in `game/conditions.js` writes a whole number with its word.

## E16. What may be shortened, and what never

- **Why:** two things that are cut at the end can look the same.
- **Good:** let it wrap. Things with the same name show what tells them apart, like the land of a town or the way to a harbor. Emil Kowalski allows cutting the less important text. Here R1 wins: nothing is cut off.
- **Bad:** a number, a time or a distance that's shortened, ever.
- **Caught by:** `game/walk.js`, `bench/worst.js`.

## What to try

Pick the lines that fit what your screen shows, and put them into one set of data, not one at a time. Add what's new to `CASES` in `bench/worst.js`.

| What | Values | What they break |
| --- | --- | --- |
| A first name (one word or two, up to 16 letters) | `J`, `Đặng`, `王秀英`, `نور`, `O’Brien-Ó`, `Guðmundsdóttir`, `Mary Ann`, `dana` | the round letter on the button, marks above letters that get cut, words that run from right to left |
| A town | `Å`, `Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch`, six times `Springfield` | a line with nowhere to break, a list where the name says nothing |
| A harbor | twelve times `Marina`, a name of 48 letters | the same |
| Wind | 0, 1, 63 with gusts of 88 | “1 knots”, a course for no wind, a number wider than its box |
| Sight, distance, time | 1 mile, 0.2 miles, under a minute, over an hour | one said as many, a time without hours |
| A crew | one, two, eight | “and” in a list, a dot with nobody behind it |
| The log | empty, one lap, a year for eight people | the first day, how fast the page opens |
| A count that changes while you look | 9 to 10, 99 to 100 | numbers that jump: `font-variant-numeric: tabular-nums` |
| The phone | 320 px wide, letters at 130%, on its side, dark | everything above, at once |
