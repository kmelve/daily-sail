// The app moved to a new address, and what a phone keeps by itself doesn't move along. So the page at the old address packs
// it into the link to the new one (move.js), behind the #, where no server sees it. This goes when everyone has moved.
const TAKEN = ['log', 'queue', 'who', 'name', 'options', 'skills', 'tied', 'place', 'been', 'mode', 'asked', 'sea', 'sails'], key = (k) => 'daily-sail-' + k, LONG = 6e4
const WORTH = ['name', 'options', 'skills', 'tied', 'place', 'been', 'sails']   // what is worth a question when there's nothing in the log
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())
const parsed = (text) => { try { return JSON.parse(text) } catch { return null } }
const list = (v) => (Array.isArray(v) ? v : []).filter((x) => Array.isArray(x) && /^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,80}$/.test(x[0]) && (x[1] === null || (typeof x[1] === 'object' && x[1]?.date === x[0].slice(0, 10))))

/** Everything worth taking, as text for a link, and how many entries that is. A lap's track stays behind, because it's only raced on its own day. What the crew's log has already stays too. */
export async function pack(from) {
  const bag = {}, sent = new Map(from.getItem(key('crew')) ? list(parsed(from.getItem(key('shared')))) : []); for (const k of TAKEN) { const v = parsed(from.getItem(key(k))); if (v !== null) bag[k] = v }
  for (const k of ['log', 'queue']) if (bag[k]) bag[k] = list(bag[k]).filter(([id]) => k === 'queue' || !sent.has(id)).map(([id, e]) => { if (!e?.track) return [id, e]; const { track, ...rest } = e; return [id, rest] })
  const n = new Set([...(bag.log ?? []), ...(bag.queue ?? [])].filter(([, e]) => e).map(([id]) => id)).size
  const write = async () => { let s = ''; for (const b of await through(new TextEncoder().encode(JSON.stringify(bag)), new CompressionStream('gzip'))) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  let text = n || WORTH.some((k) => k in bag) ? await write() : ''
  if (text.length > LONG && bag.sails) { delete bag.sails; text = await write() }   // the lines of old sails are the long part, and a link has its limits
  return { n, text }
}
/** Puts it on this phone. What is here already stays as it is: `kept` says what that was before the game wrote anything down. A phone that brought its log signs in right here, also in Safari, so the log gets to the crew (port.js). */
export async function unpack(text, to, kept = (k) => to.getItem(key(k)) !== null) {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), bag = parsed(new TextDecoder().decode(await through(bytes, new DecompressionStream('gzip')))) ?? {}
  const get = (k) => new Map(parsed(to.getItem(key(k))) ?? []), put = (k, m) => to.setItem(key(k), JSON.stringify([...m])), me = parsed(to.getItem(key('crew'))), log = get('log'), queue = get('queue'), shared = me ? get('shared') : new Map()
  const along = new Set(parsed(to.getItem(key('along'))) ?? []); let n = 0
  // What waited for a crew goes on waiting: port.js sends it when that person is signed in here. What was sailed without one goes into the log here, or fills the gaps in the crew's.
  const waits = new Set(list(bag.queue).filter(([id]) => !id.endsWith('-me')).map(([id]) => id))
  for (const [id, e] of [...list(bag.log), ...list(bag.queue)]) {
    if (!e || log.has(id) || queue.has(id) || shared.has(id)) continue
    const own = me && id.endsWith('-me') ? id.slice(0, -2) + me : null
    if (own) { if (log.has(own) || queue.has(own) || shared.has(own)) continue; const mine = { ...e, who: me }; log.set(own, mine); queue.set(own, mine); along.add(own) }
    else { log.set(id, e); if (waits.has(id)) queue.set(id, e) }
    n++
  }
  const fits = TAKEN.slice(2).filter((k) => k in bag && !kept(k))
  return { n, more: WORTH.some((k) => fits.includes(k)), keep() { put('log', log); if (queue.size) put('queue', queue); if (along.size) to.setItem(key('along'), JSON.stringify([...along])); if (n) to.setItem(key('brought'), 'true'); for (const k of fits) to.setItem(key(k), JSON.stringify(bag[k])) } }
}
/** Which address this is. `old`: the one the app moved away from, and it takes people along. On a preview another of its addresses plays that part (bench/old.html). */
export const here = (page = globalThis.document, at = globalThis.location, kept = globalThis.localStorage) => {
  const is = page?.querySelector?.('meta[name=address]'); if (!is) return null
  const { old, sends } = is.dataset
  return { home: is.content, was: old, sends, old: sends === 'test' ? kept.getItem(key('plays-old')) !== null : sends === 'yes' && at.origin === old }
}
const THEN = 'daily-sail-then', CODE = /^[\w-]{8,40}$/, ON = /^#((dare|join)=[\w-]+|new|built)$/
/** The link as it came: #bring=what was packed, `as` a code that signs in the same person here, and `to` what the link was for in the first place. */
export async function take(hash, { ask = confirm, store = localStorage, tab = sessionStorage, kept, go = (to) => { history.replaceState(null, '', to); location.reload() } } = {}) {
  const [text, ...rest] = hash.slice(7).split('&'), q = new URLSearchParams(rest.join('&')), as = q.get('as') ?? '', to = q.get('to') ?? '', on = ON.test(to) ? to : ''
  let took = false
  if (text) try {
    const { n, more, keep } = await unpack(text, store, kept)
    if ((n || more) && ask(n ? `Bring your log along from the old address? ${n === 1 ? 'It’s 1 entry.' : `It’s ${n} entries.`}` : 'Bring your name and your settings along from the old address?')) { keep(); took = true }
  } catch { /* a link that came apart brings nothing, and the rest of it still counts */ }
  if (CODE.test(as) && !parsed(store.getItem(key('crew')))) { if (on) tab.setItem(THEN, on); return go('/crew#join=' + as) }
  if (on) return go((on.startsWith('#dare') ? '/race' : on.startsWith('#join') ? '/crew' : '/') + on)
  if (took) go('/')
}
if (globalThis.location && !here()?.old) {
  if (location.hash.startsWith('#bring=')) {
    const hash = location.hash, had = new Set(TAKEN.filter((k) => localStorage.getItem(key(k)) !== null)); history.replaceState(null, '', location.pathname + location.search)
    take(hash, { kept: (k) => had.has(k) })
  } else {
    // Signed in, or not now after all: then on to what the link was for.
    const then = sessionStorage.getItem(THEN), go = () => { sessionStorage.removeItem(THEN); history.replaceState(null, '', '/' + then); location.reload() }
    if (then && !ON.test(then)) sessionStorage.removeItem(THEN)
    else if (then && localStorage.getItem(key('crew')) !== null && localStorage.getItem(key('crew')) !== 'null') go()
    else if (then) addEventListener('DOMContentLoaded', () => document.getElementById('crewBox').addEventListener('close', go, { once: true }))
  }
}
