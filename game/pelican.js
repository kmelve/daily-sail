// The pelican who watches you sail, from a piling. What it looks like, what it says, and when. No page code in here, so the
// tests can read every line. The rules for what it may say are in DESIGN.md.
import { count } from './conditions.js'
export const NAME = 'Brack'   // the one place to change it

// How the eye, the brow and the beak sit. lid: 0 open, 1 shut. mouth: the end of the line behind the bill.
export const MOODS = {
  unimpressed: { lid: 0.5, brow: 6, x: -1, y: 1, tilt: 0, mouth: 'q5 1 7 6' }, suspicious: { lid: 0.36, brow: 13, x: -3.6, y: 0, tilt: -5, low: 0.24, mouth: 'q5 1 7 6' },
  proud: { lid: 0.16, brow: -9, x: 0.5, y: -1.5, tilt: 5, mouth: 'q6 1 8-4' }, steady: { lid: 0.22, brow: -2, x: -1.5, y: 0, tilt: 0, mouth: 'h7' },
}
let made = 0
export function pelican(mood) {
  const m = MOODS[mood], id = `brack${made++}`
  return `<svg class="brack" viewBox="4 -6 120 158" aria-hidden="true"><g fill="none">
  <path d="M40 150V126H92V150" class="f-wood"/><path d="M36 126q30-9 60 0v7q-30-8-60 0Z" class="f-wood"/><path d="M52 140v10M66 139v11M80 140v10" style="stroke-width:2;opacity:.45"/>
  <path d="M60 126v-14M76 126v-14" class="s-mark" style="stroke-width:5"/><path d="M52 127h13M69 127h13" class="s-mark" style="stroke-width:5"/>
  <path d="M44 72C34 92 40 114 66 117C88 119 106 113 118 122C113 104 104 78 84 68C68 60 50 60 44 72Z" class="f-body"/>
  <path d="M60 82C60 100 76 110 98 111C94 98 84 82 74 78C66 75 60 77 60 82Z" class="f-wing" style="stroke-width:2.6"/><path d="M70 92q9 9 19 11M68 99q8 7 16 8" style="stroke-width:2;opacity:.5"/>
  <g class="head" transform="rotate(${m.tilt} 58 62)"><g class="nod">
   <path d="M46 84C36 76 37 58 46 48C43 34 52 22 66 23C80 24 87 35 83 47C80 58 72 62 73 78C70 90 54 92 46 84Z" class="f-head"/>
   <path d="M83 45C80 58 72 62 73 78C71 86 64 90 57 89C62 74 62 62 74 50Z" class="f-nape" style="stroke:none"/><path d="M83 45C80 58 72 62 73 78C70 90 54 92 46 84"/>
   <path d="M55 44C40 46 22 66 13 96C20 100 36 96 45 82C50 74 58 60 62 52Z" class="f-pouch"/>
   <path d="M60 41C44 40 24 58 11 92C10 97 14 99 17 95C28 74 42 60 62 53Z" class="f-bill"/>
   <path d="M59 53${m.mouth}" style="stroke-width:2.4"/>
   <circle cx="64" cy="39" r="8.5" class="f-white" style="stroke-width:2.6"/><circle cx="${64 + m.x}" cy="${39 + m.y + 1}" r="3.4" class="f-ink"/>
   <clipPath id="e${id}"><circle cx="64" cy="39" r="8.5"/></clipPath>
   <g clip-path="url(#e${id})"><rect x="50" y="${30.5 - 17}" width="28" height="${17 + 17 * m.lid}" class="f-head" style="stroke-width:2.6" transform="rotate(${-m.brow} 64 39)"/>${m.low ? `<rect x="50" y="${47.5 - 17 * m.low}" width="28" height="20" class="f-head" style="stroke-width:2.6"/>` : ''}</g>
   <circle class="blink f-head" cx="64" cy="39" r="8.5" style="stroke-width:2.6"/><circle cx="64" cy="39" r="8.5" style="stroke-width:2.6"/>
   <g transform="translate(1 -5) rotate(7 66 20)"><path d="M47 31C48 13 62 5 74 11C84 15 87 25 85 34C74 25 60 24 47 31Z" class="f-wind"/><path d="M45 33C58 23 75 24 87 36L85 28C74 18 58 17 46 26Z" class="f-cuff"/><circle cx="73" cy="8" r="5" class="f-cuff" style="stroke-width:2.6"/></g>
   <path d="M52 ${29.5 + m.brow * .3}Q63 ${26.5} 75 ${29.5 - m.brow * .3}" style="stroke-width:4.4"/>
  </g></g></g></svg>`
}

