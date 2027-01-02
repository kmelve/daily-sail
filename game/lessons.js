// The course, from a first sail to the ship channel. Any lesson can be opened at any time.
// Each one adds a single new thing, and its steps come one at a time.
// Sailing facts were checked against the ASA 101 study notes and are in our own words.
import { norm, clamp, inIrons, bearingTo, putBoat, overGround, ROUND } from './sim.js'
import { at, CHANNEL_PX } from './geo.js'
import { seaFor } from './sea.js'
import { yard, bow } from './dock.js'
const rad = Math.PI / 180

/* Pieces that steps are made of */
const between = (lo, hi) => (b) => b.a >= lo && b.a <= hi
const trimmed = (b) => b.drive > 0.85 && b.luff < 0.15
const quiet = (b) => b.drive > 0.85 && b.luff < 0.15 && b.jibLuff < 0.15 && b.jibOver < 0.1
const twoTip = (b) => b.jibOver > 0.1 ? 'The jib is too tight. Let it out.' : b.jibLuff > 0.12 ? 'The jib flutters. Haul it in.' : b.luff > 0.12 ? 'The jib is right. Now haul in the main.' : b.over > 0.1 ? 'The jib is right. Let the main out.' : 'Both quiet. Hold it there.'
/* What to do with the tiller to get to the angle a step asks for, on the side you're on, and then with the sail. Towards the wind the
   tiller goes towards the boom, on both tacks. It's never pleased with the sail alone while the angle is wrong. m.aim remembers how close you've been. */
export function aim(b, lo, hi, m = {}, wheel = false) {
  if (inIrons(b) || b.freeing) return null
  const k = m.aim ??= {}, up = b.a > hi, off = up ? b.a - hi : lo - b.a, line = () => {
    if (off <= 0) return b.luff >= 0.15 ? 'That’s the angle. Now haul in until the front edge stops fluttering.' : b.drive <= 0.85 ? 'That’s the angle, but the sail is too tight. Let out a little.' : 'That’s it. Hold it there.'
    k.best = Math.min(k.best ?? off, off)
    const boom = b.side > 0 ? 'right' : 'left', away = b.side > 0 ? 'left' : 'right'
    const push = wheel ? `Turn ${up ? away : boom}, ${up ? 'towards' : 'away from'} the wind` : `Push the tiller ${up ? boom : away}, ${up ? 'towards' : 'away from'} the boom`
    if (b.pinch > 0.15 && !up) return `Too close to the wind. ${push}.`
    if (off > k.best + 4) return `That’s ${up ? 'away from' : 'towards'} the wind. ${push}.`
    if (off < 9 && k.was !== undefined && off < k.was) return `Nearly there. Let the ${wheel ? 'wheel' : 'tiller'} come back to the middle.`
    return `${push}, and ${up ? 'haul in' : 'let out'} as you turn.`
  }
  // A line stays long enough to be read, unless you turn the wrong way or get there.
  const now = line(), rush = /^(That’s|Too)/.test(now) && !(k.said ?? '').startsWith(now.slice(0, 12)), stay = b.t - k.at >= 0 && b.t - k.at < 1.4
  if (b.t !== k.seen) { k.was = k.seen === undefined ? undefined : k.off; k.off = off; k.seen = b.t }
  if (k.said && stay && !rush) return k.said
  if (now !== k.said) { k.said = now; k.at = b.t }
  return now
}
/** All it can say, for the test that measures the words on every screen. */
aim.says = [...new Set([false, true].flatMap((wheel) => [-1, 1].flatMap((side) => [
  { a: 120 }, { a: 120, best: 2 }, { a: 50 }, { a: 50, best: 2 }, { a: 40, pinch: 0.5 }, { a: 95, was: 9 }, { a: 80, luff: 0.5 }, { a: 80, drive: 0.5 }, { a: 80 },
].map(({ best, was, ...at }) => aim({ v: 4, t: 1, side, luff: 0, pinch: 0, drive: 1, wind: { from: 0 }, h: at.a, ...at }, 70, 90, { aim: { best, was, seen: was && 1 } }, wheel)))))]
const sail = (say, lo, hi, hold, more = {}) => ({ say, hold, angle: [lo, hi], ok: (b) => between(lo, hi)(b) && trimmed(b), ...more,
  tip: Object.assign((b, m, c, wheel) => more.tip?.(b, m, c) ?? aim(b, lo, hi, m, wheel), { says: aim.says }) })
const far = (b, p) => Math.hypot(p.x - b.x, p.z - b.z)
const round = (mark, say, more = {}) => ({ say, mark, ok: (b, m, c) => far(b, c.marks[mark]) < ROUND, ...more })
const tack = (say, more = {}) => ({ say, ok: (b, m) => b.tacks > m.tacks && b.a > 40 && b.a < 80, ...more })
const toMark = (b, m) => norm(bearingTo(b, m) - b.h)

const slam = (b, m) => b.crashes > m.crashes && 'The boom slammed across. Haul the sheet in before you turn.'
const jibe = (say) => ({ say, ok: (b, m) => b.jibes > m.jibes && b.a > 110 && b.a < 170, fail: slam,
  tip: (b) => b.limit > 34 ? 'Haul in more before the stern crosses the wind.' : b.a < 150 ? 'Bear away slowly, away from the wind.' : 'Keep turning, slowly. The wind is about to cross the stern.' })

// Comes back for another try once the boat has gone well past.
const missed = (p, room, say) => (b, m, c) => { const d = far(b, p(b, c)); m.near = Math.min(m.near, d); return d > m.near + room && m.near < 60 && say }

const reach = (b, p) => far(bow(b), p)
const bumped = (b, m) => (b.knocks ?? 0) > m.knocks && (b.hardest > 2 ? 'A hard hit, and that’s a repair. Slow down much earlier.' : 'That was a bump. Slower, and let the wind stop you.')

