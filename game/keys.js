// The keys, few on purpose. They're for sailing, for the main button, the way back and the answers in a quiz. Everything else
// is reached with Tab and Enter, or the mouse. The rules are in DESIGN.md.
// Letters go by what the key says, not by where it sits, so they hold on a Norwegian keyboard as on an American one.
const TYPES = 'input:not([type=radio]):not([type=checkbox]):not([type=range]),select,textarea,[contenteditable]', NATIVE = 'button,a[href],summary'
export const ALLOWED = /^([a-z?+-]|Space|Enter|Escape|Arrow(Left|Right|Up|Down))$/

/** What moves for as long as you hold the key. The jib has its own pair, and Shift with either pair moves both sails. */
export const HOLD = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'out', w: 'out', ArrowDown: 'in', s: 'in', i: 'jib-out', k: 'jib-in', q: 'look-left', e: 'look-right' }
/** What happens once, by the button it presses. */
export const PRESS = { Space: 'call', r: 'act', v: 'view', c: 'look', p: 'pause', Escape: 'pause' }
/** The list behind the question mark. */
export const LIST = [
  ['On the water', [['Steer', 'A', 'D', '←', '→'], ['Mainsheet, out and in', 'W', 'S', '↑', '↓'], ['Jib sheet, out and in', 'I', 'K'], ['Both sheets at once', 'Shift', 'with either'], ['Ready about?', 'Space'], ['Look to port and starboard, in 3D', 'Q', 'E'], ['Reef, or leave the jib', 'R'], ['Zoom the chart, or the open map', '+', '-'], ['Pause', 'P', 'Esc'], ['Chart or 3D', 'V'], ['Cockpit, and out again', 'C']]],
  ['Everywhere', [['The main button', 'Enter'], ['Back', 'Esc'], ['An answer in a quiz', '1', '2', '3', '4'], ['This list', '?']]],
]

/** What a key press says: a letter, a digit, ? or one of the named keys. Empty for everything the game leaves alone. */
export function keyOf(e) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return ''   // the browser's and VoiceOver's own keys
  return plain(e)
}
export function plain(e) {
  const k = e.key ?? ''
  if (k === '?') return '?'   // Shift and the key beside the zero in Norway, Shift and the slash in America
  if (k === ' ' || k === 'Spacebar') return 'Space'
  if (k === '+' || k === '=') return '+'   // the same key in America, without Shift
  if (k === '-' || k === '_') return '-'
  if (/^(Enter|Escape|Arrow(Left|Right|Up|Down))$/.test(k)) return k
  if (/^[a-z]$/i.test(k)) return k.toLowerCase()
  if (/^\d$/.test(k)) return k
  // A keyboard with other letters on it, such as Greek, or one where the digits need Shift: there the place decides.
  const at = !e.shiftKey && !/^[a-zæøåäöüß]$/i.test(k) && /^(?:Key([A-Z])|(?:Digit|Numpad)(\d))$/.exec(e.code ?? '')
  return at ? (at[1]?.toLowerCase() ?? at[2]) : ''
}

const seen = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (e.hidden) return false; return el.checkVisibility?.() ?? el.getClientRects().length > 0 }
/** Where you are: what's on top takes all the keys. */
export function scope(doc = document) {
  const open = [...doc.querySelectorAll('dialog[open]')].filter(seen); if (open.length) return open.at(-1)
  const state = doc.getElementById('stage').dataset.state
  return doc.getElementById(state === 'race' ? 'hud' : state === 'paused' ? 'paused' : state === 'done' ? 'done' : 'menu')
}
const answers = (where) => [...where.querySelectorAll('.choices button,.pictures button,#answers button')].filter((b) => !b.disabled && seen(b))

export function createKeys({ state, letters, held, race, list, used }) {
  addEventListener('keydown', (e) => {
    const key = keyOf(e), t = e.target instanceof Element ? e.target : document.body
    const box = [...document.querySelectorAll('dialog[open]')].find(seen), here = scope()
    if (!key || (t.matches(TYPES) && key !== 'Escape' && (box || state() !== 'race'))) return   // on the water there's nothing to type in, so a field left behind never takes the keys
    if (!letters() && /^[a-z0-9?]$/.test(key)) return
    if (!box && state() === 'race' && race(key, e, t)) return
    if (key === 'Escape' && box) return   // the browser closes it
    if ((key === 'Enter' || key === 'Space') && (key === 'Space' || t.matches(NATIVE))) return   // a button that has the focus presses itself
    if (key === '?') { if (!e.repeat && box?.id !== 'keys') { e.preventDefault(); list() } return }
    if (/^\d$/.test(key)) { if (!e.repeat) answers(here)[+key - 1]?.click(); return }
    if (key.startsWith('Arrow')) {   // a drawing in a small game. A slider or a row of choices moves by itself.
      const art = !t.matches('input') && [...here.querySelectorAll('[data-press*=Arrow]')].find(seen); if (!art) return
      art.dispatchEvent(new CustomEvent('arrow', { detail: key })); return e.preventDefault()
    }
    if (e.repeat) return
    const id = key === 'v' && !box && state() !== 'paused' ? 'view' : state() === 'paused' && !box && (key === 'p' || key === 'Escape') ? 'resume' : null
    const go = id ? document.getElementById(id) : [...here.querySelectorAll('[data-press]')].find((el) => el.dataset.press.split(' ').includes(key) && seen(el))
    if (!go || go.disabled) return
    e.preventDefault(); if (go.click) go.click(); else go.dispatchEvent(new MouseEvent('click', { bubbles: true }))   // a drawing has no click() of its own
  }, true)   // before anything else on the page, a browser's extension too, can take the key
  // Leaving the window lets go of everything.
  addEventListener('blur', () => held.clear())

  /* The key beside each control while you sail, on a computer, small and only until you've used it in a few sails. */
  const desk = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 720px)'), FEW = 4
  const TAGS = { callWord: ['call', 'Space'], actWord: ['act', 'R'], view: ['view', 'V'], look: ['look', 'C'], pause: ['pause', 'P'] }
  function mark(two = false, jib = false) {
    const show = desk.matches && letters() && state() === 'race', put = (id, name, text) => { const el = document.getElementById(id); if (show && used(name) < FEW) el.dataset.tag = text; else delete el.dataset.tag }
    for (const [id, [name, text]] of Object.entries(TAGS)) put(id, name, text)
    put('tiller', 'steer', 'A'); put('starboard', 'steer', 'D'); put('lookLeft', 'look-round', 'Q'); put('lookRight', 'look-round', 'E')
    put('letOut', jib ? 'jib' : 'main', jib ? 'I' : 'W'); put('haulIn', jib ? 'jib' : 'main', jib ? 'K' : 'S')
    if (two) { put('whichMain', 'main', 'W S'); put('whichJib', 'jib', 'I K') }
  }
  return { mark }
}
