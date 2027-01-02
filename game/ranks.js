// Badges, and the week you share. Counted from the log like the points, by the app and by what Claude reads.
// A badge is for something you can do on a real boat, and once you have it, it stays. No page code in here.
import { goalOf, tally } from './points.js'
import { LESSONS } from './lessons.js'

const num = (v) => typeof v === 'number' && Number.isFinite(v) ? v : 0
const sail = (e) => e.kind === 'lap' || e.kind === 'real', full = (e) => e.kind === 'game' && num(e.of) > 1 && e.score === e.of
/** Each one flies the signal flag of its first letter, the real one. how: what it takes. said: what you hear when you get it.
    old: what counts from laps sailed before badges came along. */
export const BADGES = [
  { key: 'called', flag: 'L', name: 'Loud and clear', how: 'Call every tack on a lap with three or more.', said: 'The crew heard you. So did the next harbor.', old: (e) => sail(e) && num(e.tacks) >= 3 && num(e.called) >= e.tacks },
  { key: 'trim', flag: 'T', name: 'Telltale whisperer', how: 'Keep the sail in trim 90% of a lap.', said: 'The telltales have stopped complaining. Enjoy it.', old: (e) => sail(e) && num(e.trim) >= 90 },
  { key: 'shipshape', flag: 'S', name: 'Shipshape', how: 'Beat the clock in good trim, with nothing going wrong.', said: 'Fast, tidy and dry. Very suspicious.', old: (e) => sail(e) && num(e.pennants) >= 3 },
  { key: 'jibe', flag: 'J', name: 'Jibe in hand', how: 'Sail a lap with two jibes or more, all under control.', said: 'The boom went across and nobody had to duck.' },
  { key: 'reef', flag: 'R', name: 'Reefed early', how: 'Finish in 14 knots or more with a reef in, and never lose her to a gust.', said: 'Real sailors reef before they have to. Then they tell everyone.' },
  { key: 'rescue', flag: 'O', name: 'Overboard and back', how: 'Get someone who fell in back on board, and finish the lap.', said: 'You stopped beside them and got them back on board. That’s the one that matters.' },
  { key: 'hands', flag: 'H', name: 'Hands full', how: 'Trim both sails yourself, in trim 75% of a lap.', said: 'Two sheets, one tiller, two hands. The math shouldn’t work.', old: (e) => sail(e) && !!e.two && num(e.trim) >= 75 },
  { key: 'drift', flag: 'D', name: 'Drift reader', how: 'Beat the clock in a current of half a knot or more.', said: 'You aimed somewhere else and arrived here. On purpose.', old: (e) => e.kind === 'real' && num(e.flow) >= 0.5 && num(e.pennants) >= 2 },
  { key: 'night', flag: 'N', name: 'Night watch', how: 'Finish a lap after dark.', said: 'You found the mark in the dark. It was flashing, but still.' },
  { key: 'knots', flag: 'K', name: 'Knots by heart', how: 'Tie a knot from memory without a slip, on three days.', said: 'Your shoelaces are nervous.', days: 3, old: (e) => e.game === 'tie' && full(e) },
  { key: 'quiz', flag: 'Q', name: 'Quick answers', how: 'Get everything right in three of the small games.', said: 'Everything right. Go easy on people at dinner.', kinds: 3, old: (e) => e.game !== 'tie' && full(e) },
  { key: 'every', flag: 'E', name: 'Every buoy', how: 'Sail every lesson.', said: 'The chart has run out of buoys. The sea hasn’t.' },
]

