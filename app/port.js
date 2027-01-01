// What the app brings that the page in Claude got from Claude: the shared log, the wind, and who you are.
// Everything also works with no signal. Then entries wait on the phone, and the game saves them later.
const key = (k) => 'daily-sail-' + k
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? or } catch { return or } }
const write = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)); return true } catch { return false /* a private window, or a full phone */ } }

let waiting = [], canRace = true
let me = read('crew', null), names = read('names', {}), rev = read('rev', 0), pulling = null
const docs = new Map(read('shared', [])), watchers = new Map(), gone = new Map()   // gone: deleted by somebody while our own word on it still waited here
// A phone may say it has more of the log than fits on it. So each reads the whole log once.
let whole = read('whole', false); const upTo = rev; if (!whole) rev = 0
let cut = read('cut', [])   // what this phone deleted itself, so it can have it back
// A lap's track is only raced the same day, so the phone keeps the last few and the server keeps them all.
const keep = () => {
  const old = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10)
  for (const [id, e] of docs) if (e?.track && e.date < old) { const { track, ...rest } = e; docs.set(id, rest) }
  // How far we've read only counts together with what we read. On a full phone neither is kept, and the next time it asks for the rest again.
  if (write('shared', [...docs]) && whole) { write('rev', rev); write('whole', true) }
}

let signs = 0, signing = false   // signing out everywhere else gives this phone a new sign-in
class Refused extends Error { constructor(code) { super(code); this.code = code } }
async function call(path, body) {
  // One bar of signal can leave a request hanging for minutes. After 15 seconds it counts as no signal, and the next try is a fresh one.
  // Never for a code or a new crew: a code works once, so its answer is worth waiting for.
  const signal = !body?.look && !(body?.do === 'out' && !body.id) && /join|code|crew|invite|passkey|forget/.test(path) ? undefined : AbortSignal.timeout?.(/harbors/.test(path) ? 32000 : 15000)
  const then = signs, r = await fetch(path, body === undefined ? { cache: 'no-store', signal } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal }).catch(() => { throw new Refused('offline') })
  const answer = await r.json().catch(() => ({}))
  // Asked with the old sign-in, while this phone was getting a new one: that's no sign-out.
  if (r.status === 401 && answer.error === 'join' && then === signs && !signing) { setMe(null); throw new Refused('join') }
  if (r.status === 401 && answer.error === 'join') throw new Refused('unavailable')
  if (!r.ok) throw new Refused(answer.error ?? 'unavailable')
  return answer
}
function setMe(who, called) {
  me = who; write('crew', who)
  if (who) write('who', who)          // each phone sails as the person it's signed in as
  setNames(who ? called ?? names : {})
}
// Who's in the crew, and what they're called. The game draws them again when that changes.
function setNames(now) {
  const other = JSON.stringify(now) !== JSON.stringify(names); names = now; write('names', now)
  renderCrew(); if (other) dispatchEvent(new Event('crew'))
}

const snapshot = (fromCache) => ({ metadata: { fromCache }, docs: [...docs].map(([id, entry]) => ({ id, data: () => entry })) })
const tell = (fromCache) => { for (const w of watchers.keys()) w(snapshot(fromCache)) }
function pull() {
  if (!me) return Promise.resolve()
  return pulling ??= (async () => {
    const got = await call('/api/log?since=' + rev)
    const mine = new Map(read('queue', []))
    for (const { id, entry } of got.changes) if (entry) docs.set(id, entry); else { docs.delete(id); if (mine.get(id)) gone.set(id, JSON.stringify(mine.get(id))) }
    whole = true
    rev = got.rev; keep(); if (got.names) setNames(got.names); if (String(got.start ?? '') !== String(waiting) || canRace !== (got.start !== null)) { waiting = got.start ?? []; canRace = got.start !== null; dispatchEvent(new Event('waiting')) } if (got.back) backAgain(got.back); tell(false)
  })().finally(() => { pulling = null })
}
// Entries that are saved together travel together, up to 20 in a request. After a week with no signal that is one trip, not thirty.
let parcel = null
function push(id, entry) {
  if (!me) return Promise.reject(new Refused('join'))
  parcel ??= { items: new Map(), sent: Promise.resolve().then(send) }
  const mine = parcel; mine.items.set(id, entry)
  return mine.sent.then((answers) => { const code = answers.get(id); if (code) throw new Refused(code) })
}
async function send() {
  const all = [...parcel.items], answers = new Map(), after = (id, e) => e && gone.get(id) === JSON.stringify(e) ? 0 : cut.includes(id) ? undefined : Math.max(rev, upTo); parcel = null; let news = false
  for (let i = 0, some; i < all.length; i += some.length) {
    some = all.slice(i, i + 20); while (some.length > 1 && JSON.stringify(some).length > 3e5) some.pop()
    try {
      const along = new Set(read('along', [])), { refused } = await call('/api/log', { changes: some.map(([id, entry]) => ({ id, entry, rev: after(id, entry), ...(along.has(id) ? { add: true } : {}) })) }), no = new Set(refused.map((r) => r.id)), why = new Map(refused.map((r) => [r.id, r.why]))
      if (along.size) { for (const [id] of some) along.delete(id); write('along', [...along]) }
      for (const [id, entry] of some) if (gone.delete(id), why.get(id) === 'there') news = true; else if (no.has(id)) answers.set(id, why.get(id) === 'full' ? 'full' : 'invalid_argument'); else if (entry) docs.set(id, entry); else { docs.delete(id); cut = [...cut.filter((c) => c !== id), id].slice(-50); write('cut', cut) }
    } catch (e) { for (const [id] of all.slice(i)) answers.set(id, e.code ?? 'unavailable'); break }
  }
  keep(); if (news) pull().catch(() => {})   // the log had something better, or something newer
  return answers
}

