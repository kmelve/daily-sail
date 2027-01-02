// Other boats in Realistic. Made-up ones keep the rules of the road, so you can practice meeting them anywhere, also offline.
// Real ones come from the ship positions the server knows (server/lib/boats.ts). They only go straight on, so you keep clear of them.
// No page code in here. World: x and z in metres, the wind from the top, headings from the wind.
import { clamp, norm, seeded, windSpeed } from './sim.js'
import { givesWay } from './rules.js'
import { clearance, blocked } from './geo.js'
import { between, circling, owe } from './contact.js'
import { FLEET, isBig, isHuge } from './fleet.js'
import { SHIPS, onAir } from './radio.js'
const rad = Math.PI / 180, KN = 0.514444 * 1.7   // knots to metres a second, at the pace of the game
export const ROOM = 45                            // how far apart two boats pass, for a careful skipper, metres
const SOON = 26                                   // how early a careful skipper acts, seconds
export const SIZE = Object.fromEntries(Object.entries(FLEET).map(([k, { long }]) => [k, long]))

const speedOf = (o) => [Math.sin(o.h * rad) * o.v * KN, Math.cos(o.h * rad) * o.v * KN]
/** How close two boats come if both go on as they are: { d, t, now, ahead }. ahead: b passes in front of a. */
export function passing(a, b) {
  const [ax, az] = speedOf(a), [bx, bz] = speedOf(b), dx = b.x - a.x, dz = b.z - a.z, vx = bx - ax, vz = bz - az, vv = vx * vx + vz * vz
  const t = vv < 0.01 ? 0 : clamp(-(dx * vx + dz * vz) / vv, 0, 90), x = dx + vx * t, z = dz + vz * t
  return { d: Math.hypot(x, z), t, now: Math.hypot(dx, dz), closing: dx * vx + dz * vz < 0 }
}
const asRule = (o, other, name) => ({ x: o.x, y: o.z, h: o.h, sail: o.kind === 'sloop', fast: o.v > other.v + 0.3, name })
// Why you keep clear of the big ones. A boat with its nets out comes before a sailboat (rule 18), and the rest can't turn in time.
const BIG = {
  fishing: 'A fishing boat with its net out comes before a sailboat. Keep clear, and pass well behind the net.',
  tug: 'A tugboat may have something on a long line behind it. Keep clear, and never pass between the two.',
  pilot: 'A pilot boat goes right up to ships, to bring somebody on board. Keep well clear of both.',
  rescue: 'Somebody may be waiting for a rescue boat. Keep well clear, and let it pass.',
  patrol: 'Its blue light flashes, so it’s at work. Slow down and keep well clear.',
}
/* What to know near some of them. Navy: 33 CFR 165.2025 and 165.2030, for US ships over 100 feet. Blue light: 33 CFR 88.05, and slowing down for it is
   California Harbors and Navigation Code 652.5. Pilots: rule 29. A rescue boat's red and yellow light: 33 CFR 88.07. */
export const NEAR = {
  navy: 'In the US you stay 100 yards off a navy ship, and go slowly within 500.',
  patrol: 'When its blue light flashes it’s at work. Slow down and give it room.',
  rescue: 'It may be helping somebody. Slow down and give it room.',
  pilot: 'It goes right up to ships. At night it shows white over red.',
}
/** Who gives way: 'you', 'them' or 'both', and the rule in a few words. me is your boat, under sail. */
export function duty(me, o) {
  if (o.real) return ['you', NEAR[o.job] ? `It’s real, and it can’t see you here. ${NEAR[o.job]}` : 'That’s where a real boat is, and it can’t see you here. Keep clear of it.']
  if (isBig(o.kind)) return ['you', BIG[o.kind] ?? `A ${FLEET[o.kind].word.toLowerCase()} can’t turn or stop for you. Keep well clear, and pass behind it.`]
  const mine = { ...asRule(me, o, 'me'), sail: true }, theirs = asRule(o, me, 'them'), [i] = givesWay(mine, theirs)
  const tack = (h) => norm(-h) > 0 ? 'starboard' : 'port', over = (from, to) => from.fast && Math.abs(norm(Math.atan2(from.x - to.x, from.y - to.y) / rad - to.h - 180)) < 67.5 && Math.abs(norm(from.h - to.h)) < 60
  if (over(mine, theirs)) return ['you', 'You’re catching up, so you give way. Pass with room to spare.']
  if (over(theirs, mine)) return ['them', 'They’re catching up, so they give way. Hold your course.']
  if (!theirs.sail) return ['them', 'They run on an engine, so they give way. Hold your course.']
  if (tack(me.h) !== tack(o.h)) return i === 0 ? ['you', 'You’re on port tack and they’re on starboard, so you give way. Pass behind them.'] : ['them', 'You’re on starboard tack and they’re on port, so they give way. Hold your course.']
  return i === 0 ? ['you', 'Same tack, and you’re upwind, so you give way. Turn up or slow down.'] : ['them', 'Same tack, and you’re downwind, so they give way. Hold your course.']
}

