// What the app brings that the page in Claude got from Claude: the shared log, the wind, and who you are.
// Everything also works with no signal. Then entries wait on the phone, and the game saves them later.
const key = (k) => 'daily-sail-' + k
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? or } catch { return or } }
const write = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)) } catch { /* private window */ } }

let me = read('crew', null), names = read('names', {}), rev = read('rev', 0), pulling = null
const docs = new Map(read('shared', [])), watchers = new Map()
// A lap's track is only raced the same day, so the phone keeps the last few and the server keeps them all.
const keep = () => {
  const old = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10)
  for (const [id, e] of docs) if (e?.track && e.date < old) { const { track, ...rest } = e; docs.set(id, rest) }
  write('shared', [...docs]); write('rev', rev)
}

class Refused extends Error { constructor(code) { super(code); this.code = code } }
async function call(path, body) {
  // One bar of signal can leave a request hanging for minutes. After 15 seconds it counts as no signal, and the next try is a fresh one.
  // Never for a code or a new crew: a code works once, so its answer is worth waiting for.
  const signal = /join|code|crew|invite|passkey|forget/.test(path) ? undefined : AbortSignal.timeout?.(/harbors/.test(path) ? 32000 : 15000)
  const r = await fetch(path, body === undefined ? { cache: 'no-store', signal } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal }).catch(() => { throw new Refused('offline') })
  const answer = await r.json().catch(() => ({}))
  if (r.status === 401 && answer.error === 'join') { setMe(null); throw new Refused('join') }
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
    for (const { id, entry } of got.changes) if (entry) docs.set(id, entry); else docs.delete(id)
    rev = got.rev; keep(); if (got.names) setNames(got.names); if (got.back) backAgain(got.back); tell(false)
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
  const all = [...parcel.items], answers = new Map(); parcel = null
  for (let i = 0, some; i < all.length; i += some.length) {
    some = all.slice(i, i + 20); while (some.length > 1 && JSON.stringify(some).length > 3e5) some.pop()
    try {
      const { refused } = await call('/api/log', { changes: some.map(([id, entry]) => ({ id, entry })) }), no = new Set(refused.map((r) => r.id)), why = new Map(refused.map((r) => [r.id, r.why]))
      for (const [id, entry] of some) if (no.has(id)) answers.set(id, why.get(id) === 'full' ? 'full' : 'invalid_argument'); else if (entry) docs.set(id, entry); else docs.delete(id)
    } catch (e) { for (const [id] of all.slice(i)) answers.set(id, e.code ?? 'unavailable'); break }
  }
  keep(); return answers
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

window.dailySail = {
  get me() { return me }, get names() { return names },
  // Before you're in a crew, the game keeps its own log on this phone, and brings it along when you join one.
  async use(name) { return name === 'user' ? { can: async () => true } : name === 'db' && me ? log : null },
  wind: () => call('/api/wind'),
  place: (lat, lon) => call('/api/place', { lat, lon }), find: async (name) => (await call('/api/find', { name })).places,
  boats: (lat, lon) => call('/api/boats', { lat, lon }),
  harbors: async (lat, lon) => (await call('/api/harbors', { lat, lon })).harbors, harbor: (lat, lon) => call('/api/harbors', { lat, lon, close: true }),
  get saving() {
    return { device: read('rev', 0) ? 'This phone was signed out. New entries stay on it until you’re back in, with your passkey or a new code from a phone that’s signed in as you.' : 'Your log stays on this phone. Join a crew to share it.', no: `This phone is signed in as ${names[me] ?? 'you'}, so what you log as someone else stays on this phone.` }
  },
}