/* Other boats. They sail straight, so you can judge them. */
const meet = (b, me, other) => {
  putBoat(b, { x: 0, z: 0, v: 4.6, ...me })
  const s = other.when ?? 15, k = 0.514444 * 1.7
  const hit = [Math.sin(me.h * rad) * 4.6 * k * s, Math.cos(me.h * rad) * 4.6 * k * s]   // where you would meet
  b.others = [{ kind: 'sloop', ...other, x: hit[0] - Math.sin(other.h * rad) * other.v * k * s, z: hit[1] - Math.cos(other.h * rad) * other.v * k * s }]
}
const clearOf = (say) => ({
  ok: (b, m) => { const d = far(b, b.others[0]); m.near = Math.min(m.near, d); return m.t > 5 && d > m.near + 14 },
  fail: (b, m) => far(b, b.others[0]) < 20 && say,
})
const standOn = (turnTo) => ({
  each: (b, m) => { const o = b.others[0]; m.course ??= b.h; if (m.t > 6) o.h += clamp(norm(turnTo - o.h), -0.5, 0.5) },
  ok: (b, m) => { const d = far(b, b.others[0]); m.near = Math.min(m.near, d); return m.t > 8 && d > m.near + 10 },
  fail: (b, m) => Math.abs(norm(b.h - (m.course ?? b.h))) > 18 ? 'You had right of way. Hold your course, so the other boat can plan around you.' : far(b, b.others[0]) < 9 && 'Too close. Try once more.',
})

