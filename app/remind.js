// The daily reminder on this phone: the switch, the hour and the test. The server sends it (server/lib/reminders.ts),
// and the service worker shows it (sw.js), so it also comes when the app is closed.
const $ = (id) => document.getElementById(id), WHERE = 'daily-sail-remind', WEEK = 7 * 864e5
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
let on = read(WHERE), busy = false   // { hour, zone, endpoint, at } while it's on
const set = (v) => { on = v; try { if (v) localStorage.setItem(WHERE, JSON.stringify(v)); else localStorage.removeItem(WHERE) } catch { /* private window */ } }
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
const clock = (h) => new Date(2027, 0, 1, h).toLocaleTimeString([], { hour: 'numeric', ...(/^(24|0\d)/.test(new Date(2027, 0, 1, 0).toLocaleTimeString([], { hour: 'numeric' })) ? { minute: '2-digit' } : {}) })
const say = (text) => { $('remindSay').textContent = text }
async function ask(body) {
  const r = await fetch('/api/remind', body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout?.(30000) } : { cache: 'no-store', signal: AbortSignal.timeout?.(15000) })
  if (!r.ok) throw new Error(r.status)
  return r.json()
}
const worker = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(() => no(new Error('no worker')), 10000))])

const can = () => 'Notification' in window && 'PushManager' in window && !!navigator.serviceWorker
const stateNow = () => !can() ? navigator.standalone === false ? 'safari' : 'never' : !read('daily-sail-crew') ? 'code' : Notification.permission === 'denied' ? 'denied' : on ? 'on' : 'off'
const SAYS = {
  safari: () => 'An iPhone only lets apps on the Home Screen send reminders. Put Daily sail there first, and turn this on in the app.',
  never: () => 'This browser can’t show reminders.',
  code: () => 'The reminder comes with a crew. It skips the days you’ve already logged something, so it has to know whose phone this is. To get one, tap “Start or join a crew” on the first screen.',
  denied: () => 'Notifications are off for Daily sail. On an iPhone you turn them on in the phone’s own Settings, under Notifications, Daily sail. Then come back here.',
  off: () => 'One message a day with today’s course. It goes by your phone’s clock, also when you travel, and skips the days you’ve already logged something.',
  on: () => `The next one comes ${new Date().getHours() < on.hour ? 'today' : 'tomorrow'} at ${clock(on.hour)}, unless you’ve logged something by then. When you travel, it goes by your phone’s clock.`,
}
function show(state = stateNow()) {
  const is = state === 'on'
  $('remindIs').textContent = is ? clock(on.hour) : 'Off'; $('remindWhy').textContent = SAYS[state]()
  $('remindSet').hidden = !is && state !== 'off'; $('remindOn').hidden = is; $('remindTest').hidden = $('remindOff').hidden = !is
  for (const b of $('remindSet').querySelectorAll('button, select')) b.disabled = busy
  if (is) $('remindHour').value = on.hour
}
const during = (run) => async () => { if (busy) return; busy = true; show(); try { await run() } catch { say(navigator.onLine === false ? 'You need a connection for this.' : 'That didn’t go through. Try again in a minute.') } busy = false; show() }
async function tell(sub, hour) { await ask({ ...sub.toJSON(), hour, zone: zone() }); set({ hour, zone: zone(), endpoint: sub.endpoint, at: Date.now() }) }

$('remindHour').replaceChildren(...Array.from({ length: 24 }, (_, h) => new Option(clock(h), h)))
$('remindHour').value = 18
$('remindOn').onclick = during(async () => {
  say('')
  // The question has to come straight from the tap, before anything goes to the server.
  if (await Notification.requestPermission() !== 'granted') return say(Notification.permission === 'denied' ? '' : 'It needs your permission to show notifications.')
  const { key } = await ask(), manager = (await worker()).pushManager, raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
  let sub = await manager.getSubscription()
  const had = sub?.options?.applicationServerKey
  if (sub && !(had && String(new Uint8Array(had)) === String(raw))) { await sub.unsubscribe(); sub = null }
  await tell(sub ?? await manager.subscribe({ userVisibleOnly: true, applicationServerKey: raw }), +$('remindHour').value)
  say('It’s on. Send a test to see how it looks.')
})
$('remindHour').onchange = () => { if (on) { const hour = +$('remindHour').value; during(async () => { const sub = await (await worker()).pushManager.getSubscription(); if (!sub) return stopped(); await tell(sub, hour); say('') })() } }
$('remindTest').onclick = during(async () => {
  const at = Date.now(); say('It comes in about 10 seconds. Lock the phone now to see it there.')
  let result; try { ({ result } = await ask({ test: true, endpoint: on.endpoint })) } catch (e) { if (Date.now() - at < 3000) throw e }   // a locked phone can drop the answer, and the test still comes
  if (result === 'unknown' || result === 'gone') return stopped()
  say(result === 'wait' ? 'One was just sent. Give it a moment.' : result === 'later' || result === 'refused' ? 'The phone’s notification service didn’t take it. Try again in a few minutes.' : 'It’s sent. If you didn’t see it, look in the phone’s Settings, under Notifications, Daily sail, and check that no Focus is on.')
})
$('remindOff').onclick = during(async () => { await end(false); say('It’s off. No more reminders on this phone.') })
const stopped = () => { set(null); say('Reminders had stopped on this phone. Turn them on again if you still want them.') }
// Without the phone's own subscription nothing can come any more, whether or not the server has heard.
async function end(sure) {
  const old = on; if (!old) return
  const off = ask({ off: true, endpoint: old.endpoint }); if (sure) await off; else off.catch(() => {})
  await (await (await worker()).pushManager.getSubscription())?.unsubscribe(); set(null)
}
/** Each time the app opens: is it still on, is the phone in another time zone, and away with a reminder that has done its job. */
async function check() {
  show(); if (!can() || document.hidden) return
  try {
    const reg = await worker(); for (const n of await reg.getNotifications?.() ?? []) n.close()
    if (!on || busy || !read('daily-sail-crew')) return
    const sub = Notification.permission === 'granted' && await reg.pushManager.getSubscription()
    if (!sub) stopped(); else if (sub.endpoint !== on.endpoint || on.zone !== zone() || Date.now() - on.at > WEEK) await tell(sub, on.hour)
  } catch { /* no signal: next time */ }
  show()
}
document.addEventListener('visibilitychange', check); check()

// A tap on the reminder opens today's course, unless someone is in the middle of something.
const daily = () => { if ($('stage').dataset.state !== 'menu' || $('ready').hidden) return; $('mode-daily').checked = true; $('mode-daily').onchange(); dispatchEvent(new Event('sheet')) }
navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data === 'daily') daily() })
if (new URLSearchParams(location.search).has('daily')) { history.replaceState(null, '', '/'); daily() }

window.dailySail.remind = {
  show: () => show(),
  leave: () => end(true),
  /** This person was signed out everywhere else, and the server let go of all their reminders. This phone signs up again. */
  again: () => { if (on) { set({ ...on, at: 0 }); return check() } },
  /** For the walk through every screen: each thing it can say, and the longest answers. */
  *every() { const was = on; for (const s of Object.keys(SAYS)) { on = { hour: 12 }; show(s); yield s; say('It’s sent. If you didn’t see it, look in the phone’s Settings, under Notifications, Daily sail, and check that no Focus is on.'); yield s + ', answered'; say('') } on = was; show() },
}
