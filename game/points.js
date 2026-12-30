// Points, the goal for the day and the streak. All of it is counted from the log, never kept beside it: old laps get theirs, both
// phones agree, and one thing you did can't count twice, because it's one entry however often it's saved. No page code in here.
// The server counts with the same file (server/lib/stats.ts).
const n = (v) => typeof v === 'number' && Number.isFinite(v) ? v : 0
export const GOALS = [
  { key: 'light', name: 'Light air', points: 15, min: 2 }, { key: 'steady', name: 'Steady breeze', points: 30, min: 5 }, { key: 'full', name: 'Full sail', points: 50, min: 10 },
]
export const USUAL = GOALS[1]
/** An entry that says something about you and isn't something you did. It gives no points and doesn't make a day. */
export const aside = (e) => e.kind === 'goal' || e.kind === 'again' || e.kind === 'feat'
const did = (e, who) => who === 'both' || e.who === who || e.who === 'both'

/** What a longer Realistic sail gives on top, because it takes longer. */
export const FARTHER = { medium: 5, long: 10 }
/** What one entry is worth. again: that lesson was done on an earlier day. */
export function worth(e, again = false) {
  if (aside(e)) return 0
  if (e.kind === 'lap' || e.kind === 'real') return 10 + 5 * Math.min(3, Math.max(1, Math.round(n(e.pennants)))) + (e.kind === 'real' && Object.hasOwn(FARTHER, e.far ?? '') ? FARTHER[e.far] : 0)
  if (e.kind === 'lesson') return again ? 10 : 20
  if (e.kind === 'game') return 5 + (n(e.of) > 0 ? Math.round(5 * Math.min(1, Math.max(0, n(e.score) / e.of))) : 0)
  return 10   // something off the screen
}
/** Every entry of one person with its points, the oldest day first. */
export function counted(list, who) {
  const mine = list.filter((e) => e && typeof e.date === 'string' && did(e, who) && !aside(e)).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0), first = new Map()
  for (const e of mine) if (e.kind === 'lesson' && !first.has(e.lesson)) first.set(e.lesson, e.date)
  return mine.map((e) => ({ e, points: worth(e, e.kind === 'lesson' && first.get(e.lesson) < e.date) }))
}
const back = (day, k) => new Date(Date.parse(day + 'T00:00:00Z') - k * 864e5).toISOString().slice(0, 10)
/** The Monday of the week a day is in. */
export const monday = (day) => back(day, (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7)
export function tally(list, who, today) {
  let day = 0, week = 0, all = 0; const from = monday(today)
  for (const { e, points } of counted(list, who)) { all += points; if (e.date === today) day += points; if (e.date >= from && e.date <= today) week += points }
  const goal = goalOf(list, who, today)
  return { today: day, week, all, goal: goal.points, reached: day >= goal.points }
}
/** The goal somebody picked last, on any phone. It holds from the day it was picked. */
export function goalOf(list, who, today) {
  let last = null
  for (const e of list) if (e?.kind === 'goal' && e.who === who && e.date <= today && (!last || e.date > last.date)) last = e
  return GOALS.find((g) => g.points === last?.points) ?? USUAL
}
/** Days in a row with something done by either of you. One missed day in any seven is shore leave. */
export function streak(list, today) {
  const days = new Set(list.filter((e) => !aside(e)).map((e) => e.date))
  let n = 0, missed = 99, day = days.has(today) ? today : back(today, 1)
  for (let i = 0; i < 5000; i++, day = back(day, 1)) {
    missed++
    if (days.has(day)) n++
    else if (missed >= 7 && days.has(back(day, 1))) missed = 0
    else break
  }
  return n
}
