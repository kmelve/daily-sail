// What draws the picture right now, and why, in words. For Settings, for the lines over the water and for copying. No page code in here.
export const NAMES = { blood: 'Blood on WebGPU', webgl: 'nalu on WebGL' }
export const LATE = 'took too long to start', WEARY = 'couldn’t keep up while sailing', CLOSED = 'the 3D view was closed twice before it got going'
const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`

/** Why it isn't Blood that draws, in plain words. '' when it is, or when nothing went wrong. */
export function whyNot({ now, able, pick, why, safe }) {
  if (now === 'blood') return ''
  if (!able) return 'this browser has no WebGPU'
  if (pick === 'webgl') return 'you picked nalu'
  if (safe || why === CLOSED) return CLOSED
  if (!why) return ''
  if (/^No WebGPU here/.test(why)) return 'this browser has WebGPU, but no graphics chip for it'
  if (why === LATE) return 'it took too long to start'
  if (why === WEARY) return 'it couldn’t keep up while you sailed'
  if (/^too slow here/.test(why)) return why.replace('too slow here', 'it was too slow here')
  if (/load|fetch|import/i.test(why)) return 'its files didn’t load'
  return `it stopped: ${why}`
}
/** s: { now: 'blood' | 'webgl' | '', loading, chart, able, pick, why, safe, rate, stats: { wide, lines, fps } } */
export function headline(s) {
  const what = s.now ? NAMES[s.now] : s.loading ? 'The 3D view is getting ready' : 'No 3D view'
  return s.chart ? `Chart. ${s.now ? `${what} is ready` : what}` : what
}
/** The lines over the water. The first says what runs, the second how well, the third why it isn't Blood. */
export function lines(s) {
  const no = whyNot(s), { stats } = s
  return [headline(s), [s.rate ? many(s.rate, 'picture') + ' a second' : '', s.now && !s.chart && stats?.wide ? `${stats.wide} × ${stats.lines}` : ''].filter(Boolean).join(', '), no ? `Not Blood: ${no}` : ''].filter(Boolean)
}
/** How long the pictures took: the middle one, the slowest in twenty and the longest. times: milliseconds between them. */
export function pace(times) {
  if (times.length < 20) return ''
  const t = [...times].sort((a, b) => a - b), at = (p) => `${Math.round(t[Math.min(t.length - 1, Math.floor(t.length * p))])} ms`
  return `${at(0.5)} usually, ${at(0.95)} for the slowest in twenty, ${at(1)} at most, over the last ${t.length}`
}
/** An error in one short line, with the file and line it came from. Addresses, places and long ids stay out. */
export function plain(e) {
  const where = String(e?.stack ?? '').split('\n').find((l) => /\.js:\d/.test(l))
  return [`${e?.name ? `${e.name}: ` : ''}${e?.message ?? e}`, where && `(${where.trim()})`].filter(Boolean).join(' ')
    .replace(/[^\s()@"']*\/[^\s()"']*/g, (a) => /[\w.-]+\.(js|wgsl|wasm)(:\d+)*$/.exec(a)?.[0] ?? '…')   // of an address only the name of a file of ours
    .replace(/-?\d+\.\d{2,}|[\w-]{20,}/g, '…').replace(/\s+/g, ' ').slice(0, 180)
}
/** What was on the screen, in one line each. Places go as meters on the course, never as a spot on the map. */
export function scene({ mode, course, boat, view, input }) {
  const n = (v, d = 0) => Number.isFinite(v) ? (+v.toFixed(d) || 0).toString() : '?'
  return [`${mode}${course.lesson ? `, lesson ${course.lesson}` : ''}, ${view}`,
    `Boat at ${n(boat.x)}, ${n(boat.z)} m, heading ${n(((boat.h % 360) + 360) % 360)}°, ${n(boat.v, 1)} knots, heel ${n(boat.heel)}°${boat.reef ? ', reefed' : ''}${boat.tacking || Math.abs(boat.turn ?? 0) > 3 ? ', turning' : ''}, ${n(boat.t)} s in`,
    `Tiller ${n(input.tiller, 2)}, sheet ${n(input.sheet, 2)}`,
    `Wind ${n(course.wind.speed)} knots${course.sea ? `, waves ${n(course.sea.H, 1)} m${course.sea.swell ? ` and swell ${n(course.sea.swell.H, 1)} m, ${n(course.sea.swell.T)} s` : ''}` : ''}`]
}
/** Everything worth sending to whoever looks into it. Nothing in it says who you are or where you sail. */
export function details(s) {
  const { stats } = s, no = whyNot(s), ms = (v) => `${v.toFixed(1)} ms`
  return ['Daily sail, what runs', `Now: ${headline(s)}`, no ? `Not Blood: ${no}` : '', s.until ? `Blood gets another try on ${s.until}` : '',
    s.gone ? `No 3D: ${s.gone}` : '',
    `WebGPU: ${s.able ? s.chip || 'yes' : 'no'}`, `Picked: ${s.pick ? NAMES[s.pick] : 'whatever works best'}`,
    s.rate ? `Pictures a second: ${s.rate}${stats?.fps ? `, aiming for ${stats.fps}` : ''}${s.work ? `, ${ms(s.work)} of work each` : ''}` : '',
    stats?.wide ? `Picture: ${stats.wide} × ${stats.lines}` : '', `Screen: ${s.screen}`,
    stats?.tuned ? `Measured at the start: ${ms(stats.tuned.low)} small, ${ms(stats.tuned.high)} large` : '',
    stats?.steps?.length ? `Changes: ${stats.steps.slice(-8).map((c) => `${c.s} s ${c.why}, ${c.lines} lines, ${c.fps}`).join('; ')}` : '',
    s.pace ? `Time between pictures: ${s.pace}` : '', s.limits ? `The chip allows: ${s.limits}` : '',
    s.scene ? `${s.sailing ? 'On the screen' : 'The last sail'}: ${s.scene.join('. ')}` : '', s.errors?.length ? `Errors: ${s.errors.join(' | ')}` : '',
    s.opened ? `Opened: ${s.opened}` : '', s.made ? `Version: ${s.made}` : '', `Browser: ${s.browser}`].filter(Boolean).join('\n')
}
