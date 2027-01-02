// What every screen says when a service is slow, fails, has nothing to give or gave its answer hours ago.
// Opened with /bench?states=1 on a preview, and by GitHub on every pull request (tools/walk.mjs). The app runs in a frame, and
// its server is played by the answers here. The rule and the known gaps: .claude/skills/product-design/references/states.md
// and gaps.md.
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), HOUR = 36e5, NEVER = () => new Promise(() => {}), FAILS = () => { throw 0 }
export const windOf = (hoursOld = 0, now = {}) => ({ source: 'NWS', at: Date.now() - hoursOld * HOUR, alerts: [], hours: Array.from({ length: 12 }, (_, i) => ({ t: (Math.floor(Date.now() / HOUR) + i) * HOUR, kn: 11, gust: 15, from: 290, miles: 9, rain: 0, words: '', dark: false, ...now })) })
const NEWPORT = { name: 'Newport', where: 'Rhode Island, USA', country: 'US', lat: 41.486, lon: -71.327 }, sea = (f) => Array.from({ length: 34 }, (_, i) => ({ t: (Math.floor(Date.now() / 36e5) - 4 + i) * 36e5, ...f(i) }))
const KIEL = { name: 'Kiel', where: 'Germany', country: 'DE', lat: 54.42, lon: 10.2 }, crew = { crew: 's1234567', names: { s1234567: 'Ada', s2345678: 'Bo' } }

// A phone in a frame: what it remembers, what its server says, and whether it has a signal.
export async function phone({ kept = {}, answers = {}, offline = false, mute = false, size = '402x874' }) {
  localStorage.clear(); for (const [k, v] of Object.entries(kept)) localStorage.setItem('daily-sail-' + k, JSON.stringify(v))
  const f = document.createElement('iframe'); f.inert = true; const [w, h] = size.split('x'); f.style.cssText = `width:${w}px;height:${h}px;border:0`; f.src = '/'
  const box = document.createElement('div'); box.attachShadow({ mode: 'closed' }).append(f); document.getElementById('w').replaceChildren(box); const open = new Promise((r) => { f.onload = r })
  // The answers have to stand ready before the app asks its first question.
  while (f.contentWindow.location.href === 'about:blank') await wait(0)
  const W = f.contentWindow, D = W.document, real = W.fetch.bind(W)
  if (offline) Object.defineProperty(W.navigator, 'onLine', { get: () => false })
  if (mute) for (const k of ['share', 'clipboard']) Object.defineProperty(W.navigator, k, { value: undefined })   // a browser that can neither send nor copy
  let line = null; W.WebSocket = class { constructor() { line = this; if (!answers.race) setTimeout(() => this.onclose?.({ code: 1006 })) } send() {} close() {} }
  W.fetch = async (url, o) => {
    const path = new URL(url, W.location.href).pathname, key = path.startsWith('/api/') ? path.slice(5) : path.startsWith('/.well-known/') ? 'there' : path.startsWith('/shore/') ? 'shore' : null, body = o?.body ? JSON.parse(o.body) : {}
    if (!key || (key === 'shore' && !answers.shore)) return real(url, o)
    if (offline) throw new TypeError('no signal')
    let is; try { is = await (answers[key] ?? FAILS)(body) } catch (e) { return new W.Response(JSON.stringify({ error: e || 'unavailable' }), { status: e === 'join' ? 401 : 503 }) }
    return new W.Response(JSON.stringify(is), { status: 200 })
  }
  const $ = (s) => D.querySelector(s), read = (s) => ($(s)?.textContent ?? '').replace(/\s+/g, ' ').trim()
  const p = { $, read, W, D, frame: f, tap: (s) => $(s).click(), type: (s, v) => { $(s).value = v },
    async says(s, words, ms = 5000) { for (const end = Date.now() + ms; Date.now() < end; await wait(60)) if (words.test(read(s))) return true; return false } }
  // The race room answers with this.
  p.race = async (says) => { for (let i = 0; i < 60 && !line?.onmessage; i++) await wait(50); line.onopen(); line.onmessage({ data: JSON.stringify({ now: Date.now(), ...says }) }) }
  await open; await wait(400); for (let i = 0; i < 100 && !read('#title'); i++) await wait(50)   // a slow computer is still starting the app
  return p
}
const real = (p) => p.tap('#mode-real'), where = async (p) => { real(p); p.tap('#whereGo'); p.type('#whereName', 'Kiel'); p.$('#whereForm').requestSubmit() }, harbor = async (p) => { real(p); await wait(200); p.tap('#toHarbor input') }
const wind = { wind: () => windOf() }, boats = { ...wind, boats: () => ({ boats: [], from: [] }) }
const old = async (p) => { real(p); await wait(100); p.tap('#whenGo'); p.type('#dayIs', '1953-01-31'); p.$('#dayForm').requestSubmit() }, thatDay = () => ({ ...windOf(), source: 'Open-Meteo', zone: 'Europe/Berlin', alerts: null, level: null, current: null, hours: Array.from({ length: 24 }, (_, i) => ({ ...windOf().hours[0], t: Date.UTC(1953, 0, 31, i) })) })