// Between the made-up boats: does the first one give way?
const yields = (a, b) => {
  if (b.real || isBig(b.kind)) return true
  if (isBig(a.kind)) return false
  const [i] = givesWay(asRule(a, b, 'a'), asRule(b, a, 'b')); return i === 0 || i === 'both'
}

/* Names for the made-up ones. None of them goes on a real boat. */
const CALLED = {
  sloop: ['Second Wind', 'Windflower', 'Salt & Pepper', 'Little Dipper', 'Slow Dance', 'Blue Hour', 'Maybe Tomorrow', 'Kittiwake'],
  motor: ['Short Notice', 'Marmalade', 'Loose Change', 'Sunday Best', 'Full Kettle'], fishing: ['Early Riser', 'Patient Anna', 'Lucky Herring'],
  tug: ['Stubborn Mule', 'Little Giant', 'Big Shoulders'], ferry: ['Island Hopper', 'Quarter Past', 'Morning Star'],
  pilot: ['Early Ladder', 'Long Reach', 'First Aboard'], rescue: ['Warm Blanket', 'Steady Hand', 'Home Again'], patrol: ['Night Heron', 'Long Look', 'Plain Sight'], cutter: ['Far Watch'], warship: ['Grey Morning'], ...SHIPS,
}
/** The boats of one sail. The same date gives everyone the same ones. */
export function makeTraffic(course, date, real = []) {
  const roll = seeded(date + 'boats'), pick = (a, b) => a + (b - a) * roll(), others = [], spot = course.spot
  // Its own dice, so that a name never changes where a boat goes.
  const dice = seeded(date + 'names'), taken = new Set(), called = (kind) => { const l = CALLED[kind], i = Math.floor(dice() * l.length), name = [...l.slice(i), ...l.slice(0, i)].find((q) => !taken.has(q)); taken.add(name); return name }
  const free = (x, z, room = 70) => !spot || (!blocked(spot, x, z) && clearance(spot, x, z) > room)
  const somewhere = (near, far) => { for (let i = 0; i < 40; i++) { const a = pick(0, 360) * rad, d = pick(near, far), x = 40 + Math.sin(a) * d, z = 80 + Math.cos(a) * d; if (free(x, z)) return { x, z } } return null }
  for (const kind of ['sloop', 'sloop', 'motor']) {
    let at = null; for (let i = 0; i < 8 && !(at && Math.hypot(at.x, at.z) > 120); i++) at = somewhere(130, 230)   // room to get going first
    const to = somewhere(60, 200); if (!at || !to || Math.hypot(at.x, at.z) < 100) continue
    others.push({ kind, name: called(kind), ...at, h: Math.atan2(to.x - at.x, to.z - at.z) / rad, v: 0, to, tack: roll() < 0.5 ? 1 : -1, held: 0, skill: pick(0.85, 1), seed: Math.floor(pick(0, 1e6)) })
  }
  // A big one far off, straight past the lap, where there's water for it. Another kind on another day, and the small ones come closer.
  // One day in three it comes right by the marks, as when you sail across a channel. Then you have to look out for it.
  const big = ['ship', 'tanker', 'liner'][Math.floor(pick(0, 3))], small = ['ferry', 'fishing', 'tug'][Math.floor(pick(0, 3))], across = seeded(date + 'channel')() < 1 / 3
  // And on one day in four somebody who is out there for work. It has dice of its own, so that the other days stay as they are.
  const shift = seeded(date + 'at work'), works = shift() < 1 / 4 ? ['patrol', 'rescue', 'pilot'][Math.floor(shift() * 3)] : null
  if (!real.some((o) => o.v > 0.5)) for (let i = 0; i < 24; i++) {
    const kind = i < 12 ? works ?? big : small, slow = FLEET[kind].pace < 8, h = pick(0, 360), off = (roll() < 0.5 ? -1 : 1) * (across || kind === works ? pick(60, 200) : slow ? pick(230, 420) : pick(420, 800)), long = slow ? 420 : 800, s = Math.sin(h * rad), c = Math.cos(h * rad), at = (d) => [off * c + s * d, -off * s + c * d]
    if (![-1, -0.6, -0.2, 0.2, 0.6, 1, 1.6, 2.2].every((k) => free(...at(k * long), isHuge(kind) ? 220 : 90))) continue
    const [x, z] = at(-long); others.push({ kind, name: called(kind), x, z, h, v: FLEET[kind].pace, straight: true, ...(kind === works ? { work: true } : {}) }); break
  }
  return { others: [...others, ...real.map((o) => ({ ...o }))], met: new Map(), gave: 0, asked: 0, mine: 0, theirs: 0, tip: null, roll }
}
/** One boat of a kind that comes across close in front of you, to look at. Only a preview asks for it (bench/try-boats.js). */
export function crossing(kind, b, course) {
  const a = (b.h + 20) * rad, d = 110 + FLEET[kind].long, o = { kind, name: CALLED[kind]?.[0], x: b.x + Math.sin(a) * d, z: b.z + Math.cos(a) * d, h: norm(b.h - 75), v: 3, straight: true, work: true }
  return course.spot ? afloat(o, course.spot) : o
}
/** Real boats from the server, metres east and north of the rounded place, laid into this course. Nothing on land, and nothing on top of your start. */
export function layIn(list, course, origin) {
  const { spot } = course
  return list.filter((o) => FLEET[o.kind]).map((o) => { const [x, z] = spot.turn([origin[0] + o.e, origin[1] + o.n]); return { kind: o.kind, word: o.word, ...(o.job ? { job: o.job } : {}), ...(o.name ? { name: o.name } : {}), x, z, h: norm(o.h - course.from), v: o.v, real: true, straight: true } })
    .filter((o) => Math.hypot(o.x, o.z) < 6000 && Math.hypot(o.x, o.z) > 150).map((o) => afloat(o, spot)).filter(Boolean)
}
/** Where all of a boat is on the water. Positions are rounded to 50 metres and the shore is drawn from a chart, so a ship at its berth can come
    out half on land: it's put where it floats, as near as that is, and left out when there's no room within 120 metres. */
