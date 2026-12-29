// Stands in for the phones' push services when two-phones.sh runs the server: notes what would have been sent, and sends nothing.
import { appendFileSync } from 'node:fs'
const real = globalThis.fetch
globalThis.fetch = async (u, o) => {
  if (!/push\.apple\.com|fcm\.googleapis/.test(String(u?.url ?? u))) return real(u, o)
  appendFileSync(process.env.PUSHED, `${new URL(u).hostname} ${o.headers.topic} ${o.body.length} bytes, signed: ${/^vapid t=/.test(o.headers.authorization)}\n`)
  return new Response(null, { status: 201 })
}
