// The robot helmsman for two racers side by side (two.html). It also does what a person can't on command: lose the signal.
let cut = false
// ?line=: another address of the same preview for the live line. The cloud browser that runs this test can't open a line to an address
// it has already loaded a page from, whoever's address that is (seen on an echo server's own page too, Dec 30, 2026).
const q = new URLSearchParams(location.search), via = q.get('line'); let last = ''
class Line extends WebSocket {
  constructor(url) { super(via ? `${via.replace(/^http/, 'ws')}${new URL(url).pathname}?as=${q.get('as')}` : url); for (const k of ['open', 'close']) this.addEventListener(k, (e) => { last = `${k} ${e.code ?? ''}` }) }
  send(d) { if (!cut) super.send(d) }
  set onmessage(f) { super.onmessage = f && ((e) => { if (!cut) f(e) }) } get onmessage() { return super.onmessage }
  set onopen(f) { super.onopen = f && ((e) => { if (!cut) f(e) }) } get onopen() { return super.onopen }
}
globalThis.WebSocket = Line
const real = globalThis.fetch; globalThis.fetch = (...a) => cut ? Promise.reject(new TypeError('Load failed')) : real(...a)
let lie = false   // lets the sheet out and lies there, until they touch
let ram = false   // steers at the other boat until they touch
const $ = (id) => document.getElementById(id), skill = +(q.get('skill') ?? 1)
const press = (id) => { for (const type of ['pointerdown', 'pointerup']) $(id).dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' })); $(id).click() }
export function robot(S, now) {
  const helm = S.autopilot()
  if (via && $('mode-race').checked) { $('mode-learn').click(); setTimeout(() => $('mode-race').click(), 50) }   // the app may have opened its line before this file came
  addEventListener('message', (e) => {
    const what = e.data?.do
    if (what === 'race') $('mode-race').click(); else if (what === 'press') press(e.data.id); else if (what === 'ram') ram = true; else if (what === 'lie') lie = true; else if (what === 'cut') cut = true; else if (what === 'back') cut = false
  })
  setInterval(() => { for (const id of ['askGo', 'inGo']) if ($(id)?.checkVisibility() && !$(id).disabled) return $(id).click() }, 700)   // in with the made-up code of a preview
  setInterval(() => {
    const { boat, live, state, room } = now(), text = (id) => $(id).checkVisibility?.() ? $(id).textContent : ''
    parent.postMessage({ robot: q.get('as'), at: Date.now(), state, crew: window.dailySail?.me ?? null, start: state === 'menu' ? $('start').textContent : '', say: text('liveSay'), here: room?.here?.length ?? 0, wire: last,
      ...(live ? { id: live.id, t: live.t, clock: boat.t, owes: !!boat.owes, x: boat.x, z: boat.z, next: boat.next, sees: live.boat && { x: live.boat.x, z: live.boat.z, faint: live.boat.faint, still: live.boat.still, waits: live.boat.waits }, line: live.line, flash: $('flash').classList.contains('on') ? $('flash').textContent : '', note: $('note').textContent, tip: $('coach').textContent } : {}),
      ...(state === 'done' ? { result: $('result').textContent, line: $('line').textContent, versus: text('versus') } : {}) }, '*')
  }, 200)
  return (b, c, dt) => { const i = helm(b, c, dt), o = now().live?.boat; if (b.owes || o?.owes) ram = lie = false; if (lie) return { tiller: 0, sheet: 1 }; if (ram && o && !S.inIrons(b)) i.tiller = S.clamp(-S.norm(S.bearingTo(b, o) - b.h) / 16, -1, 1); return skill < 1 ? { ...i, sheet: Math.min(1, i.sheet + (1 - skill)) } : i }
}