const log = {
  doc(path) {
    const [where, id] = path.split('/')
    // The server keeps the forecast for both phones, so there is nothing to save here.
    return where === 'log' ? { set: (e) => push(id, e), delete: () => push(id, null) } : { set: async () => {}, delete: async () => {} }
  },
  collection(name) {
    return { onSnapshot(on, bad) {
      if (name !== 'log') return () => {}
      watchers.set(on, bad); on(snapshot(true)); pull().catch(bad)
      return () => watchers.delete(on)
    } }
  },
}
// Looks for the other phone's news ashore only, and less often while nobody touches the phone. Coming ashore looks at once.
let touched = Date.now(), looked = 0
const again = () => { if (!document.hidden && me) { looked = Date.now(); pull().catch((e) => { if (e?.code === 'join') for (const bad of watchers.values()) bad(e) }) } }
setInterval(() => { const now = Date.now(); if (document.getElementById('stage').dataset.state === 'menu' && now - looked > (now - touched < 3 * 6e4 ? 3e4 : 5 * 6e4) - 1000) again() }, 30000)
addEventListener('pointerdown', () => { touched = Date.now() }, true)
addEventListener('ashore', () => { if (Date.now() - looked > 1e4) again() })
addEventListener('online', again)
document.addEventListener('visibilitychange', again)

const home = window.dailySailHome ?? location.origin   // move.js knows when this is the second address
window.dailySail = {
  home,
  get me() { return me }, get names() { return names },
  // Before you're in a crew, the game keeps its own log on this phone, and brings it along when you join one.
  async use(name) { return name === 'user' ? { can: async () => true } : name === 'db' && me ? log : null },
  wind: () => call('/api/wind'),
  place: (lat, lon) => call('/api/place', { lat, lon, best: true }), day: (lat, lon, day) => call('/api/day', { lat, lon, day }), find: async (name) => (await call('/api/find', { name })).places,
  boats: (lat, lon) => call('/api/boats', { lat, lon, kinds: 2 }),
  harbors: async (lat, lon) => (await call('/api/harbors', { lat, lon })).harbors, harbor: (lat, lon) => call('/api/harbors', { lat, lon, close: true }),
  // The live race: who in your crew is at the start, and the line to them (wire.js).
  get waiting() { return waiting }, get canRace() { return canRace },
  race: async (on, off) => (await import('./wire.js')).createWire({ url: location.origin.replace(/^http/, 'ws') + '/api/race', post: (body) => call('/api/race', body), on, off }),
  get saving() {
    const n = read('queue', []).length
    return { device: read('rev', 0) ? `This phone was signed out.${n ? ` ${n === 1 ? 'One thing you logged isn’t' : `${n} things you logged aren’t`} in your log yet, and ${n === 1 ? 'waits' : 'wait'} here.` : ''} New entries stay on it until you’re back in, with your passkey or a square from a phone that’s signed in as you.` : 'Your log stays on this phone. Start or join a crew to share it.', no: `This phone is signed in as ${names[me] ?? 'you'}, so what you log as someone else stays on this phone.` }
  },
}

/* The crew */
const $ = (id) => document.getElementById(id), line = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e }
const button = (text, run) => { const b = line('button', text); b.type = 'button'; b.onclick = run; return b }
const aName = (v) => { const n = String(v ?? '').normalize('NFC').trim().replace(/ +/g, ' '); return n.length <= 16 && /^\p{L}[\p{L}\p{M}'’-]*( \p{L}[\p{L}\p{M}'’-]*)?$/u.test(n) ? n : null }, NOT_A_NAME = 'A first name, up to 16 letters.'
const FAILED = () => navigator.onLine === false ? 'You need a connection for this.' : 'That didn’t go through. Try again in a minute.'
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? '')
/* One screen, one thing at a time. Not in a crew: the ways in (crewOut), starting one (crewMake), or whose invite this is (crewAsk). On an iPhone in
   Safari, first the Home Screen (install). In a crew: a welcome, once (crewIn), then the crew, your profile and your other phones (crewIs), and signing those out (crewLost). */
