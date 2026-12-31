// What draws the picture right now, and why, in words. For Settings, for the lines over the water and for copying. No page code in here.
export const NAMES = { blood: 'Blood on WebGPU', webgl: 'nalu on WebGL' }
export const LATE = 'took too long to start', WEARY = 'couldn’t keep up while sailing'
const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`

/** Why it isn't Blood that draws, in plain words. '' when it is, or when nothing went wrong. */
export function whyNot({ now, able, pick, why, safe, auto = true }) {
  if (now === 'blood') return ''
  if (!able) return 'this browser has no WebGPU'
  if (pick === 'webgl') return 'you picked nalu'
  if (safe) return 'the 3D view was closed twice before it got going, so this visit plays it safe'
  if (!why) return auto || pick ? '' : 'it’s new, so it only draws when you pick it'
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
    s.made ? `Version: ${s.made}` : '', `Browser: ${s.browser}`].filter(Boolean).join('\n')
}