/* The crew */
const $ = (id) => document.getElementById(id), line = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e }
const button = (text, run) => { const b = line('button', text); b.type = 'button'; b.onclick = run; return b }
const oneWord = (v) => { const n = String(v ?? '').normalize('NFC').trim(); return /^[\p{L}][\p{L}\p{M}'’-]{0,15}$/u.test(n) ? n : null }, NOT_A_NAME = 'One word, up to 16 letters.'
const FAILED = () => navigator.onLine === false ? 'You need a connection for this.' : 'That didn’t go through. Try again in a minute.'
let stay = read('brought', false), open = false, keys = 0, naming = null, invited = false
function renderCrew() {
  if (!$('crew')) return
  const safari = navigator.standalone === false && !stay   // Safari and the Home Screen app don't share a sign-in
  $('crewOut').hidden = !!me || safari; $('install').hidden = !!me || !safari; $('crewIs').hidden = !me; $('crewFirst').hidden = !!me; $('crewStart').hidden = !open || invited
  $('crewOpen').textContent = 'Your crew'; $('crewTitle').textContent = me ? 'Your crew' : safari ? 'Put it on your Home Screen' : 'Sail with a crew'
  if (!me) return
  const others = Object.keys(names).filter((id) => id !== me).map((id) => names[id])
  $('crewWho').textContent = `This phone sails as ${names[me] ?? 'you'}. ${others.length ? `Also in the crew: ${others.join(', ')}.` : 'It’s only you in the crew so far.'}`
  $('crewNewName').value = names[me] ?? ''
  $('keyAdd').hidden = !canKey(); $('keySay').textContent = !canKey() ? 'This browser can’t keep a passkey. Make a code below on a phone that’s signed in, and type it on the new one.' : keys ? 'You have a passkey. On a new phone, open Your crew and tap “Use my passkey”.' : 'A passkey is kept by your phone and opens with your face, finger or screen lock. With it you get back in, also when this phone is gone.'
}
/** Into a crew, by a code, an invite, a passkey or a new one. What was sailed here before goes along, unless your log has that already. */
function arrive(card) {
  const who = card.who, mine = (id) => id.endsWith('-' + who) || id.endsWith('-both')
  const kept = new Map([...read('log', []), ...read('queue', [])])
  for (const [id, e] of [...kept]) if (id.endsWith('-me')) { const own = id.slice(0, -2) + who; if (e && !kept.has(own)) kept.set(own, { ...e, who }) }
  write('queue', [...kept].filter(([id, e]) => mine(id) && !(e?.kind === 'lap' && !e.track)))   // a lap without its track was saved before
  setMe(who, card.names); location.reload()
}
const busy = (b, run) => async () => { if (b.disabled) return; b.disabled = true; try { await run() } finally { b.disabled = false } }
const WRONG = { slow_down: 'That was a lot of tries. Wait ten minutes, then type it again.', wrong_code: 'That one isn’t right, or it was used already. Ask for a new invite. For a phone of your own, make a code on one that’s signed in.', full: 'That crew is full. It has room for eight.', name: NOT_A_NAME }
$('crew').onsubmit = async (e) => {
  e.preventDefault()
  const say = $('crewSay'), go = $('crewGo'), asked = !$('crewNamed').hidden, name = asked ? oneWord($('crewName').value) : null
  if (asked && !name) { say.textContent = NOT_A_NAME; return }
  go.disabled = true; say.textContent = ''
  try { arrive(await call('/api/join', { code: $('crewCode').value, ...(name ? { name } : {}) })) } catch (err) {
    // An invite is for somebody new, and it wants a name. A code for your next phone knows who you are.
    if (err.code === 'name' && !asked) { $('crewNamed').hidden = false; $('crewName').value = read('name', '') || ''; $('crewName').focus() } else say.textContent = WRONG[err.code] ?? FAILED()
  }
  go.disabled = false
}
$('crewMake').onclick = busy($('crewMake'), async () => {
  const known = oneWord(read('name', '')), name = known ?? naming?.()
  if (!name) { if (!naming) { const label = line('label', 'What should the crew call you? One word.'), input = document.createElement('input'); input.id = label.htmlFor = 'makeName'; input.maxLength = 16; input.autocomplete = 'given-name'; $('crewMake').before(label, input); input.focus(); naming = () => oneWord(input.value) } else $('crewSay').textContent = NOT_A_NAME; return }
  try { arrive(await call('/api/crew', { name })) } catch (e) { $('crewSay').textContent = e.code === 'too_many' ? 'Too many crews were started today. Try again tomorrow.' : e.code === 'closed' ? 'New crews aren’t open yet. You can join one with an invite.' : FAILED() }
})
const inviteLink = (code) => `${location.origin}/#join=${code}`
$('crewInvite').onclick = busy($('crewInvite'), async () => {
  const box = $('inviteNew')
  try {
    const { code, days } = await call('/api/invite', {}), link = inviteLink(code), said = line('span', '')
    const send = navigator.share ? button('Send it', () => navigator.share({ title: 'Daily sail', text: `Join my crew on Daily sail. The invite is ${code}, and it works once.`, url: link }).catch(() => {})) : button('Copy the link', () => navigator.clipboard.writeText(link).then(() => { said.textContent = 'Copied.' }, () => { said.textContent = 'Couldn’t copy it. Hold the link to select it.' }))
    send.className = 'main'; box.replaceChildren(line('strong', code), line('p', link), send, said, line('p', `It lets one person in, once, within ${days} days. Send it only to them.`))
  } catch { box.replaceChildren(line('p', FAILED())) }
})
$('crewMore').onclick = busy($('crewMore'), async () => {
  const box = $('crewNew')
  try {
    const { code, minutes, connector } = await call('/api/code', {})
    box.replaceChildren(line('strong', code), line('p', `It works once, within ${minutes} minutes, and signs in as ${names[me] ?? 'you'}. Keep it to yourself.`), line('p', 'On another phone, open Daily sail and enter it under Your crew.'), line('p', `In Claude, add a custom connector with ${connector} and enter it when asked.`))
  } catch { box.replaceChildren(line('p', FAILED())) }
})

/* Passkeys. The question to sign is fetched when the panel opens, because a phone only shows its own sheet right after a tap. */
const canKey = () => !!window.PublicKeyCredential && !!navigator.credentials?.create, text = (s) => new TextEncoder().encode(s)
const b64 = (v) => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), raw = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
let question = null
const fresh = () => { question = canKey() ? { at: Date.now(), is: call('/api/passkey', { do: me ? 'new' : 'ask' }) } : null; question?.is.catch(() => { question = null }) }
const asking = async () => { if (!question || Date.now() - question.at > 4 * 6e4) fresh(); const q = question.is; question = null; return q }
$('keyAdd').onclick = busy($('keyAdd'), async () => {
  try {
    const q = await asking()
    const made = await navigator.credentials.create({ publicKey: { challenge: text(q.challenge), rp: { id: location.hostname, name: 'Daily sail' }, user: { id: text(q.user), name: q.name, displayName: q.name }, pubKeyCredParams: [-7, -257].map((alg) => ({ type: 'public-key', alg })), authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, excludeCredentials: q.have.map((id) => ({ type: 'public-key', id: raw(id) })), attestation: 'none', timeout: 12e4 } }), r = made.response
    const card = await call('/api/passkey', { do: 'add', id: b64(made.rawId), key: b64(r.getPublicKey()), alg: r.getPublicKeyAlgorithm(), auth: b64(r.getAuthenticatorData()), client: b64(r.clientDataJSON) })
    keys = card.passkeys; renderCrew(); $('keySay').textContent = 'Saved. On a new phone, open Your crew and tap “Use my passkey”.'
  } catch (e) { $('keySay').textContent = e?.name === 'InvalidStateError' ? 'This phone has your passkey already.' : e?.name === 'NotAllowedError' ? 'Nothing was saved. Tap the button to try again.' : FAILED() }
  fresh()
})
$('crewKey').onclick = busy($('crewKey'), async () => {
  $('crewSay').textContent = ''
  try {
    const q = await asking(), got = await navigator.credentials.get({ publicKey: { challenge: text(q.challenge), rpId: location.hostname, userVerification: 'required', timeout: 12e4 } }), r = got.response
    arrive(await call('/api/passkey', { do: 'use', id: b64(got.rawId), user: r.userHandle ? b64(r.userHandle) : '', auth: b64(r.authenticatorData), client: b64(r.clientDataJSON), sig: b64(r.signature) }))
  } catch (e) { $('crewSay').textContent = e?.code === 'wrong_key' ? 'That passkey doesn’t open a crew here any more. Ask for a new invite.' : e?.name === 'NotAllowedError' ? 'No passkey was used. If you have none on this phone, enter an invite or a code.' : FAILED() }
  fresh()
})

/* Your data: your name, a copy, signing out and leaving for good */
$('crewRename').onsubmit = async (e) => {
  e.preventDefault(); const name = oneWord($('crewNewName').value), say = $('dataSay'); if (!name) { say.textContent = NOT_A_NAME; return }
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
const forget = () => { docs.clear(); rev = 0; keep() }
$('crewLeave').onclick = async () => {
  if (!confirm(read('queue', []).length ? 'Some entries haven’t been saved yet, and they would stay on this phone only. Sign out anyway?' : keys ? 'Sign out here? Your passkey gets you back in.' : 'Sign out here? You have no passkey, so you’ll need a code from another phone that’s signed in as you.')) return
  try { await window.dailySail.remind?.leave(); await call('/api/leave', {}) } catch { $('dataSay').textContent = 'You need a connection to sign out.'; return }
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
const lookUp = async () => { const card = await call('/api/me'); open = !!card.open; keys = card.passkeys ?? 0; if (me && !card.who) setMe(null); else if (!me && card.who) arrive(card)   // the browser cleared its storage, and the sign-in is still good
  else if (card.names) setNames(card.names); renderCrew() }
function openCrew() { fresh(); $('crewKey').hidden = !canKey(); lookUp().catch(() => {}); $('crewBox').showModal() }
$('crewOpen').onclick = $('crewFirst').onclick = openCrew
$('crewClose').onclick = () => { $('crewBox').close(); $('crewBack').hidden = true }
$('crewHere').onclick = () => { stay = true; renderCrew(); ($('crewCode').value && $('crewNamed').hidden ? $('crewGo') : $('crewCode')).focus() }
// The code sits after the #, so it never reaches a server's log, and it leaves the address at once.
const joining = /^#join=([\w-]{8,40})$/.exec(location.hash ?? '')
if (joining) {
  history.replaceState(null, '', location.pathname + location.search)
  if (me) { $('crewBack').textContent = 'You’re in a crew already. To join another one, sign out of this phone first. What you’ve logged stays with the crew you’re in now.'; $('crewBack').hidden = false } else { invited = true; $('crewCode').value = joining[1]; $('installCode').replaceChildren('Your invite is ', line('strong', joining[1])); $('installCode').hidden = false }
  openCrew()
}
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
