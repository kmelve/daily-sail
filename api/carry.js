// Sends every crew's log from the old store on Vercel to the new server, once, and checks that what arrived is what was sent.
// Anyone may start it: it sends to one fixed address, that server takes it only once, and the answer has counts and nothing else.
import { createHash } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import { get, list } from '@vercel/blob'
const NEW = 'https://daily-sail.knutmelvaer.workers.dev/api/carry', sumOf = (doc) => createHash('sha256').update(JSON.stringify(doc)).digest('hex')
const say = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

export async function GET(request) {
  if (process.env.VERCEL_ENV !== 'production') return say({ error: 'only the real one' }, 403)
  const files = {}; let cursor
  do {
    const page = await list({ prefix: 'crews/', cursor })
    for (const { pathname } of page.blobs) {
      const r = await get(pathname, { access: 'private', useCache: false }); if (!r) continue
      const doc = JSON.parse(gunzipSync(Buffer.from(await new Response(r.stream).arrayBuffer())).toString())
      // A passkey only works at the address it was made for, so those stay here.
      if (pathname.endsWith('/crew')) { delete doc.moved; for (const m of Object.values(doc.members)) delete m.keys }
      files[pathname] = doc
    }
    cursor = page.cursor
  } while (cursor)
  const firsts = Object.fromEntries(Object.entries(process.env).filter(([k, v]) => /^CREW_CODE_[A-Z]{2,12}$/.test(k) && v).map(([k, v]) => [k.slice(10), v.toLowerCase()]))
  const mine = { files: Object.keys(files).length, entries: Object.entries(files).filter(([n]) => n.endsWith('/log')).reduce((n, [, d]) => n + Object.values(d.rows).filter((r) => r.entry).length, 0) }
  const r = await fetch(NEW, { method: 'POST', headers: { authorization: 'Bearer ' + (request.headers.get('x-vercel-oidc-token') ?? process.env.VERCEL_OIDC_TOKEN ?? ''), 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; daily-sail)' }, body: JSON.stringify({ firsts, files }) })
  const got = await r.json().catch(() => ({})); if (!got.sums) return say({ sent: mine, answer: got.error ?? r.status }, 502)
  const different = Object.keys(files).filter((n) => got.sums[n] !== sumOf(files[n])).length
  return say({ sent: mine, arrived: { files: Object.keys(got.sums).length, crews: got.crews, people: got.people, entries: got.entries }, different, same: !different && got.entries === mine.entries })
}
