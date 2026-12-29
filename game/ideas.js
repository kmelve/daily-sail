// What to do off the screen, and one question after each sail.
// Sailing facts here were checked against the ASA 101 study notes.

export const KINDS = { rope: 'Rope', wind: 'Out and about', crew: 'Together' }

// road: works with a phone, a pocket and no internet. home: needs the kitchen or the Bay.
// one: how it goes when you sail alone. The ones under “Together” need somebody else.
export const ideasFor = (alone, road) => IDEAS.filter((i) => (!road || i.road) && !(alone && i.kind === 'crew')).map((i) => alone && i.one ? { ...i, ...i.one } : i)
export const IDEAS = [
  { id: 'bowline', kind: 'rope', name: 'Bowline, best of three', min: 3, road: true,
    how: 'Make a small loop with the working end on top. Come up through it, round behind the long part, and back down. Pull both sides tight. Race each other. The winner ties the next one eyes closed.',
    one: { how: 'Make a small loop with the working end on top. Come up through it, round behind the long part, and back down. Pull both sides tight. Time three of them, and tie the last one eyes closed.' } },
  { id: 'eight', kind: 'rope', name: 'Figure eight before the kettle boils', min: 2, road: true,
    how: 'Loop, round the long part, back through the loop. Leave a hand’s width of tail, about 6 inches. This is the stopper that keeps a sheet from running out of its block. See how many you both tie before the click.',
    one: { how: 'Loop, round the long part, back through the loop. Leave a hand’s width of tail, about 6 inches. This is the stopper that keeps a sheet from running out of its block. See how many you tie before the click.' } },
  { id: 'halfhitch', kind: 'rope', name: 'Tie it under load', min: 4, road: true,
    how: 'One of you leans back on the line like a gust. The other takes a full turn round a chair leg or bed post, then ties two half hitches. If it holds when you both let go, swap.',
    one: { how: 'Take a full turn round a chair leg or bed post, then tie two half hitches. Now lean back on the line like a gust. If it holds, do it again with the line already pulling.' } },
  { id: 'cleat', kind: 'rope', name: 'Cleat it', min: 3, road: false,
    how: 'Screw a horn cleat to a piece of wood and leave it by the sofa. A full turn round the base, up and across the top, an X over the middle, then tuck the last turn under itself. Aim for five seconds.' },
  { id: 'reef', kind: 'rope', name: 'Square knot on real things', min: 2, road: true,
    how: 'Tie up a towel, a bag or a rolled jacket. Left over right, then right over left. If the two ends don’t lie flat beside their own long parts, it’s wrong.' },
  { id: 'windcall', kind: 'wind', name: 'Call the wind', min: 1, road: true,
    how: 'On any walk, stop. On three, both point to where the wind is coming from. Check with a flag, leaves or ripples. Any dog present gets a vote. Closest picks the next turn.',
    one: { how: 'On any walk, stop and point to where the wind is coming from. Then check with a flag, leaves or ripples, and with the back of your neck. Any dog present gets a vote.' } },
  { id: 'zigzag', kind: 'wind', name: 'Beat to the lamp post', min: 5, road: true,
    how: 'Pick something straight upwind. You may only walk at 45° to the wind, so zigzag there. Call “Ready about?”, wait for “Ready!”, then “Helm’s a-lee” at every turn.' },
  { id: 'bingo', kind: 'wind', name: 'Harbor bingo', min: 15, road: true,
    how: 'At any waterfront, find a sloop, a rolled-up jib, a horn cleat, a red mark, a green mark, and a boat on starboard tack. Its boom is out to port. First to four wins coffee.',
    one: { how: 'At any waterfront, find a sloop, a rolled-up jib, a horn cleat, a red mark, a green mark, and a boat on starboard tack. Its boom is out to port. Four of them earn you a coffee.' } },
  { id: 'gust', kind: 'wind', name: 'Spot the gust', min: 3, road: true,
    how: 'Watch the water. Dark ripples moving towards you are a gust. Say “puff in five” and count down. Whitecaps mean a fresh breeze.' },
  { id: 'kitchen', kind: 'crew', name: 'Kitchen tack', min: 5, road: true,
    how: 'Two chairs are the cockpit and a wooden spoon is the tiller. “Ready about?” “Ready!” “Helm’s a-lee!” Push the spoon towards the boom, duck, change sides, center it. Swap jobs and go faster.' },
  { id: 'giveway', kind: 'crew', name: 'Who gives way?', min: 5, road: true,
    how: 'Two spoons are boats and a fork is the wind. One of you sets up a meeting, the other calls it. Opposite tacks: port gives way. Same tack: the windward boat gives way. Overtaking: keep clear.' },
  { id: 'sloop', kind: 'crew', name: 'Sixty-second sloop', min: 4, road: true,
    how: 'One draws a sloop in a minute, on anything. The other names ten parts: mast, boom, mainsail, jib, forestay, backstay, shroud, mainsheet, jibsheet, rudder. Miss one and you draw next.' },
  { id: 'words', kind: 'crew', name: 'Boat words at dinner', min: 10, road: true,
    how: 'The window is the bow. No left, right, front or back until the plates are cleared. Port, starboard, forward, aft. Every slip costs a chore.' },
  { id: 'commentary', kind: 'crew', name: 'Call the race', min: 5, road: false,
    how: 'Put on any sailing race with the sound off. Take turns as the commentator and name each boat’s point of sail before it changes.' },
]