/* It talks back when you tap it. Tap it this many times in a row and the sea takes its side: the water turns red, and only looks so. The
   wind, the boats and the clock know nothing about it. As many taps again and it's blue. On the water the clock takes the pokes, when they
   come fast enough: a thumb in no hurry takes about a second between two. */
export const PATIENCE = 5, HASTE = 1500   // milliseconds between two pokes on the water
export const RED = { id: 'red', mood: 'suspicious', text: 'Stop poking. Now look what you did to the water.' }
export const TOLD = { id: 'told', mood: 'suspicious', text: 'I said don’t. Now look what you did to the water.' }
export const BLUE = { id: 'blue', mood: 'steady', text: 'There. Blue again. Keep your hands on the tiller.' }

/* Nobody finds that by themselves, so it gives the secret away by warning against it: after the third sail, and once more after the tenth.
   Then it leaves it at that. The clock drops a hint of its own, a red one, every so often from the second sail on. All of it stops for good
   once the sea has turned. */
export const WARNINGS = [
  { id: 'warn:0', mood: 'suspicious', after: 3, text: 'Whatever you do out there, don’t tap the clock five times.' },
  { id: 'warn:1', mood: 'suspicious', after: 10, text: 'You left the clock alone. Good. Five quick taps, and I’m not cleaning it up.' },
]
/** The warning for the end of this sail, if it's time for one. sails: how many you've finished, this one too. warned: how many warnings
    you've had. It waits for a sail where nothing went wrong, and a landing keeps the last word. */
export function warning({ sails = 0, warned = 0, found = false, lesson = false, port = false, against = false, mobs = 0, broaches = 0, crashes = 0 } = {}) {
  const next = WARNINGS[warned]
  return next && !found && !lesson && !port && !against && !mobs && !broaches && !crashes && sails >= next.after ? next : null
}
/** When a red drop falls from the clock, in seconds of the sail. None for somebody new, and none once the sea has turned. */
export const DRIP = { first: 20, waits: 12, again: 45, lasts: 3.4 }
export const drips = ({ sails = 0, found = false, lesson = false, against = false } = {}) => sails >= 1 && !found && !lesson && !against

/* What it says. Each line is about what happened in this sail, or about the wind, the fish and the gear. Never about who sailed,
   how long they were away, or how two people compare. {kn} is the wind. */
