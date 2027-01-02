// What's new, for people who sail here, and how the game came to be: from the first version until now. The newest stands first. A change
// that somebody would notice brings its own entry, in the same pull request: what you can do now, in a sailor's words, never how it was
// built. Small repairs stay out. `on` is the day it goes into the app, Pacific time. Never change an id: a phone remembers the last one it has seen.
export const NEWS = [
  { id: 'each-day', on: '2027-01-04', what: 'A daily course that changes', say: 'The wind now runs from light air to fresh, and most days have a twist: puffs, a current, shifts or a longer lap. Everybody gets the same one.' },
  { id: 'swell', on: '2027-01-02', what: 'Ocean swell', say: 'On open sea, long waves from far away lift the boat, as high as the sea model says they are this hour. Try “Off the Golden Gate” or “West of Bergen”. Settings can make it gentler.' },
  { id: 'own-weather', on: '2027-01-02', what: 'Weather you set yourself', say: 'In Realistic you can pick the sky, the wind, the waves and the light. Sail in a thunderstorm off Bergen, or in fog at sunset, and go back to the forecast with one tap.' },
  { id: 'work-boats', on: '2027-01-02', what: 'Boats that look the part', say: 'Pilot, rescue, patrol and navy boats now have a shape of their own. In Realistic you can also meet one with its blue light flashing, and learn to give it room.' },
  { id: 'controls', on: '2027-01-02', what: 'Try the controls first', say: 'In less than a minute you try each one while the crew sails the boat. If you’ve sailed here before, you find it in Settings and above the lessons.' },
  { id: 'service-boats', on: '2027-01-02', what: 'Pilots, patrols, rescue and navy', say: 'The real boats around you in Realistic now include these too. Come close to one, and you hear what to do near it on the water.' },
  { id: 'boat-names', on: '2027-01-02', what: 'The other boats have names', say: 'In Realistic you now see what the boats around you are called. Where the tag says “Real”, it’s the name of a boat that’s out there right now.' },
  { id: 'sky', on: '2027-01-01', what: 'The sky of the forecast', say: 'In Realistic, the 3D view has the weather of the hour you sail in: clouds, rain, snow, thunder or fog.' },
  { id: 'radio-hand', on: '2027-01-01', what: 'A boat radio in your hand', say: '“On the radio” now has one. Turn the knobs, pick the channel, hold the button to talk, and let go to hear who answers.' },
  { id: 'weather-sounds', on: '2027-01-01', what: 'Hear the weather', say: 'In realistic sailing you hear the day that’s outside: rain on the deck, crests that break, fog that swallows the wind, thunder far off. And a gull, when you’re near the shore.' },
  { id: 'nordic', on: '2027-01-01', what: 'Yr’s wind in the Nordic countries', say: 'Sail off Norway, Sweden, Denmark, Finland or Iceland in Realistic, and the wind comes from Yr, which has the finest forecast there.' },
  { id: 'your-agent', on: '2027-01-01', what: 'Connect your agent', say: 'The assistant or coding agent you already use can read your crew’s log, look up the wind and tell you what’s new. The steps for each app are at the bottom of the page.' },
  { id: 'us-weather', on: '2027-01-01', what: 'Closer to the real weather in the US', say: 'Realistic now takes its wind, its warnings and its tide from the national weather and ocean services, for any US town by the sea.' },
  { id: 'reef-line', on: '2027-01-01', what: 'The reef line is always there', say: 'In Realistic you can always see the line that makes the mainsail smaller, also on a day when you won’t need it.' },
  { id: 'details', on: '2027-01-01', what: 'Tell us what went wrong', say: '“Copy technical details”, at the bottom of the page, copies what your browser draws with and how fast. Paste it where you tell somebody about a problem.' },
  { id: 'welcome', on: '2027-01-01', what: 'Daily sail is here', say: 'Learn to sail, a little every day. There are 24 short lessons, a new course each day, real wind from anywhere in the world, and races with your own crew.' },
  { id: 'address', on: '2026-12-31', what: 'An address of its own', say: 'Daily sail moved to dailysail.app. Old links still bring you here, and your log and your crew come along.' },
  { id: 'lost-phone', on: '2026-12-31', what: 'Sign out a phone you lost', say: 'In “Your crew”, under “Another phone of yours”, you can sign out everywhere else. The phone in your hand stays in. It takes your passkey, so nobody else can do it.' },
  { id: 'sailor', on: '2026-12-31', what: 'Somebody at the tiller', say: 'In the new 3D view, a sailor steers your boat and changes sides when you tack. From the cockpit you see your own arm, and the tiller swings as you steer.' },
  { id: 'apps', on: '2026-12-31', what: 'An assistant that follows your crew', say: 'Connect one with the sign-in you have. Some can tell you when somebody finishes a sail. You find it under your crew, and you can end it there.' },
  { id: 'welcome-back', on: '2026-12-31', what: 'Cast off from the first screen', say: 'If you’ve sailed here before, one button takes you straight out on today’s course. The other ways to sail are right beside it.' },
  { id: 'gap', on: '2026-12-31', what: 'How you’re doing, at each mark', say: 'Round a mark, and for three seconds the clock shows how far ahead of the time to beat you are, or how far behind.' },
  { id: 'lap-picture', on: '2026-12-31', what: 'Send a picture of your lap', say: 'After the daily course, “Send your lap” gives you a picture of the way you sailed, with a link that lets a friend race it.' },
  { id: 'quiet-radio', on: '2026-12-31', what: 'A radio that’s quiet until it matters', say: 'Small boats no longer call you. A ship calls once, if you keep heading for it. “On the radio” in the small games shows when you’d use one, and what to say.' },
  { id: 'new-sea', on: '2026-12-31', what: 'A new 3D sea', say: 'Newer browsers get a sea drawn in a new way, and it fills the first screen. Others keep the one they had. You can switch in Settings, under 3D view.' },
  { id: 'past-days', on: '2026-12-31', what: 'Sail another day', say: 'Pick a date back to 1940 and sail in that day’s wind, or take one of your own sails again. You find it under Realistic.' },
  { id: 'gauges', on: '2026-12-31', what: 'Instruments', say: 'Press your speed while you sail. You get the wind you feel, the true wind, your heading, your heel and the way to the next mark.' },
  { id: 'nine-boats', on: '2026-12-31', what: 'Other boats you can tell apart', say: 'From a sailboat to a tanker, each kind has its own shape, its real size and its own lights at night.' },
  { id: 'dare', on: '2026-12-30', what: 'Dare a friend', say: 'After the daily course you can send a link with your lap in it. Your friend sails the same course, with your boat alongside.' },
  { id: 'crew-name', on: '2026-12-30', what: 'Start a crew with your first name', say: 'No email and no password. Your face, your finger or your screen lock brings you back in on another phone.' },
  { id: 'live-race', on: '2026-12-30', what: 'Race someone in your crew, live', say: 'You start at the same moment, each on your own phone, and see each other on the water.' },
  { id: 'look-round', on: '2026-12-29', what: 'Look around', say: 'Drag the water in the 3D view to turn your head.' },
  { id: 'how-far', on: '2026-12-29', what: 'A short, medium or long way round', say: 'Choose how far you go in Realistic before you cast off.' },
  { id: 'crews', on: '2026-12-28', what: 'A crew of your own', say: 'Invite the people you sail with. You get the same course every day and share one log, and nobody else can see it.' },
  { id: 'harbors', on: '2026-12-28', what: 'Real harbors, anywhere by the sea', say: 'Pick a town on the coast, sail in the wind it has right now, and tie up at a real dock. Two lessons show how: picking up a mooring, and coming alongside.' },
  { id: 'other-boats', on: '2026-12-28', what: 'You’re not alone out there', say: 'Other boats cross your way. Who keeps clear depends on the wind and on who meets whom, and the game tells you when it’s you.' },
  { id: 'pelican', on: '2026-12-28', what: 'A pelican with opinions', say: 'It sits down beside your results and says what it thinks of them. It’s rarely impressed. If you’d rather sail in peace, you can turn it off in Settings.' },
  { id: 'points', on: '2026-12-28', what: 'Points, badges and ranks', say: 'Pick a goal for the day, and laps, knots and questions all count toward it. What you got wrong comes back until you know it.' },
  { id: 'night', on: '2026-12-28', what: 'The sun goes down', say: 'The light follows the hour where you sail. After dark every boat shows its lights, and you learn to read them.' },
  { id: 'mishaps', on: '2026-12-28', what: 'Mistakes have consequences', say: 'Jibe by accident, press on with too much sail or forget the shore, and something happens. Each time there’s a way back, and you learn it on the spot.' },
  { id: 'sound', on: '2026-12-28', what: 'Hear the wind and the sail', say: 'The sail flutters when it’s almost right, flogs when it’s far out, and goes quiet when you’ve trimmed it.' },
  { id: 'first', on: '2026-12-28', what: 'The first version', say: 'Lessons, a course that’s new each day, today’s wind, and a rope to practice knots with.' },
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
