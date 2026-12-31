// The lines you work with a finger besides the two sheets, drawn like the real ones: the jib sheet you take off its cleat to say
// “Ready about?”, the reef line you haul down, and the jib sheet you leave made fast when you heave to. Each is a drawing in a
// button, so one tap, a key and a screen reader still do the whole job. The shapes are sums, tried in test/lines.test.ts.
const mix = (a, b, k) => a + (b - a) * k, n = (v) => Math.round(v * 10) / 10

/** The jib sheet through its cleat. free: 0 held by the cleat, 1 off it, in the crew's hand. pull: where a finger has it. */
export function callShape(free, pull = [0, 0]) {
  const x = 32 + 18 * free + pull[0], y = 40 - 3 * free + pull[1], ex = mix(32, 45, free) + pull[0] * 1.2, ey = mix(77, 72, free) + pull[1]
  const bow = free * 9   // off the cleat it hangs slack
  return { rope: `M32 -8C32 ${n(8 + bow)} ${n(x)} ${n(y - 22 + bow)} ${n(x)} ${n(y)}S${n(ex - bow)} ${n(ey - 12)} ${n(ex)} ${n(ey)}`, end: [n(ex), n(ey)], open: n(free * 34) }
}
/** The reef line. at: 0 all sail, 1 hauled down. The mark on the line comes out of the cleat when it's far enough, as on a real one. */
export const TRAVEL = [45, 74]
export function reefShape(at, moving = 0) {
  const y = mix(...TRAVEL, at), sway = (1 - at) * 2.5
  return { rope: `M32 -8C${n(32 - sway)} 2 32 8 32 21L32 ${n(y)}`, y: n(y), run: n(-(y - TRAVEL[0])), mark: n(y - 36), open: n(Math.abs(moving) * 16), hint: n(Math.max(0, 1 - at * 4)) }
}
/** The jib sheet on a horn cleat. at: 0 one turn, ready to let go, 1 crossed over both horns and made fast. */
export const WRAP = 'M32 -8C31 10 13 20 11 36C9 52 20 55 32 45C44 35 54 34 54 46C54 60 42 57 32 47C23 38 10 36 9 48C8 62 24 66 32 72'
export const jibShape = (at) => ({ shown: n(mix(77, 214, at)) })