let stay = read('brought', false), open = read('open', true), keys = read('keys', null), unasked = false, welcome = read('welcome', null), invite = read('invite', null), asked = null, sure = false, making = false, ways = false, lost = false
const safari = () => navigator.standalone === false && navigator.maxTouchPoints > 1 && !stay   // Safari and the Home Screen app don't share a sign-in
const solo = () => !!me && me in names && Object.keys(names).length === 1   // a crew of one: the only kind you can go on from with everything you have
const panel = () => (me && asked ? 'crewAsk' : me && ways ? 'crewOut' : me ? (welcome ? 'crewIn' : lost ? 'crewLost' : 'crewIs') : safari() ? 'install' : asked ? 'crewAsk' : making ? 'crewMake' : 'crewOut')
// Signs that this phone was in a crew: it had a log from one, or an invite is still waiting. Then a new, empty one is likely a mistake.
const had = () => read('rev', 0) > 0 || !!read('who', null) && read('who', null) !== 'me' || !!invite
function renderCrew() {
  if (!$('crew')) return
  const now = panel(), name = names[me] ?? 'you', others = Object.keys(names).filter((id) => id !== me).map((id) => names[id])
  for (const id of ['install', 'crewOut', 'crewMake', 'crewAsk', 'crewIn', 'crewIs', 'crewLost']) $(id).hidden = id !== now
  const tag = me ? 'Your crew' : invite ? 'You’re invited' : open ? 'Start or join a crew' : 'Join a crew'
  $('crewOpen').lastElementChild.textContent = tag; $('crewOpen').firstElementChild.textContent = me ? (names[me] ?? '').slice(0, 1).toUpperCase() : '+'; $('crewOpen').ariaLabel = me && names[me] ? `${tag}. This phone sails as ${names[me]}` : tag
  $('crewStart').hidden = !open || !!me; $('crewAlone').hidden = !!me; $('crewAgain').hidden = !canKey()
  if (now === 'install') {
    $('crewTitle').textContent = invite ? 'Your invite goes in the app' : 'First, get the app'
    $('installWhy').textContent = invite ? 'Put Daily sail on your Home Screen and open it there. Your invite comes along.' : 'Put Daily sail on your Home Screen. It fills the screen, sails with no signal, and keeps its own name and crew, apart from Safari.'
    $('installCode').hidden = !invite; if (invite) $('installCode').replaceChildren('If the app asks for your invite, it’s ', strong(invite))
  } else if (now === 'crewOut') $('crewTitle').textContent = me ? 'Go to another crew' : 'Sail with a crew'
  else if (now === 'crewMake') {
    const before = had(), along = [...read('log', []), ...read('queue', [])].some(([id, e]) => e && id.endsWith('-me'))
    $('crewTitle').textContent = 'Start a crew'; $('makeWhy').textContent = before ? 'This phone has been in a crew, or has an invite to one. A new crew starts with an empty log.' : `You get a crew of your own, with only you in it${along ? ' and what you’ve sailed on this phone' : ''}. Then you invite people.`
    $('makeKey').textContent = canKey() ? 'Your phone then asks for your face, your finger or your screen lock. That’s your way back in on any phone of yours. No code, no password.' : 'This browser can’t keep a passkey, so this phone is your only way in. Add another phone soon.'
    $('oldWhy').textContent = before ? 'Your old log is still in the old crew. To see it, go back there:' : 'In a crew already, or did someone give you a link? Then don’t start a new one. Your log is in the crew you have.'
    $('makeOld').children[1].textContent = invite ? 'Open my invite' : 'Go to the crew I have'; $('makeOld').children[1].className = before ? 'main' : 'link'; $('makeGo').className = before ? '' : 'main'; $('makeGo').textContent = before ? 'Start a new, empty crew' : 'Start my crew'
    if (before) $('crewMake').dataset.had = ''; else delete $('crewMake').dataset.had
  }
  else if (now === 'crewIn') {
    $('crewTitle').textContent = welcome.made ? `Your crew is ready, ${name}` : `You’re in, ${name}`
    $('inWho').textContent = others.length ? `You sail with ${list(others)}.${welcome.along ? ' What you sailed on this phone before is in the log too.' : ''}` : `It’s only you so far. Invite someone now, or later: tap “Your crew” on the first screen.${welcome.keys ? ' Your passkey is saved, so you can get back in on any phone of yours.' : ''}`
    $('inKey').hidden = $('inSave').hidden = !canKey() || !!welcome.keys; $('inMore').hidden = !$('inSave').hidden || others.length > 0
  } else if (now === 'crewLost') $('crewTitle').textContent = $('lostDone').hidden ? 'Sign out everywhere else' : 'Signed out everywhere else'
  else if (now === 'crewIs') {
    $('crewTitle').textContent = 'You and your crew'
    $('crewAll').replaceChildren(line('li', `${name} (you)`), ...others.map((n) => line('li', n))); $('crewOther').hidden = !solo()
    if (!$('crewBox').open) $('crewNewName').value = names[me] ?? ''
    $('keyAdd').hidden = !canKey() || keys === null; $('keyAdd').textContent = keys ? 'Save another passkey' : 'Save a passkey'; $('keySay').textContent = !canKey() ? 'This browser can’t keep a passkey. To get in on a new phone, use “Add a phone” here.' : keys === null ? unasked ? 'We couldn’t check if you have a passkey. Open this screen again in a moment.' : 'Checking if you have a passkey…' : keys ? 'You have a passkey, so you can get back in on any phone of yours. Open Daily sail there and tap “Use my passkey”.' : 'Save a passkey, and your face, finger or screen lock gets you back in, also when this phone is gone.'
  }
}
/** Into a crew, by a code, an invite, a passkey or a new one. What was sailed here before goes along, unless your log has that already. */
function arrive(card, greet = false, made = false) {
  const who = card.who, old = me && me !== who ? me : null, mine = (id) => id.endsWith('-' + who) || id.endsWith('-both')
  const kept = new Map([...read('log', []), ...read('queue', [])]), unsent = new Set(read('queue', []).map(([id]) => id))
  // What was sailed before you were in this crew only fills gaps. The server never lets it replace what your log has.
  const first = [], alone = new Set(), from = (id) => id.endsWith('-me') ? 2 : old && id.endsWith('-' + old) ? old.length : 0
  for (const [id, e] of [...kept]) if (from(id)) { const own = id.slice(0, -from(id)) + who; if (e && !kept.has(own)) { kept.set(own, { ...e, who }); first.push(own); if (id.endsWith('-me')) alone.add(own) } }
  write('along', first); if (old) forget()
  write('queue', [...kept].filter(([id, e]) => mine(id) && (alone.has(id) || unsent.has(id) || !(e?.kind === 'lap' && !e.track))))   // a lap without its track is saved already, but not one that was sailed without a crew, or one that waited here while this phone was signed out
  const bell = read('remind', null); if (bell) write('remind', { ...bell, at: 0 })   // the server may have let go of this phone's reminder, so it signs up again
  if (greet) write('welcome', { keys: card.passkeys ?? 0, along: read('queue', []).length > 0 || !!old, made }); if (asked) write('joined', asked); write('invite', null); setKeys(card.passkeys)
  making = ways = false; setMe(who, card.names); location.reload()
}
const busy = (b, run) => async () => { if (b.disabled) return; b.disabled = true; try { await run() } finally { b.disabled = false } }
const WRONG = { for_claude: 'That code connects Claude, and nothing else. For a phone, tap “Add a phone” on one that’s signed in.', slow_down: 'That was a lot of tries. Wait ten minutes, then type it again.', wrong_code: 'That one isn’t right, it’s too old, or it was used already. Ask for a new one.', full: 'That crew is full. It has room for eight.', already: 'You’re in a crew with others. To join another one, sign out of this phone first. What you’ve logged stays with the crew you’re in now.', name: NOT_A_NAME }
const strong = (words) => { const e = line('strong', words); e.className = 'code'; return e }
const leaving = () => (solo() ? ' The crew you’re in now has only you in it, so it closes, and what you’ve sailed comes along.' : '')
/** First what the invite or the code is for, and only then in. Looking doesn't use it up. */
async function look(code) {
  asked = code; sure = false; $('crewSay').textContent = $('askSay').textContent = ''; $('askNamed').hidden = $('askGo').hidden = true
  $('crewTitle').textContent = 'One moment'; $('askWhy').textContent = 'Looking at your invite…'; renderCrew()
  try {
    const is = await call('/api/join', { code, look: true }); if (asked !== code) return
    if (is.is === 'invite') {
      $('crewTitle').textContent = is.from ? `${is.from} invited you` : 'You’re invited'
      $('askWhy').textContent = `Sail with ${list(is.crew)}? You share one log, with the same daily course and one goal for the week. They see your first name, your laps and your points.${leaving()}`
      $('askNamed').hidden = is.full; $('askName').value = aName($('crewMyName').value) ?? (read('name', '') || ''); $('askSay').textContent = is.full ? WRONG.full : ''
    } else { $('crewTitle').textContent = `Is this you, ${is.name}?`; $('askWhy').textContent = `This phone will sail as ${is.name}, with the same crew and the same log.${leaving()}` }
    sure = true; $('askGo').hidden = !!is.full; $('askGo').textContent = is.is === 'invite' ? 'Join the crew' : 'Yes, sign in'
  } catch (e) {
    if (asked !== code) return
    if (e.code === 'wrong_code' || e.code === 'for_claude') { if (invite === code) { invite = null; write('invite', null) } write('joined', code); asked = null; (me && !ways ? $('crewBack') : $('crewSay')).textContent = WRONG[e.code]; if (me && !ways) $('crewBack').hidden = false; $('crewCode').value = ''; renderCrew(); return }
    $('crewTitle').textContent = 'Your invite'; $('askWhy').textContent = WRONG[e.code] ?? FAILED(); $('askGo').hidden = false; $('askGo').textContent = 'Try again'
  }
}
// What's typed may be the letters, or the whole link.
$('crew').onsubmit = async (e) => { e.preventDefault(); const v = $('crewCode').value.trim(); if (v) await look(/#join=([\w-]+)/i.exec(v)?.[1] ?? v) }
$('crewAsk').onsubmit = async (e) => {
  e.preventDefault(); const go = $('askGo'); if (go.disabled) return; if (!sure) return look(asked)
  const newcomer = !$('askNamed').hidden, name = newcomer ? aName($('askName').value) : null
  if (newcomer && !name) { $('askSay').textContent = NOT_A_NAME; return }
  go.disabled = true; $('askSay').textContent = ''
  try { const card = await call('/api/join', { code: asked, ...(name ? { name } : {}) }); if (name) write('name', name); arrive(card, true) } catch (err) { $('askSay').textContent = WRONG[err.code] ?? FAILED() }
  go.disabled = false
}
$('askNot').onclick = () => { $('crewCode').value = asked ?? ''; asked = null; renderCrew() }
// Starting one. The tap on the button leads straight to the phone's own sheet, and only a yes there makes the crew, so there is never half of one.
const toMake = () => { making = true; $('startSay').textContent = ''; $('makeBare').hidden = canKey(); $('makeGo').hidden = !canKey(); $('makeName').value = aName($('crewMyName').value) ?? (read('name', '') || ''); fresh(); renderCrew() }
$('crewNew').onclick = toMake
$('makeNot').onclick = () => { making = false; fresh(); if (invite) look(invite); renderCrew(); if (!invite) $('crewAgain').scrollIntoView?.({ block: 'nearest' }) }
$('crewBackTo').onclick = () => { ways = true; fresh(); renderCrew() }
// Your name, before you're in any crew. It's kept here, and the pelican uses it.
$('crewMe').onsubmit = (e) => {
  e.preventDefault(); const name = aName($('crewMyName').value); $('crewMeSay').textContent = name ? `Hello, ${name}. It’s saved on this phone.` : NOT_A_NAME
  if (name) { write('name', name); dispatchEvent(new Event('crew')) }
}
const LATE = 'Too many crews were started today. Try again tomorrow.'
async function make(withKey) {
  const name = aName($('makeName').value), say = $('startSay'); say.textContent = ''; if (!name) { say.textContent = NOT_A_NAME; $('makeName').focus(); return }
  try {
    write('name', name); const passkey = withKey ? await newKey({ ...(await asking()), name }) : undefined
    arrive(await call('/api/crew', { name, ...(passkey ? { passkey } : {}) }), true, true)
  } catch (e) {
    say.textContent = e.code === 'too_many' ? LATE : e.code === 'closed' ? 'New crews aren’t open yet. You can join one with an invite.' : e?.name === 'NotAllowedError' ? 'Nothing was saved, and there’s no crew yet. Try again, or start without a passkey. Then this phone is your only way in, until you add another.' : e.code ? WRONG[e.code] ?? FAILED() : 'This phone couldn’t save a passkey. You can start without one. Then this phone is your only way in, until you add another.'
    if (withKey && !e.code) $('makeBare').hidden = false
    if (withKey) fresh()
  }
}
$('crewMake').onsubmit = (e) => { e.preventDefault(); return go(canKey()) }
const go = (withKey) => busy($('makeGo'), () => make(withKey))()
$('makeBare').onclick = () => go(false)
$('inMore').onclick = () => { welcome = null; write('welcome', null); renderCrew(); $('crewInvite').click() }
$('inGo').onclick = () => $('crewBox').close()

/* For somebody else, and for another phone of yours: each has a code of its own that works once. */
const linkFor = (code) => `${home}/crew#join=${code}`, scan = async (code, says) => { try { return (await import('./qr.js')).picture(linkFor(code), says) ?? '' } catch { return '' } }
$('crewInvite').onclick = busy($('crewInvite'), async () => {
  const box = $('inviteNew')
  try {
    const { code, days } = await call('/api/invite', {}), link = linkFor(code), said = line('p', ''), square = await scan(code, 'A square to scan, with your invite in it')
    const send = navigator.share ? button('Send the link', () => navigator.share({ title: 'Daily sail', text: 'Join my crew on Daily sail. This link works once.', url: link }).catch(() => {})) : button('Copy the link', () => navigator.clipboard.writeText(link).then(() => { said.textContent = 'Copied.' }, () => { said.textContent = link }))
    send.className = 'main'; $('crewInvite').className = ''; $('crewInvite').textContent = 'Invite one more'
    box.replaceChildren(line('p', square ? 'Next to each other? Let them scan this with their camera. Otherwise, send the link.' : 'Send them the link.'), square, send, said, line('p', `It lets one person in, once, within ${days} days. The letters, if they need them:`), strong(code))
  } catch (e) { box.replaceChildren(line('p', WRONG[e.code] ?? FAILED())) }
})
$('crewPhone').onclick = busy($('crewPhone'), async () => {
  const box = $('phoneNew')
  try {
    const { code, minutes } = await call('/api/code', { for: 'phone' }), square = await scan(code, 'A square to scan with your other phone')
    box.replaceChildren(square, line('p', `It works once, within ${minutes} minutes, and signs in as ${names[me] ?? 'you'}. Keep it to yourself. Without a camera, open Daily sail there and type:`), strong(code))
  } catch (e) { box.replaceChildren(line('p', WRONG[e.code] ?? FAILED())) }
})
/* Claude and other apps. The app opens a page of ours, and there you say yes with the sign-in you have. A code is for a browser that has neither. */
let apps = null   // which are connected, or null until the server has said it
$('crewClaude').onclick = () => {
  const address = `${home}/mcp`, said = line('p', ''), steps = document.createElement('ol'), first = line('li', 'Add this address in the app you use, where it asks for an MCP server. In Claude that’s a custom connector, in Settings under Connectors: '), code = document.createElement('div'); code.id = 'claudeCode'
  first.append(line('strong', address)); steps.append(first, line('li', 'Connect there. A page from Daily sail opens and says which app is asking. Say yes with the sign-in or the passkey you have.'))
  const copy = button('Copy the address', () => navigator.clipboard.writeText(address).then(() => { said.textContent = 'Copied.' }, () => { said.textContent = 'This browser didn’t let us copy it. Press and hold the address instead.' }))
  const get = button('Get a code', async () => {
    get.disabled = true
    try { const { code: letters, minutes } = await call('/api/code', { for: 'claude' }); code.replaceChildren(line('p', `Type this on that page. It works once, within ${minutes} minutes.`), strong(letters)) } catch (e) { code.replaceChildren(line('p', WRONG[e.code] ?? FAILED())) }
    get.disabled = false
  }); get.className = 'link'
  const more = document.createElement('details'); more.append(line('summary', 'Hear when somebody sails'), line('p', 'Not every app can do it. Claude Code can, in a terminal:'), line('pre', `claude mcp add --transport http daily-sail ${address}`), line('pre', 'CLAUDE_CODE_EXPERIMENTAL_MCP_EVENTS=1 claude'), line('p', 'There, type /mcp to sign in. Then ask: “Tell me when somebody in my crew finishes a sail, or when the game gets something new.” It listens until you close it.'))
  $('claudeNew').replaceChildren(steps, copy, said, line('p', 'Not signed in on that page, and no passkey there? Then use a code.'), get, code, more)
}
function renderApps() {
  $('appsAll').replaceChildren(...(apps ?? []).map((a) => {
    const li = document.createElement('li'), is = document.createElement('span'), off = button('Disconnect', async () => {
      off.disabled = true
      try { setApps((await call('/api/unlink', { id: a.id })).links); $('appsSay').textContent = `${a.app} is disconnected. It can’t read or hear anything more.` } catch { off.disabled = false; $('appsSay').textContent = FAILED() }
    }); off.ariaLabel = `Disconnect ${a.app}`
    is.append(line('b', a.app), line('small', `${a.host === 'a computer' ? 'On a computer, since' : a.host ? `${a.host}, since` : 'Since'} ${new Date(a.since + 'T12:00:00').toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}`)); li.append(is, off); return li
  }))
}
function setApps(list) { apps = list ?? null; renderApps(); $('appsSay').textContent = apps === null ? '' : apps.length ? '' : 'Nothing is connected.' }

/* Passkeys. The question to sign is fetched when the panel opens, because a phone only shows its own sheet right after a tap. */
// How many you have is remembered on this phone, and null until the server has said it once.
function setKeys(n) { keys = n ?? null; write('keys', keys) }
const canKey = () => !!window.PublicKeyCredential && !!navigator.credentials?.create, text = (s) => new TextEncoder().encode(s)
const b64 = (v) => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), raw = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
let question = null
const fresh = () => { question = canKey() ? { at: Date.now(), is: call('/api/passkey', { do: making ? 'start' : me && !ways ? 'new' : 'ask' }) } : null; question?.is.catch(() => { question = null }) }
const asking = async () => { if (!question || Date.now() - question.at > 4 * 6e4) fresh(); const q = question.is; question = null; return q }
/** Asks the phone for a passkey, and hands back what the server keeps of it. */
async function newKey(q) {
  const made = await navigator.credentials.create({ publicKey: { challenge: text(q.challenge), rp: { id: location.hostname, name: 'Daily sail' }, user: { id: text(q.user), name: q.name, displayName: q.name }, pubKeyCredParams: [-7, -257].map((alg) => ({ type: 'public-key', alg })), authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, excludeCredentials: (q.have ?? []).map((id) => ({ type: 'public-key', id: raw(id) })), attestation: 'none', timeout: 12e4 } }), r = made.response
  return { id: b64(made.rawId), key: b64(r.getPublicKey()), alg: r.getPublicKeyAlgorithm(), auth: b64(r.getAuthenticatorData()), client: b64(r.clientDataJSON) }
}
/** Saves a passkey, or says in words why not. */
async function saveKey() {
  try {
    const card = await call('/api/passkey', { do: 'add', ...(await newKey(await asking())) })
    setKeys(card.passkeys); return null
  } catch (e) { return e?.name === 'InvalidStateError' ? 'This phone has your passkey already.' : e?.name === 'NotAllowedError' ? 'Nothing was saved. Tap the button to try again.' : FAILED() } finally { fresh() }
}
const SAVED = 'Saved. On a new phone, open Daily sail and tap “Use my passkey”.'
$('keyAdd').onclick = busy($('keyAdd'), async () => { const no = await saveKey(); renderCrew(); $('keySay').textContent = no ?? SAVED })
$('inSave').onclick = busy($('inSave'), async () => { const no = await saveKey(); if (no) { $('inSay').textContent = no; return } $('inKey').hidden = $('inSave').hidden = true; $('inWho').textContent = SAVED; $('inGo').className = 'main'; $('inGo').focus() })
$('crewKey').onclick = busy($('crewKey'), async () => {
  $('keyNo').textContent = ''; let used = null
  try {
    const q = await asking(), got = await navigator.credentials.get({ publicKey: { challenge: text(q.challenge), rpId: location.hostname, userVerification: 'required', timeout: 12e4 } }), r = got.response
    used = b64(got.rawId); arrive(await call('/api/passkey', { do: 'use', id: used, user: r.userHandle ? b64(r.userHandle) : '', auth: b64(r.authenticatorData), client: b64(r.clientDataJSON), sig: b64(r.signature) }))
  } catch (e) {
    // The phone can forget a passkey that opens nothing any more, so it isn't offered again.
    if (e?.code === 'wrong_key' && used) PublicKeyCredential.signalUnknownCredential?.({ rpId: location.hostname, credentialId: used })?.catch?.(() => {})
    $('keyNo').textContent = e?.code === 'wrong_key' ? 'That passkey doesn’t open a crew here any more. Ask for a new invite.' : e?.name === 'NotAllowedError' ? 'No passkey was used. If you have none on this phone, use an invite, or “Add a phone” on one that’s signed in.' : FAILED() }
  fresh()
})

/* A lost phone. Its own screen says what will happen, and then the phone asks for a face, a finger or the screen lock. So it's never one slip, and never
   somebody who found an unlocked phone. The passkey that says yes is also the way back in, so nobody shuts themselves out. */
let proof = null   // the question to sign, and which passkeys there are. Null while we ask, false when that failed
function renderLost(say = '') {
  const can = canKey(), none = !!proof && !proof.have.length
  $('lostKey').textContent = !can ? 'This takes a passkey, and this browser can’t keep one. Open Daily sail in another browser or on another phone of yours, and do it there.' : none ? 'Save a passkey first. It shows that it’s you, and it’s your way back in.' : 'Your phone asks for your face, your finger or your screen lock. Whoever finds a phone of yours can’t do this without them.'
  $('lostGo').hidden = !can; $('lostGo').disabled = can && proof === null; $('lostGo').textContent = proof === false ? 'Try again' : none ? 'Save a passkey' : 'Sign out my other phones'
  $('lostSay').textContent = say || (can && proof === null ? 'Checking if you have a passkey…' : proof === false ? FAILED() : '')
}
async function askLost(say) { proof = null; renderLost(say); if (!canKey()) return; try { proof = { ...await call('/api/passkey', { do: 'out' }), at: Date.now() }; if (!proof.have.length) fresh() } catch { proof = false } if (lost) renderLost(proof ? say : '') }
$('crewOutAll').onclick = () => { lost = true; $('lostWhat').hidden = $('lostRow').hidden = false; $('lostDone').hidden = true; renderCrew(); askLost(); $('crewBox').scrollTop = 0; $('crewBox').focus?.({ preventScroll: true }) }
$('lostNot').onclick = $('lostOk').onclick = () => { lost = false; fresh(); renderCrew(); lookUp().catch(() => {}) }
$('lostGo').onclick = busy($('lostGo'), async () => {
  if (!proof) return askLost()
  if (!proof.have.length) { const no = await saveKey(); return askLost(no ?? 'Your passkey is saved. Now you can sign out your other phones.') }
  if (Date.now() - proof.at > 4 * 6e4) await askLost(); if (!proof) return
  const q = proof
  try {
    const got = await navigator.credentials.get({ publicKey: { challenge: text(q.challenge), rpId: location.hostname, userVerification: 'required', allowCredentials: q.have.map((id) => ({ type: 'public-key', id: raw(id) })), timeout: 12e4 } }), r = got.response
    signing = true
    const card = await call('/api/passkey', { do: 'out', id: b64(got.rawId), auth: b64(r.authenticatorData), client: b64(r.clientDataJSON), sig: b64(r.signature) })
    signs++; signing = false; setKeys(card.passkeys); setApps(card.links); setNames(card.names); window.dailySail.remind?.again?.()
    $('lostWhat').hidden = $('lostRow').hidden = true; $('lostDone').hidden = false; $('crewTitle').textContent = 'Signed out everywhere else'; $('lostOk').focus()
  } catch (e) {
    signing = false
    // When the line broke, it may have gone through. Then this phone is out too, and the passkey brings it back.
    await askLost(e?.name === 'NotAllowedError' ? 'No passkey was used, so nothing changed. If yours isn’t on this phone, save another one first, on the screen before this.' : e?.code === 'wrong_key' ? 'That passkey doesn’t open this crew any more, so nothing changed. Try another one.' : FAILED())
  }
})

/* Your data: your name, a copy, signing out and leaving for good */
$('crewRename').onsubmit = async (e) => {
  e.preventDefault(); const name = aName($('crewNewName').value), say = $('nameNew'); if (!name) { say.textContent = NOT_A_NAME; return }
  try { setNames((await call('/api/name', { name })).names); say.textContent = `You’re ${name} now.` } catch { say.textContent = FAILED() }
}
$('crewCopy').onclick = busy($('crewCopy'), async () => {
  try {
    const r = await fetch('/api/export', { cache: 'no-store' }); if (!r.ok) throw Error(); const file = new File([await r.blob()], 'daily-sail.json', { type: 'application/json' })
    // The Home Screen app has no downloads, so it hands the file to the phone's own share sheet.
    if (navigator.standalone && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {})
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4) }
    $('dataSay').textContent = ''
  } catch { $('dataSay').textContent = FAILED() }
})
const forget = () => { docs.clear(); rev = 0; whole = true; write('cut', cut = []); keep(); setKeys(null) }
$('crewLeave').onclick = async () => {
  if (!confirm(read('queue', []).length ? 'Some entries haven’t been saved yet, and they would stay on this phone only. Sign out anyway?' : keys ? 'Sign out here? Your passkey gets you back in.' : keys === null ? 'Sign out here? We couldn’t check if you have a passkey. Without one you’ll need another phone that’s signed in as you to get back in.' : 'Sign out here? You have no passkey, so you’ll need another phone that’s signed in as you to get back in.')) return
  try { await window.dailySail.remind?.leave(); await pulling?.catch(() => {}); await call('/api/leave', {}) } catch { $('dataSay').textContent = 'You need a connection to sign out.'; return }
  forget(); setMe(null); location.reload()
}
$('crewForget').onclick = async () => {
  const last = Object.keys(names).length < 2
  if (!confirm(last ? 'Delete the crew and everything in its log, for good? Save a copy first if you want one. This can’t be undone.' : 'Delete your name, everything you logged, your passkeys and your reminders, for good? What’s logged as everyone’s stays with the crew. This can’t be undone.')) return
  try { await window.dailySail.remind?.leave().catch(() => {}); await call('/api/forget', { sure: true }) } catch { $('dataSay').textContent = FAILED(); return }
  forget(); for (const k of ['log', 'queue', 'who', 'name']) localStorage.removeItem(key(k)); setMe(null); location.reload()
}