const LIMP = 'The jib hangs limp now, and that’s normal. The mainsail takes its wind.'
/* The lessons. needs: what helps to know first. shows: the controls on screen. */
const ALL = ['call', 'sheet']
export const GROUPS = ['First sail', 'Getting around', 'Good seamanship', 'In and out of the harbor', 'When it gets harder']
export const LESSONS = [
  { key: 'steer', group: 0, title: 'Just steer', shows: [], from: 247, helped: true, rests: ['sheet'], plain: true,
    idea: 'The tiller is the stick you steer with, and it works backwards. Push it right, and the bow, the front of the boat, goes left.',
    how: 'The crew has the sail until lesson 2.',
    marks: [[100, 62], [215, 22], [310, 85]], head: 88, learned: 'You can steer', aboard: 'Pick something on the shore and steer for it. Small, slow moves.',
    steps: [round(0, 'Steer to the orange mark.'), round(1, 'Now the next one, a little to the right.'), round(2, 'And the last one, back to the left.')] },

  { key: 'trim', group: 0, title: 'Trim the sail', shows: ['sheet'], plain: true,
    idea: 'To trim is to set the sail for the wind. You do it with the mainsheet, the rope that lets the sail out and hauls it in. Too loose and the front edge flutters. Too tight and it only looks right.',
    how: 'Let out until the front edge flutters, then haul in, which is to pull, until it just stops.',
    marks: [[125, 85], [245, 65], [320, -45]], head: 55, learned: 'You can trim', aboard: 'When in doubt, let it out.',
    steps: [round(0, 'Sail to the mark. Let out until the sail’s front edge flutters, then haul in until it stops.'), round(1, 'A little further from the wind now, so let out a little.'), round(2, 'Further still. Let out more.')] },

  { key: 'points', group: 0, title: 'Points of sail', shows: ['sheet'], needs: ['trim'],
    idea: 'Every angle to the wind has a name, and its own place for the sail. The closer to the wind, the tighter the sheet.',
    how: 'Turn towards the wind and you head up. Turn away from it and you bear away. Sail each angle for a few seconds.', head: 85, learned: 'You know your points of sail',
    aboard: 'Think of a clock with the wind at 12. Close-hauled is half past 1, a beam reach is 3, a run is 6.',
    steps: [
      sail('Sail with the wind straight onto your side. That’s a beam reach.', 80, 101, 4),
      sail('Head up, which is to turn towards the wind, until it comes from a little ahead of your side. That’s a close reach.', 56, 77, 4),
      sail('Now as close to the wind as you can sail, about 45° off it. That’s close-hauled.', 43, 54, 4),
      sail('Bear away, which is to turn away from the wind, until it comes from behind your side. That’s a broad reach.', 112, 158, 4),
      sail('Keep turning, until the wind is almost straight behind you. That’s a run.', 163, 179, 3, { tip: (b) => b.a >= 163 && trimmed(b) ? LIMP : null }),
    ] },

  { key: 'tack', group: 0, title: 'Tack', shows: ALL, needs: ['trim'],
    idea: 'You can’t sail straight at the wind, so you zigzag. To tack is to turn the bow through the wind, so the sail swaps sides.',
    how: '“Ready about?” warns the crew that you’re about to tack. They answer “Ready!”, and you say “Helm’s a-lee” as you turn: the tiller is over.',
    marks: [[0, 175]], head: 52, learned: 'You can tack', aboard: 'Never start the turn before you hear “Ready!”. The boom comes across at head height.',
    steps: [
      sail('Haul in, and sail as close to the wind as you can, about 45° off it. That’s close-hauled.', 42, 56, 3),
      { say: 'Tap “Ready about?”. That warns the crew.', ok: (b) => b.t < b.calledUntil },
      tack('Push the tiller towards the boom, the pole under the sail. Hold it until the sail fills on the other side.'),
      round(0, 'The mark is straight upwind. Zigzag up to it.'),
    ] },

  { key: 'irons', group: 1, title: 'Out of irons', shows: ['sheet'], needs: ['tack'],
    idea: 'Turn too slowly and the boat stops, pointing at the wind. Sailors call that being in irons. The rudder, the blade that steers, needs moving water, so steering does nothing.',
    how: 'Let the sail go, drift backwards, and let the wind push the bow aside.', head: 0, stopped: true, learned: 'You can get out of irons',
    aboard: 'Holding the jib out on one side by hand helps the bow swing.',
    steps: [
      { say: 'You’re stopped, facing the wind. Let the sheet right out.', ok: (b, m, c, i) => i.sheet > 0.8 },
      { say: 'Hold the tiller hard over to one side and drift back.', ok: (b) => b.a > 52, tip: () => 'Keep it there. The bow swings slowly at first.' },
      { say: 'Center the tiller, haul in slowly and get moving.', ok: (b) => b.v > 3 && b.drive > 0.7, tip: (b) => b.a < 46 ? 'Turn a little further from the wind first.' : null },
      { say: 'And once more. Come out on the other side this time.', start: (b, m) => { m.side = b.side; putBoat(b, { h: b.wind.from, v: 0 }) }, ok: (b, m) => b.side !== m.side && b.v > 3 && b.drive > 0.7,
        fail: (b, m) => b.a > 60 && b.side === m.side && 'That’s the same side again. Put the tiller the other way.', tip: () => null },
    ] },

  { key: 'groove', group: 1, title: 'Upwind in the groove', shows: ALL, needs: ['tack'],
    idea: 'To sail as close to the wind as you can is called close-hauled. The sail stays pulled in, and you steer by it. Too close to the wind and it flutters. Too far off and you lose ground.',
    how: 'Turn towards the wind until the front edge just shivers, then turn away a hair. That’s the groove.', marks: [[20, 235]], head: 58, learned: 'You found the groove',
    aboard: 'The telltales on the jib show it best. Steer so both stream back.',
    steps: [
      sail('As close to the wind as the sail stays quiet: close-hauled. Hold it for 8 seconds.', 43, 53, 8),
      tack('Tack.'),
      sail('Find that same angle on this side. Sailors call it the groove.', 43, 53, 8),
      round(0, 'Climb to the mark. Tack when it’s square off your side.'),
    ] },

  { key: 'run', group: 1, title: 'Sail downwind', shows: ['sheet'], needs: ['points'],
    idea: 'With the wind almost straight behind you, you’re on a run. The boat feels calm, but the sail is right out and a small slip can swing the boom across.',
    how: 'Turn away from the wind until the jib, the small sail in front, goes limp behind the mainsail. Then turn back a touch. Never let the wind get round behind the sail.', head: 120, learned: 'You can run safely',
    aboard: 'If the back edge of the mainsail starts to curl, head up at once.',
    steps: [
      sail('First a broad reach: the wind from behind your side, and the sheet well out.', 125, 155, 4),
      sail('Turn away until the wind is almost straight behind you: a run. Stay there for 7 seconds, and not past it.', 160, 176, 7, { fail: (b, m) => b.jibes > m.jibes && 'The wind got behind the sail and the boom came over. Head up sooner.', tip: (b) => b.a > 174 ? 'Careful. Head up a little, towards the wind.' : b.a >= 160 && trimmed(b) ? LIMP : null }),
      sail('Head up, towards the wind, to a broad reach again. In strong wind, sail this instead of a run.', 125, 155, 3),
    ] },

  { key: 'jibe', group: 1, title: 'Jibe under control', shows: ['sheet'], needs: ['run'],
    idea: 'A jibe turns the stern, the back of the boat, through the wind. The boom crosses fast, so you bring it in first.',
    how: 'Haul in. Say “Prepare to jibe”, then “Jibe-ho” as you turn slowly. Let the sheet run out on the new side.', head: 130, learned: 'You can jibe',
    aboard: 'In strong wind, tack round instead. It takes longer and nobody gets hurt.',
    steps: [
      sail('Sail with the wind from behind your side, a broad reach.', 122, 160, 3),
      { say: 'Haul in until the boom is close to the middle.', ok: (b) => b.limit < 32 && b.a > 110, hold: 0.5 },
      jibe('Turn the stern slowly through the wind.'),
      sail('Let the sheet out on the new side.', 118, 165, 2),
      jibe('Now jibe back, all by yourself: haul in, turn, let out.'),
    ] },

  { key: 'eye', group: 1, title: 'Trim by eye', shows: ALL, needs: ['groove'], blind: true, shifty: true,
    idea: 'No green mark and no advice on the sail this time. The wind shifts too, so check your trim often.',
    how: 'Every so often, ease until it flutters and haul in again.', marks: [[110, 140], [230, 30], [60, -40]], head: 50, learned: 'You trim by eye',
    aboard: 'Look at the sail, not at the sheet.',
    steps: [round(0, 'Sail round the marks. Watch the front edge of the sail.'), round(1, 'New angle, new trim.'), round(2, 'And home.')] },

  { key: 'both', group: 1, title: 'Trim two sails', shows: ['call', 'sheet', 'both'], needs: ['tack'],
    idea: 'The jib, the smaller sail in front, has its own sheet. Its wind flows on to the mainsail, so the two work together, and each one turns the boat its own way.',
    how: 'Tap “Main” or “Jib” above the sheet to pick the sail. Trim the jib first, then the mainsail.', head: 82, learned: 'You can trim two sails',
    aboard: 'The jib has a sheet on each side. In a tack one is let go and the other hauled in. To trim both here every day, turn it on in Settings.',
    steps: [
      { say: 'Beam reach. Trim the jib until it’s quiet, then the mainsail.', hold: 3, ok: (b) => b.a > 72 && b.a < 105 && quiet(b), tip: twoTip },
      { say: 'Let the jib right out and hold the course. Feel the bow pull up into the wind.', hold: 3, ok: (b) => b.jibLuff > 0.6 && b.a > 60 && b.a < 115, tip: (b) => b.jibLuff < 0.6 ? 'Pick “Jib” and let its sheet right out.' : 'Only the mainsail pulls now, and it turns you up.' },
      { say: 'Haul the jib in tight and leave the mainsail alone. Which sail flutters?', hold: 2, ok: (b) => b.choke > 0.2, tip: (b) => b.a < 74 ? 'Bear away to a beam reach first, wind square on your side.' : b.choke > 0.2 ? 'The mainsail. The jib sends its wind into it.' : 'All the way in.' },
      { say: 'Let the jib out until both sails are quiet.', hold: 3, ok: (b) => b.a > 60 && b.a < 115 && quiet(b), tip: twoTip },
      { say: 'Head up to close-hauled. Jib first, then the mainsail.', hold: 4, ok: (b) => b.a > 42 && b.a < 57 && quiet(b), tip: (b) => b.a > 57 ? 'Turn towards the wind, to about 45°.' : twoTip(b) },
    ] },

  { key: 'stop', group: 2, title: 'Slow down and stop', shows: ALL, needs: ['points'],
    idea: 'A boat has no brakes. On a close reach you can let the sail go, coast, and haul in for a little more if you fall short.',
    how: 'Come from downwind of the buoy, slower than you think.', marks: [[0, 0]], ring: 13, head: 66, learned: 'You can stop at a buoy',
    aboard: 'Too fast? Let the buoy go, smile, and come round again.',
    steps: [
      sail('Sail with the wind from a little ahead of your side, a close reach.', 54, 78, 3),
      { say: 'Let the sheet right out, keep your course, and see how far you coast.', start: (b, m) => { m.from = { x: b.x, z: b.z } }, ok: (b, m) => { b.coast = Math.round(far(b, m.from)); return Math.abs(b.v) < 1 }, tip: (b, m) => `Coasting: ${b.coast ?? 0} meters so far.` },
      { say: 'Haul in and get moving again.', ok: (b) => b.v > 3.2, tip: () => null },
      { say: 'Now stop with your bow at the orange buoy, under 1 knot.', mark: 0,
        start: (b, m, c) => { const h = b.wind.from + (b.twa > 0 ? -64 : 64); c.marks[0] = { x: b.x + 120 * Math.sin(h * rad), z: b.z + 120 * Math.cos(h * rad) } },
        ok: (b, m, c) => far(b, c.marks[0]) < 13 && Math.abs(b.v) < 1, fail: missed((b, c) => c.marks[0], 26, 'Past it. That happens on every real boat too. Here’s another go.'),
        tip: (b, m, c) => { const d = far(b, c.marks[0]); return d > 45 ? `${Math.round(d)} meters to go. Let the sheet out about 25 meters before the buoy.` : b.v > 2.2 ? 'Sheet right out now. Coast.' : d > 13 && b.v < 1.2 ? 'Falling short. Haul in for a moment.' : 'Nearly there. Steer for it.' } },
    ] },

  { key: 'rules', group: 2, title: 'Who gives way', shows: ALL, needs: ['tack'],
    idea: 'When two boats meet, one gives way early and clearly, and the other holds its course.',
    how: 'With the wind from your left you’re on port tack, and you give way to a boat that has it from the right. With the wind on the same side, the boat nearer to where it comes from gives way. Overtaking, you keep clear.', head: 80, learned: 'You know who gives way',
    aboard: 'If the other boat doesn’t move, get out of the way whatever the rule says.',
    steps: [
      { say: 'You’re on port tack, they’re on starboard. Give way: turn early and pass behind.', start: (b) => meet(b, { h: 78 }, { h: -62, v: 4.6 }), ...clearOf('Too close. You’re on port tack, so turn early and make it obvious.'), tip: () => 'Turn so you pass behind their stern.' },
      { say: 'Now you’re on starboard tack. Hold your course and let them turn.', ...standOn(100), start: (b) => meet(b, { h: -78 }, { h: 62, v: 4.6 }), tip: () => 'Steady as you go. They’ve seen you.' },
      { say: 'Same tack, and you’re the windward boat. Keep clear.', start: (b) => meet(b, { h: 100 }, { h: 64, v: 4.6 }), ...clearOf('Too close. The windward boat gives way.'), tip: () => 'Head up, or slow down and pass behind.' },
      { say: 'You’re catching a slower boat. Overtake without getting close.', start: (b) => { putBoat(b, { x: 0, z: 0, h: 88, v: 5 }); b.others = [{ kind: 'sloop', x: 70, z: 2, h: 88, v: 2.4 }] }, ok: (b, m) => b.x > b.others[0].x + 22, fail: (b) => far(b, b.others[0]) < 20 ? 'Too close. The overtaking boat keeps clear.' : (b.a < 30 || far(b, b.others[0]) > 190) && 'You lost them. Try again, a little closer.', tip: () => 'Give them at least two boat lengths.' },
    ] },

  { key: 'lights', group: 2, title: 'Lights at night', shows: ALL, needs: ['rules'], night: true,
    idea: 'From sunset to sunrise every boat shows lights, and the colors tell you which side of it you see. Red is its left side, green its right, white its stern.',
    how: 'Red means it moves to the left as you look at it, green to the right. Both colors at once, and it points at you. A white light above them means an engine.', head: 88, learned: 'You can read the lights',
    aboard: 'Leave night sailing for later. For now, read the lights from the shore after dark.',
    steps: [
      { say: 'One white light ahead and no colors. That’s a stern, so you’re catching up. Pass with room to spare.', start: (b) => { putBoat(b, { x: 0, z: 0, h: 88, v: 5 }); b.others = [{ kind: 'sloop', x: 70, z: 2, h: 88, v: 2.4 }] }, ok: (b, m) => b.x > b.others[0].x + 22, fail: (b) => far(b, b.others[0]) < 20 ? 'Too close. The overtaking boat keeps clear.' : (b.a < 30 || far(b, b.others[0]) > 190) && 'You lost them. Try again, a little closer.', tip: () => 'Give them at least two boat lengths.' },
      { say: 'A red light. You see their left side, so they’re crossing to the left. You’re on port tack: turn right, behind them.', start: (b) => meet(b, { h: 78 }, { h: -62, v: 4.6 }), ...clearOf('Too close. Red moves to the left, so turn right early and pass behind.'), tip: () => 'Turn right until you see their white stern light.' },
      { say: 'Red and green with white above: an engine boat, straight at you. It gives way, so hold your course.', ...standOn(-60), start: (b) => meet(b, { h: 78 }, { kind: 'motor', h: -102, v: 4.6 }), tip: (b) => Math.abs(norm(b.others[0].h + 102)) > 8 ? 'The green light is gone. They’ve turned, and you see only their left side.' : 'Both colors still show. Be ready to turn.' },
      { say: 'Two white lights, one higher, and a green one: a ship. Let it pass, then cross behind it.',
        start: (b) => { putBoat(b, { x: 0, z: 0, h: -52, v: 4.6 }); b.others = [{ kind: 'ship', x: -260, z: -40, h: 38, v: 9 }] },
        ok: (b, m) => ahead(b) < -115 && m.t > 5, fail: (b) => { const s = ahead(b), side = Math.abs(across(b)); return ((side < 26 && Math.abs(s) < 100) || (side < 80 && s > 0 && s < 260)) && 'Too close in front of a ship. It can’t stop or turn for you.' },
        tip: (b) => ahead(b) > 30 ? 'The lower white light is at its bow. Slow down until it has gone by.' : 'Wait for the white light on its stern.' },
    ] },

  { key: 'mob', group: 2, title: 'Man overboard', shows: ALL, needs: ['stop', 'tack'],
    idea: 'You sail away first, to get room to come back slowly. It feels wrong, and it works.',
    how: 'Beam reach away, tack, broad reach back, then a close reach to stop beside them. A figure eight, with no jibe.', head: 88, learned: 'You got them back',
    aboard: 'One person does nothing but point at them. Cold water takes your strength fast, so every minute counts.',
    steps: [
      sail('Sail along with the wind straight onto your side, a beam reach.', 78, 104, 3),
      { say: 'Man overboard! Shout, throw something that floats, and sail away on a beam reach.', start: (b) => { b.others = [{ kind: 'person', x: b.x - 4 * Math.sin(b.h * rad), z: b.z - 4 * Math.cos(b.h * rad), h: 0, v: 0, floats: true }] }, ok: (b) => far(b, b.others[0]) > 48, tip: () => 'Four to six boat lengths. Keep someone pointing at them.' },
      tack('Tack. A jibe would put the boom in play.', { fail: (b, m) => b.jibes > m.jibes && 'That was a jibe. Turn the other way, through the wind.' }),
      { say: 'Broad reach back, to a spot downwind of them.', ok: (b) => { const p = b.others[0], r = Math.abs(norm(bearingTo(b, p) - b.wind.from)); return b.z < p.z - 12 && r < 72 && far(b, p) < 95 }, tip: (b) => b.a < 100 ? 'Bear away. You need to get below them.' : 'Good. Wait until you can turn up towards them.',
        fail: (b) => far(b, b.others[0]) > 170 && 'That’s too far away. Back to the tack.' },
      { say: 'Head up to a close reach, let the sheet out, and stop beside them.', target: 0, ok: (b) => far(b, b.others[0]) < 12 && Math.abs(b.v) < 1.1, fail: missed((b) => b.others[0], 28, 'Too fast, or too far off. From downwind again.'),
        tip: (b) => { const d = far(b, b.others[0]); return b.v > 2.2 && d < 38 ? 'Let the sheet right out. Coast.' : d > 12 && b.v < 1.2 ? 'Falling short. Haul in for a moment.' : 'Aim just upwind of them.' } },
    ] },

  { key: 'hove', group: 2, title: 'Heave to', shows: ['call', 'sheet', 'jib'], needs: ['tack'],
    idea: 'This is the pause button. The jib pushes one way, the rudder the other, and the boat sits almost still.',
    how: 'Tack, but leave the jib sheet cleated. Then let the main out and hold the tiller to leeward, on the same side as the boom.', head: 52, learned: 'You can take a break at sea',
    aboard: 'Keep a lookout. You’re still under way, and boats still expect you to follow the rules.',
    steps: [
      sail('Sail close-hauled, about 45° off the wind.', 42, 56, 3),
      { say: 'Tap “Leave the jib”, so nobody lets it go in the tack.', ok: (b) => b.jib === 'held' },
      { say: 'Tack. The jib stays on the wrong side.', ok: (b) => b.backed, tip: (b) => b.jib !== 'held' ? 'Tap “Leave the jib” first.' : null },
      { say: 'Let the mainsheet right out.', ok: (b, m, c, i) => b.backed && i.sheet > 0.75, tip: () => 'The boat slows as the mainsail empties.' },
      { say: 'Push the tiller to the boom side and hold it there.', ok: (b) => b.hove && b.v < 2, hold: 6, tip: (b) => b.hove ? 'That’s it. Time for a sandwich.' : 'Tiller to leeward, all the way.' },
    ] },

  { key: 'moor', group: 3, title: 'Pick up a mooring', shows: ALL, needs: ['stop'], harbor: true,
    idea: 'A mooring is a buoy that stays put on heavy ground gear. You stop with your bow at it, and the crew has a few seconds to catch the line.',
    how: 'Come slowly on a close reach to a spot two or three boat lengths downwind of the buoy. Then let the sheet right out and turn straight into the wind.', marks: [[95, 42, 6], [95, 60, 5]], labels: ['Turn here', 'Mooring'], hook: 1, head: 66, learned: 'You can pick up a mooring',
    aboard: 'Take the jib down first, so the crew has room at the bow. They hold on to the forestay with one hand and use the boathook with the other.',
    steps: [
      { say: 'Come slowly to the spot downwind of the buoy.', mark: 0, ok: (b, m, c) => far(b, c.marks[0]) < 6 && b.v < 4.6, fail: missed((b, c) => c.marks[0], 24, 'Past it. Come again, a little slower.'), tip: (b, m, c) => { const d = far(b, c.marks[0]); return b.v > 4.4 && d < 40 ? 'Too fast. Let the sheet out.' : d > 12 && b.v < 1.5 ? 'Falling short. Haul in for a moment.' : `${Math.round(d)} meters. About 3 knots is right.` } },
      { say: 'Sheet right out, and turn straight into the wind. Stop with your bow at the buoy.', mark: 1, ok: (b, m, c) => reach(b, c.marks[1]) < 5 && Math.abs(b.v) < 1.2, hold: 0.4,
        fail: (b, m, c) => { const d = reach(b, c.marks[1]); m.near = Math.min(m.near, d); return d > m.near + 14 ? 'Missed it. Everybody does. Sail round and try again.' : m.t > 6 && d > 5 && b.v < -0.3 && b.a < 40 && 'You stopped short, and now you drift back. A little more speed next time.' },
        tip: (b, m, c) => b.a > 35 ? 'Into the wind now.' : b.v > 1.2 ? 'Let her coast. The wind stops you.' : 'Nearly there.' },
      { say: 'The crew has the line, and the bow swings into the wind by itself.', part: (b, m) => clamp(m.t / 4, 0, 1), start: (b, m, c) => { b.tied = { ...c.marks[1], long: 3 } }, ok: (b, m) => m.t > 4 },
      { say: 'Time to leave. Sheet out and tiller hard over to one side, and the crew lets go.', ok: (b, m, c, i) => i.sheet > 0.7 && Math.abs(i.tiller) > 0.7, hold: 0.8 },
      { say: 'You drift back and the bow swings. When the wind is on your side, center the tiller and haul in.', start: (b) => { b.tied = null }, ok: (b, m, c) => b.v > 3 && b.drive > 0.7 && far(b, c.marks[1]) > 20, tip: (b) => b.a < 50 ? 'Keep the tiller over until the wind is on your side.' : b.drive < 0.7 ? 'Haul in slowly.' : 'Sail clear of the buoy.' },
    ] },

  { key: 'dock', group: 3, title: 'Come alongside', shows: ALL, needs: ['moor'], harbor: true,
    idea: 'The best landing is one where the wind blows along the dock and you come from downwind. Then the wind is your brake.',
    how: 'Sail slowly on a close reach to a spot one boat length short of your berth. Sheet right out, turn into the wind, and coast along the dock.', marks: [[95.5, 33, 6], [97.2, 50, 6, [100, 50]]], labels: ['Turn here', 'Your berth'], head: 68, learned: 'You can land at a dock',
    walls: [{ kind: 'pontoon', line: [[100, 26], [100, 86]] }],
    aboard: 'If it doesn’t look right, haul in, sail away and come again. And keep every hand and foot out from between the boat and the dock.',
    steps: [
      { say: 'Jib down, fenders out. Come slowly to the spot below your berth.', mark: 0, ok: (b, m, c) => far(b, c.marks[0]) < 6 && b.v < 4.2, fail: (b, m, c) => bumped(b, m) || missed((b, c) => c.marks[0], 22, 'Past it. Come again, a little slower.')(b, m, c), tip: (b, m, c) => { const d = far(b, c.marks[0]); return b.v > 4 && d < 45 ? 'Too fast. Let the sheet out.' : d > 12 && b.v < 1.5 ? 'Falling short. Haul in for a moment.' : `${Math.round(d)} meters. A slow walk, about 3 knots.` } },
      { say: 'Sheet right out. Turn into the wind and coast along the dock until you stop.', mark: 1, ok: (b) => b.along > 0.5,
        fail: (b, m, c) => bumped(b, m) || (() => { const d = far(b, c.marks[1]); m.near = Math.min(m.near, d); return d > m.near + 16 ? 'Too far from the dock, or past it. Sail round and come again.' : m.t > 8 && b.v < -0.3 && !b.beside && b.a < 40 && 'You stopped before the dock. A little more speed next time.' })(), tip: (b) => b.a > 35 ? 'Into the wind now, along the dock.' : b.beside ? 'Alongside. Let her stop.' : b.v > 1.5 ? 'Coast.' : 'Steer gently towards the dock.' },
      { say: 'The crew steps ashore, and never jumps. The spring line goes on first, because it stops the boat.', part: (b, m) => clamp(m.t / 6, 0, 1), start: (b) => { b.tied = { fast: true, x: b.x, z: b.z, h: 0 } }, ok: (b, m) => m.t > 6 },
    ] },

  { key: 'leave', group: 3, title: 'Leave the dock', shows: ALL, needs: ['irons'], harbor: true,
    idea: 'With the wind blowing off the dock, it does the work. The boat hangs from its bow line, and drifts free when you let go.',
    how: 'Sheet right out, tiller hard over. Let go, drift back until the wind is on your side, then haul in slowly.', head: 0, stopped: true, learned: 'You can leave a dock',
    walls: [{ kind: 'pontoon', line: [[-34, 8.4], [34, 8.4]] }],
    aboard: 'Double the bow line: round the cleat ashore and back to the boat. Then you can let go from on board. If the wind pins you to the dock, move the boat first or use the engine.',
    steps: [
      { say: 'Sheet right out, and the tiller hard over. Then the crew lets go of the bow line.', start: (b) => { b.tied = { x: b.x, z: 7.2, long: 3.2 } }, ok: (b, m, c, i) => i.sheet > 0.7 && Math.abs(i.tiller) > 0.7, hold: 0.8, tip: () => 'The bow line is the last one on.' },
      { say: 'You drift back, so the tiller works the other way round. Hold it there until the wind is on your side.', start: (b) => { b.tied = null }, ok: (b) => b.a > 58, fail: bumped, tip: () => 'Slowly at first. Keep it there.' },
      { say: 'Center the tiller, haul in slowly, and sail clear of the dock.', ok: (b) => b.v > 3 && b.z < -14 && b.drive > 0.6, fail: bumped, tip: (b) => b.a < 48 ? 'Turn further from the wind.' : b.drive < 0.6 ? 'Haul in slowly.' : 'Away from the dock.' },
    ] },

  { key: 'harbor', group: 3, title: 'Into the harbor', shows: ALL, needs: ['dock', 'rules'], harbor: true,
    idea: 'In a harbor there’s little room and a lot going on. Slow down before the entrance, and keep clear of ferries.',
    how: 'Let the sheet out early. Wait until the way is free, go through the middle, and come alongside the guest dock.', marks: [[118, 0, 12, false], [184, 34, 8, [187, 34]]], labels: ['Entrance', 'Guest dock'], head: 96, learned: 'You can sail into a harbor',
    walls: [{ kind: 'rock', line: [[118, 24], [118, 96], [214, 100]] }, { kind: 'rock', line: [[118, -24], [118, -96], [214, -100]] }, { kind: 'quay', line: [[214, 100], [214, -100]] }, { kind: 'pontoon', line: [[187, 8], [187, 66]] }, { kind: 'light', color: 'red', line: [[118, -24]] }, { kind: 'light', color: 'green', line: [[118, 24]] }],
    aboard: 'Most crews take the sails down outside and go in with the engine. Know how to do both. Many harbors have a speed limit and a radio channel, so look them up first.',
    steps: [
      { say: 'A ferry is on its way out. Slow down, turn off its path, and let it go by.', start: (b) => { b.others = [{ kind: 'ferry', x: 245, z: 2, h: 270, v: 6 }] }, ok: (b) => b.others[0].x < b.x - 20, fail: (b, m) => bumped(b, m) || (Math.abs(b.others[0].x - b.x) < 24 && Math.abs(b.others[0].z - b.z) < 14 ? 'Much too close to a ferry. It can’t turn for you in here.' : b.x > 108 && 'Wait outside until the ferry is through.'),
        tip: (b) => b.x > 72 ? 'Close enough. Let the sheet right out.' : Math.abs(b.z - 2) < 26 ? 'Get off its line. Bear away a little.' : b.v > 3 ? 'Good place. Now slow down.' : 'Wait here. It comes past you.' },
      { say: 'The way is free. Go through the middle of the entrance, at less than 4 knots.', mark: 0, start: (b) => { b.others = [] }, ok: (b, m, c) => b.x > 118 && Math.abs(b.z) < 21, fail: (b, m) => bumped(b, m) || (b.x > 104 && b.v > 4.6 ? 'Too fast for a harbor. Let the sheet out before the entrance.' : b.x > 200 && 'Past it.'), tip: (b) => b.v > 4 ? 'Slower. Let the sheet out.' : b.v < 1.2 ? 'Haul in a little to keep her steering.' : 'Red on your right, green on your left. In Europe it’s the other way round.' },
      { say: 'Now the guest dock. Sheet right out, turn into the wind beside it, and stop.', mark: 1, ok: (b) => b.along > 0.5, fail: (b, m) => bumped(b, m) || (b.z < -60 && 'Lost in the harbor. Once more, from the entrance.') || (m.t > 45 && 'You drifted off. Once more, from the entrance.'), tip: (b, m, c) => { const d = far(b, c.marks[1]); return b.beside ? 'Alongside. Let her stop.' : d < 24 && b.a > 40 ? 'Into the wind now.' : b.v > 3.6 ? 'Slower.' : b.v < 1.2 && d > 20 ? 'Haul in for a moment.' : 'Come in from below it.' } },
    ] },

  { key: 'gusts', group: 4, title: 'Ease in the gusts', shows: ALL, needs: ['groove'], strong: true, wind: { speed: 11, puff: { first: 7, every: 13, length: 6, add: 8 } },
    idea: 'Twice the wind is four times the push. Past about 20° of heel the boat fights you and turns up into the wind.',
    how: 'When a puff hits, let the sheet out until the boat stands up. Haul in again as it passes.', head: 50, learned: 'You can handle a puff',
    aboard: 'Dark ripples coming at you are a puff. Call it: “Puff in five.”',
    steps: [
      sail('Sail close-hauled, and watch the heel: how far the boat leans over.', 42, 62, 3),
      { say: 'Take three puffs and keep the heel under 25°.', part: (b, m) => (m.good ?? 0) / 3,
        each: (b, m, c) => {
          const p = c.wind.puff, into = (b.t - p.first) % p.every
          if (b.t > p.first && into > 2.2 && into < p.length - 0.6) { m.in = true; m.sum = (m.sum ?? 0) + Math.abs(b.heel); m.n = (m.n ?? 0) + 1; if (b.a > 80) m.off = true }
          else if (m.in && into > p.length) { if (m.sum / m.n < 25 && !m.off) m.good = (m.good ?? 0) + 1; m.in = m.off = false; m.sum = m.n = 0 }
        },
        ok: (b, m) => (m.good ?? 0) >= 3, tip: (b, m, c) => { const p = c.wind.puff, into = (b.t - p.first) % p.every; return into > p.every - 2.5 ? 'Puff coming.' : into < p.length ? (Math.abs(b.heel) > 23 ? 'Ease! Let it out.' : 'Good. Hold it there.') : 'Haul in again.' } },
    ] },

  { key: 'reef', group: 4, title: 'Reef early', shows: ['call', 'sheet', 'reef'], needs: ['gusts'], strong: true, wind: { speed: 17, gust: 0.08 },
    idea: 'Too much sail makes the boat slower, not faster. A reef lowers the mainsail part way.',
    how: 'Take the power out first, then reef. The time to reef is when you first think of it.', marks: [[150, 130]], head: 58, learned: 'You know when to reef',
    aboard: 'Whitecaps mean it’s time. New sailors stay ashore above 15 knots.',
    steps: [
      { say: '17 knots of wind. Feel how hard this is to steer.', hold: 5, ok: (b) => b.a > 40 && b.a < 100 && b.drive > 0.4, tip: () => null },
      { say: 'Let the sheet out until the mainsail flaps, then haul the “Reef” line down.', ok: (b) => b.reef, tip: (b) => b.drive > 0.45 ? 'More. The sail has to be empty first.' : 'Now haul “Reef” down, or tap it.' },
      { say: 'Haul in. Same wind, and the boat stands up.', hold: 6, ok: (b) => Math.abs(b.heel) < 24 && b.v > 3.6 && b.a > 42 && b.a < 80 },
      round(0, 'Sail to the mark.'),
    ] },

  { key: 'current', group: 4, title: 'Sail across a current', shows: ALL, needs: ['points'], flow: [0, -1.5],
    idea: 'The water itself moves, and carries you with it. In this water it runs up to about 1.5 knots, and changes direction about four times a day.',
    how: 'Aim upstream of where you want to go, so the mark stays still against the land behind it.', marks: [[260, 0]], head: 90, learned: 'You can cross a current',
    aboard: 'Line the mark up with something behind it. If they slide apart, so do you.',
    steps: [
      { say: 'Point straight at the mark and don’t correct. Watch where you really go.', mark: 0, hold: 6, ok: (b, m, c) => Math.abs(toMark(b, c.marks[0])) < 12, tip: () => 'The dotted line is your real path.' },
      { say: 'Now aim upstream until the dotted line points at the mark.', mark: 0, hold: 5, ok: (b, m, c) => Math.abs(norm(overGround(b).h - bearingTo(b, c.marks[0]))) < 7 && b.v > 2, tip: (b, m, c) => norm(overGround(b).h - bearingTo(b, c.marks[0])) > 0 ? 'Turn left a little.' : 'Turn right a little.' },
      round(0, 'Keep that angle all the way in.'),
    ] },

  { key: 'channel', group: 4, title: 'Cross the ship channel', shows: ALL, needs: ['stop', 'rules'], from: 300, channel: true,
    idea: 'Ships in a narrow channel can’t turn or stop for you. Here a sailboat is the one that gives way.',
    how: 'Let the ship pass first. Then cross behind it, straight over, as quickly as you can.', learned: 'You crossed behind a ship',
    aboard: 'Look both ways, and again. A ship does a mile in about 6 minutes.',
    steps: [
      { say: 'Cross to the mark. Pass behind the ship, never in front.', mark: 0, target: 0,
        start: (b, m, c) => { b.others = [{ ...c.ship }] },
        ok: (b, m, c) => far(b, c.marks[0]) < ROUND, tip: (b, m, c) => { const s = ahead(b); return s > 30 ? 'Slow down or turn back until it has gone by.' : s > -110 ? 'Wait until the stern is past.' : 'Clear. Cross now, straight over.' },
        fail: (b, m, c) => { const o = b.others[0], s = ahead(b), side = Math.abs(across(b)); return ((side < 26 && Math.abs(s) < 100) || (side < 95 && s > 0 && s < 330)) && `Too close in front of a ship. ${o.v} knots, and it can’t stop or turn for you.` } },
    ] },

  { key: 'check', group: 4, title: 'Skipper’s check', shows: ALL, needs: ['groove', 'jibe', 'stop'], quiet: true, blind: true, shifty: true,
    idea: 'Everything together, without advice: upwind, a reach, a jibe, and a stop at the buoy.',
    how: 'No green mark and no coach. Say your calls out loud.', marks: [[15, 180], [150, 70], [-20, -55], [70, -20]], ring: 13, head: 55, learned: 'Skipper',
    aboard: 'Next stop: the real thing. Try every job on board, not only the tiller.',
    steps: [
      round(0, 'Upwind to the first mark.'), round(1, 'Reach to the second.'),
      round(2, 'Downwind to the third. You’ll need a jibe.', { fail: slam }),
      { say: 'Stop at the last buoy, under 1 knot.', mark: 3, ok: (b, m, c) => far(b, c.marks[3]) < 13 && Math.abs(b.v) < 1, fail: missed((b, c) => c.marks[3], 26, 'Past it. Come round again.') },
    ] },
]
// How far the ship still has to come before it passes you, and how far you are to its side. Metres.
function ahead(b) { const o = b.others[0], a = o.h * rad; return (b.x - o.x) * Math.sin(a) + (b.z - o.z) * Math.cos(a) }
function across(b) { const o = b.others[0], a = o.h * rad; return (b.x - o.x) * Math.cos(a) - (b.z - o.z) * Math.sin(a) }

