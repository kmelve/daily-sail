// The radio. Four short lessons on how to talk on one, and the made-up boats that call you when you come too close.
// People may use these words at sea, so what stands here was read at the US Coast Guard and the authorities in SOURCES on December 31,
// 2026, and says so where countries differ. In the game nothing is ever sent, and a real boat never says a word. No page code in here.
import { FLEET, isHuge } from './fleet.js'
const norm = (a) => ((((a + 180) % 360) + 360) % 360) - 180, rad = Math.PI / 180

/* The lessons. A call to build has lines in order: you say one, 'they' say one, 'do' is something your hands do. A question has its
   right answer first, as in quiz.js. */
const you = (text) => ({ by: 'you', text }), they = (text) => ({ by: 'they', text }), act = (text) => ({ by: 'do', text })
const SERIOUS = ['Mayday', 'Pan-pan', 'Sécurité', 'An ordinary call'], how = (what, right, why) => ({ ask: what, list: [SERIOUS[right], ...SERIOUS.filter((_, i) => i !== right)], why, fixed: SERIOUS })
const USES = ['Turn, so they see it', 'Call on the radio', 'Sound the horn', 'Just listen'], use = (ask, right, why) => ({ ask, list: [USES[right], ...USES.filter((_, i) => i !== right)], why, fixed: USES })
export const RADIO = [
  { key: 'when', title: 'When do you use it?', idea: 'Rarely. Small boats don’t call about who gives way: they look, and turn early. You talk when you need something, when a ship calls, or when you can’t tell what it’ll do.', items: [
    use('Another sailboat comes closer, and it’s yours to give way.', 0, 'They can see a turn. Agreeing on the radio who goes where is how boats misunderstand each other, so the UK warns against it.'),
    use('You want to cross a channel, and can’t tell which way a ship will turn.', 1, 'Call early, and stay clear until you know. In US waters ships listen to 13. Elsewhere, start on 16.'),
    use('Fog is on its way, and you want to know where the ships are.', 3, 'Ships tell the harbor’s traffic service where they are and where they’re going. San Francisco’s is on channel 14, and others have their own.'),
    use('A motorboat comes straight at you, and doesn’t seem to see you.', 2, 'Five short blasts mean that you doubt what they’re doing (rule 34). Then get out of the way, whoever is right.'),
    use('You’re ahead of a ship, and it gives five short blasts.', 0, 'It doubts what you’re doing, and fears a collision. Get out of the way at once, and don’t stop to talk about it.'),
    { ask: 'A ship is worried, and calls you on 16. You’re the sailboat Daisy. Answer it.', name: 'answering a ship', lines: [they('“Sailboat on my port bow, this is the cargo ship Pacific Larch. What are your intentions? Over.”'), you('“Pacific Larch, this is the sailboat Daisy.”'), you('“I’ll turn now and pass behind you.”'), you('“Over.”'), they('“Daisy, you pass behind me. Thank you. Pacific Larch out.”'), act('Turn now, and so much that they can see it.')],
      why: 'Their name, your name, what you’ll do, over. Then do it. Words don’t move a boat, and a clear turn tells them it’s really happening.' },
  ] },
  { key: 'call', title: 'Call another boat', idea: 'Everybody on a channel hears you, and only one can talk at a time. So listen first, say who you want and who you are, and move to another channel to talk.', items: [
    { ask: 'You’re the sailboat Daisy, and you want to talk to Bluebird. Make the call.', name: 'calling another boat', lines: [act('Listen first. Nobody is talking.'), you('“Bluebird, Bluebird, Bluebird.”'), you('“This is Daisy.”'), you('“Over.”'), act('Let go of the button and wait.'), they('“Daisy, this is Bluebird. Go to 68. Over.”'), you('“Going to 68. Out.”'), act('Turn to 68, listen, and call again there.')],
      why: 'Who you want, who you are, over. The talk itself goes on another channel, because the one for calling has to stay free.' },
    { ask: 'Which channel do you call on?', list: ['16', '13', '70'], why: 'Everybody listens to 16. In US waters you can call other pleasure boats on 9 too. Never talk on 70: it’s for digital calls.' },
    { ask: 'What does “over” mean?', list: ['I’m done, and I’m waiting for your answer', 'I’m done, and you don’t have to answer', 'I heard you'], why: '“Out” is the one that ends the talk. So “over and out” says two things that can’t both be true.' },
    { ask: 'You talk, and hear nothing back. What did you most likely forget?', list: ['To let go of the button', 'To talk louder', 'To say it faster'], why: 'A marine radio can’t hear while it sends. Hold the button, talk, let go, listen.' },
    { ask: 'You want to know if your radio works. Where do you ask?', list: ['On a channel for talk', 'On 16', 'On 70'], why: 'Keep 16 free for calls and for help. And never test a radio with a mayday: people come out to look for you.' },
  ] },
  { key: 'mayday', title: 'Mayday', idea: 'Mayday is for grave danger to a boat or a life, right now. The order matters: who and where come first, so that they can find you even if the radio dies halfway.', items: [
    { ask: 'You’re the sailboat Daisy. You’re sinking, with four people aboard. Make the call.', name: 'a mayday', lines: [act('Turn to channel 16.'), you('“Mayday, mayday, mayday.”'), you('“This is Daisy, Daisy, Daisy.” And your call sign, if you have one.'), you('“Mayday, Daisy.”'), you('Where you are: “Half a mile south of the pier.” Or the numbers from the GPS.'), you('What’s wrong: “We’re sinking.”'), you('What you need: “We need to be taken off.”'), you('How many: “Four people aboard.”'), you('“Over.”'), act('Let go, listen, and say it all again until somebody answers.')],
      why: 'Mayday, who, where, what’s wrong, what you need, how many. Keep that list beside the radio, because nobody remembers it in a real one.' },
    { ask: 'When do you press the red button under the cover?', list: ['In a mayday, before you talk', 'To see if it works', 'To call a friend'], why: 'Hold it until the alarm is sent, wait 15 seconds, then talk on 16. Give the radio its MMSI number and a GPS first.' },
    { ask: 'You hear a mayday from another boat. What do you do first?', list: ['Stay quiet, and listen', 'Ask them how it’s going', 'Switch to another channel'], why: 'Leave the channel to them. If nobody answers, you have to: say you heard it, and pass it on to the coast guard.' },
    { ask: 'Nobody answers your mayday. What now?', list: ['Say all of it again, and stay by the radio', 'Switch the radio off and on', 'Try 68 instead'], why: 'Somebody may hear you and not reach you. Go on until you get an answer.' },
  ] },
  { key: 'serious', title: 'How serious is it?', idea: 'Three words open the calls that everybody has to hear, each said three times. Mayday: grave danger, right now. Pan-pan: urgent, but nobody is about to go under. Sécurité: a warning for everyone. You say them mayday, pahn-pahn and say-cure-it-tay.', items: [
    how('Water comes in faster than you can pump it out.', 0, 'The boat may be lost, and the people with it. That’s a mayday.'),
    how('Someone fell in, and you’ve lost sight of them.', 0, 'A life is in grave danger right now. Mayday, and somebody keeps looking.'),
    how('Your engine has stopped, there’s no wind, and you drift slowly. The rocks are far off.', 1, 'You need help, and there’s time. If the rocks get close, it becomes a mayday.'),
    how('A crew member broke an arm. They’re awake, and in pain.', 1, 'Urgent, but not a grave danger to their life. If it gets worse, it becomes a mayday.'),
    how('Your rudder is stuck, far from anything you could hit.', 1, 'You can’t steer, so others have to know, and you may need a tow. Nobody is in grave danger yet.'),
    how('A tree trunk floats where the ships go.', 2, 'It’s a danger to everyone who passes, and not to you. Sécurité, and then where it is.'),
    how('You want to ask a marina for a place tonight.', 3, 'Call them by name, on the channel they listen to. Keep it short.'),
  ] },
]
/** Every question by the name the log knows it by: "call-0". */
export const itemOf = (id) => { const [key, n] = String(id).split('-'), l = RADIO.find((l) => l.key === key), item = l && /^\d+$/.test(n ?? '') && l.items[+n]; return item ? { ...item, id, lesson: l } : null }
export const itemsOf = (key) => RADIO.find((l) => l.key === key).items.map((_, i) => itemOf(`${key}-${i}`))
// Two things that don't come next, for each line you have to find.
const NEVER = ['“Over and out.”', '“Hello? Can anybody hear me?”', '“Testing, one, two, three.”']
export function nextOf(lines, at, random = Math.random) {
  const later = lines.slice(at + 1).filter((l) => l.by !== 'they').map((l) => l.text), wrong = [...later.slice(0, 1), ...later.slice(1).sort(() => random() - 0.5), ...NEVER].slice(0, 2)
  return [lines[at].text, ...wrong]
}

