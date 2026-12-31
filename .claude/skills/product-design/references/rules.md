# Knut's design rules

These hold for every screen. Each one comes from something Knut said about this app, quoted as written. **Why** is Knut's own reason. Where Knut gave none, it says so, and nobody fills one in. Borrowed rules have an E, stand in other files, and give way to these. **Caught by** is what fails when the rule is broken.

## R1. Nothing is cut off

- **Applies to:** every word, answer and button, at every size and with larger letters.
- **Said:** “Also seem that some of the answer options are hidden. We shouldn't really have mistakes like this.” (Dec 28, 2026)
- **Why:** no reason given beyond that it's a mistake we shouldn't have.
- **Good:** a slot grows with its text, and the walk opens the new panel in the same change.
- **Bad:** a fixed height that only the app on the Home Screen has. It once hid the last answers, and an ordinary window never showed it.
- **Caught by:** `game/walk.js` and `game/layout-check.js`, on every pull request.

## R2. What you need fits, and what goes on says so

- **Applies to:** every screen that can be higher than the window.
- **Said:** “we have scroll states where there is content below the fold, but it's not obvious, maybe we hould try to avoid this pattern?” (Dec 29, 2026)
- **Why:** it isn't obvious that there is more.
- **Good:** what you have to see or press fits without scrolling. Two things that don't fit together become two steps, as after a sail: what you got, then the quick question, then how it went. A long list says “More below” until its end.
- **Bad:** a reason under an answer that appears below the edge.
- **Caught by:** `game/walk.js` (`honest` and `inView`).

## R3. What there is to do stands in the open

- **Applies to:** the first screen above all, and any choice.
- **Said:** “i think we took the progressive disclosure a bit too far - the first screen needs to be clear and easy for a newcomer to orient, but we don’t literally need to hide everything” (Dec 30, 2026). The other end of it: “It's a bit crowded now.” (Dec 28, 2026) and “Looks a bit crammed?” (Dec 31, 2026)
- **Why:** a newcomer has to find their way.
- **Good:** fold away only what is long and seldom needed: the full list of ideas, the explanations, the tide by the hour. One clear place to start comes from one main button and a line that says so.
- **Bad:** “Show me everything”. It hid the rest, and left people wondering what the app holds.
- **Caught by:** nobody but you. Look at the first screen as someone who has never seen it.

## R4. A screen fills the window, narrow and wide

- **Applies to:** everything that isn't the page or the water.
- **Said:** “i wonder if we should figure out something else than all of these modals? they're not a great pattern on hand held eitehr” and “yes to full screen - have a resposnive system that works on narrow and wide screens” (Dec 29, 2026)
- **Why:** a box over the page is not a great pattern on a phone in the hand.
- **Good:** something new is a screen in the frame, a step, or part of the page you're on. Pause is a sheet over the water, because you stop for a moment and the boat waits behind it. “Sign out here?” and “Delete for good?” are the phone's own question: rare, and they should stop you.
- **Bad:** a box floating over the page: a small window on a small screen, with two things to scroll and a way out in the corner.
- **Caught by:** `test/screens.test.ts`: every dialog uses the frame, and none has a layout of its own.

## R5. Few keys

- **Applies to:** every new button and control.
- **Said:** “dont need hotkeys for EVERYTHING tbh - it's a bit overdone now” (Dec 28, 2026). This replaced an earlier wish for a key for every action. And: “also, no keyboard shortcut for both jib and main” (Dec 28, 2026). We read that as: there is none, and there should be.
- **Why:** a key for everything is overdone.
- **Good:** keys for sailing: steer, trim the main, trim the jib, both sheets with Shift, “Ready about?”, reef, look to the side, pause and the view. Besides those there's Enter for the main button, Esc for the way back, digits for the answers in a quiz, and `?` for the list. `game/keys.js` has all of them.
- **Bad:** a letter for a button you'd never press while you sail. Tab and Enter reach it.
- **Shown:** on a computer each key stands beside its control: A and D at the ends of the tiller's arc, Q and E at the edges of the 3D water. Never on a phone, and gone once you've used it in four sails. A key does its job before anything is counted, and no field or screen left behind may take it.
- **Caught by:** `test/keys.test.ts`, and the Keys part of `game/walk.js`.

## R6. Written for anyone

