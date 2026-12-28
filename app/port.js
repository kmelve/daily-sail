// What the app brings that the page in Claude got from Claude: the shared log, the wind, and who you are.
// Everything also works with no signal. Then entries wait on the phone, and the game saves them later.
const key = (k) => 'daily-sail-' + k
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(key(k))) ?? or } catch { return or } }
const write = (k, v) => { try { localStorage.setItem(key(k), JSON.stringify(v)) } catch { /* private window */ } }

let me = read('crew', null), rev = read('rev', 0), pulling = null
const docs = new Map(read('shared', [])), watchers = new Set()
const keep = () => { write('shared', [...docs]); write('rev', rev) }

class Refused extends Error { constructor(code) { super(code); this.code = code } }
async function call(path, body) {
  const r = await fetch(path, body === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => { throw new Refused('offline') })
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
const tell = (fromCache) => { for (const w of watchers) w(snapshot(fromCache)) }
function pull() {
  if (!me) return Promise.resolve()
  return pulling ??= (async () => {
    const got = await call('/api/log?since=' + rev)
    for (const { id, entry } of got.changes) if (entry) docs.set(id, entry); else docs.delete(id)
    rev = got.rev; keep(); tell(false)
  })().finally(() => { pulling = null })
}
async function push(id, entry) {
  if (!me) throw new Refused('join')
  const { refused } = await call('/api/log', { changes: [{ id, entry }] })
  if (refused.length) throw new Refused('invalid_argument')
  if (entry) docs.set(id, entry); else docs.delete(id)
  keep()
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
      watchers.add(on); on(snapshot(true)); pull().catch(bad)
      return () => watchers.delete(on)
    } }
  },
}
const again = () => { if (!document.hidden && me) pull().catch(() => {}) }
setInterval(again, 30000)
addEventListener('online', again)
document.addEventListener('visibilitychange', again)

window.dailySail = {
  // Before a code is in, the game keeps its own log on this phone, and brings it along when you join.
  async use(name) { return name === 'user' ? { can: async () => true } : name === 'db' && me ? log : null },
  wind: () => call('/api/wind'),
  saving: { device: 'Entries stay on this phone until you enter your code.', no: 'The log didn’t take one of your entries. It stays on this phone.' },
}

/* The crew code */
const $ = (id) => document.getElementById(id), NAMES = { knut: 'Knut', olga: 'Olga' }
let stay = false
function renderCrew() {
  const form = $('crew')
  if (!form) return
  const safari = navigator.standalone === false && !stay   // Safari and the Home Screen app don't share a sign-in
  form.hidden = !!me || safari; $('install').hidden = !!me || !safari; $('crewIs').hidden = !me
  $('crewWho').textContent = me ? `This phone sails as ${NAMES[me]}.` : ''
}
$('crew').onsubmit = async (e) => {
  e.preventDefault()
  const say = $('crewSay'), go = $('crewGo')
  go.disabled = true; say.textContent = ''
  try {
    const { who } = await call('/api/join', { code: $('crewCode').value })
    // Entries made as someone else on this phone can't be saved under this name, so they keep to this phone.
    const mine = (id) => id.endsWith('-' + who) || id.endsWith('-both')
    write('queue', [...new Map([...read('log', []), ...read('queue', [])])].filter(([id]) => mine(id)))
    setMe(who); location.reload()
  } catch (err) {
    say.textContent = err.code === 'wrong_code' ? 'That code isn’t right, or it was used already. A phone that’s signed in can make a new one, under Phones and Claude.' : navigator.onLine === false ? 'You need a connection to enter the code.' : 'That didn’t go through. Try again in a minute.'
  }
  go.disabled = false
}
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
  if (read('queue', []).length && !confirm('Some entries haven’t been saved yet, and they would stay on this phone only. Sign out anyway?')) return
  try { await call('/api/leave', {}) } catch { $('crewWho').textContent = 'You need a connection to sign out.'; return }
  docs.clear(); rev = 0; keep(); setMe(null); location.reload()
}
renderCrew()

/* Sailing with no signal, and the newest version when there is one */
const sw = navigator.serviceWorker
if (sw) {
  const hadOne = !!sw.controller
  let reg = null, going = false
  const swap = () => { if (reg?.waiting && sw.controller && $('stage').dataset.state === 'menu') reg.waiting.postMessage('take over') }
  sw.addEventListener('controllerchange', () => { if (hadOne && !going) { going = true; location.reload() } })
  sw.register('/sw.js').then((r) => { reg = r; swap(); r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', swap)) }).catch(() => {})
  // Checked when the app comes back to the front, because an app on the Home Screen can stay open for days.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { swap(); reg?.update().catch(() => {}) } })
}