export const COUNTRIES = [
  ['United States', 'A pleasure boat that stays in US waters needs no license for this kind of radio. One that sails to another country does.', 'https://navcen.uscg.gov/radio-information-for-boaters'],
  ['United Kingdom', 'The boat needs a license, also for a radio in your hand. Whoever talks needs a certificate, or somebody beside them who has one.', 'https://www.rya.org.uk/regulations/licensing-onboard-electronics/'],
  ['Norway', 'The boat needs a license, and you need a certificate to use a radio with the red button.', 'https://www.sdir.no/en/Leisure-boat/maritim-radio-for-fritidsbatbrukere/radiolisens-for-fritidsbat/'],
]
export const SOURCES = [
  ['the US Coast Guard on radio for boaters', 'https://navcen.uscg.gov/radio-information-for-boaters'], ['its list of channels', 'https://www.navcen.uscg.gov/us-vhf-channel-information'], ['the UK on the radio and collisions', 'https://www.gov.uk/government/publications/mgn-324-mf-amendment-2-navigation-watchkeeping-safety-use-of-very-high-frequency-vhf-radio-and-automatic-identification-system-ais/mgn-324-mf-amendment-2'], ['the US rule on the horn', 'https://www.law.cornell.edu/cfr/text/33/83.34'], ['San Francisco’s traffic service', 'https://navcen.uscg.gov/sites/default/files/pdf/VTS%20User%20Guides/VTS_SF_UserManual_APR2025.pdf'],
  ['the US rules on pan-pan', 'https://www.law.cornell.edu/cfr/text/47/80.327'], ['and on sécurité', 'https://www.law.cornell.edu/cfr/text/47/80.329'],
  ['the UK coast guard’s steps for small boats', 'https://www.gov.uk/government/publications/gmdss-sea-areas-and-procedures-for-small-boat-users/gmdss-vhf-dsc-procedures-for-small-boat-users'], ['Ireland’s', 'https://www.gov.ie/en/publication/9b42f6-maritime-radio-operating-procedures-for-small-craft/'],
]
export const COURSES = [['The BoatUS Foundation', 'https://boatus.org/marine-radio'], ['the RYA in the UK', 'https://www.rya.org.uk/course-finder/marine-radio-src-course-and-exam/']]