export function afloat(o, spot) {
  const { long, beam } = FLEET[o.kind], s = Math.sin(o.h * rad), c = Math.cos(o.h * rad), rows = Math.max(1, Math.ceil(long / 30)), free = (x, z) => {
    for (let i = -rows; i <= rows; i++) for (const w of [-1, 0, 1]) { const a = i / rows * long / 2, b = w * (beam / 2 + 2); if (blocked(spot, x + s * a + c * b, z + c * a - s * b)) return false }
    return true
  }
  for (let far = 0; far <= 120; far += 15) for (let k = 0; k < (far ? 12 : 1); k++) { const x = o.x + Math.sin(k * Math.PI / 6) * far, z = o.z + Math.cos(k * Math.PI / 6) * far; if (free(x, z)) return { ...o, x, z } }
  return null
}

// Where a boat wants to go when nobody is in the way.
function wish(o, wind, kn, dt) {
  const bearing = Math.atan2(o.to.x - o.x, o.to.z - o.z) / rad, rel = norm(bearing - wind)
  if (o.kind !== 'sloop') return bearing
  o.held += dt
  if (Math.abs(rel) >= 50) { o.tack = Math.sign(rel) || 1; return rel > 168 || rel < -168 ? wind + o.tack * 165 : bearing }
  if (o.held > 14 && o.tack * rel < -44) { o.tack = -o.tack; o.held = 0 }
  return wind + o.tack * 50
}
/** Moves the minds of the other boats, not the boats: sim.js moves everything that has a speed. Call it just before a step. */
export function think(b, course, dt) {
  const T = b.traffic; if (!T) return
  const wind = b.wind.from, kn = b.wind.speed, spot = course.spot, me = { kind: 'sloop', x: b.x, z: b.z, h: b.h, v: Math.max(0, b.v), you: true }
  const land = (x, z) => spot ? blocked(spot, x, z) || clearance(spot, x, z) < 30 : false
  // On a longer way round they sail where you're going, so you still meet them out there.
  const to = course.far && course.far !== 'short' && course.marks[b.next], mid = to ? { x: (b.x + to.x) / 2, z: (b.z + to.z) / 2 } : { x: 40, z: 80 }
  for (const o of T.others) {
    if (circling(o, dt)) continue
    if (o.straight) { if (o.kind !== 'person' && !o.gone && land(o.x + Math.sin(o.h * rad) * 60, o.z + Math.cos(o.h * rad) * 60)) o.v = Math.max(0, o.v - 3 * dt); continue }
    if (Math.hypot(o.to.x - o.x, o.to.z - o.z) < 28) { for (let i = 0; i < 12; i++) { const a = T.roll() * Math.PI * 2, d = 50 + 170 * T.roll(), x = mid.x + Math.sin(a) * d, z = mid.z + Math.cos(a) * d; if (!land(x, z) && Math.hypot(x - o.x, z - o.z) > 90) { o.to = { x, z }; break } } }
    const want = wish(o, wind, kn, dt), cruise = (h) => o.kind === 'sloop' ? windSpeed(Math.abs(norm(h - wind)), kn) * o.skill * 0.92 : 5.5 * o.skill
    // Look at everyone near: whoever has to give way looks for a course that passes behind, with room.
    let goal = want, slow = 1; const near = []
    for (const q of [me, ...T.others]) {
      if (q === o || q.kind === 'person' && q.gone) continue
      const gap = Math.hypot(q.x - o.x, q.z - o.z); if (gap > 420) continue
      const p = passing({ ...o, h: want, v: cruise(want) }, q), risk = p.d < ROOM + SIZE[q.kind] / 2 && p.t < SOON, gives = q.you && q.v < 0.6 ? true : yields(o, q)
      if (gives ? risk || (o.away?.q === q && p.now < 130 && p.d < ROOM * 1.4) : passing(o, q).d < 14 && passing(o, q).t < 5 && gap < 34 + SIZE[q.kind] / 2) near.push({ q, gives })
    }
    if (near.length) {
      let best = null
      for (const turn of [0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80, 105, -105, 135, -135, 180]) {
        const h = want + turn, a = Math.abs(norm(h - wind)); if (o.kind === 'sloop' && a < 47) continue
        const v = cruise(h), s = Math.sin(h * rad), c = Math.cos(h * rad); if (land(o.x + s * 45, o.z + c * 45)) continue
        let cost = Math.abs(turn) / 90 + (o.away ? Math.abs(norm(h - o.away.h)) / 120 : Math.abs(norm(h - o.h)) / 300)
        for (const { q } of near) {
          const p = passing({ ...o, h, v }, q), room = ROOM + SIZE[q.kind] / 2; cost += Math.max(0, room - p.d) / 6
          // Never across somebody's bow.
          const t = p.t, qx = q.x + Math.sin(q.h * rad) * q.v * KN * t, qz = q.z + Math.cos(q.h * rad) * q.v * KN * t, ox = o.x + s * v * KN * t, oz = o.z + c * v * KN * t
          if (p.d < 90 && (ox - qx) * Math.sin(q.h * rad) + (oz - qz) * Math.cos(q.h * rad) > 6) cost += 1.2
        }
        if (!best || cost < best.cost) best = { h, cost }
      }
      if (best) { goal = best.h; if (best.cost > 3) slow = 0.45; o.away = { h: best.h, q: near[0].q } }
      const last = near.find((n) => n.q.you && !n.gives); if (last) T.met.get(o) && (T.met.get(o).dodged = true)
    } else o.away = null
    if (land(o.x + Math.sin(goal * rad) * 40, o.z + Math.cos(goal * rad) * 40)) { o.to = { ...mid }; goal = o.h + 40; slow = 0.6 }
    const turn = norm(goal - o.h), most = (o.kind === 'motor' ? 26 : 20) * dt
    o.h = norm(o.h + clamp(turn, -most, most))
    const a = Math.abs(norm(o.h - wind)), v = (o.kind === 'sloop' && a < 40 ? 1.6 : cruise(o.h)) * slow
    o.v += (v - o.v) * Math.min(1, dt / 2.2)
  }
  meetings(b, me, T)
}

