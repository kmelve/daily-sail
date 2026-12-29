// Every action has a key. The ones you use often have a letter, set as data-press on the element. Everything else you can
// see gets a number, in the order it stands, so a new button is never without one. The rules are in DESIGN.md.
// Letters go by what the key says, not by where it sits, so they hold on a Norwegian keyboard as on an American one.
const TYPES = 'input:not([type=radio]):not([type=checkbox]):not([type=range]),select,textarea,[contenteditable]'
const ACTIONS = 'button,a[href],input,select,summary,[data-press]', NATIVE = 'button,a[href],summary'
export const ALLOWED = /^([a-z?]|Space|Enter|Escape|Arrow(Left|Right|Up|Down))$/
const SHORT = { Escape: 'Esc', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓' }
export const short = (key) => SHORT[key] ?? (key.length === 1 ? key.toUpperCase() : key)

/** What a key press says: a letter, a digit, ? or one of the named keys. Empty for everything the game leaves alone. */
export function keyOf(e) {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return ''   // the browser's and VoiceOver's own keys
  return plain(e)
}
export function plain(e) {
  const k = e.key ?? ''
  if (k === '?') return '?'   // Shift and the key beside the zero in Norway, Shift and the slash in America
  if (k === ' ' || k === 'Spacebar') return 'Space'
  if (/^(Enter|Escape|Arrow(Left|Right|Up|Down))$/.test(k)) return k
  if (/^[a-z]$/i.test(k)) return k.toLowerCase()
  if (/^\d$/.test(k)) return k
  // A keyboard with other letters on it, such as Greek, or one where the digits need Shift: there the place decides.
  const at = !e.shiftKey && !/^[a-zæøåäöüß]$/i.test(k) && /^(?:Key([A-Z])|(?:Digit|Numpad)(\d))$/.exec(e.code ?? '')
  return at ? (at[1]?.toLowerCase() ?? at[2]) : ''
}
export const keysOf = (el) => (el.dataset.press ?? '').split(' ').filter(Boolean)

/** Where you are: what's on top takes all the keys. */
export function scope(doc = document) {
  const open = [...doc.querySelectorAll('dialog[open]')]
  if (open.length) return { name: open.at(-1).id, roots: [open.at(-1)] }
  const $ = (id) => doc.getElementById(id), state = $('stage').dataset.state
  if (state === 'race') return { name: state, roots: [$('hud')] }
  if (state === 'paused') return { name: state, roots: [$('paused')] }
  return { name: state, roots: [state === 'done' ? $('done') : $('menu'), $('tools'), doc.querySelector('main'), doc.querySelector('footer')] }
}
/** Everything you can do here: { el, keys, shut }. Shut is the closed panel it's in, if any. */
export function actions(where = scope()) {
  const seen = new Map(), list = []
  const gone = (el) => { if (!el || el === document.body) return false; let g = seen.get(el); if (g === undefined) { const s = getComputedStyle(el); seen.set(el, g = el.hidden || s.display === 'none' || s.visibility === 'hidden' || gone(el.parentElement)) } return g }
  const shutBy = (el) => { let d = el.tagName === 'SUMMARY' ? el.parentElement.parentElement : el; for (d = d?.closest('details'); d; d = d.parentElement?.closest('details')) if (!d.open) return d; return null }
  let n = 0
  for (const root of where.roots) for (const el of root?.querySelectorAll(ACTIONS) ?? []) {
    if (gone(el)) continue
    const keys = keysOf(el), shut = shutBy(el)
    if (keys.length) list.push({ el, keys, shut }); else if (!shut) list.push({ el, keys: [String(++n)], n, shut })
  }
  return list
}
export const labelOf = (el) => {
  const own = el.dataset.does ?? el.getAttribute('aria-label') ?? (el.matches('input,select') ? el.closest('label')?.textContent ?? document.querySelector(`label[for="${el.id}"]`)?.textContent ?? el.id : [...el.childNodes].map((c) => c.textContent).join(' '))
  return own.trim().replace(/\s+/g, ' ')
}

export function createKeys({ state, letters, held, race, list }) {
  let typed = '', timer = 0
  const press = (a) => {
    if (!a || a.el.disabled) return
    // Something in a closed panel opens the panel first, so that nothing happens where you can't see it.
    if (a.shut) { for (let d = a.shut; d; d = d.parentElement?.closest('details')) d.open = true; return a.el.scrollIntoView({ block: 'nearest' }) }
    if (a.el.matches(TYPES)) return a.el.focus()
    if (a.el.click) a.el.click(); else a.el.dispatchEvent(new MouseEvent('click', { bubbles: true }))   // a drawing has no click() of its own
    if (a.el.tagName === 'SUMMARY') a.el.scrollIntoView({ block: 'nearest' })
  }
  const aim = (key) => actions().find((a) => a.keys.includes(key))
  // Twelve is a 1 and a 2. It waits for the second digit only when there could be one.
  function number(d) {
    const list = actions().filter((a) => a.n), go = () => { const a = list.find((x) => x.n === +typed); typed = ''; if (a) press(a) }
    clearTimeout(timer); typed = String(+(typed + d) || ''); if (+typed > list.length) typed = +d && +d <= list.length ? d : ''
    if (!typed) return
    if (+typed * 10 > list.length) go(); else timer = setTimeout(go, 700)
  }
  addEventListener('keydown', (e) => {
    const key = keyOf(e), t = e.target instanceof Element ? e.target : document.body
    if (!key || (t.matches(TYPES) && key !== 'Escape')) return
    if (!letters() && /^[a-z0-9?]$/.test(key)) return
    const box = document.querySelector('dialog[open]')
    if (!box && state() === 'race' && race(key, e, t)) return
    if (key === 'Escape' && box) return   // the browser closes it
    if ((key === 'Enter' || key === 'Space') && (key === 'Space' || t.matches(NATIVE))) return   // a button that has the focus presses itself
    if (/^\d$/.test(key)) { if (!e.repeat) number(key); return }
    if (key === '?') { if (!e.repeat && box?.id !== 'keys') { e.preventDefault(); list() } return }
    const a = aim(key); if (!a) return
    if (key.startsWith('Arrow')) {
      if (t.matches('input')) return   // a slider or a row of choices moves by itself
      a.el.dispatchEvent(new CustomEvent('arrow', { detail: key })); return e.preventDefault()
    }
    if (e.repeat) return
    e.preventDefault(); press(a)
  })
  // Leaving the window lets go of everything.
  addEventListener('blur', () => { held.clear(); typed = '' })

  /* The key beside each button, on a computer only. A phone never shows one. */
  const desk = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 720px) and (min-height: 561px)')
  let due = 0, was = '', tagged = new Set()
  function mark() {
    due = 0
    const now = new Set(), stage = document.getElementById('stage')
    if (desk.matches && letters()) for (const { el, keys } of actions()) {
      const on = el.matches('input') ? el.closest('label')?.querySelector('span') : el; if (!on) continue
      const text = short(keys[0]); if (on.dataset.tag !== text) on.dataset.tag = text
      const aria = keys.map((k) => k === '?' ? 'Shift+?' : k.length === 1 ? k.toUpperCase() : k).join(' '); if (el.getAttribute('aria-keyshortcuts') !== aria) el.setAttribute('aria-keyshortcuts', aria)
      now.add(on)
    }
    for (const el of tagged) if (!now.has(el)) delete el.dataset.tag
    tagged = now; was = [stage.dataset.state, stage.dataset.view, stage.dataset.shows].join()
  }
  const soon = () => {
    const s = document.getElementById('stage').dataset
    if (due || (s.state === 'race' && !document.querySelector('dialog[open]') && was === [s.state, s.view, s.shows].join())) return   // the numbers in the bar change all the time
    due = setTimeout(mark, 30)
  }
  if (typeof MutationObserver === 'function' && desk.matches) new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open', 'data-state', 'data-view', 'data-shows'] })
  soon()
  return { mark, aim }
}