// bay: only for someone who sails on the Bay.
export const LONGER = [
  { name: 'One real sail while you travel', how: 'A two-hour sail with a skipper, wherever you are, keeps your hands in. Ask to steer, then to trim.' },
  { bay: true, name: 'A free sail in Berkeley', how: 'Cal Sailing Club takes people out for free on open-house days at Berkeley Marina, usually Sundays from 1 to 3 PM. No 2027 dates were up on December 28, 2026.', url: 'https://www.cal-sailing.org/activities/csc-open-house' },
  { bay: true, name: 'Rent a small keelboat on Lake Merritt', how: 'A goal for after a course. Oakland asks for a certificate, a test or a class first. Winter hours are Saturday and Sunday, weather permitting.', url: 'https://www.oaklandca.gov/Community/Parks-Facilities/Rent-a-Facility-or-Park/Boat-Rentals-at-Lake-Merritt' },
]

// Two for each drill. The first answer is the right one. The page shuffles them.
export const QUESTIONS = {
  steer: [
    ['You push the tiller to the right. Where does the bow go?', ['Left', 'Right', 'Nowhere'], 'The tiller goes one way and the bow the other.'],
    ['When does steering stop working?', ['When the boat stops', 'When the sail is full', 'In deep water'], 'The rudder needs water moving past it.'],
  ],
  points: [
    ['You bear away from a close reach to a broad reach. The sheet?', ['Let it out', 'Haul it in', 'Leave it'], 'Further from the wind, looser sheet.'],
    ['Which point of sail heels the boat most?', ['Close-hauled', 'A broad reach', 'A run'], 'Upwind, most of the push goes sideways.'],
  ],
  tack: [
    ['What does the helm call when the turn starts?', ['“Helm’s a-lee”', '“Ready about?”', '“Jibe-ho”'], '“Ready about?” asks. “Helm’s a-lee” says it’s happening.'],
    ['The crew hasn’t answered “Ready!”. What do you do?', ['Wait', 'Tack anyway', 'Jibe instead'], 'Someone may still have a hand in a line.'],
  ],
  run: [
    ['On a run, the back edge of the mainsail curls. What’s about to happen?', ['An accidental jibe', 'A tack', 'You’ll stop'], 'The wind has got behind the sail. Head up at once.'],
    ['Strong wind, and the mark is dead downwind. What’s safest?', ['Broad reaches', 'A dead run', 'Drifting'], 'A broad reach is steadier, and the boom stays where it is.'],
  ],
  both: [
    ['You can’t trim both sails at once. Which one first?', ['The jib', 'The mainsail', 'Either'], 'The jib’s wind flows on to the mainsail, so get the jib right first.'],
    ['The mainsail flutters though nobody touched its sheet. Why?', ['The jib is too tight', 'The jib is too loose', 'The tiller is off center'], 'A jib that’s hauled in too far sends its wind into the front of the mainsail.'],
  ],
  stop: [
    ['Why slow down on a close reach?', ['The sail can go completely slack, and fill again', 'It’s the fastest', 'The boom is right out'], 'Let go to slow, haul in for a little more.'],
    ['Which side of a buoy do you stop on?', ['Downwind of it', 'Upwind of it', 'Either'], 'Stop upwind and you’ll be blown onto it.'],
  ],
  lights: [
    ['You see one red light and nothing else. Which side of the boat is it?', ['Its left side, port', 'Its right side, starboard', 'Its stern'], 'Port is red. The boat is moving to your left.'],
    ['Two white lights, one higher, and red and green below. What is it?', ['A ship coming straight at you', 'A ship going away', 'Two sailboats side by side'], 'The white lights stand in line and both sides show. Get out of its way.'],
  ],
  moor: [
    ['You pick up a mooring. Which way does the bow point when you stop?', ['Straight into the wind', 'Away from the wind', 'Across the wind'], 'The wind stops you, and the boat hangs from the buoy that way afterwards.'],
    ['Nobody caught the mooring line in time. What now?', ['Sail round and try again', 'Jump in after it', 'Let the anchor go on top of it'], 'You’re only still for a few seconds. Going round again is what good sailors do.'],
  ],
  dock: [
    ['The boat comes in too hard. What do you put between it and the dock?', ['A fender', 'Your foot', 'Your hands'], 'Even a slow keelboat is stronger than you. A boat can be repaired.'],
    ['Which line stops the boat as you land?', ['The spring line', 'The bow line', 'The mainsheet'], 'It runs aft from the middle of the boat, and you ease it round a cleat until she stops.'],
  ],
  leave: [
    ['The wind blows off the dock. Which line do you let go last?', ['The bow line', 'The stern line', 'The spring line'], 'The boat hangs from it, bow into the wind, until you’re ready.'],
    ['The wind presses you against the dock. How do you leave under sail?', ['Move the boat first, or use the engine', 'Haul in hard', 'Wait for a wave'], 'With the wind onto the dock a sailing start ends badly, if it starts at all.'],
  ],
  harbor: [
    ['Your landing doesn’t look right. What do you do?', ['Sail back out and try again', 'Speed up', 'Close your eyes'], 'Giving up early is often the wisest thing you can do near a dock.'],
    ['A ferry comes out as you want to go in. What now?', ['Wait outside, well off its path', 'Hurry through first', 'Hold your course, you’re under sail'], 'In a narrow entrance the big one has nowhere else to go.'],
  ],
  mob: [
    ['Someone falls in. What does one person do, and nothing else?', ['Point at them and never look away', 'Steer', 'Find a towel'], 'A head in the water vanishes behind the first wave.'],
    ['Why sail away first?', ['To get room for a slow approach', 'To find help', 'To dry the sails'], 'Four to six boat lengths on a beam reach is about right.'],
  ],
  hove: [
    ['Hove to, which way is the tiller?', ['To leeward', 'To windward', 'In the middle'], 'The rudder turns the boat up, and the backed jib pushes it down.'],
    ['You’re hove to for lunch. Do you need a lookout?', ['Yes, you’re still under way', 'No, you’re parked', 'Only at night'], 'The rules still apply to you.'],
  ],
  gusts: [
    ['A puff hits. What first?', ['Ease the mainsheet', 'Haul it in', 'Bear away hard'], 'Spill the wind, then haul in again when it passes.'],
    ['20 knots pushes how much harder than 10?', ['4 times', 'Twice', 'The same'], 'It goes up with the square of the wind.'],
  ],
  reef: [
    ['What does a reef do?', ['Makes the mainsail smaller', 'Tightens the jib', 'Lifts the keel'], 'You lower the sail part way and tie it down.'],
    ['You see whitecaps all around. New to this, what do you do?', ['Head in', 'Add sail', 'Carry on'], 'Whitecaps mean a fresh breeze. That’s for later.'],
  ],
  current: [
    ['The mark slides left against the hill behind it. Where are you going?', ['To the right', 'To the left', 'Straight at it'], 'If they stay lined up, you’re on course.'],
    ['When is the current weakest?', ['At slack water', 'Halfway between tides', 'At noon'], 'Off Richmond that’s often an hour or more after high or low water.'],
  ],
  channel: [
    ['A ship is coming up the channel. Who gives way?', ['You do', 'The ship', 'Whoever is on port tack'], 'It can’t leave the deep water, stop or turn in time.'],
    ['What’s the best way across a channel?', ['Straight over, as quickly as you can', 'Diagonally', 'Along the middle'], 'Be in there for as short a time as you can.'],
  ],
  check: [
    ['You’ve tacked and want to go faster on a beam reach. What do you do?', ['Let the sheet out as you bear away', 'Haul in hard', 'Drop the jib'], 'Bear away, let out. Head up, haul in.'],
    ['In an emergency, tack or jibe?', ['Tack', 'Jibe', 'Whichever is quicker'], 'A tack keeps the boom under control.'],
  ],
  real: [
    ['Before you go, what do you check?', ['Wind, tide and the way home', 'Only the temperature', 'Nothing, you’ll see when you’re out'], 'Look the day before, in the morning, and at the dock.'],
    ['The wind blows against the current. What’s the water like?', ['Choppier', 'Flatter', 'The same'], 'The waves get short and steep.'],
  ],
  reach: [
    ['Your sail looks full. How do you find out if it’s trimmed right?', ['Ease until the front edge flutters, then haul in until it just stops', 'Haul in until it won’t move any more', 'Nothing to do, full means trimmed'], 'A full sail can still be too tight. Easing is the only way to be sure.'],
    ['The wind is square across the boat. Which point of sail is that?', ['Beam reach', 'Close-hauled', 'Run'], 'On the clock face, with the wind at 12, that’s 3 or 9 o’clock.'],
  ],
  beat: [
    ['About how close to the wind can a modern sailboat sail?', ['45°', '10°', '90°'], 'That leaves a no-sail zone of about 90°, half on each side of the wind.'],
    ['What has to be true just before you tack?', ['The boat has good speed', 'The sheet is let right out', 'The boat is on a run'], 'Momentum carries you through the no-sail zone. Too slow and you end up in irons.'],
  ],
  triangle: [
    ['You turn towards the wind. What do the sheets need?', ['Haul in', 'Let out', 'Nothing'], 'Head up, haul in. Bear away, let out.'],
    ['The wind comes over the starboard side. Which tack are you on?', ['Starboard tack', 'Port tack', 'Neither'], 'The tack is named for the side the wind is on. The boom is on the other side.'],
  ],
  irons: [
    ['Why does the tiller do nothing in irons?', ['The rudder needs water moving past it', 'The keel is in the way', 'The sail is too tight'], 'No speed, no steering. As you drift back, it starts to work again, the other way round.'],
    ['First move to get out of irons?', ['Let the mainsheet run free, tiller hard over', 'Haul the mainsheet in hard', 'Center the tiller and wait'], 'Drift back until the wind is on your side, then haul in and center the tiller.'],
  ],
  wager: [
    ['Two sailboats meet on opposite tacks. Who gives way?', ['The boat on port tack', 'The boat on starboard tack', 'The smaller boat'], 'Port gives way, early and clearly.'],
    ['Same tack, about to meet. Who gives way?', ['The windward boat', 'The leeward boat', 'The faster boat'], 'The windward boat keeps clear, usually by passing behind.'],
  ],
  jibe: [
    ['What makes a jibe safe?', ['Hauling the mainsheet in before the stern crosses the wind', 'Letting the mainsheet right out first', 'Turning as fast as you can'], 'Then the boom has only a short way to swing. Let it run out on the new side.'],
    ['What does the helm call before a jibe?', ['“Prepare to jibe!”, then “Jibe-ho!”', '“Ready about!”, then “Helm’s a-lee!”', '“Man overboard!”'], 'The crew answers “Ready” in between, heads down below the boom.'],
  ],
  eye: [
    ['Your sail is over-trimmed. What do you notice?', ['It looks full, but the boat is slow', 'The front edge flutters', 'The boom hits the shrouds'], 'When in doubt, let it out.'],
    ['Same wind, same speed. When does the wind feel strongest?', ['Sailing towards it', 'Sailing away from it', 'It always feels the same'], 'In 10 knots of wind at 4 knots of speed, you feel about 13 close-hauled and under 8 on a broad reach.'],
  ],
}

// Lessons that share a drill’s questions.
Object.assign(QUESTIONS, { trim: QUESTIONS.reach, groove: QUESTIONS.beat, rules: QUESTIONS.wager })