// [what it is, the phone, what a person does, where the words stand, what they have to say, and for a known gap its name in gaps.md]
const STATES = [
  ['wind, loading', { answers: { wind: NEVER } }, real, '#source', /^Getting today’s wind/],
  ['wind, loading: the numbers look like a guess', { answers: { wind: NEVER } }, real, '#water', /A guess:/],
  ['wind, failed', {}, real, '#source', /didn’t answer\. These numbers are a guess/],
  ['wind, failed: a way to try again', {}, real, '#askWind', /Try again.*Enter the wind yourself/],
  ['wind, no signal', { offline: true }, real, '#source', /^No signal right now.*a guess/],
  ['wind, answered', { answers: wind }, real, '#source', /^National Weather Service, \d/],
  ['wind, too old to use', { kept: { forecast: windOf(9) } }, real, '#source', /a guess/],
  ['wind, an hour old isn’t “right now”', { kept: { forecast: windOf(5) } }, real, '#title', /^Richmond$/],
  ['wind, fresh', { answers: wind }, async (p) => { real(p); await p.says('#source', /^National/) }, '#title', /^Richmond right now$/],
  ['wind, hours old and a newer one on its way', { kept: { forecast: windOf(5) }, answers: { wind: NEVER } }, real, '#source', /^Getting newer wind… This forecast is from 5 hours ago/],
  ['wind, hours old and a newer one failed', { kept: { forecast: windOf(5) } }, real, '#source', /^The weather service didn’t answer\. This forecast is from 5 hours ago/],
  ['wind, hours old and a newer one failed: a way to try again', { kept: { forecast: windOf(5) } }, real, '#askWind', /Try again/],
  ['wind, hours old and no signal', { kept: { forecast: windOf(5) }, offline: true }, real, '#source', /^No signal right now.*This forecast is from 5 hours ago/],
  ['wind, the server itself only has an old one', { answers: { wind: () => windOf(3) } }, real, '#source', /^This forecast is from 3 hours ago/],
  ['warnings, looked for and none', { answers: wind }, real, '#source', /^National Weather Service, \d+:\d\d [AP]M\. Not for navigation/],
  ['warnings, failed', { answers: { wind: () => ({ ...windOf(), alerts: null }) } }, real, '#source', /Weather warnings couldn’t be loaded/],
  ['warnings, failed: before you go', { answers: { wind: () => ({ ...windOf(), alerts: null, hours: windOf().hours.map((h) => ({ ...h, kn: 9, gust: 11 })) }) } }, async (p) => { real(p); await p.says('#source', /couldn’t be loaded/); p.tap('#wouldGo') }, '#verdict', /Look for weather warnings first|stay in/i],
  ['warnings, elsewhere', { kept: { there: { ...KIEL, zone: 'Europe/Berlin', f: null } }, answers: { place: () => ({ ...windOf(), source: 'Open-Meteo', zone: 'Europe/Berlin', level: null, current: null }) } }, real, '#source', /^Open-Meteo.*Weather warnings aren’t included, because we only have them for the US/],
  ['warnings, in the Nordic countries', { kept: { there: { ...KIEL, zone: 'Europe/Berlin', f: null } }, answers: { place: () => ({ ...windOf(), source: 'Yr', zone: 'Europe/Oslo', level: null, current: null }) } }, real, '#source', /^Yr, from MET Norway, .*Weather warnings aren’t included, because we only have them for the US/],
  ['warnings, another place in the US', { kept: { there: { ...NEWPORT, zone: 'America/New_York', f: null } }, answers: { place: () => ({ ...windOf(), alerts: [{ name: 'Gale Warning', start: Date.now() - 36e5, end: Date.now() + 6 * 36e5 }], zone: 'America/New_York', level: null, current: null }) } }, async (p) => { real(p); await p.says('#source', /^National/); p.tap('#wouldGo') }, '#verdict', /There’s a gale warning out/],
  ['warnings, another place in the US and its service is down', { kept: { there: { ...NEWPORT, zone: 'America/New_York', f: null } }, answers: { place: () => ({ ...windOf(), source: 'Open-Meteo', zone: 'America/New_York', level: null, current: null }) } }, real, '#source', /^Open-Meteo.*Weather warnings couldn’t be loaded/],
  ['tide, from a station nearby', { kept: { there: { ...NEWPORT, zone: 'America/New_York', f: null } }, answers: { place: () => ({ ...windOf(), zone: 'America/New_York', level: sea((i) => ({ m: 0.6 + Math.sin(i / 2) / 2 })), tideAt: { name: 'Newport', lat: 41.505, lon: -71.327 }, turns: [{ t: Date.now() + 2 * 36e5, m: 1.1, kind: 'high' }], current: null }) } }, real, '#water', /High water.*NOAA’s, for Newport, 1 mile away/],
  ['another day, loading', { answers: { ...wind, day: NEVER } }, old, '#daySay', /^Getting that day’s wind…/],
  ['another day, failed', { answers: wind }, old, '#daySay', /archive didn’t answer\. Try again/],
  ['another day, no signal', { offline: true }, old, '#daySay', /^You need a signal for another day\. Your own sails below/],
  ['another day, too many', { answers: { ...wind, day: () => { throw 'slow_down' } } }, old, '#daySay', /Try again in a while/],
  ['another day, here', { answers: { ...wind, day: thatDay } }, old, '#source', /^Open-Meteo’s wind for that day.*worked out for that hour/],
  ['another day, elsewhere and before the tide data', { kept: { there: { ...KIEL, zone: 'Europe/Berlin', f: null } }, answers: { day: thatDay, place: () => windOf() } }, old, '#source', /There’s no tide or current for this day.*January 2022/],
  ['another day, isn’t “right now”', { answers: { ...wind, day: thatDay } }, async (p) => { await old(p); await p.says('#source', /^Open-Meteo/) }, '#title', /^Richmond, Jan 3[01], 1953,/],
  ['your sails, none yet', { answers: wind }, async (p) => { real(p); await wait(100); p.tap('#whenGo') }, '#sailsNone', /^Finish a Realistic sail/],
  ['search, loading', { answers: { find: NEVER } }, where, '#whereSay', /^Searching/],
  ['search, failed', {}, where, '#whereSay', /didn’t answer\. Try again/],
  ['search, no signal', { offline: true }, where, '#whereSay', /^You need a signal to search/],
  ['search, nothing found', { answers: { find: () => ({ places: [] }) } }, where, '#whereSay', /^Nothing found for “Kiel”/],
  ['search, too many', { answers: { find: () => { throw 'slow_down' } } }, where, '#whereSay', /a lot of searches/],
  ['shore, failed', { answers: { find: () => ({ places: [KIEL] }), shore: FAILS } }, async (p) => { await where(p); for (let i = 0; i < 60 && !/Kiel/.test(p.read('#whereList button')); i++) await wait(50); p.tap('#whereList button') }, '#source', /shore couldn’t load/],
  ['harbors, loading', { answers: { ...wind, harbors: NEVER } }, harbor, '#havenSay', /^Looking for harbors/],
  ['harbors, failed', { answers: wind }, harbor, '#havenSay', /map didn’t answer/],
  ['harbors, no signal', { offline: true }, harbor, '#havenSay', /^You need a signal the first time/],
  ['harbors, none here', { answers: { ...wind, harbors: () => ({ harbors: [] }) } }, harbor, '#havenSay', /no harbor with a name near here/],
  ['real boats, loading', { answers: { ...wind, boats: NEVER } }, real, '#water', /Looking for real ones/],
  ['real boats, failed', { answers: wind }, real, '#water', /can’t be reached right now/],
  ['real boats, none near', { answers: boats }, real, '#water', /No signals from real boats reach us/],
  ['real boats, no signal', { offline: true }, real, '#water', /needs a signal to look for real ones/],
  ['log, loading', { kept: crew, answers: { log: NEVER } }, () => {}, '#saving', /^Connecting to your shared log/],
  ['log, failed', { kept: crew }, () => {}, '#saving', /^No connection right now.*wait on this device/],
  ['log, nothing in it yet', {}, () => {}, '#streak', /^Day one is waiting/],
  ['moved, asking whether the new address answers', { kept: { 'plays-old': true }, answers: { there: NEVER } }, () => {}, '#moveBox', /It’s at .* now\. Taking you there….*Stay here/],
  ['moved, and you stay', { kept: { 'plays-old': true }, answers: { there: NEVER } }, (p) => p.tap('#moveGo'), '#moved', /^Daily sail has moved\. Take this phone along$/],
  ['moved, and the new address doesn’t answer', { kept: { 'plays-old': true } }, (p) => p.tap('#movedGo'), '#moveWhy', /What you’ve sailed, your name and your crew come along/],
  ['moved, and it still doesn’t when you ask', { kept: { 'plays-old': true } }, async (p) => { p.tap('#movedGo'); await p.says('#moveGo', /Take me there/); p.tap('#moveGo') }, '#moveSay', /^The new address didn’t answer\. Everything still works here/],
  ['invite, loading', { answers: { join: NEVER } }, (p) => { p.tap('#crewOpen'); p.type('#crewCode', 'ABCD-EFGH-JKLM'); p.$('#crew').requestSubmit() }, '#askWhy', /^Looking at your invite/],
  ['invite, failed', {}, (p) => { p.tap('#crewOpen'); p.type('#crewCode', 'ABCD-EFGH-JKLM'); p.$('#crew').requestSubmit() }, '#askWhy', /didn’t go through\. Try again/],
  ['starting a crew, too many today', { answers: { passkey: () => { throw 'too_many' } } }, async (p) => { p.tap('#crewOpen'); p.tap('#crewNew'); p.type('#makeName', 'Ada'); await wait(300); p.$('#crewMake').requestSubmit() }, '#startSay', /^Too many crews were started today/],
  ['starting a crew, failed', {}, async (p) => { p.tap('#crewOpen'); p.tap('#crewNew'); p.type('#makeName', 'Ada'); await wait(300); p.$('#crewMake').requestSubmit() }, '#startSay', /didn’t go through\. Try again/],
  ['passkey, loading', { kept: crew, answers: { me: NEVER } }, (p) => p.tap('#crewOpen'), '#keySay', /^Checking if you have a passkey/],
  ['passkey, failed', { kept: crew }, (p) => p.tap('#crewOpen'), '#keySay', /^We couldn’t check if you have a passkey/],
  ['passkey, failed, and this phone remembers one', { kept: { ...crew, keys: 1 } }, (p) => p.tap('#crewOpen'), '#keySay', /^You have a passkey/],
  ['passkey, none', { kept: crew, answers: { me: () => ({ who: crew.crew, names: crew.names, passkeys: 0 }) } }, (p) => p.tap('#crewOpen'), '#keySay', /^Save a passkey/],
  ['sign out everywhere else, loading', { kept: crew, answers: { passkey: (b) => (b.do === 'out' ? NEVER() : {}) } }, (p) => { p.tap('#crewOpen'); p.tap('#crewOutAll') }, '#lostSay', /^Checking if you have a passkey/],
  ['sign out everywhere else, failed', { kept: crew }, (p) => { p.tap('#crewOpen'); p.tap('#crewOutAll') }, '#crewLost', /didn’t go through\. Try again.*Try again/],
  ['sign out everywhere else, no passkey yet', { kept: crew, answers: { passkey: () => ({ challenge: 'x', have: [] }) } }, (p) => { p.tap('#crewOpen'); p.tap('#crewOutAll') }, '#crewLost', /^This phone stays signed in.*Save a passkey first/],
  ['signed out from another phone, with a lap that waits', { kept: { ...crew, rev: 3, queue: [['2026-12-30-rope-s1234567', { date: '2026-12-30', who: 's1234567', kind: 'rope', idea: 'bowline' }]] }, answers: { log: () => { throw 'join' } } }, () => {}, '#saving', /^This phone was signed out\. One thing you logged isn’t in your log yet, and waits here/],
  ['live race, a browser that can’t send or copy', { kept: crew, answers: { race: NEVER }, mute: true }, async (p) => { p.tap('#mode-race'); await p.race({ t: 'room', names: crew.names, here: [{ who: crew.crew, ready: false }], race: null }); await p.says('#liveToo', /Ask them to come/); p.tap('#liveToo') }, '#liveNote', /Tell them yourself: “I’m at the start/],
  ['live race, no signal', { kept: crew, offline: true }, (p) => p.tap('#mode-race'), '#liveSay', /^You need a signal/],
  ['live race, loading', { kept: crew, answers: { race: NEVER } }, (p) => p.tap('#mode-race'), '#liveSay', /^Looking who’s here/],
]
export async function states(say) {
  const bad = [], gaps = new Set()
  for (const [name, set, run, at, words, gap] of STATES) {
    let ok = false, said = ''
    try { const p = await phone(set); await run(p); ok = await p.says(at, words, gap ? 1500 : 6000); said = p.read(at).slice(-200) } catch (e) { said = String(e?.message ?? e) }
    if (gap && ok) bad.push(`${name}: this gap is closed. Take “${gap}” off the list in gaps.md, and its name here`)
    else if (gap) { gaps.add(gap); say(`   known gap (${gap}): ${name}: “${said}”`) }
    else if (!ok) bad.push(`${name}: ${at} says “${said}”`)
  }
  localStorage.clear(); document.getElementById('w').replaceChildren()
  say(`${STATES.length} states looked at, ${gaps.size} known gaps, ${bad.length} failures`); for (const b of bad) say('   ' + b)
}
