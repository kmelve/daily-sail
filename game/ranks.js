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
/** Everyone in the log, whoever they are. The names come from the log and never from the code. */
export const crew = (list) => [...new Set(list.map((e) => e?.who))].filter((w) => w && w !== 'both').sort()
/** The week you share: five days at the goal each of you picked, sailed by whoever has the time. Alone it's your own. */
export function week(list, names, today) {
  const at = names.map((w) => tally(list, w, today).week), target = names.reduce((sum, w) => sum + 5 * goalOf(list, w, today).points, 0), sum = at.reduce((a, b) => a + b, 0)
  return { sum, target, reached: names.length > 0 && sum >= target }
}
/** Two phones of one person on one day keep what either of them saw. */
export const joined = (a, b) => ({ ...a, did: [...new Set([...(a?.did ?? []), ...(b?.did ?? [])])] })