export const LINES = {
  // Someone went in the water. No jokes: only what helps.
  rescue: { mood: 'steady', say: ['Everyone’s back on board. That’s the part that counts.', 'You stopped beside them, upwind and slow. That’s how it’s done.', 'Back on board. A call before every turn gives everyone time to hold on.', 'Good recovery. On the real boat one person points at them the whole time.'] },
  broach: { mood: 'steady', say: ['She leaned too far and rounded up. Let the sheet out first, then steer.', 'That was more wind than the sail wanted. Let some of it go before she leans.', 'When she leans that far the rudder lets go. Ease the main and she comes back.', 'The wind won that one. Ease early, and it’s only noise.'] },
  crash: { mood: 'steady', say: ['The boom came over by itself. Haul the sheet in before you turn, and it comes over slowly.', 'That boom was moving fast. Sheet in, turn, then let it run out.', 'Say “Jibing” out loud and haul in first. Heads stay where they were.', 'Mind the boom. Center the mainsail before the stern crosses the wind.'] },
  aground: { mood: 'suspicious', say: ['I know that mud. Good worms, bad parking.', 'Herons stand there. That’s usually a hint about the depth.', 'The shore hasn’t moved in years. The tide has.', 'The bottom is closer than it looks from up here.', 'That bit is mine at low tide. I don’t share it with keels.', 'Soft mud, slow stop. The crabs have asked for a word.'] },
  touched: { mood: 'suspicious', say: ['I heard that from here. So did the paint.', 'Boats have a whole sea, and those two wanted the same bit.', 'One circle, paid in full. The other boat has stopped muttering.', 'Fiberglass on fiberglass. Not a sound anybody orders.', 'Look under the sail now and then. That’s where the other boats live.'] },
  silent: { mood: 'suspicious', say: ['Somebody has to say “Ready about?”. I’m a pelican. I’m not doing it.', 'The boat turned and nobody said a word. The winches were startled.', 'Two words, “Ready about?”, and the coffee stays in the cups.', 'A quiet tack. The jib sheet found out last.', 'Tacks work better with an announcement. So do fish deliveries.', 'I heard the boom before I heard the call. There was no call.'] },
  flutter: { mood: 'unimpressed', say: ['That sail flapped a lot. I flap for a living. It’s tiring.', 'The front edge fluttered. The anchovies took it for applause.', 'Haul in until the flutter stops. Then stop hauling. That’s the whole trick.', 'The mainsail was talking the whole way round. It wanted the sheet in.', 'All that flapping, and nothing took off.', 'The telltales were pointing everywhere except back.', 'A sail makes less noise when it’s working. So do gulls.'] },
  tight: { mood: 'unimpressed', say: ['That sheet was in so tight the sail forgot what wind is.', 'A full sail isn’t always a fast one. Ease until the edge flutters, then take a little back.', 'When in doubt, let it out. The rope won’t mind.', 'The sail looked lovely and pulled like a wet towel. Ease it.', 'Somebody hauled in as if there was a herring on the end.'] },
  slow: { mood: 'unimpressed', say: ['A jellyfish passed. It wasn’t in a hurry either.', 'The clock got bored and started counting buoys.', 'There’s a faster way round. It has fewer corners in it.', 'The tide turned while I was watching. Twice, I think.', 'I had time for a nap. The herring woke me.', 'Bear off a little and the boat speeds up. It’s nearly free.'] },
  light: { mood: 'unimpressed', say: ['{kn}. I’ve had more wind from a mussel.', 'Call that a breeze? The flag’s asleep.', '{kn}, and most of it was going somewhere else.', 'Barely any wind. I’d complain, but nothing would carry it.', 'The water’s so flat the fish can see me coming.'] },
  strong: { mood: 'suspicious', say: ['{kn}. My hat has filed a complaint.', 'The fish went downstairs. Sensible animals.', '{kn}, straight up the feathers.', 'White caps everywhere. None of them knitted.', 'In this much wind I sit down. Notice that I’m sitting.', 'That’s a proper blow. The pilings are humming.'] },
  current: { mood: 'suspicious', say: ['The water was going somewhere else. It didn’t ask.', 'Aim above the mark and let the current do the rest. It will anyway.', 'You point one way, the water goes another. That’s ferry business.', 'The current took a herring off me once. I haven’t forgotten.'] },
  night: { mood: 'suspicious', say: ['Lovely night. Can’t see a single fish.', 'Red to port, green to starboard, and dinner nowhere.', 'That buoy flashes all night. Nobody asked the neighbors.', 'It’s dark. The herring know it’s dark.', 'White light means a stern. Or the moon. The moon’s slower.'] },
  called: { mood: 'proud', say: ['Every tack called. They heard it at the fish market.', '“Ready about?”, every time. The cormorants are taking notes.', 'Called, answered, turned. Almost like a crew.'] },
  looked: { mood: 'proud', say: ['A look round, then the call. That’s the right way round.', 'You looked before you turned. Nobody was there. Now you know.', 'Checked behind the sail first. Every ferry thanks you.'] },
  trim: { mood: 'proud', say: ['Fine. That was good trim. I’m saying it once.', 'The sail didn’t flutter. I checked twice.', 'I had a speech ready about that sheet. Wasted.', 'The telltales streamed straight back. Don’t tell them I noticed.'] },
  shipshape: { mood: 'proud', say: ['Fast and tidy. I’m not smiling, that’s how the bill goes.', 'Shipshape. Let’s not make a thing of it.', 'Even the wind looked organized for a minute.', 'Hm. I’ve got nothing. That’s new.'] },
  // In a harbor the landing is what counts, and the last thing that happened.
  recovered: { mood: 'steady', say: ['The wind had you leaning out there. In here you’d never know.', 'A wild bit outside, a quiet landing. The dock only saw the second part.', 'She got away from you once on the way. Not at the dock, and that’s the one that costs.'] },
  bumped: { mood: 'suspicious', say: ['You’re in. The dock has made a note of how.', 'That’s a landing. The fender would like a day off.', 'Slower at the end. Docks are patient, and very hard.', 'I felt that from up here. Let the sheet go a little earlier.'] },
  helped: { mood: 'unimpressed', say: ['You’re in, with a hand from a friend. Everybody takes a tow once.', 'Lines ashore. How they got there is between you and the harbor.', 'Tied up at last. The berth never moved, it only looked that way.'] },
  docked: { mood: 'unimpressed', say: ['Two lines ashore and nobody jumped. Good.', 'Tied up. That’s my piling, by the way.', 'The dock is still there. So are you. That’s a landing.', 'Lines on, sails down. Now somebody can find the fish.', 'The kettle is the next thing to go on.', 'A slow landing is a dull landing. Dull is what you want.'] },
  lesson: { mood: 'unimpressed', say: ['Another lesson in the log. The wind has learned nothing.', 'One more thing the boat can’t surprise anyone with.', 'Good. Now the same, in the rain, with cold hands.', 'That one works on the real boat too. The real one has more splinters.', 'Lesson done. The fish still won’t come when called.', 'Buoy ticked. It didn’t feel a thing.', 'The rope has a name now. It’ll be a different rope tomorrow.', 'Learned in sun, needed in fog. That’s how it goes.'] },
  round: { mood: 'unimpressed', say: ['Round the marks and back. The anchovies are still missing.', 'The wind changed its mind out there. I counted.', 'I’ve been on this piling since breakfast. There was no breakfast.', 'Somebody painted the buoys orange. I wasn’t consulted.', 'Salt in everything. That’s what you get for a sea.', 'My last piling had a view of the fuel dock. I don’t talk about it.', 'The wind’s from the same old place. No imagination.', 'A fine lap. The lunch situation is unchanged.', 'The buoy stayed put. More than you can say for the herring.', 'Everything floated. I’d call that a result.', 'A sheet is a rope and a sheet isn’t a sail. Whoever named these was cold.', 'Seagulls have opinions about that course. Ignore them. I do.'] },
}
/** What this sail gave it to talk about, the most telling thing first. */
export function about({ lesson = false, mobs = 0, broaches = 0, crashes = 0, aground = 0, touched = 0, tacks = 0, called = 0, trim = 80, pennants = 1, t = 0, par = 0, kn = 10, flow = 0, night = false, tight = false, looked = 0, port = false, knocks = 0, tows = 0 } = {}) {
  if (mobs) return ['rescue']
  // A tidy landing in a harbor can follow a wild moment outside it. Then it's the landing that gets the last word.
  if (port && pennants >= 3 && (broaches || crashes)) return ['recovered']
  if (broaches) return ['broach']
  if (crashes) return ['crash']
  if (port) return [...tows ? ['helped'] : knocks ? ['bumped'] : aground ? ['aground'] : pennants >= 3 ? ['shipshape'] : [], ...kn >= 15 ? ['strong'] : [], ...night ? ['night'] : [], 'docked'].filter((k, i, all) => k !== 'docked' || !tows && !knocks || all.length === 1)
  const out = []
  if (touched) out.push('touched')
  if (aground) out.push('aground')
  if (lesson) return [...out, 'lesson']
  if (tacks >= 2 && called < tacks / 2) out.push('silent')
  if (trim < 60) out.push(tight ? 'tight' : 'flutter')
  if (pennants >= 3) out.push('shipshape')
  if (looked && looked >= tacks / 2) out.push('looked')
  if (trim >= 90) out.push('trim')
  if (tacks >= 3 && called >= tacks) out.push('called')
  if (par && t > par * 1.4) out.push('slow')
  if (kn >= 15) out.push('strong'); else if (kn <= 6) out.push('light')
  if (flow >= 0.6) out.push('current')
  if (night) out.push('night')
  return [...out, 'round']
}
const PROUD = Object.keys(LINES).filter((k) => LINES[k].mood === 'proud')
/** Picks a line. heard: the ones said lately, the newest last. It takes the first subject with something new to say, so nothing comes
    back quickly, and it's only proud when it hasn't been for a while: praise is rare. Safety always goes first. */
export function speak(facts, heard = [], random = Math.random) {
  const list = about(facts), lately = heard.slice(-4).some((h) => PROUD.includes(h.split(':')[0]))
  let topics = lately && list.length > 1 ? list.filter((k) => !PROUD.includes(k)) : list
  // Not always the top subject, or a night in a current would never come up.
  if (topics.length > 2 && LINES[topics[0]].mood !== 'steady' && random() < 0.4) topics = [...topics.slice(1), topics[0]]
  const fresh = topics.flatMap((k) => { const left = LINES[k].say.map((_, i) => `${k}:${i}`).filter((id) => !heard.includes(id)); return left.length ? [left] : [] })[0]
  const last = topics[0], ids = fresh ?? LINES[last].say.map((_, i) => `${last}:${i}`).sort((a, b) => heard.lastIndexOf(a) - heard.lastIndexOf(b)).slice(0, 1)
  const id = ids[Math.floor(random() * ids.length)], [k, i] = id.split(':')
  return { id, mood: LINES[k].mood, text: LINES[k].say[+i].replace('{kn}', count(Math.round(facts.kn ?? 10), 'knot')) }
}
export const KEEP = 60   // how many of the last lines a phone remembers
