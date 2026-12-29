// What the app brings that the page in Claude got from Claude: the shared log, the wind, and who you are.
// Everything also works with no signal. Then entries wait on the phone, and the game saves them later.
const key = (k) => 'daily-sail-' + k
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? or } catch { return or } }
const write = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)) } catch { /* private window */ } }

let me = read('crew', null), rev = read('rev', 0), pulling = null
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
  // Never for a code: it works once, so its answer is worth waiting for.
  const signal = /join|code/.test(path) ? undefined : AbortSignal.timeout?.(/harbors/.test(path) ? 32000 : 15000)
  const r = await fetch(path, body === undefined ? { cache: 'no-store', signal } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal }).catch(() => { throw new Refused('offline') })
  const answer = await r.json().catch(() => ({}))
  if (r.status === 401 && path !== '/api/join') { setMe(null); throw new Refused('join') }
  if (!r.ok) throw new Refused(answer.error ?? 'unavailable')
  return answer
}
function setMe(who) {
  me = who; write('crew', who)
  if (who) write('who', who)          // each phone sails as the person whose code it has
  renderCrew()
}

const snapshot = (fromCache) => ({ metadata: { fromCache }, docs: [...docs].map(([id, entry]) => ({ id, data: () => entry })) })
const tell = (fromCache) => { for (const w of watchers.keys()) w(snapshot(fromCache)) }
function pull() {
  if (!me) return Promise.resolve()
  return pulling ??= (async () => {
    const got = await call('/api/log?since=' + rev)
    for (const { id, entry } of got.changes) if (entry) docs.set(id, entry); else docs.delete(id)
    rev = got.rev; keep(); tell(false)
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
      const { refused } = await call('/api/log', { changes: some.map(([id, entry]) => ({ id, entry })) }), no = new Set(refused.map((r) => r.id))
      for (const [id, entry] of some) if (no.has(id)) answers.set(id, 'invalid_argument'); else if (entry) docs.set(id, entry); else docs.delete(id)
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
  get me() { return me },
  // Before a code is in, the game keeps its own log on this phone, and brings it along when you join.
  async use(name) { return name === 'user' ? { can: async () => true } : name === 'db' && me ? log : null },
  wind: () => call('/api/wind'),
  place: (lat, lon) => call('/api/place', { lat, lon }), find: async (name) => (await call('/api/find', { name })).places,
  boats: (lat, lon) => call('/api/boats', { lat, lon }),
  harbors: async (lat, lon) => (await call('/api/harbors', { lat, lon })).harbors, harbor: (lat, lon) => call('/api/harbors', { lat, lon, close: true }),
  get saving() {
    const name = { knut: 'Knut', olga: 'Olga' }[me]
    return { device: read('rev', 0) ? 'This phone was signed out. New entries stay on it until you enter a new code, made on a phone or computer that’s signed in as you.' : 'Entries stay on this phone until you enter your code.', no: `This phone is signed in as ${name}, so what you log as someone else stays on this phone.` }
  },
}

/* The crew code */
const $ = (id) => document.getElementById(id), NAMES = { knut: 'Knut', olga: 'Olga' }
let stay = false
function renderCrew() {
  const form = $('crew')
  if (!form) return
  const safari = navigator.standalone === false && !stay   // Safari and the Home Screen app don't share a sign-in
  form.hidden = !!me || safari; $('install').hidden = !!me || !safari; $('crewIs').hidden = !me; $('crewFirst').hidden = !!me
  $('crewOpen').textContent = $('crewTitle').textContent = me ? 'Phones and Claude' : safari ? 'Put it on your Home Screen' : 'Share one log'
  $('crewWho').textContent = me ? `This phone sails as ${NAMES[me]}.` : ''
}
$('crew').onsubmit = async (e) => {
  e.preventDefault()
  const say = $('crewSay'), go = $('crewGo')
  go.disabled = true; say.textContent = ''
  try {
    const { who } = await call('/api/join', { code: $('crewCode').value })
    // Entries made as someone else on this phone can't be saved under this name, so they keep to this phone.
    // What was sailed here before anybody said who they are goes with whoever signs in, unless their log has that already.
    const mine = (id) => id.endsWith('-' + who) || id.endsWith('-both')
    const kept = new Map([...read('log', []), ...read('queue', [])])
    for (const [id, e] of [...kept]) if (id.endsWith('-me')) { const own = id.slice(0, -2) + who; if (e && !kept.has(own)) kept.set(own, { ...e, who }) }
    write('queue', [...kept].filter(([id, e]) => mine(id) && !(e?.kind === 'lap' && !e.track)))   // a lap without its track was saved before
    setMe(who); location.reload()
  } catch (err) {
    say.textContent = err.code === 'slow_down' ? 'That was a lot of tries. Wait ten minutes, then type it again.' : err.code === 'wrong_code' ? 'That code isn’t right, or it was used already. A phone or computer that’s signed in as you can make a new one, under Phones and Claude.' : navigator.onLine === false ? 'You need a connection to enter the code.' : 'That didn’t go through. Try again in a minute.'
  }
  go.disabled = false
}
$('crewOpen').onclick = $('crewFirst').onclick = () => $('crewBox').showModal()
$('crewClose').onclick = () => $('crewBox').close()
$('crewHere').onclick = () => { stay = true; renderCrew(); $('crewCode').focus() }
$('crewMore').onclick = async () => {
  const box = $('crewNew'), line = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e }
  $('crewMore').disabled = true
  try {
    const { code, minutes, connector } = await call('/api/code', {})
    box.replaceChildren(line('strong', code), line('p', `It works once, within ${minutes} minutes, and signs in as ${NAMES[me]}.`), line('p', 'On another phone, open Daily sail and enter it.'), line('p', `In Claude, add a custom connector with ${connector} and enter it when asked.`))
  } catch { box.replaceChildren(line('p', 'That didn’t go through. Check your connection and try again.')) }
  $('crewMore').disabled = false
}
$('crewLeave').onclick = async () => {
  if (!confirm(read('queue', []).length ? 'Some entries haven’t been saved yet, and they would stay on this phone only. Sign out anyway?' : 'Sign out here? You’ll need a new code to get back in.')) return
  try { await window.dailySail.remind?.leave(); await call('/api/leave', {}) } catch { $('crewWho').textContent = 'You need a connection to sign out.'; return }
  docs.clear(); rev = 0; keep(); setMe(null); location.reload()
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
