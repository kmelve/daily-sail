// Who's in the log, and what to call them. The names come from the crew, or from the log itself, and never from the code.
let names = {}
export const setNames = (n) => { names = n && typeof n === 'object' ? n : {} }
export const known = () => Object.keys(names)
const looks = (id) => /^s[a-z0-9]{7}$/.test(id)   // an id made for somebody, not a name
export const nameOf = (id) => id === 'both' ? 'Together' : id === 'me' ? 'You' : names[id] ?? (looks(id) ? 'A former crew member' : id[0].toUpperCase() + id.slice(1))
/** Everyone who sails here, in a fixed order: the crew's own list, or else whoever is in the log. */
export function everyone(entries, who) {
  const list = known().length ? known() : [...new Set(entries.map((e) => e?.who))]
  return [...new Set([...list, who])].filter((w) => w && w !== 'both' && w !== 'me').sort()
}
/** A first name: one word or two, up to 16 letters with the space. The server checks the same (server/lib/crews.ts). */
export const NOT_A_NAME = 'A first name, up to 16 letters.'
export const aName = (v) => { const n = String(v ?? '').normalize('NFC').trim().replace(/ +/g, ' '); return n.length <= 16 && /^\p{L}[\p{L}\p{M}'’-]*( \p{L}[\p{L}\p{M}'’-]*)?$/u.test(n) ? n : null }
const list = (a) => a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`
/** The line under the days: who has sailed today, and whose turn it is. done: the ids that have. */
export function todayLine(ids, who, done) {
  const mates = ids.filter((i) => i !== who), me = done.includes(who), theirs = mates.filter((m) => done.includes(m)), left = mates.filter((m) => !done.includes(m))
  if (!done.length) return 'Anything counts: a lap, a knot, a call on the wind. One missed day a week is shore leave and keeps the run alive.'
  if (!mates.length) return 'You’re done for today.'
  if (who === 'both') return left.length ? `${list(theirs.map(nameOf))} ${theirs.length > 1 ? 'have' : 'has'} sailed today.` : ids.length === 2 ? 'You’ve both sailed today.' : 'Everyone has sailed today.'
  if (me && !left.length) return mates.length === 1 ? 'You’ve both sailed today.' : 'Everyone has sailed today.'
  if (me) return `You’re done for today. ${mates.length === 1 ? `${nameOf(left[0])}’s dot is open.` : `${left.length} ${left.length === 1 ? 'dot is' : 'dots are'} open.`}`
  return `${list(theirs.map(nameOf))} ${theirs.length > 1 ? 'are' : 'is'} done for today. Your dot is open.`
}
