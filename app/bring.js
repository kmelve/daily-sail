// The app moved to a new address, and what a phone keeps by itself doesn't move along. So the page at the old address packs
// it into the link to the new one, behind the #, where no server sees it. This goes when everyone has moved.
const TAKEN = ['log', 'queue', 'who', 'name', 'options', 'skills', 'tied', 'place', 'been', 'mode'], key = (k) => 'daily-sail-' + k
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())
const parsed = (text) => { try { return JSON.parse(text) } catch { return null } }
const list = (v) => (Array.isArray(v) ? v : []).filter((x) => Array.isArray(x) && /^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,80}$/.test(x[0]) && (x[1] === null || (typeof x[1] === 'object' && x[1]?.date === x[0].slice(0, 10))))

/** Everything worth taking, as text for a link, and how many entries that is. A lap's track stays behind, because it's only raced on its own day. */
export async function pack(from) {
  const bag = {}; for (const k of TAKEN) { const v = parsed(from.getItem(key(k))); if (v !== null) bag[k] = v }
  for (const k of ['log', 'queue']) if (bag[k]) bag[k] = list(bag[k]).map(([id, e]) => { if (!e?.track) return [id, e]; const { track, ...rest } = e; return [id, rest] })
  const n = new Set([...(bag.log ?? []), ...(bag.queue ?? [])].filter(([, e]) => e).map(([id]) => id)).size
  let s = ''; for (const b of await through(new TextEncoder().encode(JSON.stringify(bag)), new CompressionStream('gzip'))) s += String.fromCharCode(b)
  return { n, text: btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
}
/** Puts it on this phone. What is here already stays as it is. A phone that brought its log signs in right here, also in Safari, so the log gets to the crew (port.js). */
export async function unpack(text, to) {
  const bytes = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), bag = parsed(new TextDecoder().decode(await through(bytes, new DecompressionStream('gzip')))) ?? {}, had = new Map(parsed(to.getItem(key('log'))) ?? [])
  let n = 0; for (const [id, e] of [...list(bag.log), ...list(bag.queue)]) if (e && !had.has(id)) { had.set(id, e); n++ }
  return { n, keep() { to.setItem(key('log'), JSON.stringify([...had])); to.setItem(key('brought'), 'true'); for (const k of TAKEN.slice(2)) if (k in bag && to.getItem(key(k)) === null) to.setItem(key(k), JSON.stringify(bag[k])) } }
}
if (globalThis.location?.hash.startsWith('#bring=')) {
  const text = location.hash.slice(7); history.replaceState(null, '', location.pathname)
  unpack(text, localStorage).then(({ n, keep }) => { if (n && confirm(`Bring your log along from the old address? ${n === 1 ? 'It’s 1 entry.' : `It’s ${n} entries.`}`)) { keep(); location.reload() } }, () => {})
}
