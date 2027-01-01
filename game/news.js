// What's new, for people who sail here. The newest stands first. A change that somebody would notice brings its own entry, in the same
// pull request: what you can do now, in a sailor's words, never how it was built. `on` is the day it goes into the app, Pacific time.
// Never change an id: a phone remembers the last one it has seen.
export const NEWS = [
  { id: 'welcome', on: '2027-01-01', what: 'Daily sail is here', say: 'Learn to sail, a little every day. There are 24 short lessons, a new course each day, real wind from anywhere in the world, and races with your own crew.' },
]
/** An entry can stand ready before its day, and nobody sees it until then. Never an empty list, whatever a phone's clock says. */
export const due = (day, news = NEWS) => { const list = news.filter((n) => n.on <= day); return list.length ? list : news.slice(-1) }
export const TIMES = 3   // how often the line on the page comes back for somebody who leaves it alone

/** What to tell somebody who opens the app. was: what the phone kept from last time, or null. first: nobody has sailed on it yet.
    Someone new has nothing to catch up on, so they get no line, and from then on only what comes after. */
export function catchUp(was, first, news = NEWS) {
  const top = news[0].id, all = { list: [], keep: { id: top } }
  if (first) return all
  // Somebody who has sailed, on a phone that kept no count: the newest day is news, and the rest isn't.
  const at = was ? news.findIndex((n) => n.id === was.id) : news.findIndex((n) => n.on !== news[0].on), list = news.slice(0, Math.max(0, at)), times = was?.top === top ? (was.times ?? 0) + 1 : 1
  return !list.length || times > TIMES ? all : { list, keep: { id: news[at].id, top, times } }
}
/** One line: the newest by name, and how many more. */
export const headline = (list) => `${list[0].what}${list.length > 1 ? `, and ${list.length - 1} more` : ''}`
/** The entries by day, newest first. */
export const byDay = (news = NEWS) => news.reduce((days, n) => { if (days.at(-1)?.on !== n.on) days.push({ on: n.on, list: [] }); days.at(-1).list.push(n); return days }, [])