/* Opening the panel, and coming in by a link */
function backAgain(day) {   // nobody had opened it for a year
  if (!$('crewBack').hidden) return
  $('crewBack').textContent = `Nobody had sailed with this crew for a year, so its log was going to be deleted on ${new Date(day + 'T12:00:00').toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}. You’re back, so it stays.`; $('crewBack').hidden = false
  if (!$('crewBox').open) $('crewBox').showModal(); call('/api/log', { told: true }).catch(() => {})
}
const lookUp = async () => { const card = await call('/api/me'); open = !!card.open; write('open', open); if (canRace !== (card.race !== false)) { canRace = !canRace; dispatchEvent(new Event('waiting')) } unasked = false; setKeys(card.who ? card.passkeys ?? 0 : null); setApps(card.who ? card.links : null); if (me && !card.who) setMe(null); else if (!me && card.who) arrive(card)   // the browser cleared its storage, and the sign-in is still good
  else if (card.names) setNames(card.names); renderCrew() }
function openCrew() {
  if (!me) { $('crewMyName').value = read('name', '') || ''; if (invite && !asked && !safari()) look(invite) }
  renderCrew(); fresh(); if (me && !apps) $('appsSay').textContent = 'Checking which apps are connected…'; lookUp().catch(() => { unasked = true; renderCrew(); if (!apps) $('appsSay').textContent = 'We couldn’t check which apps are connected. Open this screen again in a moment.' }); $('crewBox').showModal()
}
$('crewOpen').onclick = $('crewToo').onclick = openCrew
$('crewClose').onclick = () => $('crewBox').close()
$('crewBox').onclose = () => { $('crewBack').hidden = true; asked = null; making = ways = lost = false; $('crewLetters').open = false; for (const id of ['inviteNew', 'phoneNew', 'claudeNew', 'crewMeSay', 'nameNew', 'crewSay', 'keyNo', 'startSay']) $(id).replaceChildren(); if (welcome) { welcome = null; write('welcome', null) } renderCrew() }
$('crewHere').onclick = () => { stay = true; if (invite) look(invite); renderCrew() }
// The code sits after the #, so opening a link tells the server nothing, and it leaves the address at once. The app that an iPhone made
// from an invite opens with it every time, so one that was used, or was no good, is passed over.
const joining = /^#join=([\w-]{8,40})$/.exec(location.hash ?? '')?.[1]
let soon = !!me && !!welcome
if (joining) {
  history.replaceState(null, '', location.pathname.replace(/^\/crew$/, '/') + location.search)
  if (read('joined', null) !== joining) {
    if (me && solo()) { asked = joining; soon = true }
    else if (me) { write('joined', joining); $('crewBack').textContent = 'You’re in a crew already. To join another one, sign out of this phone first. What you’ve logged stays with the crew you’re in now.'; $('crewBack').hidden = false; soon = true }
    else { soon = invite !== joining; invite = joining; write('invite', joining) }
  }
}
if (!me && invite && safari()) $('manifest').href = '/api/app.webmanifest?join=' + invite
if (soon) addEventListener('DOMContentLoaded', () => { const mine = me && asked; openCrew(); if (mine) look(mine) })   // once the game has taught the screens to open and close (screens.js)
renderCrew()

