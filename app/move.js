// At the old address only. The app still runs here in full, because an app on a Home Screen, a passkey and a connected assistant all
// belong to the address they were made at. A browser is taken on to the new address, with what it keeps (bring.js). An app on a
// Home Screen can't be: there one line on the page leads to a screen that says how.
import { here, pack, take, unpack } from './bring.js'
const at = here(), $ = (id) => document.getElementById(id), key = (k) => 'daily-sail-' + k, read = (k) => { try { return JSON.parse(localStorage.getItem(key(k))) } catch { return null } }
/** Whether it's really our app that answers at the new address. If not, everything stays as it was. */
export async function answers(home, get = fetch) {
  try { const r = await get(home + '/.well-known/oauth-authorization-server', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout?.(5000) }); return r.ok && (await r.json()).issuer === home } catch { return false }
}
/** A code for the person who's signed in here. It works once, within ten minutes. */
export async function code(get = fetch) {
  const r = await get('/api/code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"for":"phone"}', signal: AbortSignal.timeout?.(8000) }); if (!r.ok) throw new Error(r.status)
  return (await r.json()).code
}
/** The same link at the new address, with what this phone keeps and who it is. `asked` is the address as it was opened. */
export async function link(home, asked, { store = localStorage, get = fetch } = {}) {
  const u = new URL(asked), page = u.pathname + u.search, came = u.hash.startsWith('#bring=') ? u.hash.slice(7).split('&')[0] : ''; let from = store
  // Somebody comes from the address before this one, with a bag of their own. What this phone has goes in with it.
  if (came) { const both = new Map(), over = { getItem: (k) => both.get(k) ?? store.getItem(k), setItem: (k, v) => void both.set(k, v) }; try { (await unpack(came, over)).keep(); from = over } catch { /* it came apart on the way */ } }
  const { text } = await pack(from).catch(() => ({ text: '' })), as = store.getItem(key('crew')) && store.getItem(key('crew')) !== 'null' ? await code(get).catch(() => '') : ''
  if (!text && !as) return home + page + (came ? '' : u.hash)
  return `${home}${page}#bring=${text}${as ? '&as=' + as : ''}${u.hash && !came ? '&to=' + encodeURIComponent(u.hash) : ''}`
}

if (at && !at.old && at.sends !== 'no' && location.origin === at.home) {   // the new address: a passkey from before still opens the way back
  const p = $('keyOld'); p.hidden = false; p.querySelector('a').href = (at.sends === 'test' ? '' : at.was) + '/#passkey'
}
if (at?.old) {
  window.dailySailHome = at.home
  const asked = location.href, name = new URL(at.home).host, box = $('moveBox'), signed = () => !!read('crew')
  const words = (why, go) => { $('moveWhy').textContent = why; $('moveSay').textContent = ''; $('moveGo').textContent = go }
  const on = async () => { location.replace(await link(at.home, asked)) }, line = () => { $('moved').hidden = false }
  for (const e of box.querySelectorAll('.home')) e.textContent = name
  if (location.hash === '#passkey' && !signed()) {
    history.replaceState(null, '', '/'); line(); addEventListener('DOMContentLoaded', () => $('crewOpen').click())   // and once somebody's in, the page opens again and takes them along
  } else if (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches) line()
  else if (navigator.onLine !== false) {
    words(`It’s at ${name} now. Taking you there…`, 'Stay here'); $('moveGo').className = ''; $('moveNot').hidden = true
    // Not one of the game's own steps: going back from the new address mustn't stop here.
    let stay = false; const staying = () => { stay = true; box.close(); line() }; $('moveGo').onclick = $('moveClose').onclick = staying; box.showModal()
    // What the link itself opens (an invite, “What’s new”) comes up while we wait. It waits underneath, and is there if you stay.
    const above = new MutationObserver((l) => { if (box.open && l.some((m) => m.target !== box && m.target.localName === 'dialog' && m.target.open)) { box.close(); box.showModal() } })
    above.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] }); box.addEventListener('close', () => { if (!box.open) above.disconnect() })
    answers(at.home).then(async (yes) => { if (stay) return; if (yes) return on(); box.close(); if (asked.includes('#bring=')) take(new URL(asked).hash) }).catch(() => box.close())
  }
  $('movedGo').onclick = async () => {
    const iPhone = navigator.standalone === true, { n } = await pack(localStorage).catch(() => ({ n: 0 }))
    $('moveClose').onclick = $('moveNot').onclick = () => box.close(); $('moveNot').hidden = false; $('moveSteps').hidden = true; $('moveGo').className = 'main'; $('moveGo').hidden = false; $('moveBell').hidden = !read('remind')
    if (!iPhone) {
      words(`It’s at ${name} now. What you’ve sailed, your name and your crew come along. If this is an installed app, install it again there and remove this one.`, 'Take me there')
      $('moveGo').onclick = async () => { if (await answers(at.home)) on(); else $('moveSay').textContent = 'The new address didn’t answer. Everything still works here, so try again later.' }
    } else if (!signed() && n) {
      words(`It’s at ${name} now. Your log is only on this phone, and an iPhone lets no app hand it to another. A crew does: start one with just your first name, even if you’re the only one in it. Then come back to this screen.`, 'Start a crew')
      $('moveGo').onclick = () => { box.close(); $('crewOpen').click(); $('crewNew').click() }
    } else {
      words(`It’s at ${name} now. ${signed() ? 'Your crew and its log are there already. You only have to sign in.' : 'You can start right away there.'}`, 'Get new letters')
      $('moveSteps').hidden = false; $('moveLetters').hidden = $('moveGo').hidden = !signed(); $('moveGo').className = ''
      const letters = async () => { $('moveCode').textContent = '…'; $('moveSay').textContent = ''; try { $('moveCode').textContent = await code() } catch { $('moveCode').textContent = ''; $('moveSay').textContent = 'We couldn’t get your letters. You need a signal for this. Try again in a minute.' } }
      $('moveGo').onclick = letters; if (signed()) letters()
    }
    box.showModal()
  }
}
