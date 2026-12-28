// Two boats about to meet, seen from above. Wind blows from the top of the picture.
// Headings are degrees clockwise from the wind. x runs right, y runs up towards the wind.
const rad = Math.PI / 180, norm = (a) => ((a + 540) % 360) - 180
export const tackOf = (b) => norm(-b.h) > 0 ? 'starboard' : 'port' // the side the wind is on

// The rules, worked out from where the boats are. Returns 0, 1 or 'both', and why.
export function givesWay(a, b) {
  const boats = [a, b]
  for (const i of [0, 1]) {
    const from = boats[i], to = boats[1 - i], bearing = Math.atan2(from.x - to.x, from.y - to.y) / rad
    if (from.fast && Math.abs(norm(bearing - to.h - 180)) < 67.5 && Math.abs(norm(from.h - to.h)) < 60)
      return [i, `The ${from.name} boat is catching up from behind. Whoever overtakes keeps clear${from.sail && !to.sail ? ', even a sailboat passing a powerboat' : ''}.`]
  }
  if (a.sail !== b.sail) { const i = a.sail ? 1 : 0; return [i, `The ${boats[i].name} boat runs on its engine, so it gives way to a boat under sail. Big ships in the channel are different: you keep clear of them.`] }
  if (a.sail) {
    if (tackOf(a) !== tackOf(b)) { const i = tackOf(a) === 'port' ? 0 : 1; return [i, `The ${boats[i].name} boat is on port tack: its boom is out to starboard. Port gives way to starboard.`] }
    const i = a.y > b.y ? 0 : 1
    return [i, `Both have the wind on the same side. The ${boats[i].name} boat is to windward, so it gives way.`]
  }
  if (Math.abs(norm(a.h - b.h - 180)) < 12) return ['both', 'Two powerboats head-on. Both turn to starboard and pass port side to port side.']
  const right = (me, other) => { const n = norm(Math.atan2(other.x - me.x, other.y - me.y) / rad - me.h); return n > 0 && n < 112.5 }
  const i = right(a, b) ? 0 : 1
  return [i, `The ${boats[i].name} boat has the other one on its starboard side, so it gives way.`]
}

export const MEETINGS = ['tacks', 'same', 'over', 'power', 'cross', 'head']
export function meet(kind, random) {
  const pick = (lo, hi) => lo + (hi - lo) * random(), flip = random() < 0.5 ? 1 : -1
  let one, two
  const to = (h, d, more) => ({ x: -Math.sin(h * rad) * d, y: -Math.cos(h * rad) * d, h, ...more })
  if (kind === 'tacks') { one = to(-pick(48, 95), 100, { sail: true }); two = to(pick(48, 95), 100, { sail: true }) }
  if (kind === 'same') { const h = pick(48, 58); one = to(flip * h, 100, { sail: true }); two = to(flip * (h + pick(50, 65)), 105, { sail: true }) }
  if (kind === 'over') {
    const h = flip * pick(55, 140), power = random() < 0.4
    one = { ...to(h, -55), sail: !power }; two = { ...to(h + pick(-8, 8), 85), sail: true, fast: true }
  }
  if (kind === 'power') { const h = flip * pick(55, 120); one = to(h, 100, { sail: true }); two = to(h + flip * pick(75, 105), 100, { sail: false }) }
  if (kind === 'cross') { const h = pick(-180, 180); one = to(h, 100, { sail: false }); two = to(h + pick(75, 105), 100, { sail: false }) }
  if (kind === 'head') { const h = pick(-180, 180); one = to(h, 100, { sail: false }); two = to(h + 180, 100, { sail: false }) }
  const boats = random() < 0.5 ? [one, two] : [two, one]
  boats[0].name = 'orange'; boats[1].name = 'blue'
  return boats
}