/** What's wrong with the keys on this screen. The walk asks this in every place it goes. */
export function keyCheck(where = scope()) {
  const list = actions(where), bad = [], by = new Map(), name = (el) => el.id ? '#' + el.id : `“${labelOf(el).slice(0, 30)}”`
  for (const { el, keys, n } of list) for (const k of keys) {
    if (!n && !ALLOWED.test(k)) bad.push(`${name(el)} has a key that isn’t on every keyboard: ${k}`)
    if (by.has(k)) bad.push(`${name(el)} and ${name(by.get(k))} share the key ${short(k)}`); else by.set(k, el)
  }
  if (list.filter((a) => a.n).length > 99) bad.push('More than 99 numbers on one screen')
  // Anything else that looks as if you can press or drag it.
  for (const root of where.roots) for (const el of root?.querySelectorAll('*') ?? []) {
    if (el.closest('label') || el.closest(ACTIONS) || el.querySelector(ACTIONS)) continue
    const c = getComputedStyle(el).cursor   // what's inside something you can drag looks the same, so only the outermost counts
    if (/^(pointer|grab|ew-resize)$/.test(c) && getComputedStyle(el.parentElement).cursor !== c && el.checkVisibility?.() !== false) bad.push(`${name(el)} can be pressed or dragged and has no key`)
  }
  return bad
}
