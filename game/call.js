// A call on the radio, with the radio in your hand: you set it, hold the button, say what comes next, let go and listen. Everything that's said
// stands on the screen word for word, so it works without sound too. The radio is in handheld.js, and the calls are in radio.js.
import { LISTEN, TOP, USE, body, did, doing, hisses, isOn, pickUp, scene, ship, step, trouble, turnTo, why } from './handheld.js'
import { nextOf, spoken, voiceFile } from './radio.js'

const KNOBS = { vol: 'Volume', sq: 'Squelch' }, HELP = 'This one calls for help by itself, and says who and where you are. It’s for a boat or a life in grave danger, and never to see if it works.'
/* q: the call, with its captain in it. daisy: your voice. place: where the radio and the talk go. over(slips): the end. air: the sound of it, or nothing. */
export function startCall({ q, daisy, captain, art, keys, say, button, el, shuffle, hear, over, air, quick }) {
  const r = pickUp(q.start), lines = q.lines, first = lines.find((l) => l.by !== 'do' || typeof l.hands === 'number'), low = matchMedia('(max-height:560px) and (min-aspect-ratio:1/1)'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches
  let at = 0, slips = 0, want = first.by === 'do' ? null : 16, coming = false, mended = '', ended = false, held = 0, kept = false, choices = null, last = null, mine = 0
  const later = new Set(), wait = (s, then) => { if (quick()) return then(); const id = setTimeout(() => { later.delete(id); then() }, s * 1000); later.add(id) }

  const talk = el('ol', { className: 'air' }); talk.ariaLabel = 'The call so far'; talk.hidden = true
  const radio = el('div', { className: 'radio' }); radio.innerHTML = body()
  const put = (b, x, y, w, h) => { for (const [k, v] of Object.entries({ x, y, w, h })) b.style.setProperty('--' + k, v); radio.append(b); return b }
  const key = (label, cls, press, aria) => { const b = el('button', { type: 'button', className: cls, onclick: press }); b.append(...[label].flat()); if (aria) b.ariaLabel = aria; b.dataset.radio = ''; return b }
  const ptt = put(key(el('span', { textContent: 'Hold to talk' }), 'ptt', null), 0, 101, 60, 150)
  const lcd = put(el('div', { className: 'lcd' }), 76, 73, 200, 92)
  const knobs = Object.fromEntries(Object.entries(KNOBS).map(([k, name], i) => {
    const b = put(el('div', { className: 'knob', tabIndex: 0, role: 'slider', ariaLabel: name, ariaValueMin: 0, ariaValueMax: TOP }), 57 + i * 76, -4, 70, 72); b.append(el('i', { textContent: '−' }), el('b', { textContent: name }), el('i', { textContent: '+' })); b.querySelectorAll('i').forEach((n) => { n.ariaHidden = 'true' })
    // Drag it up or to the right, or tap the side you want. From the keyboard: the arrows.
    let from = null
    b.onpointerdown = (e) => { from = { x: e.clientX, y: e.clientY, v: r[k], moved: false }; b.setPointerCapture?.(e.pointerId) }
    b.onpointermove = (e) => { if (!from) return; const far = e.clientX - from.x - (e.clientY - from.y); if (Math.abs(far) > 7) from.moved = true; if (from.moved) turn(k, from.v + far / 13) }
    b.onpointerup = (e) => { if (from && !from.moved) { const a = b.getBoundingClientRect(); turn(k, r[k] + (e.clientX > a.left + a.width / 2 ? 1 : -1)) } from = null; focusTalk() }
    b.onpointercancel = () => { from = null }
    b.onkeydown = (e) => { const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (way) { e.preventDefault(); e.stopPropagation(); turn(k, r[k] + way) } }
    return [k, b]
  }))
  put(key('▼', 'k', () => turnCh(-1), 'Channel down'), 76, 175, 60, 46); put(key('▲', 'k', () => turnCh(1), 'Channel up'), 146, 175, 60, 46); put(key('16', 'k hot', () => turnCh(0), 'Channel 16'), 216, 175, 60, 46)
  const power = put(key('', 'k', () => { if (!set()) return; r.high = !r.high; go() }), 76, 228, 95, 46); put(key('Distress', 'cover', () => mend(HELP)), 181, 228, 95, 46)

  const place = () => { if (low.matches) keys.before(talk); else art.append(talk) }
  art.innerHTML = scene() + (captain ? ship(captain.kind) : ''); art.append(radio); place(); low.addEventListener('change', place)
  air?.open([...new Set(lines.filter((l) => l.by !== 'do').map((l) => voiceFile(l.by === 'you' ? daisy : l.voice, l.text)))])

  const mend = (text) => { mended = text; show() }
  const focusTalk = () => { if (fine && !ended) ptt.focus({ preventScroll: true }) }
  // You can't turn anything while it's off, or while you talk.
  const set = () => { if (ended) return false; const no = !isOn(r) ? 'The radio is off. Turn up the volume.' : r.sending ? 'Let go of the button first.' : ''; if (no) mend(no); return !no }
  const turnCh = (way) => { if (!set()) return; if (way) step(r, way); else { r.ch = 16; r.heard = 0 } if (coming) hush(); air?.click(); go(); focusTalk() }
  function turn(k, v) { if (ended) return; const was = r[k]; if (turnTo(r, k, v) !== was) go() }
  function go() { mended = ''; next(); show() }
  // You turned away while they were talking: they say it once more when you're back.
  function hush() { coming = false; for (const id of later) clearTimeout(id); later.clear(); air?.hush(); last?.remove(); last = null }

  function bubble(l, text) {
    if (l.by === 'you' && last?.className === 'you') last.append(' ' + text)
    else { last = el('li', { className: l.by }); const name = el('b', { textContent: l.by === 'you' ? 'You' : l.name ?? '' }); if (captain && l.by === 'they') name.insertAdjacentHTML('afterbegin', ship(captain.kind)); last.append(name, text); talk.append(last); talk.hidden = false }
    talk.scrollTop = talk.scrollHeight
  }
  /* On to the next thing that isn't done yet. */
  function next() {
    while (!ended) {
      const l = lines[at]; if (!l) { ended = true; r.sending = kept = false; choices = null; keys.replaceChildren(); air?.close(Math.max(1.5, mine - performance.now() / 1000 + 0.4)); show(); return over(slips) }
      if (l.by === 'do') { if (!did(l.hands, r)) { choices = null; keys.replaceChildren(...l.hands === 'turn' ? [button('Turn now', () => { at++; go() }, 'main')] : []); return } if (typeof l.hands === 'number') want = l.hands; at++; r.heard = 0; continue }
      if (l.by === 'they') {
        if (coming || r.sending || trouble(r, want)) return
        keys.replaceChildren(); choices = null; coming = true
        const wordy = spoken(l.text), file = voiceFile(l.voice, l.text); let tries = 0
        const speak = () => {
          if (air?.loading(file) && tries++ < 12) return wait(0.25, speak)
          bubble(l, wordy); const long = Math.max(0.8 + wordy.split(' ').length * 0.3, air?.say(file, r.vol / TOP) ?? 0)
          wait(long, () => { coming = false; air?.tail(r.vol / TOP); last = null; at++; go() }); show()
        }
        return wait(Math.max(0.5, mine - performance.now() / 1000 + 0.5), speak)
      }
      if (trouble(r, want)) { choices = null; keys.replaceChildren(); return }
      if (choices !== at) offer(l)
      return
    }
  }
  function offer(l) {
    choices = at; const row = el('div', { className: 'choices one' })
    for (const text of shuffle(nextOf(lines, at), Math.random)) {
      const b = button(text, () => {
        if (ended || b.disabled) return
        if (!r.sending) return mend('Nobody hears you yet. Hold the big button first.')
        if (text !== l.text) { slips++; b.disabled = true; b.classList.add('wrong'); hear('wrong'); focusTalk(); return mend(lines.some((o, i) => i > at && o.text === text) ? 'That comes later.' : 'That’s not how it’s said.') }
        const words = spoken(text); bubble(l, words); const now = performance.now() / 1000, long = air?.say(voiceFile(daisy, text), 1, true) ?? 0; mine = Math.max(mine, now) + long
        at++
        // The last thing in this turn: the answers stay where they are until you let go, so the radio doesn't move under your thumb.
        if (lines[at]?.by === 'you' || !r.sending || !lines[at]) { go(); focusTalk() } else { for (const o of row.children) o.disabled = true; b.classList.add('right'); choices = -1; mended = ''; show() }
      })
      if (text === l.text) b.dataset.key = '0'; row.append(b)
    }
    keys.replaceChildren(row)
  }

  /* The big button. Hold it, or tap it once and it stays down until you tap it again. */
  function down() {
    if (ended) return; if (kept || r.sending) { kept = false; held = 0; return up(true) }
    if (!isOn(r)) return mend('The radio is off. Turn up the volume.'); if (r.ch === 70) return mend('Nobody can talk on 70. It’s for digital calls.')
    if (coming) return mend('Wait until they’ve finished. They can’t hear you now.')
    r.sending = true; r.heard = 0; held = performance.now(); air?.click(); go()
  }
  function up(now) {
    if (!r.sending || kept) return
    if (!now && performance.now() - held < 350) { kept = true; return show() }
    const l = lines[at], early = l?.by === 'you' && lines[at - 1]?.by === 'you'; r.sending = false; air?.click(); go(); if (early) mend('You let go too soon. Hold it, and say the rest.')
  }
  ptt.onpointerdown = (e) => { if (e.button) return; e.preventDefault(); ptt.setPointerCapture?.(e.pointerId); ptt.focus({ preventScroll: true }); down() }
  ptt.onpointerup = () => up(); ptt.onpointercancel = () => up(true); ptt.oncontextmenu = (e) => e.preventDefault()
  ptt.onclick = (e) => { if (e.detail === 0 && !e.pointerType) { down(); if (r.sending) { kept = true; show() } } }   // a screen reader, or a switch
  ptt.onkeydown = (e) => { if (e.key !== ' ' || e.repeat) { if (e.key === ' ') e.preventDefault(); return } e.preventDefault(); e.stopPropagation(); down() }
  ptt.onkeyup = (e) => { if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); up() } }

  function show() {
    const word = doing(r, coming), l = lines[at], stuck = l && l.by !== 'do' ? trouble(r, want) : null
    radio.dataset.now = word.toLowerCase(); lcd.replaceChildren(...isOn(r) ? [el('p', {}, el('b', { textContent: word }), el('span', { textContent: `USA · ${r.high ? 25 : 1} W` })), el('div', {}, el('strong', { textContent: r.ch }), el('span', { textContent: USE[r.ch] }))] : [])
    power.textContent = r.high ? 'To low power' : 'To high power'; ptt.ariaPressed = String(r.sending); ptt.firstChild.textContent = kept ? 'Tap to let go' : 'Hold to talk'
    for (const [k, b] of Object.entries(knobs)) { b.ariaValueNow = r[k]; b.ariaValueText = k === 'vol' && !r.vol ? 'Off' : `${r[k]} of ${TOP}`; radio.querySelector(`[data-knob=${k}]`).style.transform = `rotate(${-140 + 280 * r[k] / TOP}deg)` }
    air?.hiss(hisses(r) ? r.vol / TOP : 0)
    if (ended) return fit()
    const now = mended || stuck || (l.by === 'do' ? why(l.hands, r) ?? l.text : coming || l.by === 'they' ? r.sending ? 'Let go of the button, or you can’t hear them.' : 'Listen.' : r.sending ? lines[at - 1]?.by === 'you' ? 'And then?' : 'You’re sending. What do you say?' : `Hold the big button${fine ? ' or the space bar' : ''} to talk. After a short tap it stays down.`)
    say.classList.toggle('no', !!mended || !!stuck); if (say.textContent !== now) say.textContent = now
    fit()
  }
  /* On a small phone the radio's lower end goes behind what you can say. A button that would show only half isn't there at all. */
  function fit() {
    if (talk.lastElementChild) art.style.setProperty('--said', talk.lastElementChild.offsetHeight + 'px')
    const low = art.clientHeight - radio.offsetTop; for (const b of radio.querySelectorAll('.k,.cover')) b.style.visibility = b.offsetTop + b.offsetHeight > low + 1 ? 'hidden' : ''
  }
  const listening = setInterval(() => { if (ended || !isOn(r) || r.sending || hisses(r) || coming) return; r.heard += 0.25; if (lines[at]?.hands === 'listen' && r.heard >= LISTEN) go() }, 250)
  const sizes = globalThis.ResizeObserver ? new ResizeObserver(fit) : null; sizes?.observe(art)
  next(); show(); focusTalk()

  return {
    stop() { ended = true; clearInterval(listening); sizes?.disconnect(); art.style.removeProperty('--said'); for (const id of later) clearTimeout(id); later.clear(); low.removeEventListener('change', place); talk.remove(); air?.close() },
    /** For the walk: one step with the same buttons. Says false when nothing is left to do. */
    move(wrong) {
      const l = lines[at]; if (ended || !l) return false
      if (l.by === 'you') { if (!r.sending) { down(); held = 0 } const row = [...keys.querySelectorAll('.choices button:not(:disabled)')]; (wrong && row.find((b) => b.dataset.key !== '0') || row.find((b) => b.dataset.key === '0')).click(); return true }
      if (r.sending) { kept = false; up(true); return true }
      if (l.hands === 'on') turn('vol', 6); else if (l.hands === 'squelch') turn('sq', 5); else if (l.hands === 'low') power.click(); else if (l.hands === 'listen') { r.heard = LISTEN; go() } else if (l.hands === 'turn') keys.querySelector('.main').click()
      else if (typeof l.hands === 'number') { for (let i = 0; i < 20 && r.ch !== l.hands; i++) turnCh(1); if (lines[at] === l) go() } else go()
      return true
    },
    get radio() { return { ...r, at, coming, slips } },
  }
}
