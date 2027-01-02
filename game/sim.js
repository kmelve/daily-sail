// The sailing model. No page code in here, so it can be tested on its own.
// World: x is east, z is north, metres. Headings and wind directions are compass
// degrees. The wind blows from about north, the "12 o'clock" of the clock-face model.

import { seaFor, waveAt } from './sea.js'
import { touch, blown, tie } from './dock.js'
import { circleTip, share, turned } from './contact.js'

export const PACE = 1.7            // the world runs a little faster than real life
export const KN = 0.514444
export const ZONE = 45             // half of the no-sail zone, degrees
const FREE = 55                    // far enough round, out of irons, for the crew to haul in again
export const REEF = 0.25           // how much of the mainsail a reef takes away, from the foot up
export const EASED = 0.55          // what's left of the heel with a reef in
export const EMPTY = 0.45          // the mainsail comes down or goes up only with less wind in it than this
const REEFS = [13.5, 12]           // knots: from the first a reef helps, and below the second she wants all her sail again
export const CLEAR = 25            // from NEW_DAYS on, how far every mark stands from the start, metres
export const ROUND = 17            // how close counts as rounding a mark, metres
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const norm = (d) => ((((d + 180) % 360) + 360) % 360) - 180
const rad = Math.PI / 180

export function interp(table, x) {
  if (x <= table[0][0]) return table[0][1]
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i], [x0, y0] = table[i - 1]
    if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
  }
  return table.at(-1)[1]
}

// Speed in knots with perfect trim in 10 knots of wind, by angle to the wind.
const POLAR = [[0, -0.8], [30, -0.8], [36, 0], [41, 2.2], [45, 4.6], [60, 5.4], [90, 6.1], [115, 6], [135, 5.5], [160, 4.6], [180, 4.2]]
/** Speed with good trim at an angle to the wind, in this much wind. */
export const windSpeed = (a, kn) => Math.max(0, interp(POLAR, a)) * Math.min(1.25, (kn / 10) ** 0.55)
// Where the boom belongs, degrees off the centreline, by angle to the wind.
const BOOM = [[0, 6], [45, 8], [60, 18], [90, 42], [135, 68], [165, 82], [180, 85]]
export const idealBoom = (a) => interp(BOOM, a)

// The sheet runs from 0 (hauled in) to 1 (let right out).
export const boomLimit = (sheet) => 4 + 82 * sheet ** 1.25
export const sheetFor = (boom) => clamp((boom - 4) / 82, 0, 1) ** 0.8

export function pointOfSail(a) {
  if (a < 42) return 'No-sail zone'
  if (a < 55) return 'Close-hauled'
  if (a < 78) return 'Close reach'
  if (a < 102) return 'Beam reach'
  if (a < 162) return 'Broad reach'
  return 'Run'
}

// True wind plus the wind of your own motion. Knots and degrees off the bow.
export function apparent(wind, twa, v) {
  const x = wind * Math.sin(twa * rad), y = wind * Math.cos(twa * rad) + v
  return { speed: Math.hypot(x, y), angle: Math.atan2(x, y) / rad }
}