const DEFS = `<linearGradient id="l-steel" x2="0" y2="1"><stop stop-color="#eef2f4"/><stop offset=".5" stop-color="#b9c4ca"/><stop offset="1" stop-color="#8a979f"/></linearGradient>
<linearGradient id="l-cam" x2="0" y2="1"><stop stop-color="#5c6972"/><stop offset=".45" stop-color="#333e47"/><stop offset="1" stop-color="#1a2229"/></linearGradient>
<linearGradient id="l-wood"><stop stop-color="#7d4d22"/><stop offset=".45" stop-color="#d6a062"/><stop offset="1" stop-color="#8a5729"/></linearGradient>`
// A rope is one path four times over: its shadow, its body, two rows of strands that make the braid, and a thin light along it.
const rope = (name, more = '') => `<g class="rp" data-rope="${name}" ${more}><path stroke="#04101a" stroke-opacity=".45" stroke-width="9" transform="translate(1.2 2)"/><path stroke="#f1e8d2" stroke-width="7.4"/><path class="tw" stroke-width="3.4" transform="translate(-1.8 0)"/><path class="tw" stroke-width="3.4" transform="translate(1.8 0)" data-half=""/><path stroke="#fff" stroke-opacity=".5" stroke-width="1.1" transform="translate(-2 0)"/></g>`
const CAM = 'M-8-8.5C1-11 9.6-6.5 10.4 0C9.6 6.5 1 9.5-8 8.5C-11.5 5-11.5-5-8-8.5Z', TEETH = 'M4.6-7.4l2.6 1.9M7-4.8l2.6 1.3M7.8-1.4h2.7M7.8 1.8l2.6-.5M6.6 5l2.6-1.5'
const cam = (side) => `<g data-cam="${side}"><g transform="scale(${-side} 1)"><path d="${CAM}" fill="url(#l-cam)" stroke="#0b1218" stroke-width=".8"/><path d="${TEETH}" stroke="#8d9aa3" stroke-width="1.1" fill="none"/><circle cx="-3" r="2.9" fill="url(#l-steel)"/><path d="M-4.9 0h3.8" stroke="#55636c" stroke-width=".9"/></g></g>`
const base = (y) => `<rect x="4" y="${y - 14}" width="56" height="28" rx="9" fill="#04101a" opacity=".35" transform="translate(0 2)"/><rect x="4" y="${y - 14}" width="56" height="28" rx="9" fill="url(#l-steel)" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><rect x="26.5" y="${y - 14}" width="11" height="28" fill="#5f6d76" opacity=".55"/>`
const HORNS = '<path d="M5 37C6 33.500 12 35 18 38.500C22 40.500 25 41 27 41L37 41C39 41 42 40.500 46 38.500C52 35 58 33.500 59 37C60 41 52 47.500 43 49.500L21 49.500C12 47.500 4 41 5 37Z"'
const KNOT = '<g data-end=""><circle r="6.4" cx="1" cy="1.8" fill="#04101a" opacity=".4"/><circle r="6" fill="#f1e8d2"/><path class="tw" d="M-4.600-2.600C-1-5 3-3 4.800.6M-5 2C-2-.6 2 .6 3 4.600" stroke-width="2.200"/></g>'
export const DRAW = {
  call: `<defs>${DEFS}</defs>${base(40)}${cam(-1)}${cam(1)}${rope('main')}${KNOT}`,
  reef: `${base(20)}<path class="down" d="M27 60l5 4.500 5-4.500M27 67.500l5 4.500 5-4.500"/>${cam(-1)}${cam(1)}${rope('main')}<rect data-mark="" x="28" width="8" height="5" rx="1.500" fill="#2fbf8f"/><g data-grip=""><rect x="-19" y="-5.500" width="40" height="15" rx="7.500" fill="#04101a" opacity=".45"/><rect x="-20" y="-7.500" width="40" height="15" rx="7.500" fill="url(#l-wood)" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/><rect x="-4.200" y="-7.500" width="8.400" height="15" rx="2" fill="#f1e8d2"/><path class="tw" d="M-3.500-3.500l7-2M-3.500 1l7-2M-3.500 5.500l7-2" stroke-width="1.500"/></g>`,
  jib: `<defs><mask id="l-shown" maskUnits="userSpaceOnUse" x="-10" y="-20" width="90" height="120"><path d="${WRAP}" stroke="#fff" stroke-width="16" fill="none" data-shown=""/></mask></defs>${HORNS} fill="#04101a" opacity=".4" transform="translate(0 3)"/><rect x="21" y="42" width="22" height="12" rx="4" fill="#6d7a83"/>${HORNS} fill="url(#l-steel)" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><g mask="url(#l-shown)">${rope('main')}</g><path d="M5 37C6 33.500 11 34.600 15.500 37L13.500 45.500C8 42.500 4.300 40 5 37ZM59 37C58 33.500 53 34.600 48.500 37L50.500 45.500C56 42.500 59.700 40 59 37Z" fill="url(#l-steel)"/>`,
}
/** Puts a drawing's parts where a shape says. */
export function pose(svg, kind, s) {
  const all = (q) => svg.querySelectorAll(q), one = (q) => svg.querySelector(q)
  const d = kind === 'jib' ? WRAP : s.rope
  if (svg._d !== d) { svg._d = d; for (const p of all('[data-rope] path')) p.setAttribute('d', d) }
  for (const p of all('[data-rope] .tw')) p.setAttribute('stroke-dashoffset', n((s.run ?? 0) + ('half' in p.dataset ? 2.6 : 0)))
  for (const c of all('[data-cam]')) { const side = +c.dataset.cam; c.setAttribute('transform', `translate(${32 + side * 14.5} ${kind === 'call' ? 40 : 20}) rotate(${-side * s.open})`) }
  if (kind === 'call') one('[data-end]').setAttribute('transform', `translate(${s.end})`)
  if (kind === 'reef') { one('[data-grip]').setAttribute('transform', `translate(32 ${s.y})`); one('[data-mark]').setAttribute('y', s.mark); one('[data-mark]').setAttribute('opacity', s.mark > 33 ? 1 : 0); one('.down').setAttribute('opacity', s.hint) }
  if (kind === 'jib') one('[data-shown]').setAttribute('stroke-dasharray', `${s.shown} 400`)
}

/* The two buttons. A line answers the finger that holds it: the jib sheet comes off its cleat the moment you touch it and follows
   your finger, and the reef line goes as far as you haul it and stays only past halfway. A tap does the whole job. */