/* What you hear about it, and what counts. */
function meetings(b, me, T) {
  T.tip = null
  for (const o of T.others) if (o.kind !== 'person') touching(b, me, o, T)
  if (b.risk?.rescue) { T.air = null; return }
  let worst = null
  for (const o of T.others) {
    if (o.kind === 'person') continue
    const p = passing(me, o), size = SIZE[o.kind] / 2, big = size > 12, reach = ROOM + size + (big ? 40 : 0), gap = Math.max(0, p.now - (big ? size * 0.75 : 0)), m = T.met.get(o)
    if (o.owes > 0) { T.met.delete(o); continue }   // busy going round
    if (!m && p.closing && p.d < reach && p.t < SOON + (big ? 14 : 0) && p.now < 260 + size && me.v > 0.6 && b.t > 4) { const [who, why] = duty(me, o); T.met.set(o, { who, why, t: b.t, near: gap, side: b.side, passing: why.startsWith('You’re catching') }); if (who === 'you') T.asked++ }
    const n = T.met.get(o); if (!n) continue
    // Onto the other tack, and the rule can turn around. Only whoever overtakes keeps clear until it's done.
    if (n.side !== b.side && b.t - b.lastTurn > 1.5) { n.side = b.side; if (!n.passing) { const was = n.who; [n.who, n.why] = duty(me, o); if (was !== 'you' && n.who === 'you') T.asked++; else if (was === 'you' && n.who !== 'you') T.asked-- } }
    n.near = Math.min(n.near, gap)
    // Over the line a big one steers, right in front of it: less than 45 seconds before its bow is there. Then there was no giving way.
    if (big && o.v > 1) { const s = Math.sin(o.h * rad), c = Math.cos(o.h * rad), x = b.x - o.x, z = b.z - o.z, on = Math.sign(x * c - z * s), bow = x * s + z * c - size; if (n.on && on !== n.on && bow > -size && bow < o.v * KN * 45) n.ahead = true; n.on = on }
    if (p.now > n.near + (big ? 30 : 16) + size && !p.closing) {
      if (n.who === 'you' && !n.hit && n.ahead) { T.said = b.t; b.note = `You crossed in front of the ${FLEET[o.kind].word.toLowerCase()}, and it can’t stop for you. Turn early, and pass behind it.`; b.events.push('ahead') }
      else if (n.who === 'you' && !n.hit && !n.dodged && n.near > 16) { T.gave++; if (!b.note || b.t > (T.said ?? -99) + 14) { T.said = b.t; b.note = 'Well done. You gave way and they never had to change course.'; b.events.push('gave-way') } }
      else if (n.who === 'you' && !n.hit) { T.said = b.t; b.note = 'You had to give way there. Turn early, and so much that they can see it.'; b.events.push('forced') }
      T.met.delete(o); (T.log ??= []).push([n.who, o.kind, Math.round(n.near), !!n.hit])
      continue
    }
    const soon = p.closing ? p.t : 99
    if (p.now < 260 + size && (!worst || soon < worst.soon)) worst = { soon, o, n, p }
  }
  if (worst && !b.owes && (worst.p.closing || worst.p.now < 60)) {
    const side = norm(Math.atan2(worst.o.x - b.x, worst.o.z - b.z) / rad - b.h), where = Math.abs(side) < 25 ? 'ahead' : Math.abs(side) > 130 ? 'behind you' : side > 0 ? 'to your right' : 'to your left'
    T.tip = [worst.n.who === 'you' ? 'giveway' : 'standon', `${wordOf(worst.o)} ${where}. ${worst.n.why}`]
    T.near = worst.o
  }
  onAir(b, me, T, (o) => passing(me, o))
}
/* Two hulls never lie in each other. The first touch decides who sails a circle for it: whoever had to keep clear. */
const FRESH = 6   // seconds: whoever has just turned in front of somebody hasn't given them time to keep clear
export const TOUCH = {
  tacked: 'You turned right in front of them, so they had no time to keep clear. The circle is yours.',
  yours: (why) => `${why.split('. ')[0]}. The circle is yours.`,
  theirs: 'They should have kept clear, so they sail the circle. Look out for them anyway: everyone has to avoid a collision.',
  soft: 'You touched another boat. Everyone has to avoid a collision, also the one with right of way.',
}
function touching(b, me, o, T) {
  const at = between(me, o); if (at.d > 6) { if (at.d > 25) o.hit = false; return }
  if (at.d >= 0) return
  // Off each other again. A big one doesn't notice.
  const heavy = !!(o.straight || SIZE[o.kind] > 12), mine = heavy ? 1 : 0.5
  b.x -= at.d * at.x * mine; b.z -= at.d * at.z * mine; o.x += at.d * at.x * (1 - mine); o.z += at.d * at.z * (1 - mine); me.x = b.x; me.z = b.z
  if (o.hit) return
  o.hit = true
  const n = T.met.get(o), [who, why] = n ? [n.who, n.why] : duty(me, o), fresh = who !== 'you' && b.t - b.lastTurn < FRESH && me.v > 0.6, own = who === 'you' || fresh
  b.v *= heavy ? 0.12 : 0.35; if (!heavy) o.v *= 0.35
  b.heel += (at.x * Math.cos(b.h * rad) - at.z * Math.sin(b.h * rad) > 0 ? 1 : -1) * (heavy ? 16 : 11)
  if (n) n.hit = true
  if (own) T.mine++; else T.theirs++
  b.events.push('bump')
  if (!b.risk) b.note = TOUCH.soft
  else if (own) { b.note = fresh ? TOUCH.tacked : TOUCH.yours(why); owe(b) }
  else { b.note = TOUCH.theirs; o.owes = 360; o.spin = Math.sign(norm(Math.atan2(o.x - b.x, o.z - b.z) / rad - o.h)) || 1; T.met.delete(o) }
}
export const wordOf = (o) => o.word ?? FLEET[o.kind]?.word
/** How fast, in words. */
export const fastOf = (o) => { const n = Math.round(o.v); return o.v > 0.5 ? `${n || 1} ${n > 1 ? 'knots' : 'knot'}` : 'not moving' }
/** What a boat's tag says, in two lines: its name, what it is and how fast. A real one always says that it's real. */
export const tagOf = (o) => { const what = o.real ? `Real ${wordOf(o).toLowerCase()}` : wordOf(o); return o.name ? [o.name, `${what}, ${fastOf(o)}`] : [what, fastOf(o)] }
/** Whether it gets a tag: every real one, and the made-up ones. Whoever races you has a label of their own. */
export const tagged = (o) => !!(o.real || o.name && !o.live)
const many = (w, n) => n === 1 ? `a ${w}` : `${n} ${w.endsWith('y') ? w.slice(0, -1) + 'ies' : w + 's'}`, and = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`
/** A list of them in a few words: “2 ferries, a tanker and a tugboat”. The most common kinds first, and the rest together. */
export function kindsOf(list, most = 4) {
  const n = new Map(); for (const o of list) { const w = wordOf(o).toLowerCase(); n.set(w, (n.get(w) ?? 0) + 1) }
  const all = [...n].sort((a, b) => b[1] - a[1]), some = all.length > most ? all.slice(0, most - 1) : all, rest = list.length - some.reduce((s, [, k]) => s + k, 0)
  return and([...some.map(([w, k]) => many(w, k)), ...(rest ? [`${rest} more`] : [])])
}
/** For the end of a sail. */
const times = (n) => n === 1 ? 'once' : `${n} times`
export const summary = (T) => !T ? '' : [T.asked ? `You gave way ${T.gave} of ${T.asked} ${T.asked === 1 ? 'time' : 'times'}.` : '', T.mine ? `You ran into another boat ${times(T.mine)}.` : '', T.theirs ? `Another boat ran into you ${times(T.theirs)}.` : ''].filter(Boolean).join(' ')