/* On the water. Small boats don't call each other about who gives way: they look, and turn early. So do you, and then nobody says a word.
   A big made-up one that you're heading right at, and that can't tell what you'll do, sounds five short blasts (rule 34). Only the biggest
   ones see it coming from far enough to call you first, and never more than once in a sail. They call on 16, because that's where a small
   boat listens. The other way round, you call them on 13 in US waters. */
export const ON = { sure: 5, call: [15, 40], blow: 13, near: 25, wait: 13, trust: 9, told: 7, last: 5 }   // seconds, and near in metres
const NAMES = { ship: ['Ocean Juniper', 'Pacific Larch', 'Atlantic Birch'], tanker: ['Silver Tern', 'Polar Willow', 'Blue Heron'], liner: ['Queen of Clubs', 'Star of the North'] }
export const nameFor = (o, i = 0) => { const l = NAMES[o.kind] ?? NAMES.ship; return l[Math.abs(Math.floor((o.seed ?? 0) + i)) % l.length] }
/** Where you are, seen from their boat, in the words they'd use. whose: 'my' when they say it, 'your' when you do. */
export function whereFrom(o, me, whose = 'my') {
  const s = norm(Math.atan2(me.x - o.x, me.z - o.z) / rad - o.h), side = s > 0 ? 'starboard' : 'port', a = Math.abs(s), them = whose === 'my' ? 'me' : 'you'
  return a < 12 ? `ahead of ${them}` : a < 70 ? `on ${whose} ${side} bow` : a < 125 ? `on ${whose} ${side} side` : `behind ${them}`
}
/** Whether a boat of this kind ever calls. */
export const calls = (kind) => isHuge(kind)
/** What they say, and what you can answer. It's always yours to keep clear of them. */
export function talk(o, me, name) {
  const kind = FLEET[o.kind].word.toLowerCase(), call = `${name}, this is the sailboat ${whereFrom(o, me, 'your')}.`
  return { channel: 16, name, kind, says: `Sailboat ${whereFrom(o, me)}, this is the ${kind} ${name}. What are your intentions? Over.`, answers: [
    { word: 'Keep clear', ok: true, says: `${call} I’ll turn now and keep clear of you. Over.`, then: 'Now do it: turn early, and so much that they can see it.' },
    { word: 'Hold my course', ok: false, says: `${call} I’ll hold my course. Over.`, then: '“I can’t turn or stop for you. Please keep clear. Over.” So turn now.' }] }
}
/** Runs beside the meetings in traffic.js. how(o) says how close you'd come. T.air is the talk going on: { o, …talk, at, told }. b.events gets 'hail', 'told' and 'doubt'. */
export function onAir(b, me, T, how) {
  const A = T.air, busy = b.owes || b.done
  if (A && (busy || !T.others.includes(A.o) || A.o.owes > 0 || (A.told ? b.t > A.told + ON.told : b.t > A.at + ON.wait))) T.air = null
  if (busy) return
  for (const o of T.others) {
    const n = T.met.get(o); if (!n || o.real || o.live || !FLEET[o.kind]?.big || o.v < 1) continue   // one that lies still says nothing either
    const p = how(o), half = FLEET[o.kind].long / 2, right = p.closing && p.d < ON.near + half
    // A long hull gets to you well before its middle does.
    const left = p.t - half * p.t / Math.max(1, Math.sqrt(Math.max(0, p.now ** 2 - p.d ** 2)))
    if (!right) { n.right = null; continue }
    n.right ??= b.t; if (b.t < n.right + ON.sure) continue   // a boat that's just turning may be clear in a moment
    if (calls(o.kind) && !T.calls && !o.horn && p.t > ON.call[0] && p.t < ON.call[1] && left > ON.last) { T.calls = 1; T.air = { o, at: b.t, told: 0, ...talk(o, me, nameFor(o, T.others.indexOf(o))) }; b.events.push('hail'); continue }
    // You said you'd keep clear, or they still wait for an answer: they give you a moment to do it, but not the last one.
    if (o.horn || left > ON.last && (p.t > ON.blow || T.air?.o === o && b.t < (T.air.told ? T.air.told + (T.air.answer.ok ? ON.trust : 0) : T.air.at + ON.wait))) continue
    o.horn = true; if (T.air?.o === o) T.air = null
    b.events.push('doubt'); b.note = `Five short blasts: the ${FLEET[o.kind].word.toLowerCase()} can’t tell what you’re doing, and fears a collision. Turn away from it now, so they can see it.`
  }
}
/** You press an answer. */
export function reply(b, i) {
  const A = b.traffic?.air; if (!A || A.told) return null
  const answer = A.answers[i]; if (!answer) return null; A.told = b.t; A.answer = answer; b.events.push('told'); return answer
}