const SLIP = 8, FAR = 0.55
/** Where a hauled line ends when you let go of it: on or off. A finger that hardly moved was a tap, and turns it over. */
export const letGo = (on, at, moved) => moved < SLIP ? !on : at > FAR
export function createLines({ call, act, ready, calls, acts, may, tick = () => {}, calm = false }) {
  const pictures = {}, soft = (v = 0) => ({ v, d: 0 }), move = { free: soft(), x: soft(), y: soft(), at: soft() }
  let hold = null, want = { free: 0, kind: '', on: false }, last = '', skip = false
  const picture = (button, kind) => {
    if (pictures[button.id]?.kind === kind) return pictures[button.id].svg
    pictures[button.id]?.svg.remove(); delete pictures[button.id]; if (!kind) return null
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '0 0 64 84'); svg.setAttribute('preserveAspectRatio', 'xMidYMin'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', `line ${kind}`)
    svg.innerHTML = DRAW[kind]; button.prepend(svg); pictures[button.id] = { kind, svg }; last = ''
    return svg
  }
  // Runs towards its place. The rope swings past a little, the handle doesn't.
  const run = (m, to, k, c, dt) => { if (calm || dt > 0.2) { m.v = to; m.d = 0; return } m.d += ((to - m.v) * k - m.d * c) * dt; m.v += m.d * dt; if (Math.abs(to - m.v) < 0.002 && Math.abs(m.d) < 0.01) { m.v = to; m.d = 0 } }
  const scaleOf = (button) => (button.querySelector('svg')?.getBoundingClientRect().height || 84) / 84
  function grab(button, down, moved, up) {
    button.addEventListener('pointerdown', (e) => {
      if (hold || e.button > 0 || !ready()) return
      hold = { id: e.pointerId, button, x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: 0, k: scaleOf(button), up, from: move.at.v, n: 0 }; skip = true
      try { button.setPointerCapture(e.pointerId) } catch { /* gone already */ }
      down?.()
    })
    button.addEventListener('pointermove', (e) => { if (hold?.id !== e.pointerId || hold.button !== button) return; hold.dx = e.clientX - hold.x; hold.dy = e.clientY - hold.y; hold.far = Math.max(hold.far, Math.hypot(hold.dx, hold.dy)); moved?.() })
    for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(kind, (e) => { if (hold?.id !== e.pointerId || hold.button !== button) return; const h = hold; hold = null; h.up?.(h, kind === 'pointerup') })
  }
  // A click that follows a finger or the mouse has been answered. One from a key or a screen reader hasn't.
  const click = (button, does) => button.addEventListener('click', (e) => { if (skip && e.detail > 0) { skip = false; return } skip = false; does() })
  const inRange = (v, a, b) => Math.min(b, Math.max(a, v)), hauled = (h) => inRange(h.from + h.dy / h.k / (TRAVEL[1] - TRAVEL[0]), 0, want.on || may() ? 1 : 0.3)
  grab(call, calls); click(call, calls)
  grab(act, () => { if (!want.kind) { hold = null; acts() } }, () => { const n = Math.round(hauled(hold) * 6); if (n !== hold.n) { hold.n = n; tick() } },
    (h, whole) => { if (whole && letGo(want.on, hauled(h), h.far) !== want.on) acts(); else if (whole && !want.on && !may() && h.dy > SLIP) acts() })
  click(act, acts)
  return {
    /** What the lines stand for now. free: the jib sheet is off its cleat. kind: what the second line is, and on: made fast. */
    set(now) { want = now; picture(call, 'call'); picture(act, now.kind) },
    draw(dt) {
      const mine = hold?.button === call, k = hold?.k || 1, pull = mine && want.free ? [inRange(hold.dx / k, -26, 8), inRange(hold.dy / k, -16, 10)] : [0, 0], hauling = hold?.button === act && want.kind
      run(move.free, want.free, 300, 20, dt)
      if (mine) { move.x.v = pull[0]; move.y.v = pull[1] } else { run(move.x, 0, 260, 14, dt); run(move.y, 0, 260, 14, dt) }
      const was = move.at.v
      if (hauling) { move.at.v = hauled(hold); move.at.d = 0 } else run(move.at, +want.on, 120, 24, dt)
      const going = (move.at.v - was) / Math.max(dt, 0.001), key = [move.free.v, move.x.v, move.y.v, move.at.v, want.kind, going ? 1 : 0].map((v) => typeof v === 'number' ? v.toFixed(3) : v).join()
      if (key === last) return
      const a = pictures[call.id]?.svg, b = pictures[act.id]?.svg
      if (a) pose(a, 'call', callShape(move.free.v, [move.x.v, move.y.v]))
      if (b) pose(b, want.kind, want.kind === 'reef' ? reefShape(move.at.v, inRange(going, -1, 1)) : jibShape(move.at.v))
      last = key
    },
  }
}
