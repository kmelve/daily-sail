// What's new, for people who sail here. The newest stands first. A change that somebody would notice brings its own entry, in the same
// pull request: what you can do now, in a sailor's words, never how it was built. `on` is the day it goes into the app, Pacific time.
// Never change an id: a phone remembers the last one it has seen.
export const NEWS = [
  { id: 'each-day', on: '2027-01-04', what: 'A daily course that changes', say: 'The wind now runs from light air to fresh, and most days have a twist: puffs, a current, shifts or a longer lap. Everybody gets the same one.' },
  { id: 'address', on: '2027-01-02', what: 'A new address: dailysail.app', say: 'Old links bring you here, and your log and your crew come along. Is the app on your Home Screen? Open it there, and a line above the small games shows how to move it.' },
  { id: 'lost-phone', on: '2026-12-31', what: 'Sign out a phone you lost', say: 'In “Your crew”, under “Another phone of yours”, you can sign out everywhere else. The phone in your hand stays in. It takes your passkey, so nobody else can do it.' },
  { id: 'sailor', on: '2026-12-31', what: 'Somebody at the tiller', say: 'In the new 3D view, a sailor now steers your boat and changes sides when you tack. From the cockpit you see your own arm.' },
  { id: 'apps', on: '2026-12-31', what: 'Let an assistant follow your crew', say: 'Connect one with the sign-in you have. It can read your crew’s log, and some can tell you when somebody finishes a sail. You find it under your crew, and you can end it there.' },
  { id: 'clear-start', on: '2026-12-31', what: 'A clear start', say: 'On Thursdays the last buoy stood right under the bow as you started. Now there’s open water around you.' },
  { id: 'more-sea', on: '2026-12-31', what: 'More sea on a computer', say: 'The controls now stand in the two lower corners, so the boat has nearly the whole height. A tablet on its side gets the same.' },
  { id: 'unstuck', on: '2026-12-31', what: 'Getting going again in lesson 1', say: 'Point straight at the wind and you stop. Now the crew helps push the bow round, so you’re soon sailing again.' },
  { id: 'welcome-back', on: '2026-12-31', what: 'Cast off from the first screen', say: 'If you’ve sailed here before, one button takes you straight out on today’s course. The other ways to sail are right beside it.' },
  { id: 'gap', on: '2026-12-31', what: 'How you’re doing, at each mark', say: 'Round a mark, and for three seconds the clock shows how far ahead of the time to beat you are, or how far behind.' },
  { id: 'lap-picture', on: '2026-12-31', what: 'Send a picture of your lap', say: 'After the daily course, “Send your lap” gives you a picture of the way you sailed, with a link that lets a friend race it.' },
  { id: 'long-tiller', on: '2026-12-31', what: 'See the tiller move', say: 'Sail from the cockpit in the new 3D view and the tiller is right in front of you. It swings as you steer.' },
  { id: 'best-kept', on: '2026-12-31', what: 'Your fastest lap and your pennants both stay', say: 'A faster lap no longer costs you points when it’s a messy one. The day keeps your best time and your most pennants, also when you sail on two phones.' },
  { id: 'story', on: '2026-12-31', what: 'How this was built', say: 'Read who made the game, how a change gets in and what it stands on. It’s linked at the bottom of the page, beside this list.' },
  { id: 'reef-words', on: '2026-12-31', what: 'Know when to reef', say: 'To reef is to make the mainsail smaller when the wind picks up. The reef line now tells you when there’s no need yet, when to let the sheet out first, and when to go.' },
  { id: 'true-touch', on: '2026-12-31', what: 'Boats touch when they look like they touch', say: 'On the chart, a near miss now shows water between the hulls. Whoever should have kept clear still sails a full circle.' },
  { id: 'quiet-radio', on: '2026-12-31', what: 'A radio that’s quiet until it matters', say: 'Small boats no longer call you. A ship calls once, if you keep heading for it. “On the radio” in the small games shows when you’d use one, and what to say.' },
  { id: 'new-sea', on: '2026-12-31', what: 'A new 3D sea', say: 'Newer browsers now get a sea drawn in a new way. Others keep the one they had. You can switch in Settings, under 3D view.' },
  { id: 'open-sea', on: '2026-12-31', what: 'The sea fills the first screen', say: '“Start sailing” takes you down to the ways to sail.' },
  { id: 'past-days', on: '2026-12-31', what: 'Sail another day', say: 'Pick a date back to 1940 and sail in that day’s wind, or take one of your own sails again. You find it under Realistic.' },
  { id: 'gauges', on: '2026-12-31', what: 'Instruments', say: 'Press your speed while you sail. You get the wind you feel, the true wind, your heading, your heel and the way to the next mark.' },
  { id: 'nine-boats', on: '2026-12-31', what: 'Other boats you can tell apart', say: 'From a sailboat to a tanker, each kind has its own shape, its real size and its own lights at night.' },
  { id: 'dare', on: '2026-12-30', what: 'Dare a friend', say: 'After the daily course you can send a link with your lap in it. Your friend sails the same course, with your boat alongside.' },
  { id: 'crew-name', on: '2026-12-30', what: 'Start a crew with your first name', say: 'No email and no password. Your face, your finger or your screen lock brings you back in on another phone.' },
  { id: 'live-race', on: '2026-12-30', what: 'Race someone in your crew, live', say: 'You start at the same moment, each on your own phone, and see each other on the water.' },
  { id: 'look-round', on: '2026-12-29', what: 'Look around', say: 'Drag the water in the 3D view to turn your head.' },
  { id: 'how-far', on: '2026-12-29', what: 'A short, medium or long way round', say: 'Choose how far you go in Realistic before you cast off.' },
  { id: 'harbors', on: '2026-12-28', what: 'Real harbors, anywhere by the sea', say: 'Pick a town on the coast, sail in the wind it has right now, and tie up at a real dock.' },
  { id: 'first', on: '2026-12-28', what: 'The first version', say: 'Lessons, a course that’s new each day, today’s wind, and a rope to practice knots with.' },
]
/** An entry can stand ready before its day, and nobody sees it until then. */
export const due = (day) => NEWS.filter((n) => n.on <= day)
export const TIMES = 3   // how often the line on the page comes back for somebody who leaves it alone

/** What to tell somebody who opens the app. was: what the phone kept from last time, or null. first: nobody has sailed on it yet.
    Someone new has nothing to catch up on, so they get no line, and from then on only what comes after. */
export function catchUp(was, first, news = NEWS) {
  const top = news[0].id, all = { list: [], keep: { id: top } }
  if (first) return all
  // From before the phone kept count: the newest day is news, and the rest isn't.
  const at = was ? news.findIndex((n) => n.id === was.id) : news.findIndex((n) => n.on !== news[0].on), list = news.slice(0, Math.max(0, at)), times = was?.top === top ? (was.times ?? 0) + 1 : 1
  return !list.length || times > TIMES ? all : { list, keep: { id: news[at].id, top, times } }
}
/** One line: the newest by name, and how many more. */
export const headline = (list) => `${list[0].what}${list.length > 1 ? `, and ${list.length - 1} more` : ''}`
/** The entries by day, newest first. */
export const byDay = (news = NEWS) => news.reduce((days, n) => { if (days.at(-1)?.on !== n.on) days.push({ on: n.on, list: [] }); days.at(-1).list.push(n); return days }, [])
