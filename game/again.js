// What you missed comes back after a day, then after three more, then after a week. Know it all three times and it's gone.
// It's counted from the log, so both phones agree: each day has one entry of kind "again" with what was missed and what was
// known, and a lesson you sail again counts by itself. No page code in here.
export const GAPS = [1, 3, 7]
const next = (day, k) => new Date(Date.parse(day + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10)
const list = (v) => Array.isArray(v) ? v.filter((s) => typeof s === 'string' && s.length < 60) : []
export const FEW = 40   // as many as one day's entry holds

/** Everything that still comes back for one person: a map from the thing to { step, due }. */
export function waiting(entries, who) {
  const days = new Map(), day = (d) => { if (!days.has(d)) days.set(d, { miss: new Set(), ok: new Set() }); return days.get(d) }
  for (const e of entries) {
    if (!e || typeof e.date !== 'string' || !(who === 'both' || e.who === who || e.who === 'both')) continue
    if (e.kind === 'again') { for (const id of list(e.miss)) day(e.date).miss.add(id); for (const id of list(e.ok)) day(e.date).ok.add(id) }
    if (e.kind === 'lesson' && e.lesson) day(e.date).ok.add('lesson:' + e.lesson)
  }
  const now = new Map()
  for (const d of [...days.keys()].sort()) {
    const { miss, ok } = days.get(d)
    for (const id of ok) {
      const w = now.get(id); if (!w || miss.has(id) || d < w.due) continue
      if (w.step + 1 < GAPS.length) now.set(id, { step: w.step + 1, due: next(d, GAPS[w.step + 1]) }); else now.delete(id)
    }
    for (const id of miss) now.set(id, { step: 0, due: next(d, GAPS[0]) })   // missed and then known on one day is still missed
  }
  return now
}
/** What's ready today, the longest waiting first. */
export const due = (entries, who, today) => [...waiting(entries, who)].filter(([, w]) => w.due <= today).sort((a, b) => a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[0] < b[0] ? -1 : 1).map(([id]) => id)

/** The day's entry with one more thing in it, or null when nothing changed. */
export function note(entry, id, knew) {
  const miss = list(entry?.miss), ok = list(entry?.ok)
  if (miss.includes(id) || (knew && ok.includes(id)) || miss.length + ok.length >= FEW) return null
  return { miss: knew ? miss : [...miss, id], ok: knew ? [...ok, id] : ok.filter((o) => o !== id) }
}
/** Two phones of one person on one day: nothing either of them noted gets lost. */
export function joined(a, b) {
  const miss = [...new Set([...list(a?.miss), ...list(b?.miss)])].slice(0, FEW), ok = [...new Set([...list(a?.ok), ...list(b?.ok)])].filter((id) => !miss.includes(id))
  return { ...a, miss, ok: ok.slice(0, FEW - miss.length) }
}
/** The lessons that a lap showed you could use again. */
export function slips(b) {
  const out = []
  if (b.tacks && b.called < b.tacks) out.push('tack')
  if (b.crashes) out.push('jibe')
  if (b.risk?.mobs) out.push('mob')
  if (b.risk?.broaches) out.push('gusts')
  return out.map((k) => 'lesson:' + k)
}
/** A short name for a question that stays the same when the list around it changes. */
export function short(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0; return h.toString(36) }