- **Applies to:** every word on a screen, in a reminder and in what Claude reads.
- **Said:** “we need to rethink that anyways if we are making this for everyone” (Dec 28, 2026), and about a place that only fitted one crew: “do we need to take these assumptions out too?” (Dec 29, 2026)
- **Why:** the app is for everyone.
- **Good:** “Good places to sail”. Names and the number of people come from the log. The one name on the page is who made it, in the footer: “the footer also need to credit me with links” (Knut, Dec 30, 2026). The page “How this was built” says it too.
- **Bad:** any other name, a school, class, trip, home town or number of people written into the app.
- **Caught by:** `test/screens.test.ts`, which looks for the words we once had. A new kind of assumption is yours to spot.

## R7. A question or a button says what it's about

- **Applies to:** every label, and above all what Brack asks.
- **Said:** “what is the "ready abut? button about?” (Dec 28, 2026) and “I didn't quite understand what the question from the pelican was first tbh” (Dec 29, 2026)
- **Why:** Knut didn't understand it at first.
- **Good:** a question from Brack says what it asks for and why, and its box has a label. A sailing word is explained the first time it's on a button.
- **Bad:** a grumble in place of the question. Brack grumbles around it.
- **Caught by:** nobody but you. Read the words without the picture.

## R8. The same thing doesn't come back

- **Applies to:** questions, jokes and tips.
- **Said:** “i keep getting the same small question” (Dec 29, 2026)
- **Why:** no reason given.
- **Good:** after a sail comes one question. Every question the app has comes round once before any comes back, on every course, between visits and offline. Only one you missed is back early, after three others (`game/ask.js`).
- **Bad:** a pick at random, or a list that starts over with each visit.
- **Caught by:** `test/ask.test.ts`.

## R9. Every control shows what it did

- **Applies to:** whatever changes the boat.
- **Said:** “i cant see any visual diff on the reef thing?” (Dec 28, 2026)
- **Why:** you can't see that it did anything.
- **Good:** the picture changes with the control: in 3D (`rigOf` in `deck.js`, drawn by `sailsFor` in `nalu/sails.js`), on the chart (`boatShape` in `chart.js`), in the control's own words, and in the sound where the real thing makes one. A reef lowers the mainsail over a few seconds, with the cloth gathered on the boom. A jib that stays cleated keeps its angle while the main goes out.
- **Bad:** a reef that only changes a number.
- **Caught by:** `test/drawn.test.ts` uses each control, and fails when either picture stays the same or when a lesson offers a control the test doesn't know.

## R10. One system, and everything lines up

- **Applies to:** every panel, box and small game.
- **Said:** “stuff is a bit all over the place. … Do you have a desig system that prevents errors like this ?” and “The text boxes are a bit unaligned” (Dec 28, 2026). Again: “we need to have a better systems for these small games too” (Dec 29, 2026)
- **Why:** a system is there to prevent these errors.
- **Good:** a panel fills its slot, so its edges are the bar's edges, or the edge beside the mainsheet. Sideways, the tip and the buttons share one center.
- **Bad:** a part that is narrower than its slot, or a game with a layout of its own.
- **Caught by:** `game/layout-check.js` and `test/screens.test.ts`.

## R11. One way in, and no leftovers

- **Applies to:** every choice, setting and list. When you add a way in, look for the old one.
- **Said:** “it's weird that in realistic mode we have split the sailing and the harbor thing - feels like it should be the same "mode" or at least entry? a lot of stuff in this game feels like it's artifacts from the iteration we have done tbh” (Dec 29, 2026)
- **Why:** a split that only comes from how we built it feels weird.
- **Good:** settings are one screen, opened from the page and from Pause, and a switch stands nowhere else. Pause itself has only the ways on: sail on, settings, help and back to the dock. A switch earns its place when people really differ on it. Ideas for off the screen are one part of the page.
- **Bad:** open water and harbors as two ways to sail, because they were built at different times.
- **Caught by:** nobody but you. In the pull request, name what the change replaces, and take it out.

## R12. The next step is plain

- **Applies to:** everything with more than one step: joining, starting, coming back.
- **Said:** “can we make it easier and more obvious how to create a profile and join crews?” (Dec 30, 2026)
- **Why:** it wasn't easy or obvious.
- **Good:** one line says where things stand, and one button does the next thing. Without a crew, the live race says what's missing and its main button leads there.
- **Bad:** a code explained as good for two different jobs.
- **Caught by:** `tools/phones.mjs` goes through the crew's steps. Whether they're plain is yours to judge.

## R13. Design for every state