// The same date gives the same numbers on every device.
export function seeded(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export function weekday(date) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

// One drill for each day of the week. The layout moves a little with the date.
const DRILLS = [
  { key: 'eye', title: 'Trim by eye', goal: 'No green mark today. Let the sail out until the front edge flutters, then pull it in until that just stops.',
    lay: (f, r) => ({ at: [0, 0], head: 90 * f, marks: [[80 * f, 165 + 25 * r], [215 * f, 60], [40 * f, -40]] }) },
  { key: 'reach', title: 'Out and back', goal: 'Out and back, with the wind from the side: a reach. Pull the sail in just until the front edge stops fluttering.',
    lay: (f, r) => ({ at: [0, 0], head: 90 * f, marks: [[230 * f, 10 + 30 * r], [110 * f, -60 - 20 * r], [-20 * f, 5]] }) },
  { key: 'beat', title: 'The beat', goal: 'The first mark is straight into the wind, where no boat can sail. Zigzag up to it. Each turn is a tack.',
    lay: (f, r) => ({ at: [0, 0], head: 60 * f, marks: [[25 * (r - .5), 215 + 25 * r], [15 * f, 40]] }) },
  { key: 'triangle', title: 'The triangle', goal: 'One lap at every angle to the wind. Pull the sail in as you turn towards it, and let it out as you turn away.',
    lay: (f, r) => ({ at: [0, 0], head: 60 * f, marks: [[10 * f, 180 + 25 * r], [165 * f, 85], [10 * f, -15]] }) },
  { key: 'irons', title: 'Out of irons', goal: 'You start stopped, pointing at the wind: in irons. Let the sail out, steer hard to one side, drift back, then pull in.',
    lay: (f, r) => ({ at: [0, 0], head: 0, stopped: true, marks: [[160 * f, 10 + 25 * r], [60 * f, 150], [0, 5]] }) },
  { key: 'wager', title: 'The full lap', goal: 'Four marks instead of three, at every angle to the wind.', extra: true,
    lay: (f, r) => ({ at: [0, 0], head: 60 * f, marks: [[-15 * f, 195 + 20 * r], [140 * f, 95], [20 * f, -60], [0, 40]] }) },
  { key: 'jibe', title: 'Downhill jibes', goal: 'Zigzag away from the wind. Pull the sail in before each turn, then let it run out on the other side. That’s a jibe.',
    lay: (f, r) => ({ at: [0, 0], head: 130 * f, marks: [[125 * f, -110 - 20 * r], [-70 * f, -235], [90 * f, -365]] }) },
]

// Off Richmond the wind is most often from the west-southwest. From mid-November to
// early February northerlies are common too.
export function windFrom(date, random) {
  const day = date.slice(5), winter = day >= '11-17' || day < '02-09'
  return winter && random() < 0.37 ? Math.round(350 + 30 * random()) % 360 : Math.round(236 + 26 * random())
}

export function makeCourse(date) {
  const drill = DRILLS[weekday(date)], random = seeded(date)
  const flip = random() < 0.5 ? -1 : 1
  const { at, head, stopped = false, marks } = drill.lay(flip, random())
  const shifty = random() < 0.35
  if (drill.extra) random()   // one throw to spare, which gives a Friday its wind
  const course = {
    date, key: drill.key, title: drill.title, goal: drill.goal,
    start: { x: at[0], z: at[1], h: head, stopped },
    marks: marks.map(([x, z]) => ({ x, z })),
    wind: { speed: Math.round(8 + 5 * random()), shift: shifty ? 9 : 4, gust: shifty ? 0.16 : 0.08, a: random() * 6.28, b: random() * 6.28 },
    shifty, blind: drill.key === 'eye', from: windFrom(date, seeded(date + 'wind')),
  }
  if (date >= NEW_DAYS) vary(course)
  course.sea = seaFor(course.wind.speed, course.from, course.flow)
  return course
}

/* From this day on the wind and one twist come from the date too. Every day before it keeps the course it was sailed on, and so do links and saved
   laps, because they carry their date and nothing else. It never moves back: that would change a day people have sailed. */
export const NEW_DAYS = '2027-01-04'
// The first number is how often. Each line stands after the drill's own.
const TWISTS = [
  { key: 'plain', n: 3, say: '' },
  { key: 'shifty', n: 2, say: 'The wind keeps turning, so watch the dial.', on: (c) => { c.shifty = true; Object.assign(c.wind, { shift: 9, gust: 0.16 }) } },
  { key: 'puffs', n: 2, say: 'Every 20 seconds it blows harder. Let the sail out a little then.', on: (c, r) => { c.wind.puff = { first: 9 + 4 * r, every: 20, length: 6, add: Math.min(5, 19 - c.wind.speed) } } },
  { key: 'current', n: 2, say: 'A current carries you sideways. Aim to the side it comes from.', on: (c, r) => { const way = r < 0.5 ? -1 : 1, kn = Math.min(1.1, 0.1 * c.wind.speed); c.flow = [way * kn, 0]; c.current = () => c.flow } },
  { key: 'long', n: 2, say: 'The marks are further apart today.', not: 'wager', on: (c) => { for (const m of c.marks) { m.x = Math.round(m.x * 1.35); m.z = Math.round(m.z * 1.35) } } },
]
/** What the wind is like, for people who don't think in knots. */
export const airWord = (kn) => kn < 7 ? 'Light air' : kn < 11 ? 'An easy breeze' : kn < 14 ? 'A good breeze' : 'Fresh wind'
function vary(c) {
  const random = seeded(c.date + 'day'), kn = Math.round(5 + 13 * random()), can = TWISTS.filter((t) => t.not !== c.key), pick = random() * can.reduce((n, t) => n + t.n, 0), r = random()
  let at = 0; const twist = can.find((t) => pick < (at += t.n))
  c.shifty = false; Object.assign(c.wind, { speed: kn, shift: 4, gust: 0.08 }); twist.on?.(c, r)
  // In light air the marks come closer, so that the lap still takes a few minutes. In strong wind there's a reef to haul, and heel to mind.
  if (kn < 8) for (const m of c.marks) { m.x *= 0.8; m.z *= 0.8 }
  // You start clear of every mark, with room to get going. One dead ahead of a stopped boat goes to the side you don't sail off to.
  for (const m of c.marks) {
    const d = Math.hypot(m.x - c.start.x, m.z - c.start.z)
    if (d < 10) { m.x = c.start.x - 26 * Math.sign(c.marks[0].x); m.z = c.start.z - 8 } else if (d < CLEAR) { m.x = c.start.x + (m.x - c.start.x) * CLEAR / d; m.z = c.start.z + (m.z - c.start.z) * CLEAR / d }
  }
  const top = kn + (c.wind.puff?.add ?? 0); if (top > 12) c.strong = true; if (kn > 13) c.reefed = true
  c.twist = twist.key; if (twist.say) c.goal += ` ${twist.say}`
}

// Puffs, where a course has them: a rise, a few strong seconds, and calm again.
export function puffAt(course, t) {
  const p = course.wind.puff
  if (!p) return 0
  const n = Math.floor((t - p.first) / p.every), into = t - p.first - n * p.every
  return n < 0 || into > p.length ? 0 : Math.min(1, into / 1.2, (p.length - into) / 1.2)
}
export function windAt(course, t) {
  const w = course.wind
  return {
    from: w.shift * (0.7 * Math.sin(t / 7.3 + w.a) + 0.3 * Math.sin(t / 3.1 + w.b)),
    speed: w.speed * (1 + w.gust * (0.65 * Math.sin(t / 4.7 + w.b) + 0.35 * Math.sin(t / 1.9 + w.a))) + (w.puff?.add ?? 0) * puffAt(course, t),
  }
}

export function newBoat(course) {
  const { x, z, h, stopped } = course.start
  const boat = {
    t: 0, x, z, h, v: stopped ? 0 : 3, turn: 0, side: norm(0 - h) >= 0 ? -1 : 1, boom: 0,
    next: 0, done: false, events: [], calledUntil: -1, lastTurn: -9,
    trimmed: 0, sailed: 0, loose: 0, tight: 0, tacks: 0, called: 0, jibes: 0, crashes: 0,
    reef: false, reefing: 0, jib: 'free', stage: 0, others: [], drift: [0, 0], stream: [0, 0], heel: 0,
  }
  sense(boat, course, 0.4)
  boat.boom = boat.side * boat.swing
  if (course.steps) begin(boat, course)
  return boat
}

// How well one sail pulls when its sheet lets it out as far as limit.
function pull(a, ideal, limit) {
  const under = Math.max(0, limit - ideal - 3) / Math.max(14, Math.min(a, 125) - ideal)
  const over = Math.max(0, ideal - limit - 3) / 60
  const slack = a > 150 ? 0 : Math.min(1, under)          // a sail cannot luff on a run
  return { over, slack, drive: over > 0 ? 1 - 0.75 * Math.min(1, over) ** 0.8 : 1 - slack ** 1.3 }
}

// What the wind is doing to the sails right now. jib is null while the crew trims the jib, and then it follows the mainsail.
function sense(b, course, sheet, jib = null) {
  const wind = windAt(course, b.t)
  const twa = norm(wind.from - b.h), a = Math.abs(twa)
  const limit = boomLimit(sheet), ideal = idealBoom(a)
  // Past the angle of the wind a slack sail only streams like a flag.
  const swing = Math.min(limit, a, 86)
  let { over, slack, drive } = pull(a, ideal, limit)
  const pinch = clamp((ZONE - 1 - a) / 9, 0, 1)
  b.two = jib !== null
  if (b.two) {
    // Two sails, two sheets. A jib that's too tight sends its wind into the front of the mainsail, which then flutters
    // though nobody touched it. On a run the mainsail takes the jib's wind.
    const jibLimit = boomLimit(jib), front = pull(a, ideal, jibLimit), share = 0.4 * clamp((160 - a) / 14, 0, 1)
    const choke = a > 150 ? 0 : 0.5 * clamp(front.over * 2, 0, 1)
    const loose = slack
    slack = Math.max(slack, choke)
    const main = drive * (1 - 0.35 * choke)
    drive = main * (1 - share) + front.drive * share
    Object.assign(b, { jibSwing: Math.min(jibLimit, a, 86), jibOver: front.over, jibLuff: Math.max(front.slack, pinch), choke, lean: share ? front.slack - loose : 0 })
  }
  Object.assign(b, { wind, twa, a, limit, ideal, swing, over, drive, pinch, luff: Math.max(slack, pinch) })
}

// With a line ashore the mainsail comes down and she stands up again. A lap can end before that's done, so the page goes on with it then.
const moor = (b, dt) => { if (b.lines) b.lowered = clamp((b.lowered ?? 0) + dt / 3.5, 0, 1); else if (b.lowered) b.lowered = 0 }
export function settle(b, dt) {
  if (!b.lines && !b.tied?.fast) return
  moor(b, dt); b.heel += (0 - b.heel) * Math.min(1, dt * 1.8); if (b.lines) b.boom += clamp(b.side * 14 - b.boom, -25 * dt, 25 * dt)
}
export function step(b, course, { tiller = 0, sheet = 0.4, jib = null }, dt) {
  if (b.done) return b
  b.t += dt
  sense(b, course, sheet, jib)
  // The sail takes a few seconds to come down or go up. That's for the eye: the boat feels it at once, so old laps keep their times.
  b.reefing = clamp((b.reefing ?? 0) + (b.reef ? dt : -dt) / 2.4, 0, 1)
  // The wind over the last few seconds, so that one puff doesn't call for a reef.
  b.steady = (b.steady ?? b.wind.speed) + (b.wind.speed - (b.steady ?? b.wind.speed)) * Math.min(1, dt / 6); b.fresh = b.steady > REEFS[b.fresh ? 1 : 0]
  // More wind helps less and less: the hull has a top speed. A reef gives some of it up.
  const f = Math.min(1.25, (b.wind.speed / 10) ** 0.55) * (b.reef ? (b.wind.speed < 13 ? 0.82 : 0.95) : 1)

  // Steering. The rudder needs water moving past it, and works backwards going astern.
  const flow = clamp(b.v / 4, -0.42, 1.15)
  let rate = -tiller * 27 * flow
  // In the first lesson the crew holds the jib out by hand, and that pushes the bow round whatever you do with the tiller.
  if (course.helped) b.freeing = inIrons(b) || (!!b.freeing && b.a < FREE)
  if (b.freeing) rate += -Math.sign(b.twa || 1) * 6
  else if (b.a < 40 && b.v < 0.8) rate += -Math.sign(b.twa || 1) * 1.6   // the wind pushes a stalled bow away
  else if (course.harbor && b.a < 86 && b.v < 0.8) rate += -Math.sign(b.twa || 1) * 2.4   // and on, until she lies side to it
  const tilt = Math.abs(b.heel ?? 0)
  if (course.strong && tilt > 18) rate += Math.sign(b.twa) * (tilt - 18) * 0.75 * Math.max(0, flow)   // weather helm

  // Each sail pushes its own end of the boat: the mainsail turns the bow up into the wind, the jib turns it away.
  if (b.two) rate += Math.sign(b.twa) * b.lean * 6 * Math.max(0, flow)

  // Hove to: jib left cleated through a tack, main out, tiller to leeward. They balance.
  b.backed = b.jib === 'held' && b.side !== b.jibSide && b.a > 30 && b.a < 110
  b.hove = b.backed && sheet > 0.7 && tiller * b.side > 0.45
  if (b.hove) rate = clamp((norm(b.wind.from - b.h) - Math.sign(b.twa) * 56) * 0.8, -10, 10)
  else if (b.backed) rate -= Math.sign(b.twa) * 7      // on its own the backed jib pushes the bow away
  // Waves shove the bow about, and carry the boat forward on one face and back on the other.
  // A hull that spans a whole wave hardly feels it.
  const sea = course.sea, sin = Math.sin(b.h * rad), cos = Math.cos(b.h * rad)
  let shove = 0, drag = 1
  if (sea) {
    const w = b.wave = waveAt(sea, b.x, b.z, b.t * PACE), ahead = w.sx * sin + w.sz * cos, across = w.sx * cos - w.sz * sin
    const feel = Math.exp(-((4.2 / sea.L) ** 2)) * (b.hove ? 0.4 : 1)
    shove = -9.81 * ahead * feel * (ahead < 0 ? 0.36 * clamp((9 - b.v) / 3, 0, 1) : 0.24) * clamp((b.v - 0.5) / 2, 0, 1) * PACE / KN
    if (Math.abs(b.v) > 0.4) rate += across * feel * 60 * clamp(Math.abs(b.v) / 3, 0.3, 1.2)
    // Most of the drag comes from waves on the bow, more so when you pinch.
    drag = 1 - sea.loss * clamp(0.35 + 0.75 * Math.cos(b.twa * rad) + clamp((54 - b.a) / 20, 0, 0.5), 0, 1.4)
  }
  if (b.risk?.broach) rate = Math.sign(b.twa || 1) * 30   // the rudder has let go, and she turns up into the wind by herself
  b.turn += (rate - b.turn) * Math.min(1, dt * 5)
  b.h = norm(b.h + b.turn * dt)
  if (b.owes) { turned(b, dt); b.progress = share(b) }   // a circle for touching another boat

  // Speed heads for what this angle and trim can give, with momentum.
  const best = interp(POLAR, b.a) * f
  let target = best > 0 ? best * b.drive * drag : best
  // Near the berth the crew rolls up the jib and hangs out the fenders. With the mainsail alone she goes at a walk, also downwind, where letting the sheet out doesn't slow her.
  if (course.berth && !b.furl && Math.hypot(course.berth.x - b.x, course.berth.z - b.z) < (b.next >= course.marks.length - 2 ? 95 : 60)) { b.furl = true; b.events.push('furl') }
  b.furled = clamp((b.furled ?? 0) + (b.furl ? dt / 3 : -dt / 3), 0, 1)
  if (b.furl && target > 0) target = Math.min(target * 0.6, 3)
  if (course.strong && tilt > 20) target *= Math.max(0.55, 1 - (tilt - 20) * 0.02)
  if (b.backed) target = b.hove ? 1.1 : Math.min(target, 2)
  if (b.risk) target *= b.risk.broach ? 0.25 : b.t < b.risk.scramble ? 0.55 : 1
  b.v += (target - b.v) * (1 - Math.exp(-dt / (target > b.v ? 3.2 : course.harbor ? 8 : 4.6))) + shove * dt
  // Nearly stopped at a dock, the rudder can row her on like a fish's tail.
  if (course.harbor) { if (b.v < 1.2 && b.v > -0.6) b.v += Math.min(1.2 * dt, Math.abs(tiller - (b.oar ?? tiller)) * 0.16); b.oar = tiller }
  const m = b.v * KN * PACE * dt
  b.x += Math.sin(b.h * rad) * m
  b.z += Math.cos(b.h * rad) * m
  // The current carries the boat whichever way it points.
  b.stream = b.drift = course.current ? course.current(b.x, b.z) : [0, 0]   // the water alone, and with the wind on the hull
  if (course.harbor) { const w = blown(b); b.drift = [b.drift[0] + w[0], b.drift[1] + w[1]] }
  b.x += b.drift[0] * KN * PACE * dt
  b.z += b.drift[1] * KN * PACE * dt
  for (const o of b.others) if (!o.live) { o.x += (Math.sin(o.h * rad) * o.v + (o.floats ? b.drift[0] : 0)) * KN * PACE * dt; o.z += (Math.cos(o.h * rad) * o.v + (o.floats ? b.drift[1] : 0)) * KN * PACE * dt }
  if (b.tied) tie(b, dt); else if (course.yard) touch(b, course, dt)
  // In a harbor you've passed a mark once you're further in than it is, however wide you went round it.
  if (course.deep) for (let m; b.next < course.marks.length - 1 && (m = course.marks[b.next]) && Math.hypot(m.x - b.x, m.z - b.z) > (m.r ?? ROUND) && Math.hypot(m.x - b.x, m.z - b.z) < 70 && course.deep(b.x, b.z) > m.deep + 25;) { b.next++; b.events.push('mark') }
  // The bow and the stern count too, so no part of the boat lies on the land you see.
  const ends = 3.9 * Math.sin(b.h * rad), endz = 3.9 * Math.cos(b.h * rad)
  if (course.blocked && (course.blocked(b.x, b.z) || course.blocked(b.x + ends, b.z + endz) || course.blocked(b.x - ends, b.z - endz))) aground(b, course)
  else if (b.t - (b.safe?.t ?? -9) > 2) { b.astern = b.safe; b.safe = { t: b.t, x: b.x, z: b.z } }

  // Which side the boom is on. A tack swaps it early, a jibe swings it all the way across.
  const twa = norm(b.wind.from - b.h), lee = twa >= 0 ? -1 : 1
  if (lee !== b.side) {
    if (Math.abs(twa) < 90) {
      if (Math.abs(twa) > 4) {
        b.side = lee
        const called = b.t < b.calledUntil || !!b.owes   // everyone knows she's going round
        // Drifting through the wind on the way out of irons is no tack, and nobody has to be warned.
        if (b.t - b.lastTurn > 2.5 && (called || b.v >= 1 || !b.risk)) {
          b.tacks++
          if (called) { b.called++; b.v = Math.max(b.v, 0) * 1.12 }
          b.events.push(called ? 'called-tack' : 'tack')
          if (!called && b.risk) unready(b)
          b.calledUntil = -1
        }
        b.lastTurn = b.t
      }
    } else if (180 - Math.abs(twa) > 6) {
      const slam = Math.abs(b.boom) > 42 && b.wind.speed > 5 && !course.tour && !(course.shows && !course.shows.includes('sheet'))   // where the crew has the sheet, they haul in
      b.side = lee
      b.jibes++
      if (slam) { b.crashes++; b.v *= 0.4; b.events.push('crash-jibe'); if (b.risk && !b.owes) unready(b, true) } else b.events.push('jibe')
      b.lastTurn = b.t
    }
  }
  moor(b, dt)
  const goal = b.lowered ? b.side * 14 : b.side * b.swing, move = (b.lowered ? 25 : 150) * dt
  b.boom += clamp(goal - b.boom, -move, move)
  if (b.two) b.jibBoom = (b.jibBoom ?? b.boom) + clamp(b.side * b.jibSwing - (b.jibBoom ?? b.boom), -move, move)
  else b.jibBoom = null

  // Heel to leeward: most when close-hauled, none on a run.
  const power = b.pinch > 0.6 ? 0 : b.drive + 0.5 * Math.min(1, b.over)
  const press = course.strong ? 0.9 * (b.wind.speed / 11) ** 2 * (b.reef ? EASED : 1) : b.wind.speed / 11
  const heel = b.lines || b.tied?.fast ? 0 : b.side * clamp(19 * power * Math.sin(Math.min(b.a * 1.25, 180) * rad) * press * (b.hove ? 0.2 : 1), 0, course.strong ? 42 : 27)
  const flat = b.risk?.broach?.flat && b.t - b.risk.broach.t < 1.8
  b.heel = (b.heel ?? 0) + ((flat ? b.side * 62 : heel) - (b.heel ?? 0)) * Math.min(1, dt * 1.8)
  if (b.risk) trouble(b, course, dt)

  if (b.a > ZONE - 3 && b.t - b.lastTurn > 3) {
    b.sailed += dt
    if (b.drive > 0.9) b.trimmed += dt; else if (b.luff > 0.12) b.loose += dt; else b.tight += dt   // fluttering, or hauled in too far
  }
  if (course.steps) return walk(b, course, dt, { tiller, sheet })
  const mark = b.risk?.rescue || b.owes ? null : course.marks[b.next]   // someone in the water comes before any mark, and so does a circle you owe
  // The last one in a harbor is a berth: you're there when you lie alongside.
  const there = mark && Math.hypot(mark.x - b.x, mark.z - b.z) < (course.berth && b.next === course.marks.length - 1 ? 24 : mark.r ?? ROUND)
  if (there && (!course.berth || b.next < course.marks.length - 1 || b.along > 0.8)) {
    b.next++
    b.done = b.next === course.marks.length
    b.events.push(b.done ? 'finish' : 'mark')
  }
  return b
}

/* What goes wrong, and the way back. Only where b.risk is set: the daily course and Realistic, never in a lesson.
   The date throws the dice, so the same mistakes cost both sailors the same on the same day. */
export const MISHAPS = {
  lucky: 'Nobody was ready, and the crew had to scramble. That was luck.',
  boom: 'The boom swung over their heads. Haul in before you jibe. Next time someone could go in.',
  silent: 'You turned without a word, and everybody ducked. Tap “Ready about?” first. Next time someone could go in.',
  overboard: 'Someone’s in the water. They float, and they wave. Keep one person pointing at them.',
  flat: 'A gust laid her flat. The keel brings her up again. Let the sheet out, and reef.',
  rounded: 'Too much heel for too long, so the rudder lost its grip and she turned into the wind. Ease sooner, or reef.',
  got: 'Back aboard, wet and fine. Get them dry and warm, then sail on.',
  picked: 'Another boat got to them first. They’re fine, and back with you. That cost half a minute.',
  turn: 'Far enough. Say “Ready about?”, then tack.',
  below: 'Broad reach, until you’re downwind of them.',
  coast: 'Let the sheet right out now, and coast.',
  short: 'Falling short. Haul in for a moment.',
  again: 'Too fast. Come round and try again.',
}
export function risks(date) {
  const roll = seeded(date + 'dice')
  return { rolls: Array.from({ length: 24 }, roll), missed: 0, scramble: -1, rail: 0, wet: false, broach: null, broaches: 0, rescue: null, mobs: 0, warn: false }
}
// How likely it is that someone goes in, the second time nobody was warned. More with wind and with heel, and more under a boom that slams.
export const oddsOf = (b, slam) => clamp(0.1 + 0.022 * (b.wind.speed - 7) + 0.008 * Math.max(0, Math.abs(b.heel) - 12) + (slam ? 0.12 : 0), 0.05, 0.6)
function unready(b, slam = false) {
  const r = b.risk
  r.missed++; r.scramble = b.t + 3
  if (r.rescue || r.missed === 1 || r.rolls[r.missed % r.rolls.length] >= oddsOf(b, slam)) {
    b.events.push('scramble')
    b.note = r.missed > 1 ? MISHAPS.lucky : slam ? MISHAPS.boom : MISHAPS.silent
    return
  }
  const h = b.h * rad
  b.others.push({ kind: 'person', x: b.x - 4 * Math.sin(h), z: b.z - 4 * Math.cos(h), h: 0, v: 0, floats: true })
  r.mobs++; r.rescue = { t: b.t, far: 0, tacks: b.tacks, jibes: b.jibes, back: false }
  b.note = MISHAPS.overboard
  b.events.push('overboard')
}
export const swimmer = (b) => b.risk?.rescue ? b.others.find((o) => o.kind === 'person') : null
/** What the boat is on its way to: someone in the water, or else the next mark. */
/* Before NEW_DAYS the last mark of "Out of irons" stands 5 meters ahead of the start, so the boat looks stuck in it. Moving it would change laps people have sailed.
   So it isn't drawn until you've got away from it or rounded the first mark. Nor is a lesson's mark at the start, before the step that puts it out. */
export function unseen(course, b, i) {
  const m = course.marks[i], { x, z } = course.start
  if (i === b.next || b.done || Math.hypot(m.x - x, m.z - z) > 12) return false
  return b.next === course.marks.length || (b.next === 0 && Math.hypot(m.x - b.x, m.z - b.z) < 40)
}
export const goalOf = (b, course) => swimmer(b) ?? course.marks[b.next]
function trouble(b, course, dt) {
  const r = b.risk, lean = Math.abs(b.heel)
  // Turning towards the wind with nobody told: there's still a moment to say it.
  r.warn = !r.rescue && b.a < 41 && b.a > 5 && b.v > 1.2 && b.turn * Math.sign(b.twa) > 7 && b.t >= b.calledUntil && b.t - b.lastTurn > 2.5 && !r.broach
  if (r.broach) {
    // She's up again once the sail is empty or the bow points at the wind. A keel always brings a boat back.
    if (b.a < 24 || b.t - r.broach.t > 5 || (b.drive < 0.35 && !r.broach.flat)) { r.broach = null; r.rail = 0; r.wet = false }
  } else {
    r.rail = lean > 30 ? r.rail + dt : Math.max(0, r.rail - dt * 1.5)
    if (r.rail > 1 && !r.wet) { r.wet = true; b.events.push('rail') } else if (!r.rail) r.wet = false
    if (r.rail > 4.6) {
      const flat = b.wind.speed > 24 && !b.reef && b.drive > 0.8
      r.broach = { t: b.t, flat }; r.broaches++; b.events.push(flat ? 'knockdown' : 'round-up')
      b.note = flat ? MISHAPS.flat : MISHAPS.rounded
    }
  }
  const p = swimmer(b), q = r.rescue
  if (!p) return
  const d = Math.hypot(p.x - b.x, p.z - b.z), past = b.t - q.t
  q.d = d; q.far = Math.max(q.far, d); if (q.far > 25 && (b.tacks > q.tacks || b.jibes > q.jibes)) q.back = true
  const got = d < 12 && Math.abs(b.v) < 1.1 && past > 9
  if (!got && past < 150) return
  b.others = b.others.filter((o) => o !== p); r.rescue = null
  if (!got) b.t += 30
  b.note = got ? MISHAPS.got : MISHAPS.picked
  b.events.push(got ? 'rescued' : 'picked-up')
}
/** What to do next while someone is in the water. */
export function rescueTip(b) {
  const p = swimmer(b), q = b.risk.rescue, d = Math.round(q.d ?? 0), rel = Math.abs(norm(bearingTo(b, p) - b.wind.from))
  if (!q.back) return q.far < 40 ? ['away', `Sail away on a beam reach first, to get room. ${d} meters.`] : ['turn', MISHAPS.turn]
  if (rel > 76) return ['below', MISHAPS.below]
  if (b.v > 2 && d < 38) return ['coast', MISHAPS.coast]
  if (d > 12 && b.v < 1.2) return ['short', MISHAPS.short]
  return ['up', d < 14 ? MISHAPS.again : `Head up to a close reach and stop beside them. ${d} meters.`]
}

// A lesson is a list of steps, one thing at a time. ok() has to stay true for `hold` seconds.
// fail() gives a reason, and the step starts over from where it began.
export const KEEP = ['x', 'z', 'h', 'v', 'side', 'boom', 'heel', 'turn', 'reef', 'reefing', 'jib', 'jibSide', 'jibAt', 'jibBoom', 'tied', 'along', 'furl', 'furled', 'lowered']
function walk(b, course, dt, input) {
  const step = course.steps[b.stage]
  if (b.memo?.at !== b.stage) begin(b, course)
  const m = b.memo
  m.t += dt
  step.each?.(b, m, course, dt)
  const bad = step.fail?.(b, m, course, input)
  if (bad) {
    const note = bad, keep = m.keep
    Object.assign(b, keep, { turn: 0, lastTurn: b.t, note, tries: (b.tries ?? 0) + 1 })
    b.others = m.others.map((o) => ({ ...o }))
    begin(b, course)
    b.events.push('again')
    return b
  }
  m.held = step.ok(b, m, course, input) ? m.held + dt : Math.max(0, m.held - dt * 2)
  b.progress = step.part ? step.part(b, m) : step.hold ? clamp(m.held / step.hold, 0, 1) : 0
  if (m.held > 0 && m.held >= (step.hold ?? 0)) {
    b.stage++; b.progress = 0
    b.done = b.stage === course.steps.length
    b.events.push(b.done ? 'finish' : 'step')
    if (!b.done) begin(b, course)
  }
  return b
}
function begin(b, course) {
  const step = course.steps[b.stage]
  const memo = { at: b.stage, t: 0, held: 0, tacks: b.tacks, jibes: b.jibes, crashes: b.crashes, knocks: b.knocks ?? 0, near: Infinity, keep: {}, others: b.others.map((o) => ({ ...o })) }
  b.memo = memo
  step.start?.(b, memo, course)
  // Kept after start(), so a retry begins from the same spot.
  for (const k of KEEP) memo.keep[k] = b[k]
  b.next = step.mark ?? course.marks.length
}
// Put the boat somewhere, sailing, with the sails on the right side.
export function putBoat(b, { x = b.x, z = b.z, h = b.h, v = b.v }) {
  Object.assign(b, { x, z, h, v, turn: 0, side: norm(b.wind.from - h) >= 0 ? -1 : 1, lastTurn: b.t })
  b.boom = b.side * Math.min(b.limit, Math.abs(norm(b.wind.from - h)))
}
// The way the boat really moves: its own speed plus the current. Degrees and knots.
export function overGround(b) {
  const x = Math.sin(b.h * rad) * b.v + b.drift[0], z = Math.cos(b.h * rad) * b.v + b.drift[1]
  return { h: Math.atan2(x, z) / rad, v: Math.hypot(x, z) }
}

// Touching the shore costs five seconds. You go back a little and point away again.
function aground(b, course) {
  const at = b.astern ?? b.safe ?? b, room = (x, z) => { for (let i = 0; i < 16; i++) for (const d of [3, 5, 7, 10]) if (course.blocked(x + d * Math.sin(i * Math.PI / 8), z + d * Math.cos(i * Math.PI / 8))) return false; return true }   // close enough together to find a harbor wall
  let to = [at.x, at.z]
  // Close to the shore the way you came may have no room to turn. Then the nearest water that has it.
  look: if (!room(...to)) for (let d = 8; d < 3000; d *= 1.25) for (let i = 0; i < 24; i++) { const x = at.x + d * Math.sin(i * Math.PI / 12), z = at.z + d * Math.cos(i * Math.PI / 12); if (!course.blocked(x, z) && room(x, z)) { to = [x, z]; break look } }
  b.x = to[0]; b.z = to[1]; b.safe = { t: b.t + 5, x: b.x, z: b.z }; b.astern = null
  b.h = norm(b.h + 180)
  if (Math.abs(norm(b.wind.from - b.h)) < 60) b.h = norm(b.wind.from + (b.twa > 0 ? 90 : -90))
  Object.assign(b, { v: 1.5, turn: 0, t: b.t + 5, lastTurn: b.t + 5, side: norm(b.wind.from - b.h) >= 0 ? -1 : 1 })
  b.aground = (b.aground ?? 0) + 1; b.trouble = (b.trouble ?? 0) + 1
  b.events.push('aground')
}

/** How much of the jib's wind the mainsail takes, from 0 to 1. With the wind nearly behind you the jib hangs limp, however it's trimmed. */
export const blanketed = (b) => { const k = b.jib === 'held' ? 0 : clamp((b.a - 150) / 20, 0, 1); return k * k * (3 - 2 * k) }
// Where the jib's foot points, degrees off the bow line: on the mainsail's side, a little inside it, and hanging in where it has no wind.
// A jib whose sheet stays cleated keeps its place, whatever the boat does.
const trimmedTo = (b) => (b.jibBoom ?? b.boom) * 0.8 + b.side * 9
export const jibAngle = (b) => b.jib === 'held' ? b.jibAt : trimmedTo(b) * (1 - 0.4 * blanketed(b))
export function holdJib(b, on = b.jib !== 'held') {
  if (on) { b.jibAt = b.side * clamp(Math.abs(trimmedTo(b)), 14, 60); b.jibSide = b.side }
  b.jib = on ? 'held' : 'free'
}
export const jibAback = (b) => b.jib === 'held' && b.side !== b.jibSide

export const trimScore = (b) => b.sailed > 0 ? Math.round(100 * b.trimmed / b.sailed) : 0
export const inIrons = (b) => b.a < 38 && b.v < 0.9
export const bearingTo = (b, m) => Math.atan2(m.x - b.x, m.z - b.z) / rad

// A steady helmsman. It sails the boat behind the menu and sets the time to beat.
export function autopilot() {
  let tack = 0, since = 0, sheet = 0.5, round = 0
  return (b, course, dt) => {
    const mark = course.marks[b.next]
    if (!mark) return { tiller: 0, sheet }
    since += dt
    const rel = norm(bearingTo(b, mark) - b.wind.from)
    const far = Math.hypot(mark.x - b.x, mark.z - b.z)
    let want
    if (Math.abs(rel) < 49) {
      tack ||= norm(b.h - b.wind.from) >= 0 ? 1 : -1
      if (since > 8 && (tack * rel < -47 || (far > 90 && tack * rel < -24))) { tack = -tack; since = 0 }
      want = tack * 49
    } else { want = rel; tack = Math.sign(rel) }
    const here = norm(b.h - b.wind.from)
    let turn = norm(want - here)
    // A circle it owes, the way that starts with bearing away.
    if (b.owes) turn = 90 * (round ||= -Math.sign(b.twa) || 1); else round = 0
    if (inIrons(b) && !b.owes) turn = want - here
    const tiller = clamp(-turn / 16, -1, 1) * (b.v < 0 ? -1 : 1)
    const jibing = b.owes ? b.a > 110 && b.turn * b.twa < 0 : 180 - b.a < 28 && Math.sign(want) !== Math.sign(here)
    const boom = jibing ? 28 : idealBoom(b.a)
    const ease = course.strong ? Math.max(0, Math.abs(b.heel ?? 0) - 17) * 1.6 : 0   // spill wind in the puffs
    const goal = sheetFor(inIrons(b) ? 86 : boom + ease)
    sheet += clamp(goal - sheet, -0.55 * dt, 0.55 * dt)
    return { tiller, sheet }
  }
}

export function sailBot(course, limit = 420, dt = 1 / 30) {
  const boat = newBoat(course), helm = autopilot()
  boat.reef = !!course.reefed
  while (!boat.done && boat.t < limit) step(boat, course, helm(boat, course, dt), dt)
  return boat
}
// The time to beat: the steady helmsman, plus a quarter.
export const parFor = (course) => { const b = sailBot(course); return b.done ? Math.ceil(b.t * 1.25 / 5) * 5 : 0 }

export function stars(b, par) {
  if (!b.done) return 0
  par ||= Infinity
  return 1 + (b.t <= par ? 1 : 0) + (b.t <= par && trimScore(b) >= 75 && !b.crashes && !b.risk?.mobs && !b.risk?.broaches && !b.circles ? 1 : 0)
}

// One line of advice, for whatever matters most at this moment.
/** What the reef line says: whether it's the time for it, and what comes first. now is one of later, sheet, go, in, out and undo. */
export function reefWord(b) {
  const empty = !(b.drive > EMPTY)
  if (b.reef) return b.fresh ? { now: 'in', word: 'Reefed', why: 'Suits the wind' } : empty ? { now: 'out', word: 'Reefed', why: 'Tap for full sail' } : { now: 'undo', word: 'Reefed', why: 'Let out to undo' }
  return !b.fresh ? { now: 'later', word: 'Reef', why: 'No need yet' } : empty ? { now: 'go', word: 'Reef now', why: 'Haul it down' } : { now: 'sheet', word: 'Reef', why: 'Let out first' }
}
export function coach(b, course) {
  if (b.risk?.rescue) return rescueTip(b)
  if (b.risk?.broach) return ['broach', 'Let the sheet right out. She’ll come back up.']
  if (b.risk?.warn) return ['warn', 'Nobody knows you’re turning. Tap “Ready about?” now.']
  const mark = course.marks[b.next]
  if (b.owes && !inIrons(b)) return circleTip(b)
  if (inIrons(b)) return b.limit < 55
    ? ['irons', 'You’re in irons. Let the sheet right out first.']
    : ['irons', 'Tiller hard over to one side and hold it. Drift back until the wind is on your side, then haul in.']
  if (course.strong && Math.abs(b.heel) > 24) return ['heel', course.real && b.fresh && !b.reef ? 'Too much sail for this wind. Ease the sheet, then haul the reef line down.' : 'Too much heel. Ease the sheet until the boat stands up.']
  if (b.t - b.lastTurn < 2.2) return ['turn', b.a < 90 ? 'Center the tiller when you reach the new course.' : 'Let the sheet run out on the new side.']
  if (b.pinch > 0.15) return ['pinch', 'Too close to the wind. Turn away from it until the sail stops flapping.']
  if (course.sea?.loss > 0.07 && b.a < 47 && b.v < 4.2 && b.luff < 0.12) return ['chop', 'The waves are stopping you. Turn a little away from the wind and ease the sheet to keep your speed.']
  // With two sheets the jib comes first, because its wind reaches the mainsail too.
  if (b.two && b.a < 150) {
    if (b.jibOver > 0.1) return ['jib', b.choke > 0.2 ? 'The jib is too tight, so its wind makes the mainsail flutter. Let the jib out.' : 'The jib is too tight. Let it out a little.']
    if (b.jibLuff > 0.12) return ['jib', b.jibLuff > 0.6 ? 'The jib is flapping. Haul in the jib sheet.' : 'The jib’s front edge is fluttering. Haul in the jib sheet until it just stops.']
    if (b.luff > 0.12) return ['luff', 'The jib is right. Now haul in the mainsheet until the mainsail stops fluttering.']
    if (b.over > 0.1) return ['tight', 'The jib is right, but the mainsail is too tight. Let the mainsheet out.']
  }
  if (b.luff > 0.12) return ['luff', b.luff > 0.6 ? 'The sail is flapping. Haul in.' : 'The front edge is fluttering. Haul in until it just stops.']
  if (b.over > 0.1) return ['tight', 'Looks full, but it’s too tight. When in doubt, let it out.']
  if (b.a > 166) return ['run', 'The wind is almost straight behind you. To jibe, haul the sheet in first.']
  if (mark) {
    const rel = norm(bearingTo(b, mark) - b.wind.from), here = norm(b.h - b.wind.from)
    if (Math.abs(rel) < 46) {
      if (Math.sign(here) * rel < -43) return ['lay', 'You can reach the mark on the other tack now. Ready about!']
      return b.a > 60 ? ['up', 'The mark is upwind. Turn towards the wind, to about 45°, and haul in.'] : ['groove', 'In the groove. Tack when the mark is straight out to your side.']
    }
    const slide = norm(overGround(b).h - bearingTo(b, mark))
    if (Math.hypot(...b.drift) > 0.35 && Math.abs(slide) > 8 && Math.abs(norm(bearingTo(b, mark) - b.h)) < 25) return ['set', `The current is carrying you ${slide > 0 ? 'right' : 'left'}. Aim a little further ${slide > 0 ? 'left' : 'right'}.`]
    if (Math.abs(norm(bearingTo(b, mark) - b.h)) > 25) return ['steer', 'Turn towards the orange mark, then trim for the new angle.']
  }
  return ['good', 'Trimmed and moving. Nice.']
}
