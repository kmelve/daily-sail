// Two entries for the same thing on the same day: from two tries, or from two phones that hadn't heard of each other. Nothing
// better that either of them has gets lost. The phone and the server keep by the same file. No page code in here.
import * as A from './again.js'
import { worth } from './points.js'
import * as Rk from './ranks.js'
import { better } from './routes.js'

const num = (v) => typeof v === 'number' && Number.isFinite(v)
/** What stays of `now`, which comes in, and `old`, which is there. It's one of the two themselves when that one has it all. */
export function best(now, old) {
  if (!now || !old || now.kind !== old.kind) return now
  if (now.kind === 'lap') {
    // The faster lap, and the most pennants of the day: they give the points, and a fast lap can be a messy one.
    if (!num(now.ms) || !num(old.ms)) return num(old.ms) ? old : now
    const fast = now.ms < old.ms || (now.ms === old.ms && (now.track || !old.track)) ? now : old, most = Math.max(...[now, old].map((e) => num(e.pennants) ? e.pennants : 0))
    return most > (num(fast.pennants) ? fast.pennants : 0) ? { ...fast, pennants: most } : fast
  }
  if (now.kind === 'real') return !num(now.ms) ? old : !num(old.ms) || better(now, old, worth) ? now : old
  if (now.kind === 'game') { const of = (e) => num(e.score) && num(e.of) && e.of > 0 ? e.score / e.of : -1; return of(now) >= of(old) ? now : old }
  return now.kind === 'feat' ? Rk.joined(now, old) : now.kind === 'again' ? A.joined(now, old) : now
}
