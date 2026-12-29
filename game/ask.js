// Which quick question comes next. Every question there is comes round once before any comes back, except one you missed:
// that one is back after a few others. It's kept on the phone, so it holds between visits and without a connection. No page code.
import { short } from './again.js'
export const SOON = 3   // how many others come before a missed one is asked again

/** All questions in the order they come: this course's own, then what your lessons covered, then the rest from easy to hard. */
export function line(key, QUESTIONS, QUIZ, lessons = [], done = new Set()) {
  const keys = [...lessons.filter((k) => done.has(k)), null, 'real', ...Object.keys(QUESTIONS)], seen = new Set()
  return [...(QUESTIONS[key] ?? []), ...keys.flatMap((k) => k === null ? QUIZ : QUESTIONS[k] ?? [])].filter((q) => !seen.has(q[0]) && seen.add(q[0]))
}
const idOf = (q) => typeof q === 'string' ? q : short(q[0])
const clean = (s) => ({ did: Array.isArray(s?.did) ? s.did.filter((v) => typeof v === 'string') : [], back: s?.back && typeof s.back === 'object' ? { ...s.back } : {}, n: Number.isInteger(s?.n) ? s.n : 0 })
/** The question to ask, or the longest ago once you've had them all. */
export function pick(state, all) {
  const { did, back, n } = clean(state), id = idOf, last = did.at(-1)
  const missed = all.filter((q) => back[id(q)] <= n && id(q) !== last).sort((a, b) => back[id(a)] - back[id(b)])[0]
  return missed ?? all.find((q) => !did.includes(id(q))) ?? all.reduce((a, b) => did.indexOf(id(b)) < did.indexOf(id(a)) ? b : a)
}
/** You've seen this one. */
export function seen(state, q) {
  const s = clean(state), id = idOf(q); if (s.did.at(-1) === id) return s
  delete s.back[id]; return { did: [...s.did.filter((d) => d !== id), id], back: s.back, n: s.n + 1 }
}
/** And this one you didn't know. */
export function missed(state, q) { const s = clean(state); s.back[idOf(q)] = s.n + SOON; return s }
/** What an older version kept, a turn for each course, becomes: you've had those. */
export function moved(old, QUESTIONS) {
  if (!old || Array.isArray(old.did)) return clean(old)
  return Object.keys(old).flatMap((k) => QUESTIONS[k] ?? []).reduce(seen, clean(null))
}