// An app on the Home Screen may ask the phone not to clear what it keeps when space runs low. Nothing pops up.
if (navigator.standalone) navigator.storage?.persist?.().catch(() => {})

/* Sailing with no signal, and the newest version when there is one.
   It looks for one when the app opens, when it comes back to the front, each time you're ashore, and when you ask.
   A new version waits until nothing would be lost: never in a lesson, a small game or while someone types. */
const sw = navigator.serviceWorker, idle = () => $('stage').dataset.state === 'menu' && !document.querySelector('dialog[open]') && !document.activeElement?.matches('input, select')
const upSay = (text) => { $('upSay').textContent = text }
if (sw) {
  let hadOne = !!sw.controller   // the first one to take over a new visitor brings the version already on screen
  let reg = null, owed = false, going = false, last = Date.now()
  const swap = () => {
    if (going || !idle()) return
    if (owed) { going = true; location.reload() } else if (reg?.waiting && sw.controller) reg.waiting.postMessage('take over')
  }
  const look = () => { last = Date.now(); return reg?.update().catch(() => {}) }
  sw.addEventListener('controllerchange', () => { if (hadOne) { owed = true; swap() } hadOne = true })
  sw.register('/sw.js', { updateViaCache: 'none' }).then((r) => {
    reg = r; swap(); look()
    r.addEventListener('updatefound', () => { const next = r.installing; next?.addEventListener('statechange', () => { swap(); if (next.state === 'redundant' && $('upSay').textContent) upSay('That didn’t go through. Try again in a minute.') }) })
  }).catch(() => {})
  const back = () => { if (!document.hidden) { swap(); look() } }
  document.addEventListener('visibilitychange', back)
  addEventListener('pageshow', (e) => { if (e.persisted) back() })
  addEventListener('ashore', () => { swap(); if (Date.now() - last > 6e4) look() })
  setInterval(swap, 4000)
  $('upNow').onclick = async () => {
    upSay('Looking…')
    if (navigator.onLine === false) return upSay('No signal right now.')
    await look()
    upSay(owed || reg?.installing || reg?.waiting ? 'Found a newer one. Updating…' : 'You have the newest version.')
    swap()
  }
}