export const lessonOf = (key) => key === 'controls' ? CONTROLS : LESSONS.find((l) => l.key === key)
/* A first look at the controls, before lesson 1: she sails by herself on calm water, and one control at a time lights up and waits for a try.
   It isn't a lesson: no number, no points and nothing in the log. lit: what lights up. mine: the controls that are yours in that step, and the
   crew has the rest. wheel: the same words for somebody who steers like a car. The app notes what you tried on the boat itself. */
const tried = (lit, mine, say, then, more = {}) => ({ lit, mine, say, then, hold: 2.4, ok: (b) => b.tried === lit, ...more })
export const CONTROLS = {
  key: 'controls', tour: true, plain: true, title: 'The controls', head: 80, helped: true, wind: { speed: 8, shift: 1, gust: 0 }, shows: ['call', 'sheet', 'reef', 'both'],
  idea: 'She sails by herself on calm water, and you try one control at a time.', how: 'It takes less than a minute.', learned: 'You’ve tried them all',
  steps: [
    tried('tiller', [], 'The crew sails her for now. Push the tiller to one side, and the bow goes to the other.', 'There she turns. Let go, and the crew steers on.', { wheel: 'The crew sails her for now. Turn the wheel, and the bow goes the same way.' }),
    tried('sheet', ['sheet'], 'The mainsheet lets the big sail out and hauls it in. Slide it up or down.', 'At the green mark the sail works best.'),
    tried('jib', ['sheet', 'both'], 'The small sail in front is the jib. It has a sheet of its own. Tap “Jib”.', 'The crew looks after the jib until you want it.'),
    tried('call', ['call'], 'Before you turn through the wind, you warn the crew. Tap “Ready about?”.', 'They answer “Ready!”, and then you turn.'),
    tried('reef', ['reef'], 'Too much wind? A reef makes the big sail smaller. Tap “Reef”.', 'A smaller sail, and she stands up straighter.'),
    tried('dial', [], 'This dial shows where the wind comes from. Tap it, and you see all your instruments.', 'Tap the dial again, and they fold away.'),
  ],
}
/** Somewhere to go while she sails by herself: back and forth across the wind, so she never gets anywhere near the shore. */
export const wander = (x, back) => ({ x: back ? -260 : 260, z: 0, back: back ? x > -200 : x > 200 })
export function makeLesson(key, spotFor) {
  const l = lessonOf(key), from = l.from ?? 247
  const course = {
    ...l, date: 'lesson', lesson: LESSONS.indexOf(l) + 1, goal: l.how, from, steps: l.steps,
    start: { x: 0, z: 0, h: l.head ?? 60, stopped: !!l.stopped }, marks: (l.marks ?? []).map(([x, z, r, show]) => r ? { x, z, r, show } : { x, z }),
    wind: { speed: 9, shift: l.shifty ? 7 : 2, gust: l.shifty ? 0.12 : 0.04, a: 1, b: 2, ...l.wind }, shifty: !!l.shifty, blind: !!l.blind, strong: !!l.strong,
  }
  if (l.flow) course.current = () => l.flow
  course.sea = seaFor(course.wind.speed, from, l.flow)
  course.spot = spotFor(key, from)
  if (l.hook !== undefined) course.hook = course.marks[l.hook]
  if (l.walls) { course.spot.walls = l.walls; course.yard = yard(l.walls) }
  if (l.channel) {
    // Straight across the channel where it bends towards Ferry Point, with a ship coming in.
    const [p, q] = CHANNEL_PX, a = course.spot.turn(at(p)), z = course.spot.turn(at(q))
    const d = Math.hypot(z[0] - a[0], z[1] - a[1]), u = [(z[0] - a[0]) / d, (z[1] - a[1]) / d], mid = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]
    const n = [u[1], -u[0]], side = Math.sign((0 - mid[0]) * n[0] + (0 - mid[1]) * n[1]) || 1, put = (k) => ({ x: mid[0] + n[0] * side * k, z: mid[1] + n[1] * side * k })
    const start = put(165), end = put(-165), h = Math.atan2(end.x - start.x, end.z - start.z) / rad
    course.start = { ...start, h, stopped: false }; course.marks = [end]
    course.ship = { kind: 'ship', x: mid[0] - u[0] * 330, z: mid[1] - u[1] * 330, h: Math.atan2(u[0], u[1]) / rad, v: 9 }
  }
  return course
}
