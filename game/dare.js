// A lap in a link. Whoever opens it sails the same course with that boat beside them. Everything is in the part of the address
// after #, which a browser never sends to a server, so nothing is kept anywhere and nobody has to sign in. No page code in here.
const DAY = 864e5, STEP = 2, CELL = 0.25   // a point every 2 seconds, to the nearest 25 cm
const MOST = 1200   // seconds of a lap that fit in a link people can still paste
const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
// Two letters at the end that tell when a part of the link got lost on the way.
const sum = (bytes) => { let a = 1, b = 0; for (const v of bytes) { a = (a + v) % 251; b = (b + a) % 251 } return [a, b] }
/** A first name as people write it, and nothing that could pass for a message. */
export const cleanName = (s) => typeof s === 'string' && /^[\p{L}\p{M}][\p{L}\p{M}'’. -]{0,15}$/u.test(s.trim()) ? s.trim() : ''

/** track: x and z in tenths of a metre and the heading, twice a second, as the game keeps it. Null when it can't be sent. */
export function pack({ date, ms, track, name = '', two = false }) {
  const n = Math.floor(track.length / 3), day = Math.round(Date.parse(date + 'T00:00:00Z') / DAY)
  if (n < 8 || !(ms > 0) || ms > MOST * 1000 || !(day > 0 && day < 65536)) return null
  const who = [...new TextEncoder().encode(cleanName(name))], out = [1, two ? 1 : 0, day >> 8, day & 255, ms >> 16 & 255, ms >> 8 & 255, ms & 255, who.length, ...who]
  const cell = (i, k) => Math.round(track[i * 3 + k] / 10 / CELL), put16 = (v) => out.push(v >> 8 & 255, v & 255)
  let x = cell(0, 0), z = cell(0, 1)
  if (Math.max(Math.abs(x), Math.abs(z)) > 32767) return null
  put16(x); put16(z)
  for (let i = 0; ; i += STEP * 2) {
    const at = Math.min(i, n - 1), dx = Math.max(-127, Math.min(127, cell(at, 0) - x)), dz = Math.max(-127, Math.min(127, cell(at, 1) - z))
    x += dx; z += dz   // a jump too long for one step is made up in the next ones
    out.push(dx & 255, dz & 255, Math.round(((track[at * 3 + 2] % 360 + 360) % 360) / 360 * 256) & 255)
    if (at === n - 1) break
  }
  return b64([...out, ...sum(out)])
}
/** The lap in a link, or null when it isn't one of ours. now: today's date, because nobody has sailed tomorrow's course yet. */
export function unpack(text, now) {
  try {
    if (typeof text !== 'string' || !/^[\w-]{20,3000}$/.test(text)) return null
    const all = unb64(text), b = all.subarray(0, -2), check = sum(b); if (all.at(-2) !== check[0] || all.at(-1) !== check[1]) return null
    const date = new Date((b[2] << 8 | b[3]) * DAY).toISOString().slice(0, 10), ms = b[4] << 16 | b[5] << 8 | b[6], from = 8 + b[7]
    if (b[0] !== 1 || b[7] > 64 || ms < 1000 || ms > MOST * 1000 || date < '2026-12-01') return null
    // Where it's already tomorrow, tomorrow's course has been sailed. No further than that.
    if (Date.parse(date) - Date.parse(now) > DAY) return null
    const points = (b.length - from - 4) / 3; if (!Number.isInteger(points) || points < 2 || Math.abs((points - 1) * STEP - ms / 1000) > STEP + 2) return null
    const s16 = (i) => (b[i] << 8 | b[i + 1]) << 16 >> 16, s8 = (v) => v << 24 >> 24
    let x = s16(from), z = s16(from + 2); const track = []
    for (let i = 0; i < points; i++) { const o = from + 4 + i * 3; x += s8(b[o]); z += s8(b[o + 1]); track.push(x * CELL * 10, z * CELL * 10, b[o + 2] / 256 * 360) }
    return { date, ms, two: b[1] === 1, name: cleanName(new TextDecoder().decode(b.subarray(8, from))), track, step: STEP }
  } catch { return null }
}
/** Two boats on one line would sail through each other, so the other one keeps 7 metres to one side while they're level. side is kept
    between calls: 1 for her starboard, -1 for port. */
export function beside(other, own, side = 1) {
  const a = own.h * Math.PI / 180, dx = other.x - own.x, dz = other.z - own.z, ahead = dx * Math.sin(a) + dz * Math.cos(a), right = dx * Math.cos(a) - dz * Math.sin(a), ROOM = 7
  if (Math.abs(right) >= ROOM) return { ...other, side: Math.sign(right) }
  const k = Math.max(0, Math.min(1, (16 - Math.abs(ahead)) / 8)), move = (side * ROOM - right) * k * k * (3 - 2 * k)
  return { ...other, x: other.x + Math.cos(a) * move, z: other.z - Math.sin(a) * move, side }
}