/** What a finished sail showed, from the boat itself. It goes in the day's own entry, because a lap that's beaten is replaced. */
export function shown(b, { trim = 0, two = false, pennants = 1, beat = false, flow = 0, knots = 0, dark = false } = {}) {
  const out = [], r = b.risk
  if (b.tacks >= 3 && b.called >= b.tacks) out.push('called')
  if (trim >= 90) out.push('trim')
  if (pennants >= 3) out.push('shipshape')
  if (b.jibes >= 2 && !b.crashes) out.push('jibe')
  if (knots >= 14 && b.reef && !r?.broaches) out.push('reef')
  if (r?.mobs && !r.rescue) out.push('rescue')
  if (two && trim >= 75) out.push('hands')
  if (flow >= 0.5 && beat) out.push('drift')
  if (dark) out.push('night')
  return out
}
/** Badges somebody has: a map from the key to the day they got it. */
export function badges(list, who) {
  const mine = list.filter((e) => e && typeof e.date === 'string' && (e.who === who || e.who === 'both' || who === 'both')).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0), got = new Map()
  const seen = {}, get = (key, day) => { if (!got.has(key)) got.set(key, day) }, lessons = new Set()
  for (const e of mine) {
    if (e.kind === 'feat') for (const key of Array.isArray(e.did) ? e.did : []) if (BADGES.some((b) => b.key === key && !b.days && !b.kinds && key !== 'every')) get(key, e.date)
    if (e.kind === 'lesson') { lessons.add(e.lesson); if (LESSONS.every((l) => lessons.has(l.key))) get('every', e.date) }
    for (const b of BADGES) if (b.old?.(e)) {
      if (!b.days && !b.kinds) { get(b.key, e.date); continue }
      const set = seen[b.key] ??= new Set(); set.add(b.days ? e.date : e.game); if (set.size >= (b.days ?? b.kinds)) get(b.key, e.date)
    }
  }
  return got
}
/* How near a badge is, for the ones the log can tell, from 0 to 1, and what it says. The rest depend on the day's wind, the hour or a mishap. */
const MET = (mine, b) => new Set(mine.filter((e) => b.old(e)).map((e) => b.days ? e.date : e.game)).size
const NEAR = {
  called: (mine) => { const s = mine.filter((e) => sail(e) && num(e.tacks) >= 3).sort((a, b) => num(b.called) / b.tacks - num(a.called) / a.tacks)[0]; return s && [num(s.called) / s.tacks, `You’ve called ${num(s.called)} of ${s.tacks} tacks on one.`] },
  trim: (mine) => { const top = Math.max(0, ...mine.filter(sail).map((e) => num(e.trim))); return [(top - 50) / 40, `Your best is ${Math.round(top)}%.`] },
  hands: (mine) => { const top = Math.max(0, ...mine.filter((e) => sail(e) && e.two).map((e) => num(e.trim))); return [(top - 35) / 40, `Your best is ${Math.round(top)}%.`] },
  knots: (mine, b) => { const n = MET(mine, b); return [n / b.days, `${n} of ${b.days} days so far.`] },
  quiz: (mine, b) => { const n = MET(mine, b); return [n / b.kinds, `${n} of ${b.kinds} games so far.`] },
  every: (mine) => { const n = new Set(mine.filter((e) => e.kind === 'lesson' && LESSONS.some((l) => l.key === e.lesson)).map((e) => e.lesson)).size; return [n / LESSONS.length, `${n} of ${LESSONS.length} lessons so far.`] },
}
const START = ['called', 'quiz', 'trim', 'knots', 'jibe', 'every', 'hands', 'shipshape', 'night', 'drift', 'reef', 'rescue']   // what to aim for while none is near, the easiest first
/** The badge to aim for: the nearest one that's at least half done, and how far you are. Without one, `say` is empty and it's the easiest you don't have. Null once you have them all. */
export function aim(list, who) {
  const has = badges(list, who), left = BADGES.filter((b) => !has.has(b.key)); if (!left.length) return null
  const mine = list.filter((e) => e && (e.who === who || e.who === 'both' || who === 'both'))
  const near = left.map((b) => ({ b, at: NEAR[b.key]?.(mine, b) })).filter((n) => n.at && n.at[0] >= 0.5).sort((a, b) => b.at[0] - a.at[0])[0]
  return near ? { badge: near.b, say: near.at[1] } : { badge: BADGES.find((b) => b.key === START.find((k) => !has.has(k))), say: '' }
}
/** Everyone in the log, whoever they are. The names come from the log and never from the code. */
export const crew = (list) => [...new Set(list.map((e) => e?.who))].filter((w) => w && w !== 'both').sort()
/** The week you share: five days at the goal each of you picked, sailed by whoever has the time. Alone it's your own. */
export function week(list, names, today) {
  const at = names.map((w) => tally(list, w, today).week), target = names.reduce((sum, w) => sum + 5 * goalOf(list, w, today).points, 0), sum = at.reduce((a, b) => a + b, 0)
  return { sum, target, reached: names.length > 0 && sum >= target }
}
/** Two phones of one person on one day keep what either of them saw. */
export const joined = (a, b) => ({ ...a, did: [...new Set([...(a?.did ?? []), ...(b?.did ?? [])])] })