- **Applies to:** everything that comes from a service, another phone or the device: old, failed, empty and loading as well as right.
- **Said:** “Wind etc doesn't work”, “And the current weather stuff doesn't work” (Dec 28, 2026) and “the weather service doesn’t seem to work ?” (Dec 30, 2026)
- **Why:** no reason given. Knut said it three times. The third time every outside service had failed since a move, and no test had noticed.
- **Good:** “The weather service didn’t answer. These numbers are a guess.”, with “Try again” beside it, and the lessons still open.
- **Bad:** wind from five hours ago under “right now”.
- **Caught by:** `bench/states.js` on every pull request, and `test/outside.test.ts` for the services themselves. How to do it: `states.md`.

## R14. The picture is sharp, true and never blank

- **Applies to:** the 3D view, the chart and every drawing.
- **Said:** “It's just very blurry 3d rendering”, “Not fine. Gone” (Dec 28, 2026), “there is a bug where the wind arrows start to stray” and “the boat is super heeled when docked” (Dec 29, 2026)
- **Why:** no reason given. Each one was a fault.
- **Good:** sharpness before speed, and if nothing was drawn, the chart comes back and says why.
- **Bad:** arrows that move by the clock, a lesson on an empty view, or a made-up shore.
- **Caught by:** `test/arrows.test.ts`, `test/harbor3d.test.ts` and `deck.blank()`. Sharpness takes eyes: `picture.md`.

## R15. It feels like an app on the phone

- **Applies to:** the top of the screen, and everything you press or hold.
- **Said:** “Still that fade in the top.” (Dec 28, 2026, the second time) and “sometimes text selection gets activiated on the controls etc.” (Dec 28, 2026)
- **Why:** no reason given.
- **Good:** `#lid`, a fixed, full-width, opaque box over 10 px tall, is the top thing on the page, and there is no `black-translucent` tag. iOS then paints a solid strip. Without them it blurs the top of a Home Screen app down to about 105 px. [Why, and how it was found](https://github.com/rexdotsh/ios-pwa-top-blur). Controls have `user-select: none`.
- **Bad:** anything fixed above `#lid`, or a new control outside the parts that can't be selected.
- **Caught by:** `test/design.test.ts` and `test/phone.test.ts`. The tag is read when the app is installed, so a copy from before that keeps the fade: there `--st` is 62 and `--air` keeps everything you read below it.

## R16. Lessons open in any order

- **Applies to:** lessons, and anything we might be tempted to lock.
- **Said:** “it should be possible to take all lessons from beginner to advanced when you want to” (Dec 28, 2026)
- **Why:** no reason given.
- **Good:** the next lesson is offered, and the whole list is one tap away.
- **Bad:** a lock, or “finish this first”.
- **Caught by:** `test/design.test.ts`: every lesson in the list can be pressed.

## R17. The 3D view shows, always

- **Applies to:** the first screen, every way to sail, and every sail.
- **Said:** “I always want the 3d view to show since it’s more appealing” and “Let the 3d fill the whole screen and then you can choose “start sailing” that take you down to the 4 modes and “start / join crew”” (Dec 31, 2026)
- **Why:** the sea is what makes somebody want to sail.
- **Good:** 3D opens by itself every time the app opens. Somebody new gets “Start sailing”, which leads to the four modes. Somebody who has sailed before, and not yet today, gets “Cast off”, straight out on today's course, with “Other ways to sail” right under it. While it loads, a still picture of it stands in (`game/still`). The chart is for whoever presses “Chart”, and only until the app is opened again. A phone that can't draw 3D keeps the still picture ashore, and a line there says that you sail on the chart.
- **Bad:** a phone that shows the chart for good after three short visits, and never says why. Or a welcome that brings up the days somebody missed.
- **Caught by:** `game/walk.js` (“The opening”).

## R18. What's new waits to be opened

- **Applies to:** `game/news.js`, and anything else that tells people about the app itself.
- **Said:** “we should add a “what’s new” thing too (but don’t let it get in the way of the onboarding/game play) and a “how this was built” page (link from the footer or something)” (Dec 31, 2026)
- **Why:** it mustn't get in the way of getting started or of the game.
- **Good:** one line on the page ashore for somebody who has sailed before. It opens the list, comes three times at most, and goes by itself. Someone new gets no line, only the link at the bottom. A change that somebody would notice brings its entry in the same pull request: at the top of `NEWS`, what you can do now, in a sailor's words, with the day it goes in.
- **Bad:** a pop-up, a dot on a button, a line on the opening, on the sheet or on the water, or an entry made from a commit's title.
- **Caught by:** `test/news.test.ts` and `game/walk.js`. A change without its entry is yours to spot.

## Said once

Remarks that may become a rule, with the date. The second time one comes up, it gets a number above.

- Nothing here yet.
